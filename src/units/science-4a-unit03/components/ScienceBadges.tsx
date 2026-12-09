import React from 'react';
import { Lock, Sun } from 'lucide-react';
import type { StageMeta } from '../../../types/unit';

import {
  Flashlight3D,
  ScienceCircuitDefs,
  SolarPanel3D,
  SunOrb3D,
  useSvgPrefix,
} from '../../science-shared/ScienceSvgPrimitives';

/** 南一四上自然第 3 單元「光束神殿與太陽能賽道」原創精繪 SVG 主標章（琥珀金光束＋青綠稜鏡太陽） */
export const LightTempleEmblemGraphic: React.FC<{ className?: string }> = ({
  className = 'w-12 h-12',
}) => {
  const p = useSvgPrefix('sci3-emb');
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`${p}-bg`} cx="30%" cy="28%" r="78%">
          <stop offset="0%" stopColor="#1e3a5f" />
          <stop offset="65%" stopColor="#0f172a" />
          <stop offset="100%" stopColor="#082f49" />
        </radialGradient>
        <radialGradient id={`${p}-sun`} cx="35%" cy="35%" r="68%">
          <stop offset="0%" stopColor="#fef9c3" />
          <stop offset="55%" stopColor="#fbbf24" />
          <stop offset="100%" stopColor="#d97706" />
        </radialGradient>
        <linearGradient id={`${p}-crys`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#e0f2fe" />
          <stop offset="50%" stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#0284c7" />
        </linearGradient>
      </defs>
      <rect x="4" y="4" width="56" height="56" rx="15" fill={`url(#${p}-bg)`} stroke="#2dd4bf" strokeWidth="2.8" />
      <circle cx="21" cy="21" r="13" fill="#fde047" fillOpacity="0.22" />
      <circle cx="21" cy="21" r="8" fill={`url(#${p}-sun)`} stroke="#fef08a" strokeWidth="1.6" />
      {/* 雙層發光反射光束 */}
      <path d="M26 26L41 42L50 20" stroke="#fef08a" strokeWidth="6" strokeOpacity="0.32" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M26 26L41 42L50 20" stroke="#fde047" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
      {/* 45 度立體反光平面鏡 */}
      <line x1="34" y1="49" x2="49" y2="36" stroke="#0f766e" strokeWidth="6.2" strokeLinecap="round" />
      <line x1="33" y1="47.5" x2="48" y2="34.5" stroke="#99f6e4" strokeWidth="3.2" strokeLinecap="round" />
      {/* 目標多面能量水晶 */}
      <circle cx="50" cy="19" r="9" fill="#38bdf8" fillOpacity="0.28" />
      <polygon points="50,11 56,19 50,27 44,19" fill={`url(#${p}-crys)`} stroke="#f0f9ff" strokeWidth="1.4" />
      <polygon points="50,14 53,19 50,24 47,19" fill="#ffffff" fillOpacity="0.6" />
    </svg>
  );
};

