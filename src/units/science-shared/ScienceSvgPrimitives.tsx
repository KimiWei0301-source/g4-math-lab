import React, { useId } from 'react';
import type { BulbBrightness, SideDir } from '../../utils/circuitEngine';

/**
 * 產生含元件語意前綴且跨實例不碰撞之 SVG `<defs>` ID 前綴（移除 React useId 內含之冒號）。
 */
export function useSvgPrefix(namespace: string): string {
  const raw = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  return `${namespace}-${raw}`;
}

export interface ScienceCircuitDefsProps {
  /** 由 useSvgPrefix 產生之唯一前綴 */
  prefix: string;
}

/**
 * 自然 U3／U4 共用精繪漸層與柔光濾鏡庫：
 * 對齊 ScienceLightEnergySvg 與 ScienceCircuitCompareSvg 畫風，所有 ID 皆加 prefix 避免同頁碰撞。
 */
export const ScienceCircuitDefs: React.FC<ScienceCircuitDefsProps> = ({ prefix: p }) => (
  <defs>
    {/* 深藍暗房與實驗台質感 */}
    <radialGradient id={`${p}-darkroom`} cx="36%" cy="32%" r="78%">
      <stop offset="0%" stopColor="#1e355e" />
      <stop offset="55%" stopColor="#0f1f3d" />
      <stop offset="100%" stopColor="#081226" />
    </radialGradient>
    <linearGradient id={`${p}-wood-bench`} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#5c4330" />
      <stop offset="14%" stopColor="#463325" />
      <stop offset="82%" stopColor="#35261b" />
      <stop offset="100%" stopColor="#261b13" />
    </linearGradient>
    <linearGradient id={`${p}-lab-slate`} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#1e293b" />
      <stop offset="50%" stopColor="#132036" />
      <stop offset="100%" stopColor="#0b1324" />
    </linearGradient>
    <linearGradient id={`${p}-bench-top`} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#64748b" />
      <stop offset="22%" stopColor="#475569" />
      <stop offset="72%" stopColor="#334155" />
      <stop offset="100%" stopColor="#1e293b" />
    </linearGradient>

    {/* 紅黑立體乾電池 */}
    <linearGradient id={`${p}-batt-dark`} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#475569" />
      <stop offset="24%" stopColor="#1e293b" />
      <stop offset="76%" stopColor="#0f172a" />
      <stop offset="100%" stopColor="#020617" />
    </linearGradient>
    <linearGradient id={`${p}-batt-red`} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#f87171" />
      <stop offset="30%" stopColor="#dc2626" />
      <stop offset="80%" stopColor="#991b1b" />
      <stop offset="100%" stopColor="#7f1d1d" />
    </linearGradient>
    <linearGradient id={`${p}-batt-warm`} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#fbbf24" />
      <stop offset="32%" stopColor="#d97706" />
      <stop offset="82%" stopColor="#92400e" />
      <stop offset="100%" stopColor="#78350f" />
    </linearGradient>
    <linearGradient id={`${p}-brass`} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#fef08a" />
      <stop offset="38%" stopColor="#f59e0b" />
      <stop offset="100%" stopColor="#b45309" />
    </linearGradient>

    {/* 燈泡螺紋底座 */}
    <linearGradient id={`${p}-screw`} x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stopColor="#64748b" />
      <stop offset="28%" stopColor="#e2e8f0" />
      <stop offset="56%" stopColor="#94a3b8" />
      <stop offset="82%" stopColor="#cbd5e1" />
      <stop offset="100%" stopColor="#475569" />
    </linearGradient>

    {/* 四段亮度玻璃燈泡（off | dim | normal | bright） */}
    <radialGradient id={`${p}-bulb-off`} cx="36%" cy="30%" r="70%">
      <stop offset="0%" stopColor="#475569" stopOpacity="0.92" />
      <stop offset="48%" stopColor="#1e293b" stopOpacity="0.96" />
      <stop offset="100%" stopColor="#0f172a" />
    </radialGradient>
    <radialGradient id={`${p}-bulb-dim`} cx="44%" cy="40%" r="65%">
      <stop offset="0%" stopColor="#fef3c7" />
      <stop offset="42%" stopColor="#f59e0b" />
      <stop offset="85%" stopColor="#b45309" />
      <stop offset="100%" stopColor="#78350f" />
    </radialGradient>
    <radialGradient id={`${p}-bulb-normal`} cx="42%" cy="36%" r="66%">
      <stop offset="0%" stopColor="#ffffff" />
      <stop offset="32%" stopColor="#fef08a" />
      <stop offset="72%" stopColor="#facc15" />
      <stop offset="100%" stopColor="#ca8a04" />
    </radialGradient>
    <radialGradient id={`${p}-bulb-bright`} cx="46%" cy="40%" r="64%">
      <stop offset="0%" stopColor="#ffffff" />
      <stop offset="52%" stopColor="#fef9c3" />
      <stop offset="84%" stopColor="#fde047" />
      <stop offset="100%" stopColor="#f59e0b" />
    </radialGradient>

    {/* 三段放射燈泡光暈 */}
    <radialGradient id={`${p}-glow-dim`} cx="50%" cy="50%" r="50%">
      <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.62" />
      <stop offset="55%" stopColor="#d97706" stopOpacity="0.2" />
      <stop offset="100%" stopColor="#d97706" stopOpacity="0" />
    </radialGradient>
    <radialGradient id={`${p}-glow-normal`} cx="50%" cy="50%" r="50%">
      <stop offset="0%" stopColor="#fef08a" stopOpacity="0.88" />
      <stop offset="48%" stopColor="#facc15" stopOpacity="0.38" />
      <stop offset="100%" stopColor="#facc15" stopOpacity="0" />
    </radialGradient>
    <radialGradient id={`${p}-glow-bright`} cx="50%" cy="50%" r="50%">
      <stop offset="0%" stopColor="#ffffff" stopOpacity="0.98" />
      <stop offset="28%" stopColor="#fef9c3" stopOpacity="0.88" />
      <stop offset="60%" stopColor="#fde047" stopOpacity="0.46" />
      <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
    </radialGradient>

    {/* 溫和琥珀短路過熱波紋光暈（零紅叉） */}
    <radialGradient id={`${p}-overheat-glow`} cx="50%" cy="50%" r="50%">
      <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.52" />
      <stop offset="62%" stopColor="#fb923c" stopOpacity="0.22" />
      <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
    </radialGradient>

    {/* 立體 LED 圓頂（祖母綠／紅寶石／暗態） */}
    <radialGradient id={`${p}-led-off`} cx="35%" cy="28%" r="70%">
      <stop offset="0%" stopColor="#64748b" />
      <stop offset="55%" stopColor="#334155" />
      <stop offset="100%" stopColor="#1e293b" />
    </radialGradient>
    <radialGradient id={`${p}-led-emerald`} cx="36%" cy="28%" r="70%">
      <stop offset="0%" stopColor="#ecfdf5" />
      <stop offset="30%" stopColor="#6ee7b7" />
      <stop offset="68%" stopColor="#10b981" />
      <stop offset="100%" stopColor="#047857" />
    </radialGradient>
    <radialGradient id={`${p}-led-emerald-glow`} cx="50%" cy="50%" r="50%">
      <stop offset="0%" stopColor="#a7f3d0" stopOpacity="0.92" />
      <stop offset="48%" stopColor="#34d399" stopOpacity="0.44" />
      <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
    </radialGradient>
    <radialGradient id={`${p}-led-ruby`} cx="36%" cy="28%" r="70%">
      <stop offset="0%" stopColor="#ffe4e6" />
      <stop offset="34%" stopColor="#fb7185" />
      <stop offset="72%" stopColor="#e11d48" />
      <stop offset="100%" stopColor="#881337" />
    </radialGradient>

    {/* 立體手電筒金屬筒身與鏡片 */}
    <linearGradient id={`${p}-torch-body`} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#cbd5e1" />
      <stop offset="26%" stopColor="#64748b" />
      <stop offset="72%" stopColor="#1e293b" />
      <stop offset="100%" stopColor="#0f172a" />
    </linearGradient>
    <linearGradient id={`${p}-torch-head`} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#f8fafc" />
      <stop offset="32%" stopColor="#94a3b8" />
      <stop offset="76%" stopColor="#334155" />
      <stop offset="100%" stopColor="#0f172a" />
    </linearGradient>
    <radialGradient id={`${p}-torch-lens`} cx="45%" cy="45%" r="58%">
      <stop offset="0%" stopColor="#ffffff" />
      <stop offset="48%" stopColor="#fef08a" />
      <stop offset="100%" stopColor="#f59e0b" />
    </radialGradient>

    {/* 太陽與藍紫晶格太陽能板 */}
    <radialGradient id={`${p}-sun-halo`} cx="50%" cy="50%" r="50%">
      <stop offset="0%" stopColor="#fef08a" stopOpacity="0.92" />
      <stop offset="52%" stopColor="#facc15" stopOpacity="0.34" />
      <stop offset="100%" stopColor="#facc15" stopOpacity="0" />
    </radialGradient>
    <radialGradient id={`${p}-sun-core`} cx="36%" cy="34%" r="68%">
      <stop offset="0%" stopColor="#fef9c3" />
      <stop offset="48%" stopColor="#fbbf24" />
      <stop offset="100%" stopColor="#d97706" />
    </radialGradient>
    <linearGradient id={`${p}-solar-cell`} x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stopColor="#312e81" />
      <stop offset="45%" stopColor="#1d4ed8" />
      <stop offset="100%" stopColor="#4338ca" />
    </linearGradient>
    <linearGradient id={`${p}-beam-cone`} x1="0" y1="0.5" x2="1" y2="0.5">
      <stop offset="0%" stopColor="#fef08a" stopOpacity="0.46" />
      <stop offset="55%" stopColor="#fde047" stopOpacity="0.2" />
      <stop offset="100%" stopColor="#fde047" stopOpacity="0.04" />
    </linearGradient>

    {/* 柔和光束濾鏡 */}
    <filter id={`${p}-soft-glow`} x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation="3.2" result="blur" />
      <feMerge>
        <feMergeNode in="blur" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
    <filter id={`${p}-drop-shadow`} x="-10%" y="-10%" width="120%" height="128%">
      <feDropShadow dx="0" dy="2" stdDeviation="2" floodColor="#020617" floodOpacity="0.45" />
    </filter>
  </defs>
);

