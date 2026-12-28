import React, { useId } from 'react';
import { Globe2, Lock } from 'lucide-react';
import type { StageMeta } from '../../../types/unit';

/**
 * 翰林四下國語第 5 課《快樂兒童日》原創 SVG 主標章
 * 視覺元素：藍天金陽、迎風飄揚的紅金鯉魚旗與多元彩帶弧線（零 <title> tooltip、defs ID 以 useId() 隔離）
 */
export const ChildrensDayEmblemGraphic: React.FC<{ className?: string }> = ({
  className = 'w-12 h-12',
}) => {
  const uid = useId().replace(/:/g, '');
  const bgId = `l05-emblem-bg-${uid}`;
  const carpId = `l05-emblem-carp-${uid}`;

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={bgId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#881337" />
          <stop offset="100%" stopColor="#e11d48" />
        </linearGradient>
        <linearGradient id={carpId} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#fb7185" />
          <stop offset="100%" stopColor="#fde047" />
        </linearGradient>
      </defs>
      <rect x="4" y="4" width="56" height="56" rx="15" fill={`url(#${bgId})`} stroke="#fda4af" strokeWidth="3" />
      {/* 旗竿與頂端金球風車 */}
      <line x1="17" y1="13" x2="17" y2="52" stroke="#fef3c7" strokeWidth="3" strokeLinecap="round" />
      <circle cx="17" cy="13" r="3.4" fill="#fde047" />
      {/* 上方紅金鯉魚旗 */}
      <path
        d="M20 20 Q34 14 48 19 L44 25 L49 30 Q34 31 20 27 Z"
        fill={`url(#${carpId})`}
        stroke="#fff1f2"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <circle cx="25" cy="23" r="2" fill="#1e293b" />
      <circle cx="25.6" cy="22.4" r="0.7" fill="#ffffff" />
      {/* 下方蔚藍小鯉魚旗 */}
      <path
        d="M20 35 Q32 31 44 35 L41 39.5 L45 43.5 Q32 44 20 40.5 Z"
        fill="#38bdf8"
        stroke="#e0f2fe"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <circle cx="24.5" cy="37.8" r="1.7" fill="#0f172a" />
      {/* 慶典星點與彩帶 */}
      <circle cx="48" cy="12" r="2.2" fill="#fef08a" />
      <circle cx="51" cy="48" r="2.5" fill="#fbcfe8" />
      <path d="M25 50 Q36 46 47 51" stroke="#fde68a" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
};

const Mandarin4bL05BadgeGraphic: React.FC<{ stageNumber: number; accentColor: string }> = ({
  stageNumber,
  accentColor,
}) => {
  const uid = useId().replace(/:/g, '');
  const cupGradId = `l05-cup-${stageNumber}-${uid}`;

  if (stageNumber === 5) {
    // 第 5 關：世界兒童日和平金盃
    return (
      <svg viewBox="0 0 48 48" className="w-10 h-10 shrink-0" aria-hidden="true">
        <defs>
          <linearGradient id={cupGradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fde047" />
            <stop offset="100%" stopColor="#f59e0b" />
          </linearGradient>
        </defs>
        <circle cx="24" cy="24" r="21" fill="#ffe4e6" stroke="#9f1239" strokeWidth="2.5" />
        <path
          d="M16 14H32V23C32 27.6 28.5 30.8 24 30.8C19.5 30.8 16 27.6 16 23V14Z"
          fill={`url(#${cupGradId})`}
          stroke="#881337"
          strokeWidth="2"
        />
        <path d="M16 16H12C12 20 13.5 22.5 16 23" stroke="#881337" strokeWidth="2" fill="none" />
        <path d="M32 16H36C36 20 34.5 22.5 32 23" stroke="#881337" strokeWidth="2" fill="none" />
        <path d="M24 30.8V35.5M17 35.5H31" stroke="#881337" strokeWidth="2.5" strokeLinecap="round" />
        {/* 盃身和平星光 */}
        <circle cx="24" cy="21" r="3" fill="#fff1f2" />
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
      <rect x="10" y="10" width="28" height="28" rx="6" fill="#4c0519" stroke={accentColor} strokeWidth="2" />
      {stageNumber === 1 && (
        <>
          {/* 世界字音羅盤 */}
          <circle cx="24" cy="24" r="9.5" fill="none" stroke="#fda4af" strokeWidth="2" />
          <ellipse cx="24" cy="24" rx="4.5" ry="9.5" fill="none" stroke="#fde68a" strokeWidth="1.6" />
          <line x1="14.5" y1="24" x2="33.5" y2="24" stroke="#fde68a" strokeWidth="1.6" />
          <circle cx="24" cy="24" r="2.2" fill="#fde047" />
        </>
      )}
      {stageNumber === 2 && (
        <>
          {/* 鯉魚旗祝福徽記 */}
          <line x1="16" y1="15" x2="16" y2="33" stroke="#fef3c7" strokeWidth="2" strokeLinecap="round" />
          <path d="M18 18 Q26 15 33 18.5 L30.5 22 L33.5 25 Q26 25.5 18 23 Z" fill="#fb7185" stroke="#fff1f2" strokeWidth="1.2" />
          <circle cx="21" cy="20.5" r="1.2" fill="#0f172a" />
          <path d="M18 27 Q25 25 31 27.5 L29.5 30 L31.5 32 Q25 32.5 18 30.5 Z" fill="#38bdf8" />
        </>
      )}
      {stageNumber === 3 && (
        <>
          {/* 世界文化四象限對照盤 */}
          <circle cx="24" cy="24" r="9" fill="#ffe4e6" fillOpacity="0.2" stroke="#fbcfe8" strokeWidth="1.8" />
          <circle cx="20" cy="20" r="3" fill="#fb7185" />
          <circle cx="28" cy="20" r="3" fill="#38bdf8" />
          <circle cx="20" cy="28" r="3" fill="#fde047" />
          <circle cx="28" cy="28" r="3" fill="#34d399" />
        </>
      )}
      {stageNumber === 4 && (
        <>
          {/* 轉折雙向橋與總分總三柱 */}
          <rect x="14" y="15" width="20" height="4" rx="2" fill="#fde68a" />
          <rect x="14" y="22" width="8.5" height="4" rx="2" fill="#fb7185" />
          <rect x="25.5" y="22" width="8.5" height="4" rx="2" fill="#38bdf8" />
          <rect x="14" y="29" width="20" height="4" rx="2" fill="#f472b6" />
        </>
      )}
    </svg>
  );
};

export interface Mandarin4bL05BadgesProps {
  stages: StageMeta[];
  unlockedMap: Record<string, boolean>;
}

/**
 * 翰林四下國語 L5 5 枚原創 SVG 榮譽徽章展示櫃（單列五格，適合 1024×768 單屏顯示）
 */
export const Mandarin4bL05Badges: React.FC<Mandarin4bL05BadgesProps> = ({
  stages,
  unlockedMap,
}) => {
  const unlockedCount = stages.filter((s) => unlockedMap[s.id]).length;

  return (
    <section
      aria-label="世界兒童日博覽館榮譽徽章櫃"
      className="bg-white rounded-2xl border-2 border-rose-200 px-4 py-2.5 space-y-2"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Globe2 className="w-5 h-5 text-rose-700" />
          <h3 className="text-sm font-black text-slate-900">世界兒童日博覽館榮譽徽章櫃</h3>
        </div>
        <span className="text-xs font-black bg-slate-900 text-rose-300 px-3 py-0.5 rounded-full tabular-nums-mono">
          已解鎖 {unlockedCount} ∕ {stages.length}
        </span>
      </div>

      <div className="grid grid-cols-5 gap-2">
        {stages.map((stage) => {
          const unlocked = Boolean(unlockedMap[stage.id]);
          return (
            <div
              key={stage.badge.id}
              data-testid={`md-4b-l05-badge-slot-${stage.id}`}
              data-unlocked={unlocked ? 'true' : 'false'}
              className={`rounded-xl border-2 px-2.5 py-2 flex items-center gap-2 transition-all ${
                unlocked
                  ? 'bg-rose-50/85 border-rose-400 shadow-xs'
                  : 'bg-slate-50 border-slate-200 opacity-75'
              }`}
            >
              {unlocked ? (
                <Mandarin4bL05BadgeGraphic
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
