import React, { useEffect, useId, useRef, useState, type ComponentType } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronRight,
  Droplets,
  Flag,
  Gauge,
  Lock,
  Radar,
  RotateCcw,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { MissionCard } from '../../components/MissionCard';
import { RuleBanner } from '../../components/RuleBanner';
import { StageLayout } from '../../components/StageLayout';
import { BaseStorybookFrame } from '../../components/StorybookFrame';
import { useProgress } from '../../storage/ProgressContext';
import type { StageMeta } from '../../types/unit';
import type { StageProps } from '../math-4a-unit09/stages/Stage1TankFiller';
import { MATH_STORYBOOK_META } from '../math-shared/mathStorybookAssets';
import type { UnitHubProps } from '../registry';
import {
  G4S2_MATH_U5_STAGES,
  generateMathU5Stage1Round,
  generateMathU5Stage2Round,
  generateMathU5Stage3Round,
  generateMathU5Stage4Round,
  generateMathU5Stage5Round,
  getMathU5Stage4MistakeHint,
  type MathU5Stage1Question,
  type MathU5Stage2Question,
  type MathU5Stage3Question,
  type MathU5Stage4Question,
  type MathU5Stage5Question,
  type U5ChoiceOption,
  type U5VisualEffect,
} from './mathU5DecimalMul';

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

/** 視覺後果動畫（支援 prefers-reduced-motion，不使用紅叉） */
const U5MotionStyles: React.FC = () => (
  <style>{`
    @keyframes u5BeakerSurge {
      0% { transform: translateY(0); }
      35% { transform: translateY(-28px); }
      65% { transform: translateY(-16px); }
      100% { transform: translateY(0); }
    }
    @keyframes u5SplashPop {
      0% { opacity: 0; transform: translateY(8px) scale(0.7); }
      35% { opacity: 1; transform: translateY(-8px) scale(1.1); }
      100% { opacity: 0; transform: translateY(4px) scale(0.85); }
    }
    @keyframes u5NeedleSweep {
      0% { transform: rotate(-48deg); }
      45% { transform: rotate(36deg); }
      75% { transform: rotate(8deg); }
      100% { transform: rotate(18deg); }
    }
    @keyframes u5NeedleOver {
      0% { transform: rotate(-20deg); }
      40% { transform: rotate(78deg); }
      70% { transform: rotate(52deg); }
      100% { transform: rotate(10deg); }
    }
    @keyframes u5PlaceGlow {
      0%, 100% { opacity: 0.78; transform: scale(1); }
      50% { opacity: 1; transform: scale(1.06); }
    }
    @keyframes u5TickFlash {
      0%, 100% { opacity: 0.35; transform: scale(0.88); }
      50% { opacity: 1; transform: scale(1.24); }
    }
    .u5-beaker-surge {
      animation: u5BeakerSurge 900ms cubic-bezier(0.22, 1, 0.36, 1);
    }
    .u5-splash-pop {
      transform-box: fill-box;
      transform-origin: center;
      animation: u5SplashPop 900ms ease-out forwards;
    }
    .u5-needle-sweep {
      transform-origin: 130px 124px;
      animation: u5NeedleSweep 950ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }
    .u5-needle-over {
      transform-origin: 130px 124px;
      animation: u5NeedleOver 850ms ease-in-out forwards;
    }
    .u5-place-glow {
      animation: u5PlaceGlow 1.1s ease-in-out infinite;
    }
    .u5-tick-flash {
      transform-box: fill-box;
      transform-origin: center;
      animation: u5TickFlash 1.2s ease-in-out infinite;
    }
    @media (prefers-reduced-motion: reduce) {
      .u5-beaker-surge,
      .u5-splash-pop,
      .u5-needle-sweep,
      .u5-needle-over,
      .u5-place-glow,
      .u5-tick-flash {
        animation: none;
      }
    }
  `}</style>
);

// ======================== 原創 SVG 標章與封面圖 ========================

/** U5《小數乘法》主視覺方形標章（量杯刻度＋F1 油耗指針＋小數點核心） */
export const MathU5EmblemSvg: React.FC<{ className?: string }> = ({
  className = 'w-12 h-12',
}) => {
  const uid = useId();
  const bgGradId = `${uid}-emblem-bg`;
  const liqGradId = `${uid}-emblem-liq`;

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={bgGradId} x1="6" y1="6" x2="58" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0C4A6E" />
          <stop offset="100%" stopColor="#0369A1" />
        </linearGradient>
        <linearGradient id={liqGradId} x1="20" y1="30" x2="44" y2="52" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="100%" stopColor="#0284C7" />
        </linearGradient>
      </defs>
      <rect
        x="5"
        y="5"
        width="54"
        height="54"
        rx="14"
        fill={`url(#${bgGradId})`}
        stroke="#38BDF8"
        strokeWidth="2.8"
      />
      {/* 量杯輪廓 */}
      <path
        d="M17 17H43L40 48C39.8 50.2 38 52 35.8 52H24.2C22 52 20.2 50.2 20 48L17 17Z"
        fill="#0F172A"
        stroke="#7DD3FC"
        strokeWidth="2.2"
      />
      {/* 運動飲料液面 */}
      <path
        d="M19.5 32H40.5L38.6 48C38.4 49.4 37.2 50.4 35.8 50.4H24.2C22.8 50.4 21.6 49.4 21.4 48L19.5 32Z"
        fill={`url(#${liqGradId})`}
      />
      {/* 量杯刻度線 */}
      <path d="M23 24H30M23 30H28M24 38H30" stroke="#E0F2FE" strokeWidth="2" strokeLinecap="round" />
      {/* 右上 F1 精準小數點徽記 */}
      <circle cx="46" cy="21" r="10" fill="#F59E0B" stroke="#FEF3C7" strokeWidth="2" />
      <circle cx="46" cy="21" r="3.4" fill="#0F172A" />
    </svg>
  );
};

/** U5《小數乘法》16∶9 封面插圖（棒球場補給站量杯＋F1 油耗儀表＋小數數線） */
export const MathU5CoverSvg: React.FC<{ className?: string }> = ({
  className = 'w-full h-full',
}) => {
  const uid = useId();
  const skyGradId = `${uid}-cover-sky`;
  const drinkGradId = `${uid}-cover-drink`;
  const gaugeGradId = `${uid}-cover-gauge`;

  return (
    <svg
      viewBox="0 0 320 180"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={skyGradId} x1="0" y1="0" x2="320" y2="180" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#082F49" />
          <stop offset="55%" stopColor="#0C4A6E" />
          <stop offset="100%" stopColor="#0F172A" />
        </linearGradient>
        <linearGradient id={drinkGradId} x1="50" y1="68" x2="50" y2="132" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="100%" stopColor="#0284C7" />
        </linearGradient>
        <linearGradient id={gaugeGradId} x1="175" y1="44" x2="290" y2="112" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#34D399" />
          <stop offset="65%" stopColor="#FBBF24" />
          <stop offset="100%" stopColor="#FB7185" />
        </linearGradient>
      </defs>

      <rect width="320" height="180" fill={`url(#${skyGradId})`} />

      {/* 背景賽道弧線裝飾 */}
      <path d="M0 144 Q160 124 320 144 L320 180 L0 180 Z" fill="#0F172A" opacity="0.85" />
      <path d="M18 158 H302" stroke="#38BDF8" strokeWidth="2.5" strokeLinecap="round" />
      {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((idx) => {
        const x = 32 + idx * 25.6;
        const isMajor = idx === 0 || idx === 5 || idx === 10;
        return (
          <line
            key={idx}
            x1={x}
            y1={isMajor ? 149 : 153}
            x2={x}
            y2={isMajor ? 167 : 163}
            stroke={isMajor ? '#FDE047' : '#7DD3FC'}
            strokeWidth={isMajor ? 2.6 : 1.5}
            strokeLinecap="round"
          />
        );
      })}

      {/* 左側：棒球場運動飲料量杯 */}
      <g>
        <rect x="24" y="24" width="110" height="114" rx="16" fill="#0F172A" stroke="#38BDF8" strokeWidth="2" />
        <path
          d="M46 44 H112 L106 118 C105.5 123 101 127 96 127 H62 C57 127 52.5 123 52 118 L46 44 Z"
          fill="#1E293B"
          stroke="#BAE6FD"
          strokeWidth="2.4"
        />
        <path
          d="M50 74 H108 L104 117 C103.6 120.5 100.4 123.5 96.6 123.5 H61.4 C57.6 123.5 54.4 120.5 54 117 L50 74 Z"
          fill={`url(#${drinkGradId})`}
        />
        <path d="M56 58 H70 M57 74 H74 M58 90 H70 M59 106 H74" stroke="#E0F2FE" strokeWidth="2" strokeLinecap="round" />
        {/* 小棒球圖標 */}
        <circle cx="109" cy="43" r="11" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.5" />
        <path d="M103 36 C106 40 106 46 103 50 M115 36 C112 40 112 46 115 50" stroke="#EF4444" strokeWidth="1.4" />
        <text x="79" y="106" textAnchor="middle" fill="#FFFFFF" fontSize="14" fontWeight="900">
          1.5 × 4
        </text>
      </g>

      {/* 右側：F1 精準油耗表盤 */}
      <g>
        <rect x="152" y="24" width="144" height="114" rx="16" fill="#0F172A" stroke="#34D399" strokeWidth="2" />
        <path
          d="M178 106 A48 48 0 0 1 270 106"
          stroke="#1E293B"
          strokeWidth="12"
          strokeLinecap="round"
        />
        <path
          d="M178 106 A48 48 0 0 1 270 106"
          stroke={`url(#${gaugeGradId})`}
          strokeWidth="9"
          strokeLinecap="round"
        />
        {/* 指針 */}
        <line x1="224" y1="106" x2="252" y2="74" stroke="#FDE047" strokeWidth="4" strokeLinecap="round" />
        <circle cx="224" cy="106" r="7" fill="#38BDF8" stroke="#F8FAFC" strokeWidth="2" />
        {/* 數位顯示窗 */}
        <rect x="176" y="114" width="96" height="18" rx="6" fill="#082F49" stroke="#0284C7" strokeWidth="1.4" />
        <text x="224" y="127" textAnchor="middle" fill="#7DD3FC" fontSize="11.5" fontWeight="900">
          0.08 × 6 = 0.48
        </text>
      </g>
    </svg>
  );
};

// ======================== 視覺後果與情境輔具元件 ========================