// ==================== 溫和琥珀短路過熱波紋（嚴禁紅叉） ====================

export interface WarmAmberOverheatRippleProps {
  prefix: string;
  cx: number;
  cy: number;
  rx: number;
  ry: number;
}

export const WarmAmberOverheatRipple: React.FC<WarmAmberOverheatRippleProps> = ({
  prefix: p,
  cx,
  cy,
  rx,
  ry,
}) => (
  <g aria-hidden="true">
    <ellipse cx={cx} cy={cy} rx={rx + 18} ry={ry + 14} fill={`url(#${p}-overheat-glow)`} />
    <ellipse
      cx={cx}
      cy={cy}
      rx={rx + 6}
      ry={ry + 5}
      fill="none"
      stroke="#fbbf24"
      strokeWidth="2.4"
      strokeDasharray="7 5"
      className="sci-heat-ripple"
    />
    <ellipse
      cx={cx}
      cy={cy}
      rx={rx + 14}
      ry={ry + 11}
      fill="none"
      stroke="#fb923c"
      strokeWidth="1.8"
      strokeOpacity="0.72"
      strokeDasharray="5 6"
      className="sci-heat-ripple"
    />
    {/* 上升溫熱波紋曲線 */}
    {[-18, 0, 18].map((dx) => (
      <path
        key={dx}
        d={`M ${cx + dx} ${cy - ry - 3} Q ${cx + dx - 4} ${cy - ry - 10} ${cx + dx} ${cy - ry - 16} Q ${cx + dx + 4} ${cy - ry - 22} ${cx + dx} ${cy - ry - 27}`}
        fill="none"
        stroke="#fcd34d"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.88"
        className="sci-energy-shimmer"
      />
    ))}
  </g>
);

