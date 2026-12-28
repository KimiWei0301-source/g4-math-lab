import React, { useId } from 'react';
import { Lock, Sprout } from 'lucide-react';
import type { StageMeta } from '../../../types/unit';

/**
 * 翰林四下國語第 1 課《稻間鴨》原創 SVG 主標章（翠綠梯田＋穿梭白鴨＋金黃稻穗，零 <title> tooltip，defs 使用 useId）
 */
export const RiceDucksEmblemGraphic: React.FC<{ className?: string }> = ({
  className = 'w-12 h-12',
}) => {
  const uid = useId().replace(/:/g, '');
  const bgId = `md-4b-l01-emblem-bg-${uid}`;
  const goldId = `md-4b-l01-emblem-gold-${uid}`;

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
          <stop offset="0%" stopColor="#14532d" />
          <stop offset="100%" stopColor="#15803d" />
        </linearGradient>
        <linearGradient id={goldId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fde047" />
          <stop offset="100%" stopColor="#f59e0b" />
        </linearGradient>
      </defs>
      <rect x="4" y="4" width="56" height="56" rx="15" fill={`url(#${bgId})`} stroke="#86efac" strokeWidth="3" />
      {/* 水田波紋 */}
      <path d="M10 46 Q22 40 34 45 T54 44" stroke="#7dd3fc" strokeWidth="2.4" strokeLinecap="round" opacity="0.9" />
      {/* 左側彎腰金黃稻穗 */}
      <path d="M16 48 Q16 28 24 18" stroke="#bbf7d0" strokeWidth="2.4" strokeLinecap="round" />
      <ellipse cx="22" cy="20" rx="3.4" ry="2" transform="rotate(-25 22 20)" fill={`url(#${goldId})`} />
      <ellipse cx="19" cy="26" rx="3.2" ry="1.9" transform="rotate(-18 19 26)" fill={`url(#${goldId})`} />
      <ellipse cx="25" cy="25" rx="3.2" ry="1.9" transform="rotate(15 25 25)" fill={`url(#${goldId})`} />
      {/* 中央巡田白鴨 */}
      <ellipse cx="38" cy="39" rx="11" ry="7.5" fill="#fefce8" stroke="#fef08a" strokeWidth="1.6" />
      <circle cx="45" cy="29" r="6" fill="#fefce8" stroke="#fef08a" strokeWidth="1.6" />
      <path d="M50 28 L56 30 L50 32 Z" fill="#f97316" />
      <circle cx="47" cy="28" r="1.4" fill="#0f172a" />
      <path d="M33 38 Q39 34 44 39" stroke="#fde047" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
};

const Mandarin4bL01BadgeGraphic: React.FC<{ stageNumber: number; accentColor: string }> = ({
  stageNumber,
  accentColor,
}) => {
  const uid = useId().replace(/:/g, '');
  const cupGradId = `md-4b-l01-cup-${uid}`;

  if (stageNumber === 5) {
    // 第 5 關：金穗稻間鴨生態金盃
    return (
      <svg viewBox="0 0 48 48" className="w-10 h-10 shrink-0" aria-hidden="true">
        <defs>
          <linearGradient id={cupGradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fde047" />
            <stop offset="100%" stopColor="#d97706" />
          </linearGradient>
        </defs>
        <circle cx="24" cy="24" r="21" fill="#fef9c3" stroke="#15803d" strokeWidth="2.5" />
        <path
          d="M16 14H32V23C32 27.6 28.5 30.8 24 30.8C19.5 30.8 16 27.6 16 23V14Z"
          fill={`url(#${cupGradId})`}
          stroke="#14532d"
          strokeWidth="2"
        />
        <path d="M16 16H12C12 20 13.5 22.5 16 23" stroke="#14532d" strokeWidth="2" fill="none" />
        <path d="M32 16H36C36 20 34.5 22.5 32 23" stroke="#14532d" strokeWidth="2" fill="none" />
        <path d="M24 30.8V35.5M17 35.5H31" stroke="#14532d" strokeWidth="2.5" strokeLinecap="round" />
        {/* 盃身雙稻葉裝飾 */}
        <path d="M20 22 Q24 18 28 22" stroke="#14532d" strokeWidth="2" strokeLinecap="round" fill="none" />
        <circle cx="24" cy="24.5" r="2" fill="#fef08a" />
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
      <rect x="10" y="10" width="28" height="28" rx="6" fill="#14532d" stroke={accentColor} strokeWidth="2" />
      {stageNumber === 1 && (
        <>
          {/* 甲申田字格與嫩芽 */}
          <rect x="15" y="16" width="18" height="12" rx="2" fill="none" stroke="#86efac" strokeWidth="2" />
          <line x1="24" y1="13" x2="24" y2="34" stroke="#fde047" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="15" y1="22" x2="33" y2="22" stroke="#86efac" strokeWidth="1.8" />
        </>
      )}
      {stageNumber === 2 && (
        <>
          {/* 甲等金米星輝章 */}
          <ellipse cx="24" cy="24" rx="7.5" ry="10.5" fill="#fef08a" stroke="#f59e0b" strokeWidth="1.8" />
          <path d="M24 17 V31 M19 24 H29" stroke="#92400e" strokeWidth="1.8" strokeLinecap="round" />
        </>
      )}
      {stageNumber === 3 && (
        <>
          {/* 3x3 縮影圖像詩方陣 */}
          <rect x="15" y="15" width="5" height="5" rx="1" fill="#4ade80" />
          <rect x="21.5" y="15" width="5" height="5" rx="1" fill="#4ade80" />
          <rect x="28" y="15" width="5" height="5" rx="1" fill="#fde047" />
          <rect x="15" y="21.5" width="5" height="5" rx="1" fill="#86efac" />
          <circle cx="24" cy="24" r="3" fill="#fefce8" />
          <rect x="28" y="21.5" width="5" height="5" rx="1" fill="#facc15" />
          <rect x="15" y="28" width="5" height="5" rx="1" fill="#22c55e" />
          <rect x="21.5" y="28" width="5" height="5" rx="1" fill="#facc15" />
          <rect x="28" y="28" width="5" height="5" rx="1" fill="#eab308" />
        </>
      )}
      {stageNumber === 4 && (
        <>
          {/* 稻鴨共生循環葉與小鴨剪影 */}
          <circle cx="24" cy="24" r="9.5" fill="none" stroke="#a3e635" strokeWidth="2" strokeDasharray="4 2" />
          <ellipse cx="23" cy="26" rx="5.5" ry="3.8" fill="#fefce8" />
          <circle cx="27.5" cy="21.5" r="3" fill="#fefce8" />
          <path d="M30 21 L33 22 L30 23 Z" fill="#fb923c" />
        </>
      )}
    </svg>
  );
};

export interface Mandarin4bL01BadgesProps {
  stages: StageMeta[];
  unlockedMap: Record<string, boolean>;
}

/**
 * 翰林四下國語 L1 5 枚原創 SVG 榮譽徽章展示櫃（單列五格，適合 1024×768 單屏顯示）
 */
export const Mandarin4bL01Badges: React.FC<Mandarin4bL01BadgesProps> = ({
  stages,
  unlockedMap,
}) => {
  const unlockedCount = stages.filter((s) => unlockedMap[s.id]).length;

  return (
    <section
      aria-label="稻田圖像詩工坊榮譽徽章櫃"
      className="bg-white rounded-2xl border-2 border-emerald-200 px-4 py-2.5 space-y-2"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sprout className="w-5 h-5 text-emerald-700" />
          <h3 className="text-sm font-black text-slate-900">稻田圖像詩工坊榮譽徽章櫃</h3>
        </div>
        <span className="text-xs font-black bg-slate-900 text-emerald-300 px-3 py-0.5 rounded-full tabular-nums-mono">
          已解鎖 {unlockedCount} ∕ {stages.length}
        </span>
      </div>

      <div className="grid grid-cols-5 gap-2">
        {stages.map((stage) => {
          const unlocked = Boolean(unlockedMap[stage.id]);
          return (
            <div
              key={stage.badge.id}
              data-testid={`md-4b-l01-badge-slot-${stage.id}`}
              data-unlocked={unlocked ? 'true' : 'false'}
              className={`rounded-xl border-2 px-2.5 py-2 flex items-center gap-2 transition-all ${
                unlocked
                  ? 'bg-emerald-50/85 border-emerald-400 shadow-xs'
                  : 'bg-slate-50 border-slate-200 opacity-75'
              }`}
            >
              {unlocked ? (
                <Mandarin4bL01BadgeGraphic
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