const PlaceValueHintBoard: React.FC<{
  scale: 10 | 100;
  emphasizeLeadingZero?: boolean;
  active?: boolean;
}> = ({ scale, emphasizeLeadingZero = false, active = false }) => {
  const columns =
    scale === 100
      ? [
          { key: 'tens', label: '十位', sub: '10', highlight: false },
          { key: 'ones', label: '個位', sub: '1', highlight: emphasizeLeadingZero },
          { key: 'dot', label: '・', sub: '小數點', highlight: true },
          { key: 'tenths', label: '十分位', sub: '0.1', highlight: true },
          { key: 'hundredths', label: '百分位', sub: '0.01', highlight: true },
        ]
      : [
          { key: 'tens', label: '十位', sub: '10', highlight: false },
          { key: 'ones', label: '個位', sub: '1', highlight: emphasizeLeadingZero },
          { key: 'dot', label: '・', sub: '小數點', highlight: true },
          { key: 'tenths', label: '十分位', sub: '0.1', highlight: true },
        ];

  return (
    <div
      data-testid="u5-place-value-board"
      className={`rounded-2xl border-2 px-3 py-2 transition-all ${
        active
          ? 'bg-amber-50 border-amber-400 shadow-xs'
          : 'bg-slate-50 border-slate-200'
      }`}
    >
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-xs font-black text-slate-700">位值對齊指示燈</span>
        {active && (
          <span className="text-[11px] font-black text-amber-800 bg-amber-200/80 px-2 py-0.5 rounded-full">
            {emphasizeLeadingZero ? '個位不足要補 0！' : '點對齊再看位數'}
          </span>
        )}
      </div>
      <div className="flex items-stretch justify-center gap-1.5">
        {columns.map((col) => {
          if (col.key === 'dot') {
            return (
              <div
                key={col.key}
                className="w-7 flex flex-col items-center justify-center rounded-xl bg-slate-900 text-amber-300 font-black py-1"
              >
                <span className="text-xl leading-none">.</span>
                <span className="text-[10px] font-bold text-amber-200 mt-0.5">點</span>
              </div>
            );
          }
          const lit = active && col.highlight;
          return (
            <div
              key={col.key}
              className={`flex-1 rounded-xl border-2 px-1.5 py-1.5 text-center ${
                lit
                  ? 'bg-amber-200/90 border-amber-500 text-slate-950 u5-place-glow'
                  : 'bg-white border-slate-200 text-slate-700'
              }`}
            >
              <div className="text-xs font-black">{col.label}</div>
              <div className="text-[11px] font-bold text-slate-500 tabular-nums-mono">{col.sub}</div>
              {lit && col.key === 'ones' && emphasizeLeadingZero && (
                <div className="mt-0.5 text-xs font-black text-amber-900 bg-white/80 rounded-md px-1">
                  補 0
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

const DotBeforeTrimBanner: React.FC<{ decimalPlaces: 1 | 2 }> = ({ decimalPlaces }) => (
  <div
    data-testid="u5-dot-then-trim-visual"
    className="rounded-2xl border-2 border-amber-400 bg-amber-50 px-3 py-2 space-y-1 animate-pack-pop"
  >
    <div className="text-xs font-black text-amber-900">
      順序口訣動畫：先點小數點 → 再畫掉末尾 0
    </div>
    <div className="flex items-center justify-between gap-2 text-xs font-extrabold">
      <div className="flex-1 rounded-xl bg-white border border-amber-300 px-2.5 py-1.5 text-slate-900">
        <span className="text-amber-700">① 先點點：</span>
        從右邊數 {decimalPlaces} 位點上小數點
      </div>
      <ArrowRight className="w-4 h-4 text-amber-700 shrink-0" />
      <div className="flex-1 rounded-xl bg-white border border-emerald-300 px-2.5 py-1.5 text-slate-900">
        <span className="text-emerald-700">② 再畫 0：</span>
        最後才收掉末尾多餘的 0
      </div>
    </div>
  </div>
);

/** S1 運動飲料量杯 SVG（答錯忘記點小數點時觸發液面衝出杯口再回落） */
const SportsDrinkBeakerSvg: React.FC<{
  multiplicandText: string;
  multiplier: number;
  unitLabel: string;
  containerLabel: string;
  effect: U5VisualEffect | null;
  effectTick: number;
  solved: boolean;
}> = ({
  multiplicandText,
  multiplier,
  unitLabel,
  containerLabel,
  effect,
  effectTick,
  solved,
}) => {
  const uid = useId();
  const clipId = `${uid}-beaker-clip`;
  const liqId = `${uid}-beaker-liq`;
  const isOverflow = effect === 'beaker_overflow';

  return (
    <div className="flex flex-col items-center justify-center">
      <svg
        key={isOverflow ? `overflow-${effectTick}` : 'steady'}
        viewBox="0 0 260 175"
        className="w-full max-w-[260px] h-auto max-h-[168px]"
        aria-hidden="true"
      >
        <defs>
          <clipPath id={clipId}>
            <path d="M58 34 H158 L150 144 C149.4 150 144.4 154 138.4 154 H77.6 C71.6 154 66.6 150 66 144 L58 34 Z" />
          </clipPath>
          <linearGradient id={liqId} x1="60" y1="60" x2="150" y2="155" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={solved ? '#34D399' : isOverflow ? '#F59E0B' : '#38BDF8'} />
            <stop offset="100%" stopColor={solved ? '#059669' : isOverflow ? '#D97706' : '#0284C7'} />
          </linearGradient>
        </defs>

        {/* 溢出的水花（僅於忘記點小數點時短暫衝出杯口再回落） */}
        {isOverflow && (
          <g className="u5-splash-pop">
            <circle cx="78" cy="18" r="6" fill="#F59E0B" />
            <circle cx="108" cy="12" r="8" fill="#FBBF24" />
            <circle cx="136" cy="19" r="5.5" fill="#F59E0B" />
            <path d="M62 32 Q108 8 154 32" stroke="#F59E0B" strokeWidth="5" strokeLinecap="round" fill="none" />
          </g>
        )}

        {/* 量杯玻璃體 */}
        <path
          d="M52 34 H164 L158 42 L150 144 C149.4 150 144.4 154 138.4 154 H77.6 C71.6 154 66.6 150 66 144 L58 42 Z"
          fill="#F8FAFC"
          stroke="#0F172A"
          strokeWidth="3"
        />

        {/* 飲料液體 */}
        <g clipPath={`url(#${clipId})`}>
          <rect
            x="52"
            y={solved ? 54 : 78}
            width="112"
            height="110"
            fill={`url(#${liqId})`}
            className={isOverflow ? 'u5-beaker-surge' : 'transition-all duration-500'}
          />
          <ellipse
            cx="108"
            cy={solved ? 54 : 78}
            rx="48"
            ry="6"
            fill={solved ? '#6EE7B7' : isOverflow ? '#FDE68A' : '#7DD3FC'}
            className={isOverflow ? 'u5-beaker-surge' : 'transition-all duration-500'}
          />
        </g>

        {/* 量杯清晰刻度 */}
        {[52, 72, 92, 112, 132].map((y, idx) => (
          <g key={y}>
            <line
              x1="67"
              y1={y}
              x2={idx % 2 === 0 ? '88' : '80'}
              y2={y}
              stroke="#0F172A"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </g>
        ))}

        {/* 右側倍數補給標籤 */}
        <rect x="172" y="42" width="80" height="44" rx="12" fill="#0F172A" />
        <text x="212" y="61" textAnchor="middle" fill="#7DD3FC" fontSize="12" fontWeight="800">
          每{containerLabel}容量
        </text>
        <text x="212" y="79" textAnchor="middle" fill="#FFFFFF" fontSize="16" fontWeight="900">
          {multiplicandText} {unitLabel}
        </text>

        <rect x="172" y="96" width="80" height="44" rx="12" fill="#0284C7" />
        <text x="212" y="115" textAnchor="middle" fill="#E0F2FE" fontSize="12" fontWeight="800">
          領取份數
        </text>
        <text x="212" y="133" textAnchor="middle" fill="#FFFFFF" fontSize="17" fontWeight="900">
          × {multiplier} {containerLabel}
        </text>
      </svg>
    </div>
  );
};

/** S2 F1 精準油耗儀 SVG（針頭反應忘記點小數點爆表或先標點再收尾零） */
const FuelGaugeSvg: React.FC<{
  multiplicandText: string;
  multiplier: number;
  unitLabel: string;
  effect: U5VisualEffect | null;
  effectTick: number;
  solved: boolean;
}> = ({ multiplicandText, multiplier, unitLabel, effect, effectTick, solved }) => {
  const uid = useId();
  const arcId = `${uid}-fuel-arc`;
  const isTrim = effect === 'gauge_dot_then_trim';
  const isOverflow = effect === 'beaker_overflow';

  const needleClass = isOverflow
    ? 'u5-needle-over'
    : isTrim
      ? 'u5-needle-sweep'
      : '';
  const staticRotate = solved ? 22 : -18;

  return (
    <div className="flex flex-col items-center justify-center">
      <svg
        key={effect ? `${effect}-${effectTick}` : 'idle'}
        viewBox="0 0 260 150"
        className="w-full max-w-[260px] h-auto max-h-[146px]"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={arcId} x1="40" y1="124" x2="220" y2="124" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="55%" stopColor="#34D399" />
            <stop offset="85%" stopColor="#FBBF24" />
            <stop offset="100%" stopColor="#F97316" />
          </linearGradient>
        </defs>

        <rect x="8" y="8" width="244" height="134" rx="20" fill="#0F172A" stroke="#38BDF8" strokeWidth="2.5" />

        {/* 表盤刻度弧 */}
        <path
          d="M46 124 A84 84 0 0 1 214 124"
          stroke="#1E293B"
          strokeWidth="16"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M46 124 A84 84 0 0 1 214 124"
          stroke={`url(#${arcId})`}
          strokeWidth="11"
          strokeLinecap="round"
          fill="none"
        />

        {/* 小數位標記徽點 */}
        <circle cx="130" cy="40" r="6" fill={isTrim ? '#FDE047' : '#38BDF8'} />
        <text x="130" y="28" textAnchor="middle" fill="#BAE6FD" fontSize="11" fontWeight="900">
          {isOverflow ? '讀數超標！檢查看小數點' : isTrim ? '先標小數點 → 再收尾零' : 'F1 精準油耗儀'}
        </text>

        {/* 指針 */}
        <g
          className={needleClass}
          style={needleClass ? undefined : { transformOrigin: '130px 124px', transform: `rotate(${staticRotate}deg)` }}
        >
          <line x1="130" y1="124" x2="130" y2="54" stroke="#FDE047" strokeWidth="4.5" strokeLinecap="round" />
        </g>
        <circle cx="130" cy="124" r="9" fill="#0284C7" stroke="#F8FAFC" strokeWidth="2.5" />

        {/* 底部算式燈窗 */}
        <rect x="34" y="102" width="192" height="28" rx="8" fill="#082F49" stroke="#0284C7" strokeWidth="1.5" />
        <text x="130" y="121" textAnchor="middle" fill="#FFFFFF" fontSize="15" fontWeight="900">
          {multiplicandText} × {multiplier} ({unitLabel})
        </text>
      </svg>
    </div>
  );
};

// ======================== 共用 4 選 1 作答卡片區 ========================

interface ChoiceGridProps {
  options: U5ChoiceOption[];
  selectedValue: string | null;
  solved: boolean;
  unitLabel?: string;
  testIdPrefix: string;
  onSelect: (val: string) => void;
}

const ChoiceGrid: React.FC<ChoiceGridProps> = ({
  options,
  selectedValue,
  solved,
  unitLabel,
  testIdPrefix,
  onSelect,
}) => (
  <div className="grid grid-cols-2 gap-2.5">
    {options.map((opt, idx) => {
      const isSelected = selectedValue === opt.value;
      const isSolvedCorrect = solved && opt.isCorrect;

      return (
        <button
          key={opt.value}
          type="button"
          data-testid={`${testIdPrefix}-opt-${idx}`}
          data-value={opt.value}
          disabled={solved}
          onClick={() => onSelect(opt.value)}
          className={`pit-btn rounded-2xl border-2 px-4 py-3 flex items-center justify-between gap-2 cursor-pointer transition-all ${
            isSolvedCorrect
              ? 'bg-emerald-100 border-emerald-600 text-emerald-950 shadow-[0_4px_0_#059669]'
              : isSelected
                ? 'bg-amber-100 border-amber-500 text-slate-950 shadow-[0_4px_0_#d97706]'
                : 'bg-white hover:bg-sky-50 border-slate-300 hover:border-sky-600 text-slate-900 shadow-[0_3px_0_#cbd5e1]'
          }`}
        >
          <span
            className={`w-8 h-8 rounded-xl text-sm font-black flex items-center justify-center shrink-0 ${
              isSolvedCorrect
                ? 'bg-emerald-600 text-white'
                : isSelected
                  ? 'bg-amber-500 text-slate-950'
                  : 'bg-slate-900 text-sky-300'
            }`}
          >
            {OPTION_LETTERS[idx]}
          </span>
          <span className="flex-1 text-center text-2xl xl:text-3xl font-black tabular-nums-mono tracking-tight">
            {opt.value}
            {unitLabel && (
              <span className="text-sm xl:text-base font-extrabold text-slate-600 ml-1">
                {unitLabel}
              </span>
            )}
          </span>
        </button>
      );
    })}
  </div>
);

// ======================== S1：運動飲料量杯 ========================

export const MathU5Stage1: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng = Math.random,
}) => {
  const stageMeta = unit.stages[0] ?? G4S2_MATH_U5_STAGES[0];
  const { markStageEnter, markMistake, markComplete } = useProgress();
  const prevSigsRef = useRef<Set<string>>(new Set());

  const [tasks, setTasks] = useState<MathU5Stage1Question[]>(() =>
    generateMathU5Stage1Round({ rng })
  );
  const [stepIdx, setStepIdx] = useState(0);
  const [showMission, setShowMission] = useState(true);
  const [showRule, setShowRule] = useState(false);
  const [selectedValue, setSelectedValue] = useState<string | null>(null);
  const [stepSolved, setStepSolved] = useState(false);
  const [activeEffect, setActiveEffect] = useState<U5VisualEffect | null>(null);
  const [effectTick, setEffectTick] = useState(0);
  const [feedback, setFeedback] = useState<{ text: string; tone: 'info' | 'hint' | 'success' } | null>(
    null
  );

  const currentTask = tasks[stepIdx];

  useEffect(() => {
    markStageEnter(unit.id, stageMeta.id);
  }, [markStageEnter, stageMeta.id, unit.id]);

  const resetStep = () => {
    setSelectedValue(null);
    setStepSolved(false);
    setActiveEffect(null);
    setFeedback(null);
  };

  const handleSubmit = () => {
    if (stepSolved) return;
    if (!selectedValue) {
      setFeedback({ text: '請先點選右方一個量杯算出的總量，再按下確認喔！', tone: 'hint' });
      return;
    }

    const picked = currentTask.options.find((o) => o.value === selectedValue);
    if (!picked) return;

    if (picked.isCorrect) {
      setStepSolved(true);
      setActiveEffect(null);
      const zeroNote = currentTask.hasTrailingZero
        ? `先點小數點得 ${currentTask.unsimplifiedText}，再把末尾的 0 畫掉化簡成 ${currentTask.answerText}！`
        : `一位小數乘上整數，從積的右邊數一位點上小數點就是 ${currentTask.answerText}！`;
      setFeedback({
        text: `補給精準！${currentTask.multiplicandText} × ${currentTask.multiplier} = ${currentTask.answerText}（${currentTask.unitLabel}）。${zeroNote}`,
        tone: 'success',
      });
    } else {
      markMistake(unit.id, stageMeta.id, picked.misconceptionTag ?? 'calc_slip');
      setActiveEffect(picked.visualEffect ?? 'beaker_overflow');
      setEffectTick((t) => t + 1);
      setFeedback({
        text: picked.hintText ?? '再檢查一下整數積與小數點的位置喔！',
        tone: 'hint',
      });
    }
  };

  const handleAdvance = () => {
    if (stepIdx < tasks.length - 1) {
      setStepIdx((prev) => prev + 1);
      resetStep();
    } else {
      markComplete(unit.id, stageMeta.id);
      setShowRule(true);
    }
  };

  const handleReplayNewRound = () => {
    prevSigsRef.current = new Set(tasks.map((t) => t.signature));
    setTasks(generateMathU5Stage1Round({ rng, prevSignatures: prevSigsRef.current }));
    setStepIdx(0);
    setShowRule(false);
    setShowMission(false);
    resetStep();
    markStageEnter(unit.id, stageMeta.id);
  };

  return (
    <StageLayout
      unit={unit}
      stageNumber={stageMeta.stageNumber}
      stageTitle={stageMeta.title}
      stepIndex={stepIdx}
      totalSteps={tasks.length}
      compactPrompt={
        <span>
          細讀棒球場補給情境，自己算出「一位小數 × 正整數」的總量後，再點選正確答案！
        </span>
      }
      feedbackMessage={feedback?.text ?? null}
      feedbackTone={feedback?.tone ?? 'info'}
      onBackToHub={onBackToHub}
      onReopenMission={() => setShowMission(true)}
      overlay={
        showMission ? (
          <MissionCard
            stageLabel={`關卡 1｜${stageMeta.title}`}
            stepCurrent={stepIdx + 1}
            stepTotal={tasks.length}
            title="棒球場補給站：一位小數 × 正整數"
            onStart={() => setShowMission(false)}
          >
            <p>
              球賽開打前，補給員要計算多瓶運動飲料與裝備的總量。每一份都是一段<strong>一位小數</strong>，一共準備了整數份！
            </p>
            <p>
              算完後如果積的尾巴出現 <strong>0</strong>，請記住黃金順序：<strong>先點小數點，再畫掉小數點後末尾的 0</strong>！
            </p>
          </MissionCard>
        ) : showRule ? (
          <RuleBanner
            stageTitle={`關卡 1：${stageMeta.title}`}
            ruleSummary={stageMeta.ruleSummary}
            badge={stageMeta.badge}
            hubLabel={unit.hubLabel}
            ruleHeading="補給精算總監的一句話祕訣"
            onBackToHub={onBackToHub}
            onReplayNewRound={handleReplayNewRound}
            onNextStage={onNextStage}
          />
        ) : null
      }
      bottomControls={
        <>
          <button
            type="button"
            disabled={stepSolved}
            onClick={() => {
              setSelectedValue(null);
              setFeedback(null);
              setActiveEffect(null);
            }}
            className="pit-btn px-4 py-2.5 rounded-2xl bg-slate-200 hover:bg-slate-300 disabled:opacity-35 text-slate-800 border-2 border-slate-300 font-extrabold text-sm flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" />
            <span>清除重選</span>
          </button>

          {!stepSolved ? (
            <button
              type="button"
              data-testid="g4s2-u5-s1-submit"
              onClick={handleSubmit}
              className="pit-btn px-7 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-base lg:text-lg shadow-[0_4px_0_#065f46] flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <Check className="w-5 h-5 stroke-[3]" />
              <span>確認量杯總量</span>
            </button>
          ) : (
            <button
              type="button"
              data-testid="g4s2-u5-s1-next"
              onClick={handleAdvance}
              className="pit-btn px-7 py-3 rounded-2xl bg-sky-600 hover:bg-sky-500 text-white font-black text-base lg:text-lg shadow-[0_4px_0_#0369a1] flex items-center gap-2 cursor-pointer animate-pack-pop whitespace-nowrap"
            >
              <span>{stepIdx < tasks.length - 1 ? '下一題補給任務' : '領取補給量杯章與祕訣'}</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          )}
        </>
      }
    >
      <U5MotionStyles />
      <div
        data-testid="g4s2-u5-stage1-board"
        data-question-signature={currentTask.signature}
        className="w-full max-w-5xl bg-white rounded-3xl border-2 border-slate-300 p-4 lg:p-5 grid grid-cols-1 md:grid-cols-12 gap-4 items-center shadow-xs"
      >
        {/* 左側：量杯互動視覺與後果動畫 */}
        <div className="md:col-span-5 bg-sky-50/70 border-2 border-sky-200 rounded-2xl p-3 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-black text-sky-900 bg-sky-200/80 px-2.5 py-1 rounded-full">
              <Droplets className="w-3.5 h-3.5" />
              {currentTask.contextTitle}
            </span>
            <span className="text-xs font-extrabold text-slate-500">一位小數 × 整數</span>
          </div>

          <SportsDrinkBeakerSvg
            multiplicandText={currentTask.multiplicandText}
            multiplier={currentTask.multiplier}
            unitLabel={currentTask.unitLabel}
            containerLabel={currentTask.containerLabel}
            effect={activeEffect}
            effectTick={effectTick}
            solved={stepSolved}
          />

          {activeEffect === 'gauge_dot_then_trim' && <DotBeforeTrimBanner decimalPlaces={1} />}
          {activeEffect === 'place_value_lights' && <PlaceValueHintBoard scale={10} active />}
        </div>

        {/* 右側：情境題幹、算式看板與 4 選 1 */}
        <div className="md:col-span-7 flex flex-col justify-between gap-3">
          <div className="bg-slate-900 text-white rounded-2xl p-4 space-y-2 border-2 border-slate-800">
            <p className="text-base xl:text-lg font-bold leading-relaxed text-slate-100">
              {currentTask.storyText}
            </p>
            <div className="flex items-center justify-between bg-slate-800/90 rounded-xl px-4 py-2 border border-slate-700">
              <span className="text-xs font-extrabold text-sky-300">精算算式</span>
              <span className="text-2xl xl:text-3xl font-black text-amber-300 tabular-nums-mono tracking-wide">
                {currentTask.multiplicandText} × {currentTask.multiplier} ＝{' '}
                {stepSolved ? currentTask.answerText : '？'}
              </span>
            </div>
          </div>

          <ChoiceGrid
            options={currentTask.options}
            selectedValue={selectedValue}
            solved={stepSolved}
            unitLabel={currentTask.unitLabel}
            testIdPrefix="g4s2-u5-s1"
            onSelect={(val) => {
              setSelectedValue(val);
              setFeedback(null);
            }}
          />
        </div>
      </div>
    </StageLayout>
  );
};

// ======================== S2：賽車精準油耗儀 ========================

export const MathU5Stage2: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng = Math.random,
}) => {
  const stageMeta = unit.stages[1] ?? G4S2_MATH_U5_STAGES[1];
  const { markStageEnter, markMistake, markComplete } = useProgress();
  const prevSigsRef = useRef<Set<string>>(new Set());

  const [tasks, setTasks] = useState<MathU5Stage2Question[]>(() =>
    generateMathU5Stage2Round({ rng })
  );
  const [stepIdx, setStepIdx] = useState(0);
  const [showMission, setShowMission] = useState(true);
  const [showRule, setShowRule] = useState(false);
  const [selectedValue, setSelectedValue] = useState<string | null>(null);
  const [stepSolved, setStepSolved] = useState(false);
  const [activeEffect, setActiveEffect] = useState<U5VisualEffect | null>(null);
  const [effectTick, setEffectTick] = useState(0);
  const [feedback, setFeedback] = useState<{ text: string; tone: 'info' | 'hint' | 'success' } | null>(
    null
  );

  const currentTask = tasks[stepIdx];

  useEffect(() => {
    markStageEnter(unit.id, stageMeta.id);
  }, [markStageEnter, stageMeta.id, unit.id]);

  const resetStep = () => {
    setSelectedValue(null);
    setStepSolved(false);
    setActiveEffect(null);
    setFeedback(null);
  };

  const handleSubmit = () => {
    if (stepSolved) return;
    if (!selectedValue) {
      setFeedback({ text: '請先點選油耗儀右方的正確讀數，再按下確認校準喔！', tone: 'hint' });
      return;
    }

    const picked = currentTask.options.find((o) => o.value === selectedValue);
    if (!picked) return;

    if (picked.isCorrect) {
      setStepSolved(true);
      setActiveEffect(null);
      const extraNote = currentTask.needsLeadingZero
        ? `積不到 1，點兩位小數時個位補 0 寫成 ${currentTask.answerText}！`
        : currentTask.hasTrailingZero
          ? `先點兩位小數得 ${currentTask.unsimplifiedText}，再畫掉末尾 0 化簡為 ${currentTask.answerText}！`
          : `從整數積右邊數兩位點上小數點就是 ${currentTask.answerText}！`;
      setFeedback({
        text: `油耗校準成功！${currentTask.multiplicandText} × ${currentTask.multiplier} = ${currentTask.answerText}（${currentTask.unitLabel}）。${extraNote}`,
        tone: 'success',
      });
    } else {
      markMistake(unit.id, stageMeta.id, picked.misconceptionTag ?? 'calc_slip');
      setActiveEffect(picked.visualEffect ?? 'place_value_lights');
      setEffectTick((t) => t + 1);
      setFeedback({
        text: picked.hintText ?? '再檢查兩位小數的點法與補 0 位置喔！',
        tone: 'hint',
      });
    }
  };

  const handleAdvance = () => {
    if (stepIdx < tasks.length - 1) {
      setStepIdx((prev) => prev + 1);
      resetStep();
    } else {
      markComplete(unit.id, stageMeta.id);
      setShowRule(true);
    }
  };

  const handleReplayNewRound = () => {
    prevSigsRef.current = new Set(tasks.map((t) => t.signature));
    setTasks(generateMathU5Stage2Round({ rng, prevSignatures: prevSigsRef.current }));
    setStepIdx(0);
    setShowRule(false);
    setShowMission(false);
    resetStep();
    markStageEnter(unit.id, stageMeta.id);
  };

  return (
    <StageLayout
      unit={unit}
      stageNumber={stageMeta.stageNumber}
      stageTitle={stageMeta.title}
      stepIndex={stepIdx}
      totalSteps={tasks.length}
      compactPrompt={
        <span>
          觀察 F1 油耗數據，自己算出「二位小數 × 正整數」的精準總量後，再點選正確答案！
        </span>
      }
      feedbackMessage={feedback?.text ?? null}
      feedbackTone={feedback?.tone ?? 'info'}
      onBackToHub={onBackToHub}
      onReopenMission={() => setShowMission(true)}
      overlay={
        showMission ? (
          <MissionCard
            stageLabel={`關卡 2｜${stageMeta.title}`}
            stepCurrent={stepIdx + 1}
            stepTotal={tasks.length}
            title="F1 油耗精算室：二位小數 × 正整數"
            onStart={() => setShowMission(false)}
          >
            <p>
              F1 賽車的單圈油耗精準到百分位（<strong>二位小數</strong>）。請算出連續跑整數圈或多次保養後的總量！
            </p>
            <p>
              小心兩大魔王：<strong>純小數不足 1 時要在個位補 0</strong>，以及遇到末尾 0 時務必<strong>先點兩位小數再化簡</strong>！
            </p>
          </MissionCard>
        ) : showRule ? (
          <RuleBanner
            stageTitle={`關卡 2：${stageMeta.title}`}
            ruleSummary={stageMeta.ruleSummary}
            badge={stageMeta.badge}
            hubLabel={unit.hubLabel}
            ruleHeading="F1 油耗工程師的一句話祕訣"
            onBackToHub={onBackToHub}
            onReplayNewRound={handleReplayNewRound}
            onNextStage={onNextStage}
          />
        ) : null
      }
      bottomControls={
        <>
          <button
            type="button"
            disabled={stepSolved}
            onClick={() => {
              setSelectedValue(null);
              setFeedback(null);
              setActiveEffect(null);
            }}
            className="pit-btn px-4 py-2.5 rounded-2xl bg-slate-200 hover:bg-slate-300 disabled:opacity-35 text-slate-800 border-2 border-slate-300 font-extrabold text-sm flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" />
            <span>清除重選</span>
          </button>

          {!stepSolved ? (
            <button
              type="button"
              data-testid="g4s2-u5-s2-submit"
              onClick={handleSubmit}
              className="pit-btn px-7 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-base lg:text-lg shadow-[0_4px_0_#065f46] flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <Check className="w-5 h-5 stroke-[3]" />
              <span>確認油耗讀數</span>
            </button>
          ) : (
            <button
              type="button"
              data-testid="g4s2-u5-s2-next"
              onClick={handleAdvance}
              className="pit-btn px-7 py-3 rounded-2xl bg-teal-600 hover:bg-teal-500 text-white font-black text-base lg:text-lg shadow-[0_4px_0_#0f766e] flex items-center gap-2 cursor-pointer animate-pack-pop whitespace-nowrap"
            >
              <span>{stepIdx < tasks.length - 1 ? '下一圈油耗精算' : '領取極速油耗章與祕訣'}</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          )}
        </>
      }
    >
      <U5MotionStyles />
      <div
        data-testid="g4s2-u5-stage2-board"
        data-question-signature={currentTask.signature}
        className="w-full max-w-5xl bg-white rounded-3xl border-2 border-slate-300 p-4 lg:p-5 grid grid-cols-1 md:grid-cols-12 gap-4 items-center shadow-xs"
      >
        {/* 左側：F1 油耗表盤 ＋ 條件式位值表或先點再畫零視覺 */}
        <div className="md:col-span-5 bg-teal-50/60 border-2 border-teal-200 rounded-2xl p-3 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-black text-teal-900 bg-teal-200/80 px-2.5 py-1 rounded-full">
              <Gauge className="w-3.5 h-3.5" />
              {currentTask.contextTitle}
            </span>
            <span className="text-xs font-extrabold text-slate-500">二位小數 × 整數</span>
          </div>

          <FuelGaugeSvg
            multiplicandText={currentTask.multiplicandText}
            multiplier={currentTask.multiplier}
            unitLabel={currentTask.unitLabel}
            effect={activeEffect}
            effectTick={effectTick}
            solved={stepSolved}
          />

          {activeEffect === 'gauge_dot_then_trim' ? (
            <DotBeforeTrimBanner decimalPlaces={2} />
          ) : (
            <PlaceValueHintBoard
              scale={100}
              emphasizeLeadingZero={currentTask.needsLeadingZero}
              active={activeEffect === 'place_value_lights'}
            />
          )}
        </div>

        {/* 右側：題幹、算式與 4 選 1 */}
        <div className="md:col-span-7 flex flex-col justify-between gap-3">
          <div className="bg-slate-900 text-white rounded-2xl p-4 space-y-2 border-2 border-slate-800">
            <p className="text-base xl:text-lg font-bold leading-relaxed text-slate-100">
              {currentTask.storyText}
            </p>
            <div className="flex items-center justify-between bg-slate-800/90 rounded-xl px-4 py-2 border border-slate-700">
              <span className="text-xs font-extrabold text-teal-300">精準算式</span>
              <span className="text-2xl xl:text-3xl font-black text-amber-300 tabular-nums-mono tracking-wide">
                {currentTask.multiplicandText} × {currentTask.multiplier} ＝{' '}
                {stepSolved ? currentTask.answerText : '？'}
              </span>
            </div>
          </div>

          <ChoiceGrid
            options={currentTask.options}
            selectedValue={selectedValue}
            solved={stepSolved}
            unitLabel={currentTask.unitLabel}
            testIdPrefix="g4s2-u5-s2"
            onSelect={(val) => {
              setSelectedValue(val);
              setFeedback(null);
            }}
          />
        </div>
      </div>
    </StageLayout>
  );
};

// ======================== S3：小數點位置雷達 ========================

export const MathU5Stage3: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng = Math.random,
}) => {
  const stageMeta = unit.stages[2] ?? G4S2_MATH_U5_STAGES[2];
  const { markStageEnter, markMistake, markComplete } = useProgress();
  const prevSigsRef = useRef<Set<string>>(new Set());

  const [tasks, setTasks] = useState<MathU5Stage3Question[]>(() =>
    generateMathU5Stage3Round({ rng })
  );
  const [stepIdx, setStepIdx] = useState(0);
  const [showMission, setShowMission] = useState(true);
  const [showRule, setShowRule] = useState(false);
  const [selectedValue, setSelectedValue] = useState<string | null>(null);
  const [stepSolved, setStepSolved] = useState(false);
  const [activeEffect, setActiveEffect] = useState<U5VisualEffect | null>(null);
  const [feedback, setFeedback] = useState<{ text: string; tone: 'info' | 'hint' | 'success' } | null>(
    null
  );

  const currentTask = tasks[stepIdx];
  const decimalPlaces: 1 | 2 = currentTask.targetScale === 10 ? 1 : 2;

  useEffect(() => {
    markStageEnter(unit.id, stageMeta.id);
  }, [markStageEnter, stageMeta.id, unit.id]);

  const resetStep = () => {
    setSelectedValue(null);
    setStepSolved(false);
    setActiveEffect(null);
    setFeedback(null);
  };

  const handleSubmit = () => {
    if (stepSolved) return;
    if (!selectedValue) {
      setFeedback({ text: '請先點選雷達鎖定的正確結果，再按下確認定位喔！', tone: 'hint' });
      return;
    }

    const picked = currentTask.options.find((o) => o.value === selectedValue);
    if (!picked) return;

    if (picked.isCorrect) {
      setStepSolved(true);
      setActiveEffect(null);
      const explain = currentTask.hasTrailingZero
        ? `把 ${currentTask.intProduct} 從右邊數 ${decimalPlaces} 位點成 ${currentTask.unsimplifiedText}，再收掉末尾的 0 得到 ${currentTask.answerText}！`
        : `被乘數有 ${decimalPlaces} 位小數，從 ${currentTask.intProduct} 右邊數 ${decimalPlaces} 位點上小數點就是 ${currentTask.answerText}！`;
      setFeedback({
        text: `雷達定位命中！${currentTask.targetMultiplicandText} × ${currentTask.multiplier} = ${currentTask.answerText}。${explain}`,
        tone: 'success',
      });
    } else {
      markMistake(unit.id, stageMeta.id, picked.misconceptionTag ?? 'forgot_decimal_point');
      setActiveEffect(picked.visualEffect ?? 'gauge_dot_then_trim');
      setFeedback({
        text: picked.hintText ?? '再對照一次已知整數積與被乘數的小數位數喔！',
        tone: 'hint',
      });
    }
  };

  const handleAdvance = () => {
    if (stepIdx < tasks.length - 1) {
      setStepIdx((prev) => prev + 1);
      resetStep();
    } else {
      markComplete(unit.id, stageMeta.id);
      setShowRule(true);
    }
  };

  const handleReplayNewRound = () => {
    prevSigsRef.current = new Set(tasks.map((t) => t.signature));
    setTasks(generateMathU5Stage3Round({ rng, prevSignatures: prevSigsRef.current }));
    setStepIdx(0);
    setShowRule(false);
    setShowMission(false);
    resetStep();
    markStageEnter(unit.id, stageMeta.id);
  };

  return (
    <StageLayout
      unit={unit}
      stageNumber={stageMeta.stageNumber}
      stageTitle={stageMeta.title}
      stepIndex={stepIdx}
      totalSteps={tasks.length}
      compactPrompt={
        <span>
          遙測電腦已算出整數積！不用重新算直式，直接觀察小數位數，秒定正確的小數點落點！
        </span>
      }
      feedbackMessage={feedback?.text ?? null}
      feedbackTone={feedback?.tone ?? 'info'}
      onBackToHub={onBackToHub}
      onReopenMission={() => setShowMission(true)}
      overlay={
        showMission ? (
          <MissionCard
            stageLabel={`關卡 3｜${stageMeta.title}`}
            stepCurrent={stepIdx + 1}
            stepTotal={tasks.length}
            title="小數點位置雷達：不重算秒定小數點"
            onStart={() => setShowMission(false)}
          >
            <p>
              遙測雷達已經幫你算好整數乘法答案了！你不需要從頭重算直式，只要專心判斷<strong>小數點該點在哪裡</strong>！
            </p>
            <p>
              特別留意末尾有 0 的整數積：一定要<strong>先從最右邊數好小數位點上小數點，最後才把多餘的尾零畫掉</strong>！
            </p>
          </MissionCard>
        ) : showRule ? (
          <RuleBanner
            stageTitle={`關卡 3：${stageMeta.title}`}
            ruleSummary={stageMeta.ruleSummary}
            badge={stageMeta.badge}
            hubLabel={unit.hubLabel}
            ruleHeading="雷達定位官的一句話祕訣"
            onBackToHub={onBackToHub}
            onReplayNewRound={handleReplayNewRound}
            onNextStage={onNextStage}
          />
        ) : null
      }
      bottomControls={
        <>
          <button
            type="button"
            disabled={stepSolved}
            onClick={() => {
              setSelectedValue(null);
              setFeedback(null);
              setActiveEffect(null);
            }}
            className="pit-btn px-4 py-2.5 rounded-2xl bg-slate-200 hover:bg-slate-300 disabled:opacity-35 text-slate-800 border-2 border-slate-300 font-extrabold text-sm flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" />
            <span>清除重選</span>
          </button>

          {!stepSolved ? (
            <button
              type="button"
              data-testid="g4s2-u5-s3-submit"
              onClick={handleSubmit}
              className="pit-btn px-7 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-base lg:text-lg shadow-[0_4px_0_#065f46] flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <Check className="w-5 h-5 stroke-[3]" />
              <span>鎖定小數點位置</span>
            </button>
          ) : (
            <button
              type="button"
              data-testid="g4s2-u5-s3-next"
              onClick={handleAdvance}
              className="pit-btn px-7 py-3 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-black text-base lg:text-lg shadow-[0_4px_0_#1d4ed8] flex items-center gap-2 cursor-pointer animate-pack-pop whitespace-nowrap"
            >
              <span>{stepIdx < tasks.length - 1 ? '下一個雷達目標' : '領取雷達定位章與祕訣'}</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          )}
        </>
      }
    >
      <U5MotionStyles />
      <div
        data-testid="g4s2-u5-stage3-board"
        data-question-signature={currentTask.signature}
        className="w-full max-w-5xl bg-white rounded-3xl border-2 border-slate-300 p-4 lg:p-5 grid grid-cols-1 md:grid-cols-12 gap-4 items-center shadow-xs"
      >
        {/* 左側：遙測已知整數積與目標算式雷達台 */}
        <div className="md:col-span-5 bg-slate-950 text-white rounded-2xl border-2 border-blue-500 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-black text-sky-300 bg-sky-950 border border-sky-700 px-2.5 py-1 rounded-full">
              <Radar className="w-3.5 h-3.5" />
              小數點定位雷達
            </span>
            <span className="text-xs font-bold text-slate-400">免重算・看小數位</span>
          </div>

          {/* 已知整數基準線 */}
          <div className="rounded-xl bg-slate-900 border border-slate-700 px-4 py-3 text-center space-y-1">
            <div className="text-xs font-extrabold text-emerald-300">已知整數乘法結果</div>
            <div
              data-testid="g4s2-u5-s3-known-fact"
              className="text-2xl xl:text-3xl font-black text-white tabular-nums-mono"
            >
              {currentTask.baseInt} × {currentTask.multiplier} ＝ {currentTask.intProduct}
            </div>
          </div>

          {/* 目標小數算式 */}
          <div
            className={`rounded-xl border-2 px-4 py-3 text-center space-y-1 transition-all ${
              activeEffect === 'beaker_overflow'
                ? 'bg-amber-950/70 border-amber-400 animate-gentle-wiggle'
                : 'bg-blue-950/70 border-blue-400'
            }`}
          >
            <div className="text-xs font-extrabold text-amber-300">請直接判斷下方答案</div>
            <div
              data-testid="g4s2-u5-s3-target-expr"
              className="text-3xl xl:text-4xl font-black text-amber-300 tabular-nums-mono"
            >
              {currentTask.targetMultiplicandText} × {currentTask.multiplier} ＝{' '}
              {stepSolved ? currentTask.answerText : '？'}
            </div>
          </div>

          {activeEffect === 'gauge_dot_then_trim' && (
            <DotBeforeTrimBanner decimalPlaces={decimalPlaces} />
          )}
          {activeEffect === 'place_value_lights' && (
            <PlaceValueHintBoard
              scale={currentTask.targetScale}
              emphasizeLeadingZero={currentTask.needsLeadingZero}
              active
            />
          )}
        </div>

        {/* 右側：雷達判斷說明與 4 選 1 */}
        <div className="md:col-span-7 flex flex-col justify-between gap-3">
          <div className="bg-blue-50/80 border-2 border-blue-200 rounded-2xl px-4 py-3 space-y-1">
            <div className="text-sm font-black text-blue-900">雷達掃描任務</div>
            <p className="text-base font-bold text-slate-800 leading-snug">
              依據左方已知算式{' '}
              <span className="font-black tabular-nums-mono text-slate-950">
                {currentTask.baseInt} × {currentTask.multiplier} ＝ {currentTask.intProduct}
              </span>
              ，選出{' '}
              <span className="font-black tabular-nums-mono text-blue-800">
                {currentTask.targetMultiplicandText} × {currentTask.multiplier}
              </span>{' '}
              的正確化簡結果！
            </p>
          </div>

          <ChoiceGrid
            options={currentTask.options}
            selectedValue={selectedValue}
            solved={stepSolved}
            testIdPrefix="g4s2-u5-s3"
            onSelect={(val) => {
              setSelectedValue(val);
              setFeedback(null);
            }}
          />
        </div>
      </div>
    </StageLayout>
  );
};

// ======================== S4：小數數線起跑線（SVG 互動數線） ========================

const NUMBER_LINE_X_START = 52;
const NUMBER_LINE_X_END = 788;
const NUMBER_LINE_TOTAL_TICKS = 20;
const NUMBER_LINE_STEP_PX = (NUMBER_LINE_X_END - NUMBER_LINE_X_START) / NUMBER_LINE_TOTAL_TICKS;

export const MathU5Stage4: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng = Math.random,
}) => {
  const stageMeta = unit.stages[3] ?? G4S2_MATH_U5_STAGES[3];
  const { markStageEnter, markMistake, markComplete } = useProgress();
  const prevSigsRef = useRef<Set<string>>(new Set());

  const [tasks, setTasks] = useState<MathU5Stage4Question[]>(() =>
    generateMathU5Stage4Round({ rng })
  );
  const [stepIdx, setStepIdx] = useState(0);
  const [showMission, setShowMission] = useState(true);
  const [showRule, setShowRule] = useState(false);
  const [selectedTick, setSelectedTick] = useState<number | null>(null);
  const [stepSolved, setStepSolved] = useState(false);
  const [showScaleFlash, setShowScaleFlash] = useState(false);
  const [feedback, setFeedback] = useState<{ text: string; tone: 'info' | 'hint' | 'success' } | null>(
    null
  );

  const currentTask = tasks[stepIdx];

  useEffect(() => {
    markStageEnter(unit.id, stageMeta.id);
  }, [markStageEnter, stageMeta.id, unit.id]);

  const resetStep = () => {
    setSelectedTick(null);
    setStepSolved(false);
    setShowScaleFlash(false);
    setFeedback(null);
  };

  const handleSelectTick = (tick: number) => {
    if (stepSolved) return;
    setSelectedTick(tick);
    setFeedback(null);
  };

  const handleNudge = (delta: -1 | 1) => {
    if (stepSolved) return;
    setSelectedTick((prev) => {
      if (prev === null) return delta > 0 ? 1 : 0;
      const next = prev + delta;
      if (next < 0) return 0;
      if (next > NUMBER_LINE_TOTAL_TICKS) return NUMBER_LINE_TOTAL_TICKS;
      return next;
    });
    setFeedback(null);
  };

  const handleSubmit = () => {
    if (stepSolved) return;
    if (selectedTick === null) {
      setFeedback({ text: '請先在數線上點選一個刻度插上起跑旗，再按下確認位置喔！', tone: 'hint' });
      return;
    }

    if (selectedTick === currentTask.targetTick) {
      setStepSolved(true);
      setShowScaleFlash(false);
      const msg =
        currentTask.mode === 'equal_jumps'
          ? `精準停靠！從 0 每次前進 ${currentTask.stepDecimalText}、連續 ${currentTask.multiplier} 次，剛好落在 ${currentTask.targetText}（${currentTask.unitLabel}）！`
          : `標示完全正確！每一小格代表 ${currentTask.stepSizeLabel}，這個刻度正好就是 ${currentTask.targetText}（${currentTask.unitLabel}）！`;
      setFeedback({ text: msg, tone: 'success' });
    } else {
      markMistake(unit.id, stageMeta.id, 'numberline_scale_confusion');
      setShowScaleFlash(true);
      setFeedback({
        text: getMathU5Stage4MistakeHint(currentTask, selectedTick),
        tone: 'hint',
      });
    }
  };

  const handleAdvance = () => {
    if (stepIdx < tasks.length - 1) {
      setStepIdx((prev) => prev + 1);
      resetStep();
    } else {
      markComplete(unit.id, stageMeta.id);
      setShowRule(true);
    }
  };

  const handleReplayNewRound = () => {
    prevSigsRef.current = new Set(tasks.map((t) => t.signature));
    setTasks(generateMathU5Stage4Round({ rng, prevSignatures: prevSigsRef.current }));
    setStepIdx(0);
    setShowRule(false);
    setShowMission(false);
    resetStep();
    markStageEnter(unit.id, stageMeta.id);
  };

  const tickX = (t: number) => NUMBER_LINE_X_START + t * NUMBER_LINE_STEP_PX;

  return (
    <StageLayout
      unit={unit}
      stageNumber={stageMeta.stageNumber}
      stageTitle={stageMeta.title}
      stepIndex={stepIdx}
      totalSteps={tasks.length}
      compactPrompt={
        <span>
          先觀察相鄰大數字之間平分成 10 小格代表多少，再直接點擊數線刻度插上起跑旗（不預先顯示游標讀數）！
        </span>
      }
      feedbackMessage={feedback?.text ?? null}
      feedbackTone={feedback?.tone ?? 'info'}
      onBackToHub={onBackToHub}
      onReopenMission={() => setShowMission(true)}
      overlay={
        showMission ? (
          <MissionCard
            stageLabel={`關卡 4｜${stageMeta.title}`}
            stepCurrent={stepIdx + 1}
            stepTotal={tasks.length}
            title="小數數線起跑線：精準標示與等距倍數跳步"
            onStart={() => setShowMission(false)}
          >
            <p>
              賽道起跑線有兩種精密度：有時 <strong>1 大格平分成 10 小格（每格 0.1）</strong>，有時 <strong>0.1 再平分成 10 小格（每格 0.01）</strong>！
            </p>
            <p>
              為了訓練真正的數感，點選刻度時<strong>不會預先偷看數字</strong>；如果插錯旗子，數線會依序點亮前 10 等分刻度陪你重新確認！
            </p>
          </MissionCard>
        ) : showRule ? (
          <RuleBanner
            stageTitle={`關卡 4：${stageMeta.title}`}
            ruleSummary={stageMeta.ruleSummary}
            badge={stageMeta.badge}
            hubLabel={unit.hubLabel}
            ruleHeading="賽道領航員的一句話祕訣"
            onBackToHub={onBackToHub}
            onReplayNewRound={handleReplayNewRound}
            onNextStage={onNextStage}
          />
        ) : null
      }
      bottomControls={
        <>
          <button
            type="button"
            disabled={stepSolved}
            onClick={() => {
              setSelectedTick(null);
              setFeedback(null);
            }}
            className="pit-btn px-4 py-2.5 rounded-2xl bg-slate-200 hover:bg-slate-300 disabled:opacity-35 text-slate-800 border-2 border-slate-300 font-extrabold text-sm flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" />
            <span>清除重選</span>
          </button>

          {!stepSolved ? (
            <button
              type="button"
              data-testid="g4s2-u5-s4-submit"
              onClick={handleSubmit}
              className="pit-btn px-7 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-base lg:text-lg shadow-[0_4px_0_#065f46] flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <Check className="w-5 h-5 stroke-[3]" />
              <span>確認位置</span>
            </button>
          ) : (
            <button
              type="button"
              data-testid="g4s2-u5-s4-next"
              onClick={handleAdvance}
              className="pit-btn px-7 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-black text-base lg:text-lg shadow-[0_4px_0_#3730a3] flex items-center gap-2 cursor-pointer animate-pack-pop whitespace-nowrap"
            >
              <span>{stepIdx < tasks.length - 1 ? '下一條賽道數線' : '領取數線領航章與祕訣'}</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          )}
        </>
      }
    >
      <U5MotionStyles />
      <div
        data-testid="g4s2-u5-stage4-board"
        data-question-signature={currentTask.signature}
        className="w-full max-w-5xl bg-white rounded-3xl border-2 border-slate-300 p-4 lg:p-5 flex flex-col gap-3 shadow-xs"
      >
        {/* 題目情境列 */}
        <div className="bg-slate-900 text-white rounded-2xl px-5 py-3 flex items-center justify-between gap-4 border-2 border-indigo-500">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              <span className="text-xs font-black bg-indigo-500 text-white px-2.5 py-0.5 rounded-full">
                {currentTask.mode === 'equal_jumps' ? '等距倍數跳步' : '精準小數標示'}
              </span>
              <span className="text-xs font-bold text-indigo-200">
                相鄰大數字之間共有 10 小格
              </span>
            </div>
            <p className="text-base lg:text-lg font-extrabold text-white leading-snug">
              {currentTask.storyText}
            </p>
          </div>
          <div className="shrink-0 bg-indigo-950 border-2 border-indigo-400 rounded-2xl px-4 py-2 text-center">
            <div className="text-[11px] font-bold text-indigo-200">目標任務</div>
            <div className="text-2xl lg:text-3xl font-black text-amber-300 tabular-nums-mono whitespace-nowrap">
              {currentTask.mode === 'equal_jumps'
                ? `${currentTask.stepDecimalText} × ${currentTask.multiplier}`
                : currentTask.targetText}
            </div>
          </div>
        </div>

        {/* 精準等距互動 SVG 數線（無游標預顯讀數；答錯才閃亮前 10 等分刻度） */}
        <div className="bg-slate-50 border-2 border-slate-200 rounded-2xl px-3 py-2 flex flex-col items-center">
          <svg
            viewBox="0 0 840 185"
            className="w-full max-w-[860px] h-auto max-h-[195px] select-none"
            role="img"
            aria-label="小數互動數線"
          >
            {/* 過關時顯示等距倍數跳步弧線 */}
            {stepSolved &&
              currentTask.mode === 'equal_jumps' &&
              currentTask.stepRawInt &&
              currentTask.multiplier &&
              Array.from({ length: currentTask.multiplier }).map((_, jumpIdx) => {
                const fromTick = jumpIdx * currentTask.stepRawInt!;
                const toTick = (jumpIdx + 1) * currentTask.stepRawInt!;
                const x1 = tickX(fromTick);
                const x2 = tickX(toTick);
                const midX = (x1 + x2) * 0.5;
                return (
                  <g key={jumpIdx}>
                    <path
                      d={`M ${x1} 92 Q ${midX} 42 ${x2} 92`}
                      fill="none"
                      stroke="#059669"
                      strokeWidth="3.2"
                      strokeDasharray="6 3"
                    />
                    <text
                      x={midX}
                      y={52}
                      textAnchor="middle"
                      fill="#047857"
                      fontSize="12"
                      fontWeight="900"
                    >
                      +{currentTask.stepDecimalText}
                    </text>
                  </g>
                );
              })}

            {/* 答錯時顯示第 1 大格（0..10）之 10 等分提示括弧 */}
            {showScaleFlash && !stepSolved && (
              <g data-testid="g4s2-u5-s4-scale-hint">
                <path
                  d={`M ${tickX(0)} 148 L ${tickX(0)} 158 L ${tickX(10)} 158 L ${tickX(10)} 148`}
                  fill="none"
                  stroke="#D97706"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                />
                <rect
                  x={tickX(5) - 132}
                  y={161}
                  width="264"
                  height="22"
                  rx="8"
                  fill="#FEF3C7"
                  stroke="#F59E0B"
                  strokeWidth="1.5"
                />
                <text
                  x={tickX(5)}
                  y={176}
                  textAnchor="middle"
                  fill="#92400E"
                  fontSize="12.5"
                  fontWeight="900"
                >
                  1 大格平分成 10 小格 ＝ 每小格 {currentTask.stepSizeLabel}
                </text>
              </g>
            )}

            {/* 數線主軸與箭頭 */}
            <line
              x1={NUMBER_LINE_X_START - 16}
              y1="96"
              x2={NUMBER_LINE_X_END + 22}
              y2="96"
              stroke="#0F172A"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <polygon
              points={`${NUMBER_LINE_X_END + 28},96 ${NUMBER_LINE_X_END + 14},88 ${NUMBER_LINE_X_END + 14},104`}
              fill="#0F172A"
            />

            {/* 21 個精準等距刻度與透明大熱區 */}
            {Array.from({ length: NUMBER_LINE_TOTAL_TICKS + 1 }).map((_, tick) => {
              const x = tickX(tick);
              const isMajor = tick === 0 || tick === 10 || tick === 20;
              const isMid = tick === 5 || tick === 15;
              const isSelected = selectedTick === tick;
              const isFlashUnit = showScaleFlash && !stepSolved && tick >= 0 && tick <= 10;

              return (
                <g
                  key={tick}
                  role="button"
                  tabIndex={stepSolved ? -1 : 0}
                  data-testid={`g4s2-u5-s4-tick-${tick}`}
                  aria-label={`第 ${tick} 個刻度點`}
                  aria-pressed={isSelected}
                  onClick={() => handleSelectTick(tick)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleSelectTick(tick);
                    }
                  }}
                  style={{ cursor: stepSolved ? 'default' : 'pointer', outline: 'none' }}
                >
                  {/* 透明大點擊熱區（方便平板手指點選，非 HTML button） */}
                  <rect
                    x={x - 18}
                    y={30}
                    width={36}
                    height={118}
                    fill="transparent"
                  />

                  {/* 刻度豎線 */}
                  <line
                    x1={x}
                    y1={isMajor ? 76 : isMid ? 82 : 86}
                    x2={x}
                    y2={isMajor ? 116 : isMid ? 110 : 106}
                    stroke={isSelected ? (stepSolved ? '#059669' : '#0284C7') : isMajor ? '#0F172A' : '#475569'}
                    strokeWidth={isMajor ? 3.5 : isMid ? 2.6 : 2}
                    strokeLinecap="round"
                  />

                  {/* 答錯時前 10 等分依序閃亮光點 */}
                  {isFlashUnit && (
                    <circle
                      cx={x}
                      cy={96}
                      r={isMajor ? 6.5 : 5}
                      fill="#F59E0B"
                      className="u5-tick-flash"
                      style={{ animationDelay: `${tick * 85}ms` }}
                    />
                  )}

                  {/* 大刻度固定數字標籤 */}
                  {isMajor && (
                    <text
                      x={x}
                      y={140}
                      textAnchor="middle"
                      fill="#0F172A"
                      fontSize="20"
                      fontWeight="900"
                    >
                      {tick === 0
                        ? currentTask.majorLabels[0]
                        : tick === 10
                          ? currentTask.majorLabels[1]
                          : currentTask.majorLabels[2]}
                    </text>
                  )}

                  {/* 學生插旗標記（過關前絕對不顯示數值！） */}
                  {isSelected && (
                    <g data-testid="g4s2-u5-s4-selected-pin">
                      <line
                        x1={x}
                        y1={36}
                        x2={x}
                        y2={94}
                        stroke={stepSolved ? '#059669' : showScaleFlash ? '#D97706' : '#0284C7'}
                        strokeWidth="3.5"
                        strokeLinecap="round"
                      />
                      <path
                        d={`M ${x} 36 L ${x + 26} 46 L ${x} 56 Z`}
                        fill={stepSolved ? '#10B981' : showScaleFlash ? '#F59E0B' : '#0284C7'}
                      />
                      <circle
                        cx={x}
                        cy={96}
                        r="7.5"
                        fill={stepSolved ? '#10B981' : showScaleFlash ? '#F59E0B' : '#0284C7'}
                        stroke="#FFFFFF"
                        strokeWidth="2.5"
                      />
                      {/* 僅在答對後顯示最終讀數 */}
                      {stepSolved && (
                        <g>
                          <rect
                            x={x - 30}
                            y={6}
                            width="60"
                            height="26"
                            rx="8"
                            fill="#059669"
                          />
                          <text
                            x={x}
                            y={24}
                            textAnchor="middle"
                            fill="#FFFFFF"
                            fontSize="15"
                            fontWeight="900"
                          >
                            {currentTask.targetText}
                          </text>
                        </g>
                      )}
                    </g>
                  )}
                </g>
              );
            })}
          </svg>
        </div>

        {/* 下方觸控微調列（嚴格不顯示目前刻度數值） */}
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="inline-flex items-center gap-2 text-sm font-extrabold text-slate-700 bg-slate-100 border border-slate-200 px-3.5 py-2 rounded-xl">
            <Flag className="w-4 h-4 text-indigo-600" />
            <span>
              {selectedTick === null
                ? '尚未插旗：請直接點擊上方數線刻度'
                : stepSolved
                  ? `已鎖定正確位置：${currentTask.targetText} ${currentTask.unitLabel}`
                  : '已插上起跑旗（按下「確認位置」驗證，不會偷顯示讀數）'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              data-testid="g4s2-u5-s4-nudge-left"
              disabled={stepSolved || selectedTick === 0}
              onClick={() => handleNudge(-1)}
              className="pit-btn px-4 py-2 rounded-xl bg-slate-100 hover:bg-indigo-50 disabled:opacity-35 border-2 border-slate-300 text-slate-800 font-black text-sm flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>往左微調 1 格</span>
            </button>
            <button
              type="button"
              data-testid="g4s2-u5-s4-nudge-right"
              disabled={stepSolved || selectedTick === NUMBER_LINE_TOTAL_TICKS}
              onClick={() => handleNudge(1)}
              className="pit-btn px-4 py-2 rounded-xl bg-slate-100 hover:bg-indigo-50 disabled:opacity-35 border-2 border-slate-300 text-slate-800 font-black text-sm flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <span>往右微調 1 格</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </StageLayout>
  );
};