// ==================== 紅黑立體乾電池 ====================

export interface Battery3DProps {
  prefix: string;
  x: number;
  y: number;
  width: number;
  height: number;
  positiveSide?: SideDir;
  overheat?: boolean;
  verboseLabels?: boolean;
  fontSize?: number;
}

export const Battery3D: React.FC<Battery3DProps> = ({
  prefix: p,
  x,
  y,
  width: w,
  height: h,
  positiveSide = 'right',
  overheat = false,
  verboseLabels = false,
  fontSize,
}) => {
  const redW = Math.round(w * (verboseLabels ? 0.34 : 0.3));
  const nubW = Math.max(5, Math.round(w * 0.095));
  const nubH = Math.round(h * 0.48);
  const nubY = y + Math.round((h - nubH) / 2);
  const r = Math.min(7, Math.round(h * 0.17));
  const textSize = fontSize ?? Math.max(11, Math.round(h * 0.38));
  const isRight = positiveSide === 'right';
  const posFill = overheat ? `url(#${p}-batt-warm)` : `url(#${p}-batt-red)`;

  return (
    <g filter={`url(#${p}-drop-shadow)`}>
      {/* 正極黃銅凸頭 */}
      <rect
        x={isRight ? x + w - 1 : x - nubW + 1}
        y={nubY}
        width={nubW}
        height={nubH}
        rx="2.4"
        fill={`url(#${p}-brass)`}
        stroke="#92400e"
        strokeWidth="1.2"
      />
      {/* 電池負極側深灰金屬圓柱主體 */}
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={r}
        fill={`url(#${p}-batt-dark)`}
        stroke={overheat ? '#fbbf24' : '#94a3b8'}
        strokeWidth={overheat ? '2.2' : '1.4'}
      />
      {/* 電池正極側紅環帶（短路發燙時透出溫和琥珀暖光） */}
      {isRight ? (
        <path
          d={`M ${x + w - redW} ${y + 0.7} H ${x + w - r} Q ${x + w - 0.7} ${y + 0.7} ${x + w - 0.7} ${y + r} V ${y + h - r} Q ${x + w - 0.7} ${y + h - 0.7} ${x + w - r} ${y + h - 0.7} H ${x + w - redW} Z`}
          fill={posFill}
        />
      ) : (
        <path
          d={`M ${x + r} ${y + 0.7} H ${x + redW} V ${y + h - 0.7} H ${x + r} Q ${x + 0.7} ${y + h - 0.7} ${x + 0.7} ${y + h - r} V ${y + r} Q ${x + 0.7} ${y + 0.7} ${x + r} ${y + 0.7} Z`}
          fill={posFill}
        />
      )}
      {/* 金色分隔細環 */}
      <line
        x1={isRight ? x + w - redW : x + redW}
        y1={y + 1.5}
        x2={isRight ? x + w - redW : x + redW}
        y2={y + h - 1.5}
        stroke="#fcd34d"
        strokeWidth="1.6"
        opacity="0.88"
      />
      {/* 圓柱上方立體反光條 */}
      <rect
        x={x + 4}
        y={y + 3}
        width={w - 8}
        height={Math.max(3, h * 0.18)}
        rx="2"
        fill="#ffffff"
        opacity="0.28"
      />
      {/* 底部微陰影帶 */}
      <rect
        x={x + 4}
        y={y + h - Math.max(3, h * 0.14) - 1.5}
        width={w - 8}
        height={Math.max(2.5, h * 0.14)}
        rx="1.5"
        fill="#020617"
        opacity="0.32"
      />
      {/* 正負極清晰標示 */}
      <text
        x={isRight ? x + w - redW * 0.5 : x + redW * 0.5}
        y={y + h * 0.65}
        fill="#fef9c3"
        fontSize={verboseLabels ? Math.round(h * 0.36) : textSize}
        fontWeight="900"
        textAnchor="middle"
      >
        {verboseLabels ? '＋正極' : '＋'}
      </text>
      <text
        x={isRight ? x + (w - redW) * 0.42 : x + redW + (w - redW) * 0.58}
        y={y + h * 0.65}
        fill="#e2e8f0"
        fontSize={verboseLabels ? Math.round(h * 0.36) : textSize}
        fontWeight="900"
        textAnchor="middle"
      >
        {verboseLabels ? '－負極' : '－'}
      </text>
    </g>
  );
};

