import React, { useId } from 'react';
import { Lock, Waves } from 'lucide-react';
import type { StageMeta } from '../../../types/unit';

/**
 * 翰林四下國語第 4 課《阿里棒棒》原創 SVG 主標章
 * - 蘭嶼晨曦星海灣＋展翅飛魚＋紅白黑拼板舟船眼紋意象
 * - 使用 useId() 隔離 defs、嚴格零 <title> tooltip
 */
export const FlyingFishEmblemGraphic: React.FC<{ className?: string }> = ({
  className = 'w-12 h-12',
}) => {
  const uid = useId().replace(/:/g, '');
  const bgId = `l04-emblem-bg-${uid}`;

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
          <stop offset="0%" stopColor="#0C4A6E" />
          <stop offset="100%" stopColor="#082F49" />
        </linearGradient>
      </defs>
      <rect x="4" y="4" width="56" height="56" rx="15" fill={`url(#${bgId})`} stroke="#38BDF8" strokeWidth="3" />
      {/* 晨曦海浪 */}
      <path d="M8 44 Q18 38 28 44 T48 44 T56 42" stroke="#38BDF8" strokeWidth="2.5" strokeLinecap="round" />
      {/* 達悟族紅白黑拼板舟船身與高翹船首 */}
      <path d="M14 48 Q32 55 50 48 L46 39 Q32 45 18 39 Z" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.6" />
      <path d="M18 45 Q32 50 46 45" stroke="#DC2626" strokeWidth="2.8" strokeLinecap="round" />
      <circle cx="24" cy="44" r="2.2" fill="#0F172A" stroke="#F8FAFC" strokeWidth="1" />
      {/* 躍出海面的展翅銀白飛魚 */}
      <path d="M18 27 Q31 18 46 25 Q34 31 18 27 Z" fill="#E0F2FE" stroke="#BAE6FD" strokeWidth="1.4" />
      <path d="M27 23 L35 12 L42 22 Z" fill="#7DD3FC" opacity="0.92" />
      <path d="M18 27 L12 22 L14 31 Z" fill="#38BDF8" />
      <circle cx="41" cy="24.5" r="1.4" fill="#0F172A" />
      {/* 星光點綴 */}
      <circle cx="15" cy="14" r="2" fill="#FDE047" />
      <circle cx="50" cy="15" r="1.8" fill="#FEF08A" />
    </svg>
  );
};

const Mandarin4bL04BadgeGraphic: React.FC<{ stageNumber: number; accentColor: string }> = ({
  stageNumber,
  accentColor,
}) => {
  const uid = useId().replace(/:/g, '');
  const cupId = `l04-cup-${stageNumber}-${uid}`;

  if (stageNumber === 5) {
    return (
      <svg viewBox="0 0 48 48" className="w-10 h-10 shrink-0" aria-hidden="true">
        <defs>
          <linearGradient id={cupId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="100%" stopColor="#0284C7" />
          </linearGradient>
        </defs>
        <circle cx="24" cy="24" r="21" fill="#E0F2FE" stroke="#075985" strokeWidth="2.5" />
        <path
          d="M16 14H32V23C32 27.6 28.5 30.8 24 30.8C19.5 30.8 16 27.6 16 23V14Z"
          fill={`url(#${cupId})`}
          stroke="#0C4A6E"
          strokeWidth="2"
        />
        <path d="M16 16H12C12 20 13.5 22.5 16 23" stroke="#0C4A6E" strokeWidth="2" fill="none" />
        <path d="M32 16H36C36 20 34.5 22.5 32 23" stroke="#0C4A6E" strokeWidth="2" fill="none" />
        <path d="M24 30.8V35.5M17 35.5H31" stroke="#0C4A6E" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M19 22 Q24 18 29 22" stroke="#FEF08A" strokeWidth="2" strokeLinecap="round" fill="none" />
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
      <rect x="10" y="10" width="28" height="28" rx="6" fill="#082F49" stroke={accentColor} strokeWidth="2" />
      {stageNumber === 1 && (
        <>
          {/* 紅白黑拼板舟縮影 */}
          <path d="M14 27 Q24 33 34 27 L31 20 Q24 25 17 20 Z" fill="#F8FAFC" />
          <path d="M17 25 Q24 29 31 25" stroke="#EF4444" strokeWidth="2.2" strokeLinecap="round" fill="none" />
        </>
      )}
      {stageNumber === 2 && (
        <>
          {/* 銀盔與海浪紋 */}
          <path d="M17 28 C17 19 31 19 31 28 Z" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="1.6" />
          <rect x="20" y="23" width="8" height="2.4" rx="1" fill="#0F172A" />
          <path d="M15 31 Q24 28 33 31" stroke="#38BDF8" strokeWidth="1.8" fill="none" />
        </>
      )}
      {stageNumber === 3 && (
        <>
          {/* 頂真雙環相扣節奏紋 */}
          <circle cx="20" cy="24" r="5.5" fill="none" stroke="#7DD3FC" strokeWidth="2.4" />
          <circle cx="28" cy="24" r="5.5" fill="none" stroke="#FDE047" strokeWidth="2.4" />
        </>
      )}
      {stageNumber === 4 && (
        <>
          {/* 展翅飛魚與永續循環弧 */}
          <path d="M15 26 Q24 19 33 25 Q25 29 15 26 Z" fill="#BAE6FD" />
          <path d="M21 22 L27 15 L30 22 Z" fill="#38BDF8" />
          <path d="M15 32 Q24 29 33 32" stroke="#5EEAD4" strokeWidth="2" strokeLinecap="round" fill="none" />
        </>
      )}
    </svg>
  );
};

export interface Mandarin4bL04BadgesProps {
  stages: StageMeta[];
  unlockedMap: Record<string, boolean>;
}

/**
 * 翰林四下國語 L4《阿里棒棒》5 枚原創 SVG 榮譽徽章展示櫃（單列五格，適合 1024×768 單屏顯示）
 */
export const Mandarin4bL04Badges: React.FC<Mandarin4bL04BadgesProps> = ({
  stages,
  unlockedMap,
}) => {
  const unlockedCount = stages.filter((s) => unlockedMap[s.id]).length;

  return (
    <section
      aria-label="蘭嶼飛魚星海灣榮譽徽章櫃"
      className="bg-white rounded-2xl border-2 border-sky-200 px-4 py-2.5 space-y-2"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Waves className="w-5 h-5 text-sky-700" />
          <h3 className="text-sm font-black text-slate-900">蘭嶼飛魚星海灣榮譽徽章櫃</h3>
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
              data-testid={`md-4b-l04-badge-slot-${stage.id}`}
              data-unlocked={unlocked ? 'true' : 'false'}
              className={`rounded-xl border-2 px-2.5 py-2 flex items-center gap-2 transition-all ${
                unlocked
                  ? 'bg-sky-50/85 border-sky-400 shadow-xs'
                  : 'bg-slate-50 border-slate-200 opacity-75'
              }`}
            >
              {unlocked ? (
                <Mandarin4bL04BadgeGraphic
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
