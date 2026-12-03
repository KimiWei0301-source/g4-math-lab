import React from 'react';
import { Flag } from 'lucide-react';

export interface F1CarGraphicProps {
  bodyColor?: string;
  accentColor?: string;
  numberLabel?: string;
  className?: string;
}

export const F1CarGraphic: React.FC<F1CarGraphicProps> = ({
  bodyColor = '#dc2626',
  accentColor = '#fbbf24',
  numberLabel = '09',
  className = 'w-36 h-14',
}) => {
  return (
    <svg
      viewBox="0 0 180 70"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* 尾翼 */}
      <path d="M12 22H28L32 42H16L12 22Z" fill="#0F172A" />
      <rect x="8" y="18" width="22" height="6" rx="2" fill={accentColor} />
      {/* 車身底盤 */}
      <path
        d="M22 42L44 26H110L156 38L170 44V49H20V42Z"
        fill={bodyColor}
        stroke="#0F172A"
        strokeWidth="2.5"
      />
      {/* 駕駛座艙與安全帽 */}
      <path d="M72 26L84 16H104L112 26H72Z" fill="#1E293B" />
      <circle cx="94" cy="22" r="6" fill={accentColor} stroke="#0F172A" strokeWidth="2" />
      {/* 側箱車號 */}
      <rect x="58" y="31" width="28" height="13" rx="4" fill="#FFFFFF" />
      <text
        x="72"
        y="41"
        textAnchor="middle"
        fill="#0F172A"
        fontSize="10"
        fontWeight="900"
        fontFamily="monospace"
      >
        {numberLabel}
      </text>
      {/* 前鼻翼 */}
      <rect x="150" y="45" width="24" height="5" rx="2" fill={accentColor} stroke="#0F172A" strokeWidth="1.5" />
      {/* 後輪與前輪 */}
      <circle cx="44" cy="49" r="13" fill="#0F172A" />
      <circle cx="44" cy="49" r="6" fill="#CBD5E1" />
      <circle cx="136" cy="49" r="12" fill="#0F172A" />
      <circle cx="136" cy="49" r="5.5" fill="#CBD5E1" />
    </svg>
  );
};

export interface F1CarTrackProps {
  totalLaps: number;
  currentLaps: number;
  status: 'idle' | 'sputter_lap1' | 'finish';
  bodyColor?: string;
}

/**
 * 迷你賽道情境驗證元件（用於關卡 4 衝刺圈數與「分母跟著乘 21 格導致跑 1 圈沒油拋錨」動畫）
 */
export const F1CarTrack: React.FC<F1CarTrackProps> = ({
  totalLaps,
  currentLaps,
  status,
  bodyColor = '#dc2626',
}) => {
  const progressPercent =
    status === 'finish'
      ? 86
      : status === 'sputter_lap1'
        ? Math.round((1 / Math.max(2, totalLaps)) * 82)
        : Math.min(84, Math.round((currentLaps / Math.max(1, totalLaps)) * 82));

  return (
    <div
      data-testid="f1-car-track"
      className="w-full bg-slate-800 rounded-2xl px-4 py-1.5 border-2 border-slate-900 text-white"
    >
      <div className="flex items-center justify-between text-xs font-extrabold text-slate-300 mb-1">
        <span>起跑線</span>
        <div className="flex items-center gap-2.5">
          {Array.from({ length: totalLaps }).map((_, idx) => {
            const lapNum = idx + 1;
            const passed =
              status === 'finish' ||
              (status === 'sputter_lap1' ? lapNum <= 1 : lapNum <= currentLaps);
            return (
              <span
                key={lapNum}
                className={`px-2.5 py-0.5 rounded-full border ${
                  passed
                    ? 'bg-amber-400 text-slate-950 border-amber-300'
                    : 'bg-slate-700 text-slate-300 border-slate-600'
                }`}
              >
                第 {lapNum} 圈
              </span>
            );
          })}
        </div>
        <span className="inline-flex items-center gap-1 text-emerald-300">
          <Flag className="w-3.5 h-3.5" />
          終點（{totalLaps} 圈）
        </span>
      </div>

      {/* 賽道直線與車輛位置 */}
      <div className="relative h-11 bg-slate-700 rounded-xl border border-slate-600 overflow-hidden px-3 flex items-center">
        <div className="absolute inset-x-4 top-1/2 border-t-2 border-dashed border-slate-400/50" />
        <div className="absolute right-0 inset-y-0 w-4 checkered-strip" />

        <div
          className="relative z-10 transition-all duration-500 ease-out flex items-center"
          style={{ marginLeft: `${progressPercent}%` }}
        >
          <F1CarGraphic bodyColor={bodyColor} className="w-22 h-9" />
          {status === 'sputter_lap1' && (
            <span
              data-testid="car-sputter-badge"
              className="ml-1 bg-amber-300 text-slate-950 text-xs font-black px-2.5 py-1 rounded-full whitespace-nowrap shadow"
            >
              噗噗…第 1 圈跑完就沒油停下啦！
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