// ==================== 四段亮度立體玻璃小燈泡 ====================

export interface GlassBulb3DProps {
  prefix: string;
  cx: number;
  cy: number;
  radius?: number;
  brightness: BulbBrightness;
  removed?: boolean;
  label?: string;
  labelOffsetY?: number;
}

export const GlassBulb3D: React.FC<GlassBulb3DProps> = ({
  prefix: p,
  cx,
  cy,
  radius: r = 20,
  brightness,
  removed = false,
  label,
  labelOffsetY = 71,
}) => {
  const haloSpec =
    brightness === 'bright'
      ? { r: r * 2.75, opacity: 0.96, fill: `url(#${p}-glow-bright)`, globe: `url(#${p}-bulb-bright)` }
      : brightness === 'normal'
        ? { r: r * 2.05, opacity: 0.74, fill: `url(#${p}-glow-normal)`, globe: `url(#${p}-bulb-normal)` }
        : brightness === 'dim'
          ? { r: r * 1.42, opacity: 0.36, fill: `url(#${p}-glow-dim)`, globe: `url(#${p}-bulb-dim)` }
          : { r: 0, opacity: 0, fill: '', globe: `url(#${p}-bulb-off)` };

  const rayAngles = [-145, -118, -90, -62, -35, -8, 188];

  return (
    <g
      transform={`translate(${cx}, ${cy})`}
      data-bulb-brightness={removed ? 'removed' : brightness}
    >
      {removed ? (
        <g>
          <circle
            cx="0"
            cy="-2"
            r={r + 2}
            fill="#0b1324"
            stroke="#64748b"
            strokeWidth="2.2"
            strokeDasharray="5 4"
          />
          <rect
            x={-r * 0.48}
            y={r * 0.74}
            width={r * 0.96}
            height={r * 0.42}
            rx="2"
            fill="#1e293b"
            stroke="#475569"
            strokeWidth="1.4"
            strokeDasharray="3 2"
          />
          <text x="0" y="3" fill="#cbd5e1" fontSize="11.5" fontWeight="900" textAnchor="middle">
            已拆下
          </text>
        </g>
      ) : (
        <g>
          {/* 外層放射光暈：dim 微暈 ／ normal 明顯金暈 ／ bright 超強白金大光暈 */}
          {haloSpec.r > 0 && (
            <circle
              cx="0"
              cy="-4"
              r={haloSpec.r}
              fill={haloSpec.fill}
              opacity={haloSpec.opacity}
              className={brightness === 'bright' ? 'atlas-glow-pulse' : undefined}
            />
          )}
          {brightness === 'bright' && (
            <g
              stroke="#fef9c3"
              strokeWidth="2.6"
              strokeLinecap="round"
              opacity="0.95"
              className="atlas-glow-pulse"
            >
              {rayAngles.map((deg) => {
                const rad = (deg * Math.PI) / 180;
                const r1 = r * 1.38;
                const r2 = r * 1.98;
                return (
                  <line
                    key={deg}
                    x1={Math.cos(rad) * r1}
                    y1={-4 + Math.sin(rad) * r1}
                    x2={Math.cos(rad) * r2}
                    y2={-4 + Math.sin(rad) * r2}
                  />
                );
              })}
            </g>
          )}
          {brightness === 'normal' && (
            <g stroke="#fde047" strokeWidth="1.8" strokeLinecap="round" opacity="0.68">
              {[-125, -90, -55].map((deg) => {
                const rad = (deg * Math.PI) / 180;
                const r1 = r * 1.32;
                const r2 = r * 1.62;
                return (
                  <line
                    key={deg}
                    x1={Math.cos(rad) * r1}
                    y1={-4 + Math.sin(rad) * r1}
                    x2={Math.cos(rad) * r2}
                    y2={-4 + Math.sin(rad) * r2}
                  />
                );
              })}
            </g>
          )}

          {/* 玻璃球本體 */}
          <circle
            cx="0"
            cy="-4"
            r={r}
            fill={haloSpec.globe}
            stroke={
              brightness === 'off'
                ? '#94a3b8'
                : brightness === 'dim'
                  ? '#d97706'
                  : brightness === 'normal'
                    ? '#fef08a'
                    : '#ffffff'
            }
            strokeWidth={brightness === 'bright' ? '2.6' : '2'}
          />
          {/* 內核微白點（僅 normal / bright 強化亮度階差） */}
          {brightness === 'bright' && (
            <circle cx="0" cy="-6" r={r * 0.48} fill="#ffffff" opacity="0.72" />
          )}
          {brightness === 'normal' && (
            <circle cx="0" cy="-6" r={r * 0.28} fill="#ffffff" opacity="0.44" />
          )}

          {/* 內部支架與鋸齒鎢絲 */}
          <path
            d={`M ${-r * 0.28} ${r * 0.62 - 4} L ${-r * 0.28} ${r * 0.04 - 4} L ${-r * 0.1} ${-r * 0.24 - 4} L ${r * 0.08} ${r * 0.04 - 4} L ${r * 0.26} ${-r * 0.24 - 4} L ${r * 0.28} ${r * 0.62 - 4}`}
            fill="none"
            stroke={
              brightness === 'off'
                ? '#64748b'
                : brightness === 'dim'
                  ? '#fef3c7'
                  : brightness === 'normal'
                    ? '#b45309'
                    : '#d97706'
            }
            strokeWidth={Math.max(1.5, r * 0.095)}
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={brightness === 'off' ? 0.85 : 0.92}
          />
          {/* 玻璃彎月高光反射 */}
          <path
            d={`M ${-r * 0.58} ${-r * 0.18 - 4} A ${r * 0.62} ${r * 0.62} 0 0 1 ${-r * 0.12} ${-r * 0.62 - 4}`}
            fill="none"
            stroke="#ffffff"
            strokeWidth={Math.max(1.8, r * 0.12)}
            strokeLinecap="round"
            opacity={brightness === 'off' ? '0.42' : '0.86'}
          />

          {/* 側邊螺紋金屬殼 */}
          <rect
            x={-r * 0.5}
            y={r * 0.64}
            width={r}
            height={r * 0.6}
            rx="2.5"
            fill={`url(#${p}-screw)`}
            stroke="#475569"
            strokeWidth="1.4"
          />
          <line
            x1={-r * 0.48}
            y1={r * 0.84}
            x2={r * 0.48}
            y2={r * 0.84}
            stroke="#475569"
            strokeWidth="1.3"
          />
          <line
            x1={-r * 0.48}
            y1={r * 1.04}
            x2={r * 0.48}
            y2={r * 1.04}
            stroke="#475569"
            strokeWidth="1.3"
          />
          {/* 絕緣黑環與底部灰色錫點 */}
          <rect x={-r * 0.34} y={r * 1.24} width={r * 0.68} height={r * 0.14} rx="1" fill="#1e293b" />
          <ellipse
            cx="0"
            cy={r * 1.44}
            rx={r * 0.28}
            ry={r * 0.16}
            fill="#94a3b8"
            stroke="#334155"
            strokeWidth="1.1"
          />
        </g>
      )}
      {label && (
        <g transform={`translate(0, ${labelOffsetY})`}>
          <rect
            x="-54"
            y="-12"
            width="108"
            height="19"
            rx="9.5"
            fill="#0f172a"
            fillOpacity="0.84"
            stroke={
              brightness === 'bright'
                ? '#fde047'
                : brightness === 'normal'
                  ? '#facc15'
                  : brightness === 'dim'
                    ? '#d97706'
                    : '#475569'
            }
            strokeWidth="1.2"
          />
          <text
            x="0"
            y="1.5"
            fill={
              brightness === 'bright'
                ? '#fef9c3'
                : brightness === 'normal'
                  ? '#fde047'
                  : brightness === 'dim'
                    ? '#fcd34d'
                    : '#cbd5e1'
            }
            fontSize="11"
            fontWeight="900"
            textAnchor="middle"
          >
            {label}
          </text>
        </g>
      )}
    </g>
  );
};