// ======================== S5：補給站兩步驟任務 ========================

export const MathU5Stage5: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng = Math.random,
}) => {
  const stageMeta = unit.stages[4] ?? G4S2_MATH_U5_STAGES[4];
  const { markStageEnter, markMistake, markComplete } = useProgress();
  const prevSigsRef = useRef<Set<string>>(new Set());

  const [tasks, setTasks] = useState<MathU5Stage5Question[]>(() =>
    generateMathU5Stage5Round({ rng })
  );
  const [stepIdx, setStepIdx] = useState(0);
  const [showMission, setShowMission] = useState(true);
  const [showRule, setShowRule] = useState(false);
  const [selectedValue, setSelectedValue] = useState<string | null>(null);
  const [stepSolved, setStepSolved] = useState(false);
  const [activeEffect, setActiveEffect] = useState<U5VisualEffect | null>(null);
  const [feedback, setFeedback] = useState<{ text: string; tone: 'info' | 'hint' | 'success' } | null>(
    null
  );

  const currentTask = tasks[stepIdx];
  const opSym = currentTask.secondOp === 'sub' ? '−' : '＋';

  useEffect(() => {
    markStageEnter(unit.id, stageMeta.id);
  }, [markStageEnter, stageMeta.id, unit.id]);

  const resetStep = () => {
    setSelectedValue(null);
    setStepSolved(false);
    setActiveEffect(null);
    setFeedback(null);
  };

  const handleSubmit = () => {
    if (stepSolved) return;
    if (!selectedValue) {
      setFeedback({ text: '請先完成兩步驟計算並點選正確卡片，再按下確認喔！', tone: 'hint' });
      return;
    }

    const picked = currentTask.options.find((o) => o.value === selectedValue);
    if (!picked) return;

    if (picked.isCorrect) {
      setStepSolved(true);
      setActiveEffect(null);
      setFeedback({
        text: `兩步驟精算完美！第一步 ${currentTask.unitDecimalText} × ${currentTask.multiplier} = ${currentTask.step1Formatted}，第二步 ${currentTask.step1Formatted} ${opSym} ${currentTask.secondFormatted} = ${currentTask.answerText} ${currentTask.unitLabel}！`,
        tone: 'success',
      });
    } else {
      markMistake(unit.id, stageMeta.id, picked.misconceptionTag ?? 'calc_slip');
      setActiveEffect(picked.visualEffect ?? 'two_step_gate_pulse');
      setFeedback({
        text: picked.hintText ?? '再把第一步乘法與第二步加減拆開檢查一次喔！',
        tone: 'hint',
      });
    }
  };

  const handleAdvance = () => {
    if (stepIdx < tasks.length - 1) {
      setStepIdx((prev) => prev + 1);
      resetStep();
    } else {
      markComplete(unit.id, stageMeta.id);
      setShowRule(true);
    }
  };

  const handleReplayNewRound = () => {
    prevSigsRef.current = new Set(tasks.map((t) => t.signature));
    setTasks(generateMathU5Stage5Round({ rng, prevSignatures: prevSigsRef.current }));
    setStepIdx(0);
    setShowRule(false);
    setShowMission(false);
    resetStep();
    markStageEnter(unit.id, stageMeta.id);
  };

  return (
    <StageLayout
      unit={unit}
      stageNumber={stageMeta.stageNumber}
      stageTitle={stageMeta.title}
      stepIndex={stepIdx}
      totalSteps={tasks.length}
      compactPrompt={
        <span>
          細讀兩步驟補給任務情境，自己逐步算完後，選出最終的正確結果！
        </span>
      }
      feedbackMessage={feedback?.text ?? null}
      feedbackTone={feedback?.tone ?? 'info'}
      onBackToHub={onBackToHub}
      onReopenMission={() => setShowMission(true)}
      overlay={
        showMission ? (
          <MissionCard
            stageLabel={`關卡 5｜${stageMeta.title}`}
            stepCurrent={stepIdx + 1}
            stepTotal={tasks.length}
            title="補給站總控室：小數乘法＋加減兩步驟任務"
            onStart={() => setShowMission(false)}
          >
            <p>
              棒球場與 F1 維修站需要你擔任補給總監！每道任務都需要<strong>兩個步驟</strong>：先算出小數的整數倍，再做小數加或減。
            </p>
            <p>
              作答前先讀清楚第二步是<strong>「再加入」還是「分掉／用掉還剩下」</strong>，算完第二步才交卷喔！
            </p>
          </MissionCard>
        ) : showRule ? (
          <RuleBanner
            stageTitle={`關卡 5：${stageMeta.title}`}
            ruleSummary={stageMeta.ruleSummary}
            badge={stageMeta.badge}
            hubLabel={unit.hubLabel}
            ruleHeading="補給總監的一句話祕訣"
            onBackToHub={onBackToHub}
            onReplayNewRound={handleReplayNewRound}
            onNextStage={onNextStage}
          />
        ) : null
      }
      bottomControls={
        <>
          <button
            type="button"
            disabled={stepSolved}
            onClick={() => {
              setSelectedValue(null);
              setFeedback(null);
              setActiveEffect(null);
            }}
            className="pit-btn px-4 py-2.5 rounded-2xl bg-slate-200 hover:bg-slate-300 disabled:opacity-35 text-slate-800 border-2 border-slate-300 font-extrabold text-sm flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" />
            <span>清除重選</span>
          </button>

          {!stepSolved ? (
            <button
              type="button"
              data-testid="g4s2-u5-s5-submit"
              onClick={handleSubmit}
              className="pit-btn px-7 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-base lg:text-lg shadow-[0_4px_0_#065f46] flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <Check className="w-5 h-5 stroke-[3]" />
              <span>提交兩步驟精算</span>
            </button>
          ) : (
            <button
              type="button"
              data-testid="g4s2-u5-s5-next"
              onClick={handleAdvance}
              className="pit-btn px-7 py-3 rounded-2xl bg-amber-600 hover:bg-amber-500 text-white font-black text-base lg:text-lg shadow-[0_4px_0_#b45309] flex items-center gap-2 cursor-pointer animate-pack-pop whitespace-nowrap"
            >
              <span>{stepIdx < tasks.length - 1 ? '下一個補給任務' : '領取補給精算金盃'}</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          )}
        </>
      }
    >
      <U5MotionStyles />
      <div
        data-testid="g4s2-u5-stage5-board"
        data-question-signature={currentTask.signature}
        className="w-full max-w-5xl bg-white rounded-3xl border-2 border-slate-300 p-4 lg:p-5 grid grid-cols-1 md:grid-cols-12 gap-4 items-center shadow-xs"
      >
        {/* 左側：兩步驟任務流程儀表板（不預先劇透第一步或第二步答案） */}
        <div className="md:col-span-5 bg-amber-50/70 border-2 border-amber-300 rounded-2xl p-3.5 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-black text-amber-950 bg-amber-200 px-2.5 py-1 rounded-full">
              <Sparkles className="w-3.5 h-3.5" />
              {currentTask.contextTitle}
            </span>
            <span className="text-xs font-extrabold text-amber-800">兩步驟任務</span>
          </div>

          {/* 步驟 1 卡片 */}
          <div className="rounded-xl bg-white border-2 border-sky-300 px-3.5 py-2.5 space-y-1">
            <div className="text-xs font-black text-sky-700">步驟 1：{currentTask.step1Label}</div>
            <div className="text-xl font-black text-slate-900 tabular-nums-mono">
              {currentTask.unitDecimalText} × {currentTask.multiplier} ＝{' '}
              <span className={stepSolved ? 'text-emerald-700' : 'text-sky-600'}>
                {stepSolved ? `${currentTask.step1Formatted} ${currentTask.unitLabel}` : '？'}
              </span>
            </div>
          </div>

          {/* 步驟 2 卡片 */}
          <div
            className={`rounded-xl border-2 px-3.5 py-2.5 space-y-1 transition-all ${
              activeEffect === 'two_step_gate_pulse'
                ? 'bg-amber-200/80 border-amber-500 animate-gentle-wiggle'
                : 'bg-white border-amber-300'
            }`}
          >
            <div className="text-xs font-black text-amber-800">
              步驟 2：{currentTask.step2Label}
            </div>
            <div className="text-xl font-black text-slate-900 tabular-nums-mono">
              {stepSolved ? currentTask.step1Formatted : '第一步結果'} {opSym}{' '}
              {currentTask.secondFormatted} ＝{' '}
              <span className={stepSolved ? 'text-emerald-700' : 'text-amber-700'}>
                {stepSolved ? `${currentTask.answerText} ${currentTask.unitLabel}` : '？'}
              </span>
            </div>
          </div>

          {activeEffect === 'gauge_dot_then_trim' && <DotBeforeTrimBanner decimalPlaces={2} />}
          {activeEffect === 'place_value_lights' && <PlaceValueHintBoard scale={100} active />}
        </div>

        {/* 右側：應用情境敘述與 4 選 1 */}
        <div className="md:col-span-7 flex flex-col justify-between gap-3">
          <div className="bg-slate-900 text-white rounded-2xl p-4 border-2 border-slate-800 space-y-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-black text-amber-300 bg-slate-800 px-2.5 py-0.5 rounded-full">
              <Trophy className="w-3.5 h-3.5" />
              補給任務指令
            </div>
            <p className="text-base lg:text-lg xl:text-xl font-bold leading-relaxed text-white">
              {currentTask.storyText}
            </p>
          </div>

          <ChoiceGrid
            options={currentTask.options}
            selectedValue={selectedValue}
            solved={stepSolved}
            unitLabel={currentTask.unitLabel}
            testIdPrefix="g4s2-u5-s5"
            onSelect={(val) => {
              setSelectedValue(val);
              setFeedback(null);
            }}
          />
        </div>
      </div>
    </StageLayout>
  );
};