/** 自然 U3 大廳橫幅精繪微景主視覺（手電筒折射神殿水晶 ＋ 太陽能晶格板與風機） */
export const ScienceUnit03HeroSvg: React.FC<{ className?: string }> = ({
  className = 'w-[280px] xl:w-[340px] h-[86px]',
}) => {
  const p = useSvgPrefix('sci3-hero');
  return (
    <svg viewBox="0 0 340 88" className={className} aria-hidden="true">
      <ScienceCircuitDefs prefix={p} />
      <defs>
        <linearGradient id={`${p}-frame`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#0f2544" />
          <stop offset="56%" stopColor="#132c4e" />
          <stop offset="100%" stopColor="#0f3d3e" />
        </linearGradient>
        <linearGradient id={`${p}-mirror`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ecfeff" />
          <stop offset="50%" stopColor="#5eead4" />
          <stop offset="100%" stopColor="#0d9488" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="336" height="84" rx="16" fill={`url(#${p}-frame)`} stroke="#2dd4bf" strokeOpacity="0.55" strokeWidth="1.6" />
      {/* 左側：光學反射微景 */}
      <polygon points="56,42 132,58 132,70 56,56" fill={`url(#${p}-beam-cone)`} />
      <polyline
        points="54,49 128,63 166,24"
        fill="none"
        stroke="#fef08a"
        strokeWidth="7.5"
        strokeOpacity="0.28"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <polyline
        points="54,49 128,63 166,24"
        fill="none"
        stroke="#fde047"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <polyline
        points="54,49 128,63 166,24"
        fill="none"
        stroke="#ffffff"
        strokeWidth="1.4"
        strokeDasharray="6 6"
        className="atlas-beam-flow"
      />
      <Flashlight3D prefix={p} x={38} y={46} angleDeg={11} scale={0.78} isLit />
      {/* 立體斜鏡 */}
      <g transform="translate(128, 63) rotate(-32)">
        <rect x="-18" y="-2" width="36" height="5" rx="2.5" fill="#92400e" />
        <rect x="-18" y="-5" width="36" height="4" rx="2" fill={`url(#${p}-mirror)`} stroke="#f0fdfa" strokeWidth="0.8" />
      </g>
      {/* 發光能量水晶 */}
      <g transform="translate(166, 24)">
        <circle cx="0" cy="0" r="14" fill="#38bdf8" fillOpacity="0.32" className="sci-crystal-halo" />
        <polygon points="0,-11 9,0 0,11 -9,0" fill="#7dd3fc" stroke="#fef9c3" strokeWidth="1.5" />
        <polygon points="0,-6 4.5,0 0,6 -4.5,0" fill="#ffffff" fillOpacity="0.85" />
      </g>

      {/* 分隔柔光線 */}
      <line x1="196" y1="14" x2="196" y2="74" stroke="#5eead4" strokeOpacity="0.28" strokeDasharray="3 4" />

      {/* 右側：太陽能晶格板與風機微景 */}
      <path d="M 206 76 Q 266 56 330 76 L 330 82 Q 330 84 326 84 H 206 Z" fill="#065f46" fillOpacity="0.65" />
      <SunOrb3D prefix={p} cx={228} cy={27} radius={11} />
      <line x1="238" y1="36" x2="258" y2="52" stroke="#fde047" strokeWidth="2" strokeDasharray="4 4" className="atlas-beam-flow" />
      <line x1="264" y1="62" x2="264" y2="76" stroke="#cbd5e1" strokeWidth="3" strokeLinecap="round" />
      <g transform="translate(264, 57) rotate(-18)">
        <SolarPanel3D prefix={p} width={44} height={18} energized />
      </g>
      {/* 風機剪影 */}
      <polygon points="304,76 307,38 309,38 312,76" fill="#e2e8f0" />
      <g fill="#f8fafc" stroke="#2dd4bf" strokeWidth="0.8">
        <path d="M 308 38 L 294 23 Q 298 20 308 34 Z" />
        <path d="M 308 38 L 328 34 Q 328 39 311 40 Z" />
        <path d="M 308 38 L 301 58 Q 297 56 306 40 Z" />
      </g>
      <circle cx="308" cy="38" r="2.8" fill="#0d9488" />
    </svg>
  );
};

const ScienceBadgeGraphic: React.FC<{ stageNumber: number; accentColor: string }> = ({
  stageNumber,
  accentColor,
}) => {
  if (stageNumber === 5) {
    // 首席科學家金盃
    return (
      <svg viewBox="0 0 48 48" className="w-10 h-10 shrink-0" aria-hidden="true">
        <circle cx="24" cy="24" r="21" fill="#FEF3C7" stroke="#D97706" strokeWidth="2.5" />
        <path
          d="M16 13H32V22C32 26.8 28.5 30 24 30C19.5 30 16 26.8 16 22V13Z"
          fill="#F59E0B"
          stroke="#92400E"
          strokeWidth="2"
        />
        <path d="M16 15H12C12 19.5 13.5 22 16 22.5" stroke="#92400E" strokeWidth="2" fill="none" />
        <path d="M32 15H36C36 19.5 34.5 22 32 22.5" stroke="#92400E" strokeWidth="2" fill="none" />
        <path d="M24 30V35M17 35H31" stroke="#92400E" strokeWidth="2.5" strokeLinecap="round" />
        <polygon points="24,16 26,20 30,20 27,22.5 28,26.5 24,24 20,26.5 21,22.5 18,20 22,20" fill="#FEF9C3" />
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
      <rect x="10" y="10" width="28" height="28" rx="6" fill="#0F172A" stroke={accentColor} strokeWidth="2" />
      {stageNumber === 1 && (
        <>
          <circle cx="17" cy="17" r="4" fill="#FBBF24" />
          <line x1="20" y1="20" x2="34" y2="33" stroke="#FDE047" strokeWidth="2" strokeDasharray="2 2" />
          <rect x="23" y="23" width="4" height="10" rx="1" fill="#F8FAFC" />
          <line x1="27" y1="33" x2="35" y2="33" stroke="#94A3B8" strokeWidth="3.5" strokeLinecap="round" />
        </>
      )}
      {stageNumber === 2 && (
        <>
          <path d="M13 28H25V16" stroke="#FDE047" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          <line x1="21" y1="32" x2="29" y2="24" stroke="#2DD4BF" strokeWidth="3.5" strokeLinecap="round" />
          <polygon points="25,13 28,16 25,19 22,16" fill="#38BDF8" />
        </>
      )}
      {stageNumber === 3 && (
        <>
          <circle cx="24" cy="16" r="4" fill="#FBBF24" />
          <rect x="14" y="24" width="20" height="7" rx="2" fill="#0284C7" stroke="#7DD3FC" strokeWidth="1.5" />
          <line x1="20" y1="24" x2="20" y2="31" stroke="#7DD3FC" strokeWidth="1.2" />
          <line x1="28" y1="24" x2="28" y2="31" stroke="#7DD3FC" strokeWidth="1.2" />
        </>
      )}
      {stageNumber === 4 && (
        <>
          <path d="M24 33V20" stroke="#CBD5E1" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M24 20L17 15M24 20L31 16M24 20L24 12" stroke="#34D399" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="24" cy="20" r="2.2" fill="#F8FAFC" />
        </>
      )}
    </svg>
  );
};

export interface ScienceBadgesProps {
  stages: StageMeta[];
  unlockedMap: Record<string, boolean>;
}

/**
 * 自然第 3 單元 5 枚自然科學榮譽徽章展示櫃（單列五格，適合 1024×768 單屏顯示）
 */
export const ScienceBadges: React.FC<ScienceBadgesProps> = ({ stages, unlockedMap }) => {
  const unlockedCount = stages.filter((s) => unlockedMap[s.id]).length;

  return (
    <section
      aria-label="光能基地榮譽徽章櫃"
      className="bg-white rounded-2xl border-2 border-slate-200 px-4 py-2.5 space-y-2"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sun className="w-5 h-5 text-teal-600" />
          <h3 className="text-sm font-black text-slate-900">光能基地榮譽徽章櫃</h3>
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
              data-testid={`sci3-badge-slot-${stage.id}`}
              data-unlocked={unlocked ? 'true' : 'false'}
              className={`rounded-xl border-2 px-2.5 py-2 flex items-center gap-2 transition-all ${
                unlocked
                  ? 'bg-teal-50/75 border-teal-300 shadow-xs'
                  : 'bg-slate-50 border-slate-200 opacity-75'
              }`}
            >
              {unlocked ? (
                <ScienceBadgeGraphic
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