// ==================== 立體長短腳 LED ====================

export interface LedDome3DProps {
  prefix: string;
  x: number;
  y: number;
  longLegSide: SideDir;
  isLit: boolean;
  scale?: number;
  showLegLabels?: boolean;
  color?: 'emerald' | 'ruby';
}

export const LedDome3D: React.FC<LedDome3DProps> = ({
  prefix: p,
  x,
  y,
  longLegSide,
  isLit,
  scale = 1,
  showLegLabels = false,
  color = 'emerald',
}) => {
  const leftIsLong = longLegSide === 'left';
  const domeFill = !isLit
    ? `url(#${p}-led-off)`
    : color === 'ruby'
      ? `url(#${p}-led-ruby)`
      : `url(#${p}-led-emerald)`;

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      {isLit && (
        <circle
          cx="0"
          cy="-4"
          r="46"
          fill={`url(#${p}-led-emerald-glow)`}
          className="atlas-glow-pulse"
        />
      )}
      {/* 金屬長腳（＋正極，帶紅棕導線標誌）與短腳（－負極，銀灰） */}
      <line
        x1="-11"
        y1="20"
        x2="-11"
        y2={leftIsLong ? 56 : 36}
        stroke={leftIsLong ? '#f87171' : '#cbd5e1'}
        strokeWidth="5.2"
        strokeLinecap="round"
      />
      <line
        x1="-12.2"
        y1="21"
        x2="-12.2"
        y2={leftIsLong ? 54 : 34}
        stroke="#ffffff"
        strokeWidth="1.2"
        strokeOpacity="0.45"
        strokeLinecap="round"
      />
      <line
        x1="11"
        y1="20"
        x2="11"
        y2={leftIsLong ? 36 : 56}
        stroke={leftIsLong ? '#cbd5e1' : '#f87171'}
        strokeWidth="5.2"
        strokeLinecap="round"
      />
      <line
        x1="9.8"
        y1="21"
        x2="9.8"
        y2={leftIsLong ? 34 : 54}
        stroke="#ffffff"
        strokeWidth="1.2"
        strokeOpacity="0.45"
        strokeLinecap="round"
      />

      {/* 立體圓頂透明膠殼 */}
      <path
        d="M -19 14 V -10 A 19 19 0 0 1 19 -10 V 14 Z"
        fill={domeFill}
        stroke={isLit ? '#d1fae5' : '#94a3b8'}
        strokeWidth="2.2"
      />
      {/* 內部反射杯與支架細節 */}
      <path
        d="M -9 14 V -1 L -3 -6 H 3 L 9 -1 V 14"
        fill="none"
        stroke={isLit ? '#ecfdf5' : '#64748b'}
        strokeWidth="1.6"
        opacity="0.7"
      />
      <polygon
        points="-5,-2 5,-2 3,4 -3,4"
        fill={isLit ? '#ffffff' : '#475569'}
        opacity={isLit ? 0.92 : 0.7}
      />
      {/* 圓頂左側彎月反光 */}
      <path
        d="M -12 8 V -9 A 12 12 0 0 1 -3 -20"
        fill="none"
        stroke="#ffffff"
        strokeWidth="3"
        strokeLinecap="round"
        opacity={isLit ? '0.78' : '0.38'}
      />
      {/* 底部圓盤法蘭環 */}
      <rect
        x="-23"
        y="13"
        width="46"
        height="7"
        rx="3"
        fill={`url(#${p}-screw)`}
        stroke="#475569"
        strokeWidth="1.4"
      />

      {showLegLabels && (
        <>
          <text
            x="-52"
            y={leftIsLong ? 51 : 24}
            fill={leftIsLong ? '#fca5a5' : '#cbd5e1'}
            fontSize="12"
            fontWeight="900"
            textAnchor="end"
          >
            {leftIsLong ? '長腳（＋）' : '短腳（－）'}
          </text>
          <text
            x="52"
            y={leftIsLong ? 24 : 51}
            fill={leftIsLong ? '#cbd5e1' : '#fca5a5'}
            fontSize="12"
            fontWeight="900"
            textAnchor="start"
          >
            {leftIsLong ? '短腳（－）' : '長腳（＋）'}
          </text>
        </>
      )}
    </g>
  );
};