// ======================== U5 單屏大廳（Hub）與徽章展示櫃 ========================

const MathU5BadgeIcon: React.FC<{ stageNumber: number; accentColor: string }> = ({
  stageNumber,
  accentColor,
}) => {
  if (stageNumber === 5) {
    return (
      <svg viewBox="0 0 48 48" className="w-9 h-9 shrink-0" aria-hidden="true">
        <circle cx="24" cy="24" r="20" fill="#FEF3C7" stroke="#D97706" strokeWidth="2.5" />
        <path
          d="M16 14 H32 V22 C32 26.8 28.5 30 24 30 C19.5 30 16 26.8 16 22 V14 Z"
          fill="#F59E0B"
          stroke="#92400E"
          strokeWidth="2"
        />
        <path d="M24 30 V35 M18 35 H30" stroke="#92400E" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="24" cy="21" r="3" fill="#FEF9C3" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 48 48" className="w-9 h-9 shrink-0" aria-hidden="true">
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
      <circle cx="24" cy="24" r="12" fill="#0F172A" stroke={accentColor} strokeWidth="2.4" />
      <circle cx="24" cy="24" r="4" fill="#FDE047" />
    </svg>
  );
};

const MathU5BadgeShelf: React.FC<{
  stages: StageMeta[];
  unlockedMap: Record<string, boolean>;
}> = ({ stages, unlockedMap }) => {
  const unlockedCount = stages.filter((s) => unlockedMap[s.id]).length;

  return (
    <section
      aria-label="油耗精算室榮譽徽章櫃"
      className="bg-white rounded-2xl border-2 border-slate-200 px-4 py-2.5 space-y-2"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Gauge className="w-5 h-5 text-sky-700" />
          <h3 className="text-sm font-black text-slate-900">油耗精算室榮譽徽章櫃</h3>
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
              data-testid={`g4s2-u5-badge-slot-${stage.id}`}
              data-unlocked={unlocked ? 'true' : 'false'}
              className={`rounded-xl border-2 px-2.5 py-2 flex items-center gap-2 transition-all ${
                unlocked
                  ? 'bg-sky-50/70 border-sky-300 shadow-xs'
                  : 'bg-slate-50 border-slate-200 opacity-75'
              }`}
            >
              {unlocked ? (
                <MathU5BadgeIcon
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

/** 康軒四下 U5《小數乘法》單屏大廳（棒球場補給站與 F1 油耗精算室） */
export const MathU5Hub: React.FC<UnitHubProps> = ({ unit, onSelectStage }) => {
  const { getStage } = useProgress();
  const heroArt = MATH_STORYBOOK_META.g4s2U5DecimalMul;

  const unlockedMap: Record<string, boolean> = {};
  for (const stage of unit.stages) {
    unlockedMap[stage.id] = getStage(unit.id, stage.id).badgeUnlocked;
  }

  return (
    <div
      data-testid="g4s2-u5-hub-root"
      className="w-full max-w-[1440px] mx-auto flex flex-col justify-between gap-2.5 h-full"
    >
      {/* 棒球場補給站與 F1 油耗精算室橫幅 */}
      <section className="bg-sky-950 text-white rounded-3xl px-6 py-3 border-2 border-sky-800 flex items-center justify-between gap-6">
        <div className="min-w-0 space-y-0.5">
          <div className="flex items-center gap-2">
            <span className="text-xs font-black bg-sky-400 text-slate-950 px-2.5 py-0.5 rounded-md">
              {unit.gradeLabel}・{unit.unitCode}《{unit.title}》
            </span>
            <span className="text-xs font-bold text-amber-300 flex items-center gap-1">
              <Gauge className="w-3.5 h-3.5" />
              Decimal Fuel &amp; Supply Lab
            </span>
          </div>
          <h2 className="text-2xl lg:text-3xl font-black tracking-tight">{unit.themeTitle}</h2>
          <p className="text-sm xl:text-base text-sky-100/90 font-medium max-w-4xl">
            {unit.description}
          </p>
        </div>

        <div className="hidden md:flex items-center shrink-0">
          <BaseStorybookFrame
            testId="g4s2-u5-hub-hero-art"
            dataAssetKey={heroArt.key}
            src={heroArt.src}
            alt={heroArt.alt}
            objectPositionClass={heroArt.objectPositionClass}
            className="w-[152px] xl:w-[178px] aspect-video rounded-2xl border-2 border-sky-300/85 shadow-[0_0_20px_rgba(56,189,248,0.35)]"
          />
        </div>
      </section>

      {/* 五大關卡卡片（前 4 關 2×2 ＋ 第 5 關滿版補給總控室） */}
      <section aria-label="小數乘法五大關卡" className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
        {unit.stages.map((stage) => {
          const rec = getStage(unit.id, stage.id);
          const isDone = rec.status === 'completed';
          const isDoing = rec.status === 'in_progress';
          const isBossChallenge = stage.stageNumber === 5;

          return (
            <button
              key={stage.id}
              id={`btn-g4s2-u5-enter-${stage.id}`}
              data-testid={`g4s2-u5-enter-${stage.id}`}
              type="button"
              onClick={() => onSelectStage(stage.id)}
              className={`pit-btn text-left rounded-2xl border-2 px-5 py-2.5 flex items-center justify-between gap-4 cursor-pointer group ${
                isBossChallenge
                  ? 'md:col-span-2 bg-amber-50/90 hover:bg-amber-100/80 border-amber-400 hover:border-amber-700 shadow-[0_4px_0_#d97706]'
                  : 'bg-white hover:bg-sky-50/60 border-slate-300 hover:border-sky-800 shadow-[0_4px_0_#cbd5e1]'
              }`}
            >
              <div className="space-y-0.5 min-w-0">
                <div className="flex items-center gap-2">
                  <span
                    className="text-xs font-black text-white px-2.5 py-0.5 rounded-lg"
                    style={{ backgroundColor: stage.badge.accentColor }}
                  >
                    關卡 {stage.stageNumber}（{stage.sectionCode}）
                  </span>
                  {isDone && (
                    <span className="inline-flex items-center gap-1 text-xs font-extrabold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      已過關
                    </span>
                  )}
                  {isDoing && !isDone && (
                    <span className="text-xs font-extrabold text-sky-800 bg-sky-100 px-2 py-0.5 rounded-full">
                      練習中
                    </span>
                  )}
                </div>

                <h3 className="text-lg lg:text-xl xl:text-2xl font-black text-slate-900 group-hover:text-sky-800 transition-colors">
                  {stage.title}
                </h3>
                <p className="text-sm xl:text-base font-bold text-slate-600 truncate">
                  {stage.subtitle}
                </p>
              </div>

              <div
                className={`w-12 h-12 rounded-2xl text-white flex items-center justify-center shrink-0 transition-colors ${
                  isBossChallenge
                    ? 'bg-amber-700 group-hover:bg-slate-900'
                    : 'bg-sky-950 group-hover:bg-sky-600'
                }`}
              >
                <ChevronRight className="w-6 h-6" />
              </div>
            </button>
          );
        })}
      </section>

      {/* 油耗精算室 5 枚榮譽徽章展示櫃 */}
      <MathU5BadgeShelf stages={unit.stages} unlockedMap={unlockedMap} />
    </div>
  );
};

export const MATH_U5_STAGE_COMPONENTS: Record<string, ComponentType<StageProps>> = {
  'stage-1': MathU5Stage1,
  'stage-2': MathU5Stage2,
  'stage-3': MathU5Stage3,
  'stage-4': MathU5Stage4,
  'stage-5': MathU5Stage5,
};
