import React, { useId } from 'react';
import { Leaf, Lock } from 'lucide-react';
import type { StageMeta } from '../../../types/unit';

/**
 * 翰林四下國語第 2 課《綠色魔法學校》原創 SVG 主標章
 * （船首造型綠建築＋屋頂太陽能板與清風弧線＋翠綠葉片，所有 <defs> ID 使用 useId()，零 <title>）
 */
export const GreenMagicSchoolEmblemGraphic: React.FC<{ className?: string }> = ({
  className = 'w-12 h-12',
}) => {
  const uid = useId();
  const bgGradId = `${uid}-gms-emblem-bg`;
  const solarGradId = `${uid}-gms-emblem-solar`;

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={bgGradId} x1="4" y1="4" x2="60" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0f766e" />
          <stop offset="100%" stopColor="#134e4a" />
        </linearGradient>
        <linearGradient id={solarGradId} x1="16" y1="14" x2="46" y2="26" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#0284c7" />
        </linearGradient>
      </defs>

      <rect
        x="4"
        y="4"
        width="56"
        height="56"
        rx="15"
        fill={`url(#${bgGradId})`}
        stroke="#5eead4"
        strokeWidth="3"
      />
      {/* 陽光與清風弧線 */}
      <circle cx="48" cy="16" r="5" fill="#fde047" />
      <path
        d="M12 22 Q20 17 28 21"
        stroke="#99f6e4"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      {/* 屋頂太陽能板與通風塔 */}
      <polygon points="18,28 38,22 44,28 22,32" fill={`url(#${solarGradId})`} stroke="#e0f2fe" strokeWidth="1.4" />
      <rect x="42" y="21" width="7" height="11" rx="2" fill="#f0fdfa" stroke="#2dd4bf" strokeWidth="1.5" />
      {/* 船首造型白色綠建築主體 */}
      <path
        d="M14 34 L50 32 L54 44 L18 46 Z"
        fill="#f0fdfa"
        stroke="#2dd4bf"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {/* 低處百葉通風口 */}
      <line x1="22" y1="38" x2="34" y2="37.5" stroke="#0f766e" strokeWidth="2" strokeLinecap="round" />
      <line x1="22" y1="42" x2="34" y2="41.5" stroke="#0f766e" strokeWidth="2" strokeLinecap="round" />
      {/* 翠綠葉片呼應樹林環繞 */}
      <path
        d="M14 50 C22 46 32 48 40 53 C30 56 20 55 14 50 Z"
        fill="#34d399"
      />
      <path
        d="M42 52 C46 47 51 46 55 48 C52 53 47 54 42 52 Z"
        fill="#6ee7b7"
      />
    </svg>
  );
};