// ==================== 立體金屬手電筒 ====================

export interface Flashlight3DProps {
  prefix: string;
  x: number;
  y: number;
  angleDeg?: number;
  scale?: number;
  isLit: boolean;
}

/** 中心原點位於筒身中段，燈頭預設朝右（angleDeg = 0） */
export const Flashlight3D: React.FC<Flashlight3DProps> = ({
  prefix: p,
  x,
  y,
  angleDeg = 0,
  scale = 1,
  isLit,
}) => (
  <g transform={`translate(${x}, ${y}) rotate(${angleDeg}) scale(${scale})`}>
    {/* 尾蓋與金屬筒身 */}
    <rect
      x="-24"
      y="-10"
      width="32"
      height="20"
      rx="4.5"
      fill={`url(#${p}-torch-body)`}
      stroke={isLit ? '#fef08a' : '#94a3b8'}
      strokeWidth="1.5"
    />
    {/* 防滑握把直紋 */}
    {[-17, -12, -7].map((gx) => (
      <line
        key={gx}
        x1={gx}
        y1="-7"
        x2={gx}
        y2="7"
        stroke="#0f172a"
        strokeWidth="1.4"
        opacity="0.55"
      />
    ))}
    {/* 上方開關推鈕 */}
    <rect
      x="-4"
      y="-12.5"
      width="9"
      height="4.2"
      rx="2"
      fill={isLit ? '#f59e0b' : '#64748b'}
      stroke="#fef3c7"
      strokeWidth="0.9"
    />
    {/* 擴口反射燈頭 */}
    <polygon
      points="7,-10 21,-16 21,16 7,10"
      fill={`url(#${p}-torch-head)`}
      stroke={isLit ? '#fde68a' : '#94a3b8'}
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
    {/* 燈頭玻璃鏡片 */}
    <ellipse
      cx="21"
      cy="0"
      rx="3.8"
      ry="14.5"
      fill={isLit ? `url(#${p}-torch-lens)` : '#475569'}
      stroke={isLit ? '#ffffff' : '#94a3b8'}
      strokeWidth="1.1"
    />
    {/* 筒身頂部金屬反光條 */}
    <rect x="-20" y="-7.2" width="24" height="3" rx="1.5" fill="#ffffff" opacity="0.28" />
  </g>
);

