import React from 'react';
import { Lock, Zap } from 'lucide-react';
import type { StageMeta } from '../../../types/unit';

import {
  Battery3D,
  GlassBulb3D,
  ScienceCircuitDefs,
  useSvgPrefix,
} from '../../science-shared/ScienceSvgPrimitives';

/** 南一四上自然第 4 單元「球場照明與電路實驗桌」原創精繪 SVG 主標章（紅黑立體電池＋亮黃玻璃燈泡迴路） */
export const CircuitLabEmblemGraphic: React.FC<{ className?: string }> = ({
  className = 'w-12 h-12',
}) => {
  const p = useSvgPrefix('sci4-emb');
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <ScienceCircuitDefs prefix={p} />
      <rect x="4" y="4" width="56" height="56" rx="15" fill={`url(#${p}-darkroom)`} stroke="#60a5fa" strokeWidth="2.8" />
      {/* 迴路導線 */}
      <rect x="13" y="21" width="38" height="27" rx="8" stroke="#38bdf8" strokeWidth="3.2" />
      {/* 上方發亮立體小燈泡 */}
      <circle cx="32" cy="19" r="14" fill={`url(#${p}-glow-normal)`} />
      <circle cx="32" cy="19" r="8.5" fill={`url(#${p}-bulb-normal)`} stroke="#fef9c3" strokeWidth="1.6" />
      <path d="M29.2 21L31.2 16.5L32.8 20L34.8 16.5" stroke="#b45309" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="28" y="26.5" width="8" height="4" rx="1.2" fill={`url(#${p}-screw)`} />
      {/* 下方紅黑立體電池 */}
      <rect x="19" y="41" width="23" height="11" rx="3" fill={`url(#${p}-batt-dark)`} stroke="#94a3b8" strokeWidth="1.3" />
      <rect x="34" y="41.6" width="7.4" height="9.8" rx="1.8" fill={`url(#${p}-batt-red)`} />
      <rect x="42" y="44" width="3.5" height="5" rx="1.2" fill={`url(#${p}-brass)`} />
    </svg>
  );
};

