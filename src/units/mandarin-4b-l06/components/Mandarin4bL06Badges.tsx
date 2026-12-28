import React, { useId } from 'react';
import { Flower2, Lock } from 'lucide-react';
import type { StageMeta } from '../../../types/unit';

/**
 * 翰林四下國語第 6 課《阿公的祕密》原創 SVG 主標章
 * - 紫色山林夜景與五瓣雪白油桐花＋暖心客家擂茶缽意象
 * - 所有 <defs> ID 一律使用 React useId()；嚴格零 <title> tooltip
 */
export const GrandpaSecretEmblemGraphic: React.FC<{ className?: string }> = ({
  className = 'w-12 h-12',
}) => {
  const uid = useId();
  const bgGradId = `${uid}-emblem-bg`;
  const bowlGradId = `${uid}-emblem-bowl`;

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={bgGradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#4c1d95" />
          <stop offset="100%" stopColor="#7c3aed" />
        </linearGradient>
        <linearGradient id={bowlGradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#d97706" />
          <stop offset="100%" stopColor="#92400e" />
        </linearGradient>
      </defs>

      <rect
        x="4"
        y="4"
        width="56"
        height="56"
        rx="15"
        fill={`url(#${bgGradId})`}
        stroke="#ddd6fe"
        strokeWidth="3"
      />

      {/* 五瓣油桐花（左上方綻放） */}
      <g transform="translate(24, 23)">
        <ellipse cx="0" cy="-9" rx="4.2" ry="6.5" fill="#ffffff" />
        <ellipse cx="8.6" cy="-2.8" rx="4.2" ry="6.5" fill="#ffffff" transform="rotate(72 8.6 -2.8)" />
        <ellipse cx="5.3" cy="7.3" rx="4.2" ry="6.5" fill="#ffffff" transform="rotate(144 5.3 7.3)" />
        <ellipse cx="-5.3" cy="7.3" rx="4.2" ry="6.5" fill="#ffffff" transform="rotate(-144 -5.3 7.3)" />
        <ellipse cx="-8.6" cy="-2.8" rx="4.2" ry="6.5" fill="#ffffff" transform="rotate(-72 -8.6 -2.8)" />
        <circle cx="0" cy="0" r="3.4" fill="#facc15" />
        <circle cx="0" cy="0" r="1.4" fill="#fb7185" />
      </g>

      {/* 迷你客家擂茶陶缽與擂棒（右下角） */}
      <line
        x1="44"
        y1="30"
        x2="51"
        y2="20"
        stroke="#fde68a"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M31 39 H53 C52 47 47.5 51 42 51 C36.5 51 32 47 31 39 Z"
        fill={`url(#${bowlGradId})`}
        stroke="#fef3c7"
        strokeWidth="1.8"
      />
      <ellipse cx="42" cy="39" rx="11" ry="3.2" fill="#86efac" stroke="#fef3c7" strokeWidth="1.4" />

      {/* 飄落桐花光點 */}
      <circle cx="48" cy="14" r="2.1" fill="#fde68a" />
      <circle cx="15" cy="46" r="2.3" fill="#f5d0fe" />
    </svg>
  );
};

const Mandarin4bL06BadgeGraphic: React.FC<{ stageNumber: number; accentColor: string }> = ({
  stageNumber,
  accentColor,
}) => {
  const uid = useId();
  const cupGradId = `${uid}-cup`;
  const bgId = `${uid}-bg`;

  if (stageNumber === 5) {
    // 第 5 關：桐花擂茶傳心金盃
    return (
      <svg viewBox="0 0 48 48" className="w-10 h-10 shrink-0" aria-hidden="true">
        <defs>
          <linearGradient id={cupGradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fde047" />
            <stop offset="100%" stopColor="#d97706" />
          </linearGradient>
        </defs>
        <circle cx="24" cy="24" r="21" fill="#f5f3ff" stroke="#5b21b6" strokeWidth="2.5" />
        <path
          d="M16 14H32V23C32 27.6 28.5 30.8 24 30.8C19.5 30.8 16 27.6 16 23V14Z"
          fill={`url(#${cupGradId})`}
          stroke="#4c1d95"
          strokeWidth="2"
        />
        <path d="M16 16H12C12 20 13.5 22.5 16 23" stroke="#4c1d95" strokeWidth="2" fill="none" />
        <path d="M32 16H36C36 20 34.5 22.5 32 23" stroke="#4c1d95" strokeWidth="2" fill="none" />
        <path d="M24 30.8V35.5M17 35.5H31" stroke="#4c1d95" strokeWidth="2.5" strokeLinecap="round" />
        {/* 杯身迷你桐花花心 */}
        <circle cx="24" cy="21" r="2.8" fill="#ffffff" />
        <circle cx="24" cy="21" r="1.2" fill="#f43f5e" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 48 48" className="w-10 h-10 shrink-0" aria-hidden="true">
      <defs>
        <linearGradient id={bgId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#3b0764" />
          <stop offset="100%" stopColor="#581c87" />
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
        rx="6"
        fill={`url(#${bgId})`}
        stroke={accentColor}
        strokeWidth="2"
      />
      {stageNumber === 1 && (
        <>
          {/* 山林辨字放大鏡與桐葉 */}
          <circle cx="22" cy="22" r="6" fill="none" stroke="#fde68a" strokeWidth="2.2" />
          <line x1="26.5" y1="26.5" x2="32" y2="32" stroke="#fde68a" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="22" cy="22" r="2.2" fill="#86efac" />
        </>
      )}
      {stageNumber === 2 && (
        <>
          {/* 一簇簇油桐花球 */}
          <circle cx="20" cy="24" r="4" fill="#ffffff" />
          <circle cx="28" cy="24" r="4" fill="#ffffff" />
          <circle cx="24" cy="19" r="4.2" fill="#f5f3ff" />
          <circle cx="24" cy="27" r="3.6" fill="#ede9fe" />
          <circle cx="24" cy="23" r="2" fill="#facc15" />
        </>
      )}
      {stageNumber === 3 && (
        <>
          {/* 旋轉起舞的五瓣桐花 */}
          <circle cx="24" cy="17" r="3" fill="#ffffff" />
          <circle cx="30" cy="22" r="3" fill="#ffffff" />
          <circle cx="27.8" cy="29" r="3" fill="#ffffff" />
          <circle cx="20.2" cy="29" r="3" fill="#ffffff" />
          <circle cx="18" cy="22" r="3" fill="#ffffff" />
          <circle cx="24" cy="23.5" r="2.4" fill="#fbbf24" />
        </>
      )}
      {stageNumber === 4 && (
        <>
          {/* 客家擂茶陶缽與木擂棒 */}
          <line x1="26" y1="22" x2="31" y2="14" stroke="#fde68a" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M15 24 H33 C32 30 28.5 33 24 33 C19.5 33 16 30 15 24 Z" fill="#d97706" stroke="#fef3c7" strokeWidth="1.6" />
          <ellipse cx="24" cy="24" rx="9" ry="2.4" fill="#86efac" />
        </>
      )}
    </svg>
  );
};

export interface Mandarin4bL06BadgesProps {
  stages: StageMeta[];
  unlockedMap: Record<string, boolean>;
}

/**
 * 翰林四下國語第 6 課《阿公的祕密》5 枚原創 SVG 榮譽徽章展示櫃（單列五格，適合 1024×768 單屏顯示）
 */
export const Mandarin4bL06Badges: React.FC<Mandarin4bL06BadgesProps> = ({
  stages,
  unlockedMap,
}) => {
  const unlockedCount = stages.filter((s) => unlockedMap[s.id]).length;

  return (
    <section
      aria-label="桐花擂茶故事屋榮譽徽章櫃"
      className="bg-white rounded-2xl border-2 border-violet-200 px-4 py-2.5 space-y-2"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Flower2 className="w-5 h-5 text-violet-700" />
          <h3 className="text-sm font-black text-slate-900">桐花擂茶故事屋榮譽徽章櫃</h3>
        </div>
        <span className="text-xs font-black bg-slate-900 text-violet-200 px-3 py-0.5 rounded-full tabular-nums-mono">
          已解鎖 {unlockedCount} ∕ {stages.length}
        </span>
      </div>

      <div className="grid grid-cols-5 gap-2">
        {stages.map((stage) => {
          const unlocked = Boolean(unlockedMap[stage.id]);
          return (
            <div
              key={stage.badge.id}
              data-testid={`md-4b-l06-badge-slot-${stage.id}`}
              data-unlocked={unlocked ? 'true' : 'false'}
              className={`rounded-xl border-2 px-2.5 py-2 flex items-center gap-2 transition-all ${
                unlocked
                  ? 'bg-violet-50/85 border-violet-400 shadow-xs'
                  : 'bg-slate-50 border-slate-200 opacity-75'
              }`}
            >
              {unlocked ? (
                <Mandarin4bL06BadgeGraphic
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