// ==================== 立體柔光太陽 ====================

export interface SunOrb3DProps {
  prefix: string;
  cx: number;
  cy: number;
  radius?: number;
  pulse?: boolean;
}

export const SunOrb3D: React.FC<SunOrb3DProps> = ({
  prefix: p,
  cx,
  cy,
  radius: r = 20,
  pulse = true,
}) => (
  <g>
    <circle
      cx={cx}
      cy={cy}
      r={r * 1.85}
      fill={`url(#${p}-sun-halo)`}
      className={pulse ? 'atlas-glow-pulse' : undefined}
    />
    <g stroke="#f59e0b" strokeWidth="2.4" strokeLinecap="round" opacity="0.88">
      {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
        const rad = (deg * Math.PI) / 180;
        return (
          <line
            key={deg}
            x1={cx + Math.cos(rad) * (r * 1.18)}
            y1={cy + Math.sin(rad) * (r * 1.18)}
            x2={cx + Math.cos(rad) * (r * 1.48)}
            y2={cy + Math.sin(rad) * (r * 1.48)}
          />
        );
      })}
    </g>
    <circle
      cx={cx}
      cy={cy}
      r={r}
      fill={`url(#${p}-sun-core)`}
      stroke="#fef08a"
      strokeWidth="2"
    />
    <circle cx={cx - r * 0.32} cy={cy - r * 0.32} r={r * 0.24} fill="#ffffff" opacity="0.52" />
  </g>
);