/** 自然 U4 大廳橫幅精繪微景主視覺（球場夜間聚光燈塔 ＋ 發光木紋電路實驗桌） */
export const ScienceUnit04HeroSvg: React.FC<{ className?: string }> = ({
  className = 'w-[280px] xl:w-[340px] h-[86px]',
}) => {
  const p = useSvgPrefix('sci4-hero');
  return (
    <svg viewBox="0 0 340 88" className={className} aria-hidden="true">
      <ScienceCircuitDefs prefix={p} />
      <defs>
        <linearGradient id={`${p}-turf`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#10b981" />
          <stop offset="100%" stopColor="#064e3b" />
        </linearGradient>
        <linearGradient id={`${p}-spot`} x1="0.5" y1="0" x2="0.5" y2="1">
          <stop offset="0%" stopColor="#fef9c3" stopOpacity="0.46" />
          <stop offset="100%" stopColor="#fde047" stopOpacity="0.02" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="336" height="84" rx="16" fill={`url(#${p}-darkroom)`} stroke="#60a5fa" strokeOpacity="0.55" strokeWidth="1.6" />

      {/* 左側：夜間球場雙聚光燈塔 */}
      <polygon points="38,24 10,80 96,80 50,24" fill={`url(#${p}-spot)`} />
      <polygon points="132,24 88,80 172,80 144,24" fill={`url(#${p}-spot)`} />
      <path d="M 8 68 Q 92 54 176 68 V 82 Q 176 84 172 84 H 12 Q 8 84 8 82 Z" fill={`url(#${p}-turf)`} />
      <ellipse cx="92" cy="76" rx="46" ry="7" fill="#fef9c3" fillOpacity="0.22" />
      {/* 雙燈塔桁架與燈盤 */}
      {[42, 138].map((tx) => (
        <g key={tx}>
          <line x1={tx - 5} y1="68" x2={tx - 2} y2="25" stroke="#94a3b8" strokeWidth="2.2" />
          <line x1={tx + 5} y1="68" x2={tx + 2} y2="25" stroke="#94a3b8" strokeWidth="2.2" />
          <line x1={tx - 4} y1="54" x2={tx + 4} y2="44" stroke="#64748b" strokeWidth="1.3" />
          <line x1={tx + 4} y1="54" x2={tx - 4} y2="44" stroke="#64748b" strokeWidth="1.3" />
          <rect x={tx - 15} y="14" width="30" height="12" rx="3.5" fill="#1e293b" stroke="#cbd5e1" strokeWidth="1.3" />
          {[-9, -3, 3, 9].map((dx) => (
            <circle key={dx} cx={tx + dx} cy="20" r="2.2" fill="#fef9c3" className="atlas-glow-pulse" />
          ))}
        </g>
      ))}

      {/* 分隔線 */}
      <line x1="186" y1="14" x2="186" y2="74" stroke="#60a5fa" strokeOpacity="0.3" strokeDasharray="3 4" />

      {/* 右側：迷你發光木紋電路實驗桌 */}
      <rect x="196" y="10" width="134" height="68" rx="11" fill={`url(#${p}-wood-bench)`} stroke="#92400e" strokeWidth="1.4" />
      <path d="M 254 45 H 294 V 38" fill="none" stroke="#f87171" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M 210 53 V 64 H 302 V 45" fill="none" stroke="#60a5fa" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M 254 45 H 294 V 38" fill="none" stroke="#fef08a" strokeWidth="1.4" strokeDasharray="4 5" className="atlas-beam-flow" />
      <Battery3D prefix={p} x={208} y={35} width={44} height={22} fontSize={10} />
      <GlassBulb3D prefix={p} cx={300} cy={31} radius={10} brightness="bright" />
    </svg>
  );
};

const CircuitBadgeGraphic: React.FC<{ stageNumber: number; accentColor: string }> = ({
  stageNumber,
  accentColor,
}) => {
  if (stageNumber === 5) {
    // 首席電機師金盃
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
        <polygon points="25,15 20,22 24,22 23,27 28,20 24,20" fill="#FEF9C3" />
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
          <circle cx="24" cy="21" r="6" fill="#FDE047" />
          <rect x="21" y="27" width="6" height="4" rx="1" fill="#94A3B8" />
          <path d="M14 31H21M27 31H34" stroke="#60A5FA" strokeWidth="2.2" strokeLinecap="round" />
        </>
      )}
      {stageNumber === 2 && (
        <>
          <line x1="13" y1="24" x2="19" y2="24" stroke="#F87171" strokeWidth="2.5" />
          <rect x="19" y="20" width="10" height="8" rx="2" fill="#38BDF8" />
          <line x1="29" y1="24" x2="35" y2="24" stroke="#60A5FA" strokeWidth="2.5" />
        </>
      )}
      {stageNumber === 3 && (
        <>
          <circle cx="19" cy="19" r="4" fill="#FDE047" />
          <circle cx="29" cy="19" r="4" fill="#FDE047" />
          <path d="M15 29H33M19 23V29M29 23V29" stroke="#818CF8" strokeWidth="2.2" />
        </>
      )}
      {stageNumber === 4 && (
        <>
          <rect x="18" y="16" width="12" height="17" rx="2.5" fill="#10B981" stroke="#A7F3D0" strokeWidth="1.5" />
          <rect x="21" y="13" width="6" height="3" rx="1" fill="#A7F3D0" />
          <path d="M24 20V28M21 24H27" stroke="#064E3B" strokeWidth="2" strokeLinecap="round" />
        </>
      )}
    </svg>
  );
};

export interface CircuitBadgesProps {
  stages: StageMeta[];
  unlockedMap: Record<string, boolean>;
}

/**
 * 自然第 4 單元 5 枚電路榮譽徽章展示櫃（單列五格，適合 1024×768 單屏顯示）
 */
export const CircuitBadges: React.FC<CircuitBadgesProps> = ({ stages, unlockedMap }) => {
  const unlockedCount = stages.filter((s) => unlockedMap[s.id]).length;

  return (
    <section
      aria-label="配電室榮譽徽章櫃"
      className="bg-white rounded-2xl border-2 border-slate-200 px-4 py-2.5 space-y-2"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Zap className="w-5 h-5 text-blue-600" />
          <h3 className="text-sm font-black text-slate-900">配電室榮譽徽章櫃</h3>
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
              data-testid={`sci4-badge-slot-${stage.id}`}
              data-unlocked={unlocked ? 'true' : 'false'}
              className={`rounded-xl border-2 px-2.5 py-2 flex items-center gap-2 transition-all ${
                unlocked
                  ? 'bg-blue-50/75 border-blue-300 shadow-xs'
                  : 'bg-slate-50 border-slate-200 opacity-75'
              }`}
            >
              {unlocked ? (
                <CircuitBadgeGraphic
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