const Mandarin4bL02BadgeGraphic: React.FC<{ stageNumber: number; accentColor: string }> = ({
  stageNumber,
  accentColor,
}) => {
  const uid = useId();
  const cupGradId = `${uid}-gms-trophy-cup`;
  const plateGradId = `${uid}-gms-badge-plate`;

  if (stageNumber === 5) {
    // 第 5 關：綠色魔法建築金盃
    return (
      <svg viewBox="0 0 48 48" className="w-10 h-10 shrink-0" aria-hidden="true">
        <defs>
          <linearGradient id={cupGradId} x1="16" y1="14" x2="32" y2="32" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#fde047" />
            <stop offset="100%" stopColor="#f59e0b" />
          </linearGradient>
        </defs>
        <circle cx="24" cy="24" r="21" fill="#ccfbf1" stroke="#115e59" strokeWidth="2.5" />
        <path
          d="M16 14H32V23C32 27.6 28.5 30.8 24 30.8C19.5 30.8 16 27.6 16 23V14Z"
          fill={`url(#${cupGradId})`}
          stroke="#134e4a"
          strokeWidth="2"
        />
        <path d="M16 16H12C12 20 13.5 22.5 16 23" stroke="#134e4a" strokeWidth="2" fill="none" />
        <path d="M32 16H36C36 20 34.5 22.5 32 23" stroke="#134e4a" strokeWidth="2" fill="none" />
        <path d="M24 30.8V35.5M17 35.5H31" stroke="#134e4a" strokeWidth="2.5" strokeLinecap="round" />
        {/* 盃身綠葉標記 */}
        <path d="M21 23 C22 19 26 19 27 21 C26 24 23 25 21 23 Z" fill="#047857" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 48 48" className="w-10 h-10 shrink-0" aria-hidden="true">
      <defs>
        <linearGradient id={plateGradId} x1="10" y1="10" x2="38" y2="38" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#134e4a" />
          <stop offset="100%" stopColor="#0f766e" />
        </linearGradient>
      </defs>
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
      <rect
        x="10"
        y="10"
        width="28"
        height="28"
        rx="7"
        fill={`url(#${plateGradId})`}
        stroke={accentColor}
        strokeWidth="1.8"
      />
      {stageNumber === 1 && (
        <>
          {/* 藍圖三角尺與建築字格 */}
          <polygon points="16,32 16,17 31,32" fill="none" stroke="#99f6e4" strokeWidth="2.2" strokeLinejoin="round" />
          <circle cx="30" cy="18" r="3" fill="#fde047" />
        </>
      )}
      {stageNumber === 2 && (
        <>
          {/* 五彩花葉成語徽 */}
          <circle cx="24" cy="24" r="3.4" fill="#fde047" />
          <circle cx="24" cy="17" r="3" fill="#5eead4" />
          <circle cx="31" cy="24" r="3" fill="#fb7185" />
          <circle cx="24" cy="31" r="3" fill="#38bdf8" />
          <circle cx="17" cy="24" r="3" fill="#a7f3d0" />
        </>
      )}
      {stageNumber === 3 && (
        <>
          {/* 自然通風塔與上升氣流 */}
          <path d="M16 30 Q20 26 24 27 T32 24" stroke="#67e8f9" strokeWidth="2.2" strokeLinecap="round" fill="none" />
          <path d="M24 31 V16 M20 20 L24 15 L28 20" stroke="#fbbf24" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </>
      )}
      {stageNumber === 4 && (
        <>
          {/* 移步換景導覽羅盤路徑 */}
          <path d="M16 31 Q21 21 26 25 T33 17" stroke="#5eead4" strokeWidth="2.2" strokeLinecap="round" fill="none" />
          <circle cx="16" cy="31" r="2.4" fill="#fde047" />
          <circle cx="25" cy="24" r="2.4" fill="#38bdf8" />
          <circle cx="33" cy="17" r="2.6" fill="#34d399" />
        </>
      )}
    </svg>
  );
};

export interface Mandarin4bL02BadgesProps {
  stages: StageMeta[];
  unlockedMap: Record<string, boolean>;
}

/**
 * 翰林四下國語 L2《綠色魔法學校》5 枚原創 SVG 榮譽徽章展示櫃（單列五格，適合 1024×768 單屏顯示）
 */
export const Mandarin4bL02Badges: React.FC<Mandarin4bL02BadgesProps> = ({
  stages,
  unlockedMap,
}) => {
  const unlockedCount = stages.filter((s) => unlockedMap[s.id]).length;

  return (
    <section
      aria-label="綠色魔法建築館榮譽徽章櫃"
      className="bg-white rounded-2xl border-2 border-teal-200 px-4 py-2.5 space-y-2"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Leaf className="w-5 h-5 text-teal-700" />
          <h3 className="text-sm font-black text-slate-900">綠色魔法建築館榮譽徽章櫃</h3>
        </div>
        <span className="text-xs font-black bg-slate-900 text-teal-300 px-3 py-0.5 rounded-full tabular-nums-mono">
          已解鎖 {unlockedCount} ∕ {stages.length}
        </span>
      </div>

      <div className="grid grid-cols-5 gap-2">
        {stages.map((stage) => {
          const unlocked = Boolean(unlockedMap[stage.id]);
          return (
            <div
              key={stage.badge.id}
              data-testid={`md-4b-l02-badge-slot-${stage.id}`}
              data-unlocked={unlocked ? 'true' : 'false'}
              className={`rounded-xl border-2 px-2.5 py-2 flex items-center gap-2 transition-all ${
                unlocked
                  ? 'bg-teal-50/85 border-teal-400 shadow-xs'
                  : 'bg-slate-50 border-slate-200 opacity-75'
              }`}
            >
              {unlocked ? (
                <Mandarin4bL02BadgeGraphic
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