// ==================== 藍紫晶格太陽能板 ====================

export interface SolarPanel3DProps {
  prefix: string;
  width: number;
  height: number;
  energized?: boolean;
}

/** 中心原點位於板面正中央 */
export const SolarPanel3D: React.FC<SolarPanel3DProps> = ({
  prefix: p,
  width: w,
  height: h,
  energized = false,
}) => {
  const hw = w / 2;
  const hh = h / 2;
  const cols = 4;
  return (
    <g>
      <rect
        x={-hw - 2}
        y={-hh - 2}
        width={w + 4}
        height={h + 4}
        rx="4"
        fill="#e2e8f0"
        stroke="#475569"
        strokeWidth="1.5"
      />
      <rect
        x={-hw}
        y={-hh}
        width={w}
        height={h}
        rx="2.5"
        fill={`url(#${p}-solar-cell)`}
      />
      <g stroke="#93c5fd" strokeWidth="1.15" opacity="0.88">
        {Array.from({ length: cols - 1 }).map((_, idx) => {
          const lx = -hw + ((idx + 1) * w) / cols;
          return <line key={lx} x1={lx} y1={-hh} x2={lx} y2={hh} />;
        })}
        <line x1={-hw} y1="0" x2={hw} y2="0" />
      </g>
      {/* 斜向晶面玻璃反光 */}
      <polygon
        points={`${-hw + 4},${-hh} ${-hw + w * 0.34},${-hh} ${-hw + w * 0.18},${hh} ${-hw},${hh}`}
        fill="#ffffff"
        opacity={energized ? 0.38 : 0.2}
        className={energized ? 'sci-energy-shimmer' : undefined}
      />
    </g>
  );
};
