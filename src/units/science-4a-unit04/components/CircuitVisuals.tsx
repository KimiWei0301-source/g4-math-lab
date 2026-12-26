import React from 'react';
import type {
  BasicCircuitConfig,
  BasicCircuitEval,
  BatteryWiring,
  BulbBrightness,
  BulbWiring,
  LedCircuitEval,
  MaterialId,
  MaterialItem,
  SideDir,
} from '../../../utils/circuitEngine';
import {
  Battery3D,
  GlassBulb3D,
  LedDome3D,
  ScienceCircuitDefs,
  useSvgPrefix,
  WarmAmberOverheatRipple,
} from '../../science-shared/ScienceSvgPrimitives';
import type { CircuitMythKind, FaultCircuitKind } from '../utils/scienceUnit04Generator';

// ==================== 0. 11 種高辨識度導體／不良導體實物 SVG 片段 ====================

function renderMaterialArtwork(id: MaterialId, p: string): React.ReactNode {
  switch (id) {
    case 'copper_strip':
      return (
        <g>
          <defs>
            <linearGradient id={`${p}-cu`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fdba74" />
              <stop offset="45%" stopColor="#c2410c" />
              <stop offset="80%" stopColor="#ea580c" />
              <stop offset="100%" stopColor="#7c2d12" />
            </linearGradient>
          </defs>
          <rect x="8" y="10" width="48" height="16" rx="3" fill={`url(#${p}-cu)`} stroke="#ffedd5" strokeWidth="1.2" />
          <polygon points="18,10 29,10 21,26 12,26" fill="#ffffff" opacity="0.32" />
          <circle cx="14" cy="18" r="1.8" fill="#7c2d12" stroke="#fed7aa" strokeWidth="0.8" />
          <circle cx="50" cy="18" r="1.8" fill="#7c2d12" stroke="#fed7aa" strokeWidth="0.8" />
        </g>
      );
    case 'paperclip':
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path
            d="M 18 22 H 45 A 6 6 0 0 0 45 10 H 19 A 8 8 0 0 0 19 26 H 47"
            stroke="#334155"
            strokeWidth="5"
          />
          <path
            d="M 18 22 H 45 A 6 6 0 0 0 45 10 H 19 A 8 8 0 0 0 19 26 H 47"
            stroke="#e2e8f0"
            strokeWidth="2.8"
          />
          <path d="M 20 10 H 44" stroke="#ffffff" strokeWidth="1.1" opacity="0.85" />
        </g>
      );
    case 'aluminum_foil':
      return (
        <g>
          <defs>
            <linearGradient id={`${p}-alu`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#f8fafc" />
              <stop offset="35%" stopColor="#94a3b8" />
              <stop offset="68%" stopColor="#e2e8f0" />
              <stop offset="100%" stopColor="#64748b" />
            </linearGradient>
          </defs>
          <polygon
            points="9,12 22,8 37,11 54,8 56,26 41,28 24,25 8,27"
            fill={`url(#${p}-alu)`}
            stroke="#ffffff"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          <polyline points="22,8 27,18 24,25" fill="none" stroke="#ffffff" strokeWidth="1.4" opacity="0.8" />
          <polyline points="37,11 33,20 41,28" fill="none" stroke="#475569" strokeWidth="1.2" opacity="0.55" />
          <polyline points="48,9 44,19 56,26" fill="none" stroke="#ffffff" strokeWidth="1.2" opacity="0.65" />
        </g>
      );
    case 'metal_spoon':
      return (
        <g>
          <defs>
            <linearGradient id={`${p}-spn`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f8fafc" />
              <stop offset="50%" stopColor="#cbd5e1" />
              <stop offset="100%" stopColor="#475569" />
            </linearGradient>
          </defs>
          <rect x="27" y="14.5" width="31" height="7" rx="3.5" fill={`url(#${p}-spn)`} stroke="#475569" strokeWidth="1.1" />
          <ellipse cx="18" cy="18" rx="12" ry="8.5" fill={`url(#${p}-spn)`} stroke="#475569" strokeWidth="1.2" />
          <ellipse cx="17" cy="17.2" rx="7.5" ry="4.5" fill="#94a3b8" opacity="0.45" />
          <path d="M 11 15 A 8 5 0 0 1 20 13" fill="none" stroke="#ffffff" strokeWidth="1.6" strokeLinecap="round" />
        </g>
      );
    case 'pencil_lead':
      return (
        <g data-material-detail="exposed-graphite-tip">
          {/* 削尖黃木鉛筆筆身 */}
          <rect x="5" y="11" width="26" height="14" rx="2" fill="#facc15" stroke="#a16207" strokeWidth="1.2" />
          <line x1="6" y1="15.5" x2="31" y2="15.5" stroke="#fde047" strokeWidth="2.4" />
          <line x1="6" y1="21" x2="31" y2="21" stroke="#ca8a04" strokeWidth="2.2" />
          {/* 削開的淺木錐 */}
          <polygon points="31,11 45,15 45,21 31,25" fill="#fde68a" stroke="#92400e" strokeWidth="1.1" strokeLinejoin="round" />
          {/* 特別凸顯外露的深灰金屬光澤石墨筆芯 */}
          <polygon points="43,14.4 60,18 43,21.6" fill="#1e293b" stroke="#cbd5e1" strokeWidth="1.2" strokeLinejoin="round" />
          <line x1="45" y1="16.4" x2="56" y2="18" stroke="#e2e8f0" strokeWidth="1.4" strokeLinecap="round" />
          <circle cx="51" cy="18" r="10" fill="none" stroke="#94a3b8" strokeOpacity="0.45" strokeDasharray="2.5 2.5" />
        </g>
      );
    case 'eraser':
      return (
        <g>
          <rect x="8" y="9" width="26" height="18" rx="2.5" fill="#2563eb" stroke="#1e3a8a" strokeWidth="1.2" />
          <rect x="11" y="13" width="20" height="4" rx="1" fill="#dbeafe" opacity="0.85" />
          <path
            d="M 34 9 H 53 A 3 3 0 0 1 56 12 V 24 A 3 3 0 0 1 53 27 H 34 Z"
            fill="#f8fafc"
            stroke="#94a3b8"
            strokeWidth="1.3"
          />
          <line x1="34" y1="22" x2="55" y2="22" stroke="#cbd5e1" strokeWidth="2" />
        </g>
      );
    case 'plastic_ruler':
      return (
        <g>
          <rect x="6" y="10" width="52" height="16" rx="2.5" fill="#bae6fd" fillOpacity="0.88" stroke="#0284c7" strokeWidth="1.3" />
          {[12, 18, 24, 30, 36, 42, 48, 52].map((tx, i) => (
            <line
              key={tx}
              x1={tx}
              y1="10.5"
              x2={tx}
              y2={i % 2 === 0 ? 18 : 15}
              stroke="#0369a1"
              strokeWidth="1.2"
            />
          ))}
          <line x1="10" y1="22.5" x2="50" y2="22.5" stroke="#ffffff" strokeWidth="1.6" strokeOpacity="0.7" strokeLinecap="round" />
        </g>
      );
    case 'wood_stick':
      return (
        <g>
          <defs>
            <linearGradient id={`${p}-wd`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fde68a" />
              <stop offset="55%" stopColor="#d9a066" />
              <stop offset="100%" stopColor="#a16207" />
            </linearGradient>
          </defs>
          <rect x="6" y="11" width="52" height="14" rx="7" fill={`url(#${p}-wd)`} stroke="#78350f" strokeWidth="1.2" />
          <path d="M 14 15.5 Q 28 13.5 48 16" fill="none" stroke="#92400e" strokeOpacity="0.45" strokeWidth="1.1" />
          <path d="M 12 20.5 Q 34 22.5 52 19.5" fill="none" stroke="#92400e" strokeOpacity="0.45" strokeWidth="1.1" />
        </g>
      );
    case 'glass_plate':
      return (
        <g>
          <rect x="10" y="7" width="44" height="22" rx="4.5" fill="#cffafe" fillOpacity="0.62" stroke="#67e8f9" strokeWidth="1.8" />
          <polygon points="18,8 27,8 19,28 12,28" fill="#ffffff" opacity="0.65" />
          <polygon points="32,8 37,8 29,28 25,28" fill="#ffffff" opacity="0.48" />
        </g>
      );
    case 'tissue':
      return (
        <g>
          <path
            d="M 11 23 Q 16 10 30 11 Q 44 8 53 16 Q 55 24 46 27 Q 31 29 15 27 Z"
            fill="#ffffff"
            stroke="#94a3b8"
            strokeWidth="1.3"
          />
          <path d="M 19 22 Q 30 16 44 19" fill="none" stroke="#cbd5e1" strokeWidth="1.3" strokeLinecap="round" />
          <path d="M 24 14 Q 34 15 41 13" fill="none" stroke="#e2e8f0" strokeWidth="1.2" strokeLinecap="round" />
        </g>
      );
    case 'straw':
    default:
      return (
        <g>
          <path d="M 8 24 L 40 24 L 51 11" fill="none" stroke="#fb7185" strokeWidth="7.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M 14 24 H 20 M 26 24 H 32 M 44 19.5 L 47.5 15.2" stroke="#ffffff" strokeWidth="7.2" opacity="0.88" />
          <ellipse cx="8" cy="24" rx="2.5" ry="3.7" fill="#ffe4e6" stroke="#be123c" strokeWidth="1" />
          <ellipse cx="51" cy="11" rx="3.4" ry="2.2" transform="rotate(-48 51 11)" fill="#ffe4e6" stroke="#be123c" strokeWidth="1" />
        </g>
      );
  }
}

export interface MaterialItemSvgProps {
  materialId: MaterialId;
  className?: string;
  framed?: boolean;
}

/** 11 種導體／不良導體獨立實物小圖（可用於關卡 2 預測卡與關卡 5c 開關鈕） */
export const MaterialItemSvg: React.FC<MaterialItemSvgProps> = ({
  materialId,
  className = 'w-12 h-7 shrink-0',
  framed = true,
}) => {
  const p = useSvgPrefix(`sci4-mat-${materialId}`);
  return (
    <svg
      viewBox="0 0 64 36"
      data-testid={`material-icon-${materialId}`}
      className={framed ? `${className} rounded-lg bg-slate-800/95 border border-slate-500/80` : className}
      aria-hidden="true"
    >
      {renderMaterialArtwork(materialId, p)}
    </svg>
  );
};

// ==================== 1. 關卡 1：基礎接點實驗桌 SVG ====================

export interface BasicCircuitBenchSvgProps {
  config: BasicCircuitConfig;
  /** null 表示尚未按「通電測試！」，絕不提前亮燈或顯示短路 */
  evalResult: BasicCircuitEval | null;
}

export const BasicCircuitBenchSvg: React.FC<BasicCircuitBenchSvgProps> = ({
  config,
  evalResult,
}) => {
  const p = useSvgPrefix('sci4-basic');
  const isLit = Boolean(evalResult?.isLit);
  const overheat = Boolean(evalResult?.batteryOverheat);
  const brightness: BulbBrightness = isLit ? 'normal' : 'off';

  const batPos = { x: 164, y: 126 };
  const batNeg = { x: 76, y: 126 };
  const bulbSide = { x: 392, y: 108 };
  const bulbBottom = { x: 404, y: 120 };

  const resolveBatPt = (end: BasicCircuitConfig['wireA']['batteryEnd'], offsetY: number) => {
    if (end === 'positive') return { x: batPos.x, y: batPos.y + offsetY };
    if (end === 'negative') return { x: batNeg.x, y: batNeg.y + offsetY };
    return { x: 118, y: 174 + offsetY };
  };

  const resolveBulbPt = (
    end: BasicCircuitConfig['wireA']['bulbEnd'],
    fromBatEnd: BasicCircuitConfig['wireA']['batteryEnd'],
    isWireA: boolean
  ) => {
    if (end === 'side_thread') return { x: bulbSide.x, y: bulbSide.y + (isWireA ? -2 : 4) };
    if (end === 'bottom_tip') return { x: bulbBottom.x + (isWireA ? -3 : 3), y: bulbBottom.y };
    if (end === 'direct_other_pole') {
      return fromBatEnd === 'positive' ? { x: batNeg.x, y: batNeg.y + 18 } : { x: batPos.x, y: batPos.y + 18 };
    }
    return { x: 315, y: isWireA ? 64 : 176 };
  };

  const aStart = resolveBatPt(config.wireA.batteryEnd, -6);
  const aEnd = resolveBulbPt(config.wireA.bulbEnd, config.wireA.batteryEnd, true);
  const bStart = resolveBatPt(config.wireB.batteryEnd, 6);
  const bEnd = resolveBulbPt(config.wireB.bulbEnd, config.wireB.batteryEnd, false);

  const wireAPath =
    config.wireA.bulbEnd === 'direct_other_pole'
      ? `M ${aStart.x} ${aStart.y} C 190 48, 45 48, ${aEnd.x} ${aEnd.y}`
      : `M ${aStart.x} ${aStart.y} C 235 42, 305 42, ${aEnd.x} ${aEnd.y}`;
  const wireBPathFull =
    config.wireB.bulbEnd === 'direct_other_pole'
      ? `M ${bStart.x} ${bStart.y} C 45 196, 195 196, ${bEnd.x} ${bEnd.y}`
      : `M ${bStart.x} ${bStart.y} C 180 194, 330 190, ${bEnd.x} ${bEnd.y}`;

  return (
    <svg
      viewBox="0 0 540 220"
      className="block w-full max-w-[515px] xl:max-w-[610px] aspect-[540/220] mx-auto rounded-2xl bg-slate-950 border-2 border-amber-700/60 shadow-inner"
      role="img"
      aria-label="電池與小燈泡接點實驗桌"
    >
      <ScienceCircuitDefs prefix={p} />

      {/* 溫潤深木紋電路實驗台桌面 */}
      <rect x="0" y="0" width="540" height="220" fill={`url(#${p}-wood-bench)`} />
      {[44, 88, 132, 176].map((ly) => (
        <line key={ly} x1="0" y1={ly} x2="540" y2={ly} stroke="#1c140e" strokeOpacity="0.32" strokeWidth="1.2" />
      ))}
      <rect x="10" y="34" width="520" height="176" rx="14" fill="#0f172a" fillOpacity="0.38" stroke="#d97706" strokeOpacity="0.24" strokeWidth="1.2" />

      {/* 短路溫和琥珀過熱波紋（僅按通電後發生短路時出現，零紅叉） */}
      {overheat && (
        <g data-testid="battery-overheat-warning">
          <WarmAmberOverheatRipple prefix={p} cx={120} cy={126} rx={52} ry={30} />
          <rect x="44" y="60" width="154" height="22" rx="11" fill="#fef3c7" stroke="#d97706" strokeWidth="1.8" />
          <text x="121" y="75" fill="#92400e" fontSize="11.5" fontWeight="900" textAnchor="middle">
            危險短路！電池發燙了！
          </text>
        </g>
      )}

      {/* 紅黑立體乾電池 */}
      <Battery3D prefix={p} x={76} y={102} width={82} height={48} positiveSide="right" overheat={overheat} />
      <text x="119" y="203" fill="#fde68a" fontSize="11.5" fontWeight="900" textAnchor="middle" opacity="0.9">
        乾電池（左負右正）
      </text>

      {/* 小燈泡與兩個接點清晰標註 */}
      <GlassBulb3D prefix={p} cx={404} cy={90} radius={20} brightness={brightness} />
      <text x="456" y="109" fill="#bfdbfe" fontSize="11.5" fontWeight="900">
        ← 側邊螺紋
      </text>
      <text x="456" y="128" fill="#fef08a" fontSize="11.5" fontWeight="900">
        ← 底部錫點
      </text>

      {/* 紅線 A（陰影＋絕緣皮＋通路流動電流光點） */}
      <path d={wireAPath} fill="none" stroke="#020617" strokeOpacity="0.45" strokeWidth="7" strokeLinecap="round" transform="translate(0, 2)" />
      <path d={wireAPath} fill="none" stroke="#ef4444" strokeWidth="5" strokeLinecap="round" />
      <path d={wireAPath} fill="none" stroke="#fca5a5" strokeWidth="1.4" strokeOpacity="0.65" strokeLinecap="round" />
      {(isLit || overheat) && (
        <path
          d={wireAPath}
          fill="none"
          stroke="#fef08a"
          strokeWidth="2.4"
          strokeDasharray="5 10"
          strokeLinecap="round"
          className="atlas-beam-flow"
        />
      )}
      <circle cx={aStart.x} cy={aStart.y} r="5.8" fill="#ef4444" stroke="#ffffff" strokeWidth="1.8" />
      <circle cx={aEnd.x} cy={aEnd.y} r="5.8" fill="#ef4444" stroke="#ffffff" strokeWidth="1.8" />

      {/* 藍線 B（若含開關則於中段顯示立體閘刀開關） */}
      {config.switchPresent ? (
        <>
          <path d={`M ${bStart.x} ${bStart.y} C 120 194, 175 194, 224 188`} fill="none" stroke="#3b82f6" strokeWidth="5" strokeLinecap="round" />
          <path d={`M 294 188 C 340 190, 370 165, ${bEnd.x} ${bEnd.y}`} fill="none" stroke="#3b82f6" strokeWidth="5" strokeLinecap="round" />
          {isLit && (
            <>
              <path d={`M ${bStart.x} ${bStart.y} C 120 194, 175 194, 224 188`} fill="none" stroke="#fef08a" strokeWidth="2.2" strokeDasharray="5 9" className="atlas-beam-flow" />
              <path d={`M 294 188 C 340 190, 370 165, ${bEnd.x} ${bEnd.y}`} fill="none" stroke="#fef08a" strokeWidth="2.2" strokeDasharray="5 9" className="atlas-beam-flow" />
            </>
          )}
          {/* 立體開關絕緣底座與銅閘刀 */}
          <rect x="212" y="180" width="94" height="16" rx="5" fill="#1e293b" stroke="#94a3b8" strokeWidth="1.4" />
          <circle cx="224" cy="188" r="5.8" fill={`url(#${p}-brass)`} stroke="#ffffff" strokeWidth="1.2" />
          <circle cx="294" cy="188" r="5.8" fill={`url(#${p}-brass)`} stroke="#ffffff" strokeWidth="1.2" />
          <line
            x1="224"
            y1="188"
            x2={config.switchClosed ? 294 : 282}
            y2={config.switchClosed ? 188 : 160}
            stroke={config.switchClosed ? '#34d399' : '#fbbf24'}
            strokeWidth="5.2"
            strokeLinecap="round"
          />
          <circle cx={config.switchClosed ? 278 : 272} cy={config.switchClosed ? 188 : 165} r="4.5" fill="#0f172a" stroke="#e2e8f0" strokeWidth="1.4" />
          <text x="259" y="211" fill={config.switchClosed ? '#6ee7b7' : '#fde68a'} fontSize="11" fontWeight="900" textAnchor="middle">
            {config.switchClosed ? '開關：已壓下閉合' : '開關：打開斷路'}
          </text>
        </>
      ) : (
        <>
          <path d={wireBPathFull} fill="none" stroke="#020617" strokeOpacity="0.45" strokeWidth="7" strokeLinecap="round" transform="translate(0, 2)" />
          <path d={wireBPathFull} fill="none" stroke="#3b82f6" strokeWidth="5" strokeLinecap="round" />
          <path d={wireBPathFull} fill="none" stroke="#93c5fd" strokeWidth="1.4" strokeOpacity="0.65" strokeLinecap="round" />
          {isLit && (
            <path
              d={wireBPathFull}
              fill="none"
              stroke="#fef08a"
              strokeWidth="2.4"
              strokeDasharray="5 10"
              strokeLinecap="round"
              className="atlas-beam-flow"
            />
          )}
        </>
      )}
      <circle cx={bStart.x} cy={bStart.y} r="5.8" fill="#3b82f6" stroke="#ffffff" strokeWidth="1.8" />
      <circle cx={bEnd.x} cy={bEnd.y} r="5.8" fill="#3b82f6" stroke="#ffffff" strokeWidth="1.8" />

      {/* 頂部狀態膠囊（未測試前一律保持待機） */}
      <rect
        x="110"
        y="6"
        width="320"
        height="24"
        rx="12"
        fill="#0f172a"
        fillOpacity="0.88"
        stroke={isLit ? '#facc15' : overheat ? '#f59e0b' : '#64748b'}
        strokeWidth="1.5"
      />
      <text
        x="270"
        y="22"
        fill={isLit ? '#fef08a' : overheat ? '#fcd34d' : '#cbd5e1'}
        fontSize="12.5"
        fontWeight="900"
        textAnchor="middle"
      >
        {evalResult === null
          ? '待機中：調整好接點再按「通電測試！」'
          : isLit
            ? '通路完成！小燈泡明亮發光！'
            : overheat
              ? '短路警告！正負極沒經燈絲直接接通！'
              : '斷路未通電！小燈泡沒有亮'}
      </text>
    </svg>
  );
};

// ==================== 2. 關卡 1 題型 2：迷你接法判讀圖 SVG ====================

export const MiniDiagramSvg: React.FC<{
  config: BasicCircuitConfig;
  revealedEval: BasicCircuitEval | null;
}> = ({ config, revealedEval }) => {
  const p = useSvgPrefix('sci4-mini');
  const isLit = Boolean(revealedEval?.isLit);
  const overheat = Boolean(revealedEval?.batteryOverheat);

  const aBat = config.wireA.batteryEnd === 'positive' ? { x: 86, y: 74 } : { x: 34, y: 74 };
  const bBat = config.wireB.batteryEnd === 'positive' ? { x: 86, y: 84 } : { x: 34, y: 84 };

  const resolveMiniBulb = (
    end: BasicCircuitConfig['wireA']['bulbEnd'],
    fromPole: BasicCircuitConfig['wireA']['batteryEnd']
  ) => {
    if (end === 'side_thread') return { x: 165, y: 62 };
    if (end === 'bottom_tip') return { x: 174, y: 71 };
    if (end === 'direct_other_pole') return fromPole === 'positive' ? { x: 34, y: 84 } : { x: 86, y: 84 };
    return { x: 136, y: 102 };
  };

  const aEnd = resolveMiniBulb(config.wireA.bulbEnd, config.wireA.batteryEnd);
  const bEnd = resolveMiniBulb(config.wireB.bulbEnd, config.wireB.batteryEnd);

  return (
    <svg viewBox="0 0 220 120" className="w-full h-[112px] rounded-xl bg-slate-900" aria-hidden="true">
      <ScienceCircuitDefs prefix={p} />
      <rect x="0" y="0" width="220" height="120" rx="10" fill={`url(#${p}-wood-bench)`} />
      <rect x="6" y="6" width="208" height="108" rx="8" fill="#0f172a" fillOpacity="0.45" />

      {overheat && <WarmAmberOverheatRipple prefix={p} cx={60} cy={77} rx={30} ry={18} />}
      <Battery3D prefix={p} x={34} y={62} width={50} height={30} positiveSide="right" overheat={overheat} fontSize={12} />
      <GlassBulb3D prefix={p} cx={174} cy={52} radius={13} brightness={isLit ? 'normal' : 'off'} />

      <path
        d={
          config.wireA.bulbEnd === 'direct_other_pole'
            ? `M ${aBat.x} ${aBat.y} C 102 22, 18 22, ${aEnd.x} ${aEnd.y}`
            : `M ${aBat.x} ${aBat.y} C 115 24, 140 24, ${aEnd.x} ${aEnd.y}`
        }
        fill="none"
        stroke="#ef4444"
        strokeWidth="3.6"
        strokeLinecap="round"
      />
      <path
        d={`M ${bBat.x} ${bBat.y} C 64 108, 145 108, ${bEnd.x} ${bEnd.y}`}
        fill="none"
        stroke="#3b82f6"
        strokeWidth="3.6"
        strokeLinecap="round"
      />
      <circle cx={aEnd.x} cy={aEnd.y} r="3.6" fill="#ffffff" stroke="#ef4444" strokeWidth="1.2" />
      <circle cx={bEnd.x} cy={bEnd.y} r="3.6" fill="#ffffff" stroke="#3b82f6" strokeWidth="1.2" />
    </svg>
  );
};

// ==================== 3. 關卡 2：導電測試夾電路台 SVG ====================

export interface ConductorTesterSvgProps {
  items: MaterialItem[];
  /** 是否已按下「夾上通電驗證！」；false 時全部燈泡保持暗態絕不洩題 */
  tested: boolean;
}

export const ConductorTesterSvg: React.FC<ConductorTesterSvgProps> = ({ items, tested }) => {
  const p = useSvgPrefix('sci4-cond');
  return (
    <svg
      viewBox="0 0 640 124"
      className="block w-full max-w-[600px] xl:max-w-[760px] aspect-[640/124] mx-auto rounded-2xl bg-slate-950 border-2 border-slate-600 shadow-inner"
      role="img"
      aria-label="四組材質導電測試電路台"
    >
      <ScienceCircuitDefs prefix={p} />
      <rect x="0" y="0" width="640" height="124" fill={`url(#${p}-wood-bench)`} />
      {items.map((item, idx) => {
        const x0 = 12 + idx * 156;
        const lit = tested && item.isConductor;
        const clipShift = tested ? 0 : 7;
        return (
          <g key={item.id} transform={`translate(${x0}, 8)`}>
            <rect
              x="0"
              y="0"
              width="148"
              height="108"
              rx="12"
              fill={`url(#${p}-lab-slate)`}
              stroke={tested ? (lit ? '#fde047' : '#64748b') : '#475569'}
              strokeWidth={lit ? '2.4' : '1.8'}
            />
            {/* 迷你迴路導線 */}
            <path d="M 38 76 H 16 V 30 H 62" fill="none" stroke="#ef4444" strokeWidth="2.8" strokeLinecap="round" />
            <path d="M 110 76 H 132 V 30 H 86" fill="none" stroke="#3b82f6" strokeWidth="2.8" strokeLinecap="round" />
            {lit && (
              <>
                <path d="M 38 76 H 16 V 30 H 62" fill="none" stroke="#fef08a" strokeWidth="1.5" strokeDasharray="4 6" className="atlas-beam-flow" />
                <path d="M 110 76 H 132 V 30 H 86" fill="none" stroke="#fef08a" strokeWidth="1.5" strokeDasharray="4 6" className="atlas-beam-flow" />
              </>
            )}
            {/* 左右金屬鱷魚夾（未測時微開，實測後夾住實物） */}
            <polygon points={`${34 - clipShift},71 ${44 - clipShift},76 ${34 - clipShift},81`} fill="#cbd5e1" stroke="#334155" strokeWidth="1" />
            <polygon points={`${114 + clipShift},71 ${104 + clipShift},76 ${114 + clipShift},81`} fill="#cbd5e1" stroke="#334155" strokeWidth="1" />

            {/* 夾槽中實際繪製之迷你材質實物圖 */}
            <rect x="42" y="59" width="64" height="33" rx="7" fill="#0b1324" stroke={lit ? '#fde047' : '#334155'} strokeWidth="1.4" />
            <g transform="translate(46, 61) scale(0.87, 0.78)">
              {renderMaterialArtwork(item.id, `${p}-bay-${idx}`)}
            </g>

            {/* 上方立體玻璃燈泡 */}
            <GlassBulb3D prefix={p} cx={74} cy={27} radius={11} brightness={lit ? 'normal' : 'off'} />

            {/* 測試狀態與名稱 */}
            <text
              x="74"
              y="54"
              fill={tested ? (lit ? '#fde047' : '#94a3b8') : '#94a3b8'}
              fontSize="9.5"
              fontWeight="900"
              textAnchor="middle"
            >
              {tested ? (lit ? '通電發亮！' : '不亮（斷路）') : '尚未夾上'}
            </text>
            <text x="74" y="103" fill="#f8fafc" fontSize="10.5" fontWeight="900" textAnchor="middle">
              {item.name}
            </text>
          </g>
        );
      })}
    </svg>
  );
};

// ==================== 4. 關卡 3 & 5c：棒球場串並聯雙燈塔 SVG ====================

export interface StadiumLightingSvgProps {
  batteryWiring: BatteryWiring;
  bulbWiring: BulbWiring;
  /** null 表示尚未通電，所有燈塔保持暗黑待機 */
  bulbBrightness: BulbBrightness[] | null;
  removedBulbIndex?: null | 0 | 1;
  canClickRemoveBulb?: boolean;
  onClickRemoveBulb?: (idx: 0 | 1) => void;
  switchLabel?: string;
}

export const StadiumLightingSvg: React.FC<StadiumLightingSvgProps> = ({
  batteryWiring,
  bulbWiring,
  bulbBrightness,
  removedBulbIndex = null,
  canClickRemoveBulb = false,
  onClickRemoveBulb,
  switchLabel,
}) => {
  const p = useSvgPrefix('sci4-stad');
  const b0: BulbBrightness = bulbBrightness ? bulbBrightness[0] ?? 'off' : 'off';
  const b1: BulbBrightness = bulbBrightness ? bulbBrightness[1] ?? 'off' : 'off';
  const anyLit = b0 !== 'off' || b1 !== 'off';

  const brightnessText = (b: BulbBrightness) =>
    b === 'bright' ? '超強亮' : b === 'normal' ? '標準亮' : b === 'dim' ? '微亮' : '未亮';

  const renderGroundBeam = (cx: number, b: BulbBrightness) => {
    if (b === 'off') return null;
    const spread = b === 'bright' ? 76 : b === 'normal' ? 52 : 30;
    const alpha = b === 'bright' ? 0.36 : b === 'normal' ? 0.2 : 0.09;
    return (
      <g pointerEvents="none">
        <polygon
          points={`${cx - 10},98 ${cx + 10},98 ${cx + spread},178 ${cx - spread},178`}
          fill="#fef08a"
          fillOpacity={alpha}
        />
        <ellipse cx={cx} cy="175" rx={spread * 0.72} ry="6.5" fill="#fef9c3" fillOpacity={alpha * 1.15} />
      </g>
    );
  };

  return (
    <svg
      viewBox="0 0 580 205"
      className="block w-full max-w-[554px] xl:max-w-[650px] aspect-[580/205] mx-auto rounded-2xl bg-slate-950 border-2 border-blue-400/55 shadow-inner"
      role="img"
      aria-label="棒球場串並聯照明配電台"
    >
      <ScienceCircuitDefs prefix={p} />
      <defs>
        <linearGradient id={`${p}-turf`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#059669" />
          <stop offset="100%" stopColor="#064e3b" />
        </linearGradient>
      </defs>

      {/* 夜空背景 */}
      <rect x="0" y="0" width="580" height="205" fill={`url(#${p}-darkroom)`} />
      {/* 遠景球場看台弧線 */}
      <path d="M 180 166 Q 380 144 580 166" fill="none" stroke="#334155" strokeWidth="10" opacity="0.55" />

      {/* 條紋球場草地 */}
      <rect x="0" y="166" width="580" height="39" fill={`url(#${p}-turf)`} />
      {[0, 96, 192, 288, 384, 480].map((sx) => (
        <rect key={sx} x={sx} y="166" width="48" height="39" fill="#10b981" fillOpacity="0.16" />
      ))}
      <line x1="0" y1="166" x2="580" y2="166" stroke="#6ee7b7" strokeWidth="2" />

      {/* 投射至草皮的聚光光錐（真實拉開微亮／標準亮／超強亮差別） */}
      {bulbWiring === 'single' ? (
        renderGroundBeam(404, b0)
      ) : bulbWiring === 'two_series' ? (
        <>
          {removedBulbIndex !== 0 && renderGroundBeam(326, b0)}
          {removedBulbIndex !== 1 && renderGroundBeam(466, b1)}
        </>
      ) : (
        <>
          {removedBulbIndex !== 0 && renderGroundBeam(340, b0)}
          {removedBulbIndex !== 1 && renderGroundBeam(480, b1)}
        </>
      )}

      {/* 左側立體電池盒區 */}
      <g>
        <rect x="16" y="28" width="170" height="128" rx="14" fill={`url(#${p}-wood-bench)`} stroke="#94a3b8" strokeWidth="1.8" />
        <rect x="22" y="34" width="158" height="116" rx="10" fill="#0f172a" fillOpacity="0.58" />
        <text x="101" y="52" fill="#bae6fd" fontSize="11.5" fontWeight="900" textAnchor="middle">
          {batteryWiring === 'single'
            ? '單顆電池'
            : batteryWiring === 'two_series'
              ? '雙電池串聯（正接負）'
              : '雙電池並聯（正接正）'}
        </text>

        {batteryWiring === 'single' && (
          <Battery3D prefix={p} x={62} y={80} width={72} height={38} />
        )}

        {batteryWiring === 'two_series' && (
          <g>
            <Battery3D prefix={p} x={27} y={82} width={66} height={34} fontSize={13} />
            <Battery3D prefix={p} x={100} y={82} width={66} height={34} fontSize={13} />
          </g>
        )}

        {batteryWiring === 'two_parallel' && (
          <g>
            <line x1="48" y1="78" x2="48" y2="120" stroke="#60a5fa" strokeWidth="3.5" strokeLinecap="round" />
            <line x1="48" y1="78" x2="58" y2="78" stroke="#60a5fa" strokeWidth="3" />
            <line x1="48" y1="120" x2="58" y2="120" stroke="#60a5fa" strokeWidth="3" />
            <line x1="149" y1="78" x2="149" y2="120" stroke="#f87171" strokeWidth="3.5" strokeLinecap="round" />
            <line x1="138" y1="78" x2="149" y2="78" stroke="#f87171" strokeWidth="3" />
            <line x1="138" y1="120" x2="149" y2="120" stroke="#f87171" strokeWidth="3" />
            <Battery3D prefix={p} x={58} y={63} width={78} height={30} fontSize={12} />
            <Battery3D prefix={p} x={58} y={105} width={78} height={30} fontSize={12} />
          </g>
        )}
      </g>

      {/* 右側燈塔桁架與接線區 */}
      {bulbWiring === 'single' ? (
        <>
          <line x1="398" y1="120" x2="394" y2="166" stroke="#64748b" strokeWidth="2.5" />
          <line x1="410" y1="120" x2="414" y2="166" stroke="#64748b" strokeWidth="2.5" />
          <path d="M 186 76 H 390 V 104" fill="none" stroke="#ef4444" strokeWidth="4.4" strokeLinecap="round" />
          <path d="M 186 132 H 404 V 118" fill="none" stroke="#3b82f6" strokeWidth="4.4" strokeLinecap="round" />
          {b0 !== 'off' && (
            <>
              <path d="M 186 76 H 390 V 104" fill="none" stroke="#fef08a" strokeWidth="2" strokeDasharray="5 9" className="atlas-beam-flow" />
              <path d="M 404 118 V 132 H 186" fill="none" stroke="#fef08a" strokeWidth="2" strokeDasharray="5 9" className="atlas-beam-flow" />
            </>
          )}
          <GlassBulb3D
            prefix={p}
            cx={404}
            cy={84}
            brightness={b0}
            label={bulbBrightness ? `探照燈：${brightnessText(b0)}` : '探照燈（待機）'}
            labelOffsetY={70}
          />
        </>
      ) : bulbWiring === 'two_series' ? (
        <>
          {[326, 466].map((tx) => (
            <g key={tx} stroke="#64748b" strokeWidth="2.2">
              <line x1={tx - 5} y1="118" x2={tx - 9} y2="166" />
              <line x1={tx + 5} y1="118" x2={tx + 9} y2="166" />
            </g>
          ))}
          {/* 串聯單一迴路 */}
          <path d="M 186 74 H 312 V 102" fill="none" stroke="#ef4444" strokeWidth="4.4" strokeLinecap="round" />
          <path d="M 326 114 H 452 V 102" fill="none" stroke="#f59e0b" strokeWidth="4.4" strokeLinecap="round" />
          <path d="M 466 114 V 142 H 186" fill="none" stroke="#3b82f6" strokeWidth="4.4" strokeLinecap="round" />
          {anyLit && (
            <path
              d="M 186 74 H 312 V 114 H 466 V 142 H 186"
              fill="none"
              stroke="#fef08a"
              strokeWidth="1.9"
              strokeDasharray="5 10"
              className="atlas-beam-flow"
            />
          )}
          <g
            onClick={() => canClickRemoveBulb && onClickRemoveBulb?.(0)}
            className={canClickRemoveBulb ? 'cursor-pointer' : undefined}
          >
            <GlassBulb3D
              prefix={p}
              cx={326}
              cy={84}
              brightness={b0}
              removed={removedBulbIndex === 0}
              label={bulbBrightness ? `1 號燈：${brightnessText(b0)}` : '1 號燈（串聯）'}
              labelOffsetY={70}
            />
          </g>
          <g
            onClick={() => canClickRemoveBulb && onClickRemoveBulb?.(1)}
            className={canClickRemoveBulb ? 'cursor-pointer' : undefined}
          >
            <GlassBulb3D
              prefix={p}
              cx={466}
              cy={84}
              brightness={b1}
              removed={removedBulbIndex === 1}
              label={bulbBrightness ? `2 號燈：${brightnessText(b1)}` : '2 號燈（串聯）'}
              labelOffsetY={70}
            />
          </g>
        </>
      ) : (
        <>
          {[340, 480].map((tx) => (
            <g key={tx} stroke="#64748b" strokeWidth="2.2">
              <line x1={tx - 5} y1="118" x2={tx - 9} y2="166" />
              <line x1={tx + 5} y1="118" x2={tx + 9} y2="166" />
            </g>
          ))}
          {/* 並聯獨立雙支路 */}
          <path d="M 186 58 H 468" fill="none" stroke="#ef4444" strokeWidth="4.4" strokeLinecap="round" />
          <line x1="328" y1="58" x2="328" y2="104" stroke="#ef4444" strokeWidth="3.8" />
          <line x1="468" y1="58" x2="468" y2="104" stroke="#ef4444" strokeWidth="3.8" />

          <path d="M 186 140 H 480" fill="none" stroke="#3b82f6" strokeWidth="4.4" strokeLinecap="round" />
          <line x1="340" y1="114" x2="340" y2="140" stroke="#3b82f6" strokeWidth="3.8" />
          <line x1="480" y1="114" x2="480" y2="140" stroke="#3b82f6" strokeWidth="3.8" />

          {b0 !== 'off' && (
            <path d="M 186 58 H 328 V 104 M 340 114 V 140 H 186" fill="none" stroke="#fef08a" strokeWidth="2" strokeDasharray="5 9" className="atlas-beam-flow" />
          )}
          {b1 !== 'off' && (
            <path d="M 186 58 H 468 V 104 M 480 114 V 140 H 186" fill="none" stroke="#fef08a" strokeWidth="2" strokeDasharray="5 9" className="atlas-beam-flow" />
          )}

          <g
            onClick={() => canClickRemoveBulb && onClickRemoveBulb?.(0)}
            className={canClickRemoveBulb ? 'cursor-pointer' : undefined}
          >
            <GlassBulb3D
              prefix={p}
              cx={340}
              cy={84}
              brightness={b0}
              removed={removedBulbIndex === 0}
              label={bulbBrightness ? `1 號燈：${brightnessText(b0)}` : '1 號燈（並聯）'}
              labelOffsetY={70}
            />
          </g>
          <g
            onClick={() => canClickRemoveBulb && onClickRemoveBulb?.(1)}
            className={canClickRemoveBulb ? 'cursor-pointer' : undefined}
          >
            <GlassBulb3D
              prefix={p}
              cx={480}
              cy={84}
              brightness={b1}
              removed={removedBulbIndex === 1}
              label={bulbBrightness ? `2 號燈：${brightnessText(b1)}` : '2 號燈（並聯）'}
              labelOffsetY={70}
            />
          </g>
        </>
      )}

      {/* 開關標籤置於導線圖層之上 */}
      {switchLabel && (
        <g>
          <rect x="192" y="124" width="110" height="24" rx="8" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.8" />
          <text x="247" y="140" fill="#7dd3fc" fontSize="10.5" fontWeight="900" textAnchor="middle">
            開關：{switchLabel}
          </text>
        </g>
      )}

      <text x="290" y="191" fill="#ecfdf5" fontSize="12" fontWeight="900" textAnchor="middle">
        {bulbWiring === 'two_series'
          ? '雙燈串聯線路：兩顆燈泡共用同一條電流路徑'
          : bulbWiring === 'two_parallel'
            ? '雙燈並聯線路：兩座燈塔各自擁有獨立通路'
            : '單座球場主探照燈'}
      </text>
    </svg>
  );
};

// ==================== 5. 關卡 3 題型 3：LED 極性翻轉實驗台 SVG ====================

export interface LedFlipBenchSvgProps {
  batteryPositiveSide: SideDir;
  ledLongLegSide: SideDir;
  /** null 表示尚未按通電測試 */
  evalResult: LedCircuitEval | null;
}

export const LedFlipBenchSvg: React.FC<LedFlipBenchSvgProps> = ({
  batteryPositiveSide,
  ledLongLegSide,
  evalResult,
}) => {
  const p = useSvgPrefix('sci4-led');
  const isLit = Boolean(evalResult?.isLit);

  return (
    <svg
      viewBox="0 0 540 205"
      className="block w-full max-w-[516px] xl:max-w-[610px] aspect-[540/205] mx-auto rounded-2xl bg-slate-950 border-2 border-emerald-400/55 shadow-inner"
      role="img"
      aria-label="LED 正負極性實驗台"
    >
      <ScienceCircuitDefs prefix={p} />
      <rect x="0" y="0" width="540" height="205" fill={`url(#${p}-wood-bench)`} />
      <rect x="12" y="10" width="516" height="185" rx="14" fill="#0f172a" fillOpacity="0.52" stroke="#34d399" strokeOpacity="0.24" strokeWidth="1.2" />

      {/* 連接導線與通路光點 */}
      <path
        d="M 176 146 H 100 V 92 H 254"
        fill="none"
        stroke={batteryPositiveSide === 'left' ? '#ef4444' : '#3b82f6'}
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M 364 146 H 440 V 92 H 286"
        fill="none"
        stroke={batteryPositiveSide === 'right' ? '#ef4444' : '#3b82f6'}
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {isLit && (
        <>
          <path d="M 176 146 H 100 V 92 H 254" fill="none" stroke="#a7f3d0" strokeWidth="2.2" strokeDasharray="5 9" className="atlas-beam-flow" />
          <path d="M 364 146 H 440 V 92 H 286" fill="none" stroke="#a7f3d0" strokeWidth="2.2" strokeDasharray="5 9" className="atlas-beam-flow" />
        </>
      )}

      {/* 上方立體圓頂長短腳 LED */}
      <LedDome3D
        prefix={p}
        x={270}
        y={56}
        longLegSide={ledLongLegSide}
        isLit={isLit}
        scale={1.04}
        showLegLabels
      />

      {/* 下方紅黑立體電池 */}
      <Battery3D
        prefix={p}
        x={176}
        y={124}
        width={188}
        height={44}
        positiveSide={batteryPositiveSide}
        verboseLabels
      />

      <text x="270" y="189" fill={isLit ? '#6ee7b7' : '#e2e8f0'} fontSize="12" fontWeight="900" textAnchor="middle">
        {evalResult === null
          ? '先觀察 LED 長短腳與電池正負極方向，再按「通電測試！」'
          : isLit
            ? '極性完全正確！LED 亮起漂亮綠光！'
            : 'LED 沒有亮！檢查長腳有沒有接到電池的「＋正極」喔！'}
      </text>
    </svg>
  );
};

// ==================== 6. 關卡 4：廢電池回收品與用電安全插畫 ＋ 巡檢儀表 SVG ====================

export const RecycleItemSvg: React.FC<{ itemId: string; className?: string }> = ({
  itemId,
  className = 'w-11 h-9 shrink-0',
}) => {
  const p = useSvgPrefix(`sci4-rec-${itemId}`);
  return (
    <svg
      viewBox="0 0 56 44"
      data-testid={`recycle-icon-${itemId}`}
      className={`${className} rounded-xl bg-slate-100 border border-slate-300`}
      aria-hidden="true"
    >
      <ScienceCircuitDefs prefix={p} />
      {itemId === 'rec-dry' && (
        <Battery3D prefix={p} x={8} y={12} width={36} height={20} fontSize={10} />
      )}
      {itemId === 'rec-recharge' && (
        <g>
          <rect x="44" y="17" width="4.5" height="10" rx="1.5" fill={`url(#${p}-brass)`} />
          <rect x="8" y="12" width="36" height="20" rx="4" fill="#059669" stroke="#064e3b" strokeWidth="1.4" />
          <rect x="10" y="14.5" width="32" height="3.5" rx="1.5" fill="#ffffff" opacity="0.28" />
          <polygon points="28,15 22,23 26,23 24,29 31,21 27,21" fill="#fef08a" />
        </g>
      )}
      {itemId === 'rec-button' && (
        <g>
          <circle cx="28" cy="22" r="14" fill={`url(#${p}-screw)`} stroke="#475569" strokeWidth="1.6" />
          <circle cx="28" cy="22" r="10.2" fill="none" stroke="#f8fafc" strokeWidth="1.4" />
          <text x="28" y="25.5" fill="#1e293b" fontSize="11" fontWeight="900" textAnchor="middle">
            ＋
          </text>
        </g>
      )}
      {itemId === 'rec-bottle' && (
        <g>
          <rect x="23" y="4" width="10" height="5" rx="1.5" fill="#0284c7" />
          <path d="M 22 9 H 34 L 38 17 V 37 A 3 3 0 0 1 35 40 H 21 A 3 3 0 0 1 18 37 V 17 Z" fill="#bae6fd" stroke="#0284c7" strokeWidth="1.4" />
          <rect x="18.5" y="22" width="19" height="8" fill="#38bdf8" opacity="0.8" />
          <line x1="22" y1="15" x2="22" y2="36" stroke="#ffffff" strokeWidth="2" opacity="0.72" strokeLinecap="round" />
        </g>
      )}
      {itemId === 'rec-paper' && (
        <g>
          <rect x="11" y="24" width="34" height="12" rx="2" fill="#e2e8f0" stroke="#64748b" strokeWidth="1.3" />
          <rect x="13" y="14" width="30" height="11" rx="2" fill="#f8fafc" stroke="#64748b" strokeWidth="1.3" />
          <line x1="28" y1="13" x2="28" y2="37" stroke="#d97706" strokeWidth="2.2" />
          <line x1="12" y1="20" x2="44" y2="20" stroke="#94a3b8" strokeWidth="1.1" />
        </g>
      )}
      {itemId === 'rec-peel' && (
        <g>
          <path d="M 28 11 C 22 24 12 28 8 33 C 16 35 24 30 28 24 C 32 30 40 35 48 33 C 44 28 34 24 28 11 Z" fill="#facc15" stroke="#a16207" strokeWidth="1.4" strokeLinejoin="round" />
          <path d="M 28 11 C 27 21 25 29 22 36 C 28 36 32 31 28 11 Z" fill="#fef08a" stroke="#a16207" strokeWidth="1.1" />
          <rect x="26" y="7" width="4" height="5" rx="1" fill="#78350f" />
        </g>
      )}
      {itemId === 'rec-lithium' && (
        <g>
          <rect x="11" y="10" width="34" height="24" rx="4" fill="#334155" stroke="#0f172a" strokeWidth="1.5" />
          <rect x="15" y="14" width="26" height="16" rx="2" fill="#475569" />
          <polygon points="29,15 24,23 28,23 26,29 33,21 29,21" fill="#38bdf8" />
        </g>
      )}
      {itemId === 'rec-can' && (
        <g>
          <rect x="18" y="8" width="20" height="28" rx="4" fill="#ef4444" stroke="#991b1b" strokeWidth="1.4" />
          <ellipse cx="28" cy="10" rx="9.5" ry="2.6" fill="#e2e8f0" stroke="#64748b" strokeWidth="1.2" />
          <rect x="20" y="18" width="16" height="7" fill="#fef2f2" opacity="0.85" />
        </g>
      )}
    </svg>
  );
};

export const SafetyScenarioSvg: React.FC<{ scenarioId: string; className?: string }> = ({
  scenarioId,
  className = 'w-16 h-12 shrink-0',
}) => (
  <svg
    viewBox="0 0 80 56"
    data-testid={`safety-scene-${scenarioId}`}
    className={`${className} rounded-xl bg-slate-900 border border-slate-600`}
    aria-hidden="true"
  >
    {/* 共用插座 */}
    <rect x="10" y="12" width="24" height="32" rx="5" fill="#e2e8f0" stroke="#64748b" strokeWidth="1.5" />
    <rect x="16" y="20" width="3.5" height="10" rx="1" fill="#0f172a" />
    <rect x="24.5" y="20" width="3.5" height="10" rx="1" fill="#0f172a" />

    {scenarioId === 'safe-wet-hand' && (
      <g>
        <path d="M 56 14 Q 65 26 56 34 Q 47 26 56 14 Z" fill="#38bdf8" stroke="#e0f2fe" strokeWidth="1.3" />
        <path d="M 67 28 Q 73 36 67 42 Q 61 36 67 28 Z" fill="#7dd3fc" />
        <polygon points="46,16 39,28 44,28 41,39 51,25 46,25" fill="#fde047" />
      </g>
    )}
    {scenarioId === 'safe-overload' && (
      <g>
        <rect x="38" y="15" width="16" height="26" rx="3" fill="#cbd5e1" stroke="#475569" strokeWidth="1.3" />
        <line x1="54" y1="20" x2="72" y2="12" stroke="#f59e0b" strokeWidth="3.2" strokeLinecap="round" />
        <line x1="54" y1="28" x2="73" y2="28" stroke="#ef4444" strokeWidth="3.2" strokeLinecap="round" />
        <line x1="54" y1="36" x2="72" y2="44" stroke="#38bdf8" strokeWidth="3.2" strokeLinecap="round" />
      </g>
    )}
    {scenarioId === 'safe-unplug' && (
      <g>
        <rect x="36" y="20" width="16" height="16" rx="4" fill="#34d399" stroke="#ecfdf5" strokeWidth="1.4" />
        <path d="M 52 28 H 72" stroke="#94a3b8" strokeWidth="3.8" strokeLinecap="round" />
        <polygon points="62,15 70,19 62,23" fill="#fde047" />
      </g>
    )}
    {scenarioId === 'safe-broken-wire' && (
      <g>
        <path d="M 34 28 H 48" stroke="#94a3b8" strokeWidth="5" strokeLinecap="round" />
        <path d="M 58 28 H 72" stroke="#94a3b8" strokeWidth="5" strokeLinecap="round" />
        <line x1="48" y1="26" x2="58" y2="30" stroke="#f97316" strokeWidth="2" />
        <polygon points="54,12 48,22 53,22 50,31 59,19 54,19" fill="#fbbf24" />
      </g>
    )}
    {scenarioId === 'safe-socket-cover' && (
      <g>
        <rect x="44" y="16" width="24" height="24" rx="6" fill="#0d9488" stroke="#99f6e4" strokeWidth="1.6" />
        <path d="M 51 28 L 55 32 L 62 23" fill="none" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    )}
    {scenarioId === 'safe-bathroom' && (
      <g>
        <path d="M 48 16 Q 58 10 68 16 Q 74 26 64 34 H 46 Q 38 26 48 16 Z" fill="#38bdf8" opacity="0.35" stroke="#7dd3fc" strokeWidth="1.5" />
        <path d="M 56 22 Q 61 30 56 36 Q 51 30 56 22 Z" fill="#38bdf8" />
        <polygon points="44,24 39,34 44,34 41,44 50,31 45,31" fill="#fde047" />
      </g>
    )}
    {scenarioId === 'safe-dust-plug' && (
      <g>
        <rect x="40" y="20" width="16" height="16" rx="4" fill="#fbbf24" stroke="#fef3c7" strokeWidth="1.4" />
        <circle cx="42" cy="18" r="3" fill="#94a3b8" />
        <circle cx="52" cy="15" r="2.5" fill="#cbd5e1" />
        <circle cx="62" cy="24" r="3.2" fill="#94a3b8" />
        <line x1="56" y1="28" x2="72" y2="28" stroke="#94a3b8" strokeWidth="3.4" strokeLinecap="round" />
      </g>
    )}
    {scenarioId === 'safe-thunder' && (
      <g>
        <path d="M 42 22 A 8 8 0 0 1 56 17 A 7 7 0 0 1 70 22 A 6 6 0 0 1 67 32 H 44 A 6 6 0 0 1 42 22 Z" fill="#64748b" stroke="#cbd5e1" strokeWidth="1.3" />
        <polygon points="56,28 49,38 55,38 52,48 63,35 57,35" fill="#fde047" />
      </g>
    )}
  </svg>
);

export const SafetyInspectionMeterSvg: React.FC<{
  safetyScore: number | null;
  scenarioId?: string;
}> = ({ safetyScore, scenarioId }) => {
  const p = useSvgPrefix('sci4-safe');
  const isSafe = safetyScore !== null && safetyScore >= 80;
  const isDanger = safetyScore !== null && safetyScore < 80;

  return (
    <div className="flex flex-col items-center gap-1.5">
      <svg
        viewBox="0 0 240 190"
        className="w-full max-w-[240px] h-[185px] rounded-2xl border-2 border-slate-300 shadow-xs"
        role="img"
        aria-label="用電安全巡檢儀表"
      >
        <defs>
          <linearGradient id={`${p}-bg`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={isSafe ? '#d1fae5' : isDanger ? '#fef3c7' : '#e2e8f0'} />
            <stop offset="100%" stopColor={isSafe ? '#ecfdf5' : isDanger ? '#fffbeb' : '#f8fafc'} />
          </linearGradient>
          <radialGradient id={`${p}-disc`} cx="36%" cy="30%" r="72%">
            <stop offset="0%" stopColor={isSafe ? '#34d399' : isDanger ? '#fbbf24' : '#475569'} />
            <stop offset="100%" stopColor={isSafe ? '#059669' : isDanger ? '#d97706' : '#1e293b'} />
          </radialGradient>
        </defs>
        <rect x="0" y="0" width="240" height="190" fill={`url(#${p}-bg)`} />
        {(isSafe || isDanger) && (
          <circle
            cx="120"
            cy="78"
            r="58"
            fill={isSafe ? '#10b981' : '#f59e0b'}
            fillOpacity="0.2"
            className="sci-crystal-halo"
          />
        )}
        <circle cx="120" cy="78" r="46" fill={`url(#${p}-disc)`} stroke="#ffffff" strokeWidth="4" />
        <path d="M 90 54 A 38 38 0 0 1 130 41" fill="none" stroke="#ffffff" strokeWidth="3.5" strokeOpacity="0.4" strokeLinecap="round" />

        {isSafe ? (
          <path d="M 99 78 L 114 93 L 145 62" fill="none" stroke="#ffffff" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
        ) : isDanger ? (
          <g>
            <line x1="120" y1="53" x2="120" y2="82" stroke="#ffffff" strokeWidth="8" strokeLinecap="round" />
            <circle cx="120" cy="97" r="5.2" fill="#ffffff" />
          </g>
        ) : (
          <polygon points="124,50 103,82 119,82 115,106 137,74 121,74" fill="#fde047" stroke="#fef9c3" strokeWidth="1.4" strokeLinejoin="round" />
        )}

        <text
          x="120"
          y="150"
          fill={isSafe ? '#065f46' : isDanger ? '#92400e' : '#1e293b'}
          fontSize="14"
          fontWeight="900"
          textAnchor="middle"
        >
          {safetyScore === null
            ? '安全巡檢：待機中'
            : isSafe
              ? '安全守則完全通過！'
              : '潛在用電危險！再想想！'}
        </text>
        <text x="120" y="172" fill="#64748b" fontSize="11.5" fontWeight="700" textAnchor="middle">
          球場與居家用電安全檢核
        </text>
      </svg>
      {scenarioId && <SafetyScenarioSvg scenarioId={scenarioId} />}
    </div>
  );
};

// ==================== 7. 關卡 5a：菜鳥技師迷思插圖 SVG ====================

export const ElectricMythSvg: React.FC<{ mythKind: CircuitMythKind }> = ({ mythKind }) => {
  const p = useSvgPrefix('sci4-myth');
  return (
    <svg
      viewBox="0 0 220 120"
      className="w-full max-w-[220px] h-[116px] rounded-2xl bg-slate-950 border-2 border-slate-600 shrink-0 shadow-xs"
      role="img"
      aria-label="菜鳥技師電路迷思插圖"
    >
      <ScienceCircuitDefs prefix={p} />
      <rect x="0" y="0" width="220" height="120" fill={`url(#${p}-darkroom)`} />

      {mythKind === 'bulb_series_brighter' && (
        <g>
          <path d="M 62 80 H 188 V 38 H 40 V 72" fill="none" stroke="#60a5fa" strokeWidth="3.2" strokeLinejoin="round" />
          <Battery3D prefix={p} x={18} y={69} width={44} height={22} fontSize={10} />
          <GlassBulb3D prefix={p} cx={95} cy={38} radius={11} brightness="dim" />
          <GlassBulb3D prefix={p} cx={152} cy={38} radius={11} brightness="dim" />
          <text x="110" y="109" fill="#fde047" fontSize="11" fontWeight="900" textAnchor="middle">
            單電池串聯 2 燈泡會變兩倍亮？
          </text>
        </g>
      )}
      {mythKind === 'led_any_direction' && (
        <g>
          <LedDome3D prefix={p} x={110} y={40} longLegSide="left" isLit={false} scale={0.78} />
          <text x="74" y="76" fill="#fca5a5" fontSize="11" fontWeight="900" textAnchor="middle">
            長腳
          </text>
          <text x="146" y="70" fill="#cbd5e1" fontSize="11" fontWeight="900" textAnchor="middle">
            短腳
          </text>
          <text x="110" y="108" fill="#6ee7b7" fontSize="11" fontWeight="900" textAnchor="middle">
            LED 不分正負極隨便接都亮？
          </text>
        </g>
      )}
      {mythKind === 'battery_parallel_double' && (
        <g>
          <line x1="25" y1="34" x2="25" y2="66" stroke="#60a5fa" strokeWidth="3" />
          <line x1="97" y1="34" x2="97" y2="66" stroke="#f87171" strokeWidth="3" />
          <path d="M 97 50 H 150" stroke="#f87171" strokeWidth="2.8" />
          <Battery3D prefix={p} x={32} y={23} width={56} height={22} fontSize={10} />
          <Battery3D prefix={p} x={32} y={55} width={56} height={22} fontSize={10} />
          <GlassBulb3D prefix={p} cx={166} cy={50} radius={13} brightness="normal" />
          <text x="110" y="108" fill="#bae6fd" fontSize="11" fontWeight="900" textAnchor="middle">
            雙電池並聯會變兩倍亮？
          </text>
        </g>
      )}
      {mythKind === 'wet_hand_fast' && (
        <g>
          <rect x="30" y="25" width="44" height="54" rx="8" fill="#e2e8f0" stroke="#64748b" strokeWidth="2" />
          <rect x="42" y="39" width="6" height="19" rx="2" fill="#0f172a" />
          <rect x="56" y="39" width="6" height="19" rx="2" fill="#0f172a" />
          <path d="M 140 28 Q 152 44 140 56 Q 128 44 140 28 Z" fill="#38bdf8" stroke="#e0f2fe" strokeWidth="1.5" />
          <path d="M 164 46 Q 173 58 164 67 Q 155 58 164 46 Z" fill="#7dd3fc" />
          <polygon points="108,34 95,55 105,55 101,75 119,51 109,51" fill="#fde047" stroke="#fef9c3" strokeWidth="1" />
          <text x="110" y="108" fill="#fcd34d" fontSize="11" fontWeight="900" textAnchor="middle">
            濕手動作快一秒拔插頭就安全？
          </text>
        </g>
      )}
    </svg>
  );
};

// ==================== 8. 關卡 5b：故障電路除錯圖 SVG ====================

export const FaultCircuitDiagramSvg: React.FC<{
  faultKind: FaultCircuitKind;
  highlightFault: boolean;
}> = ({ faultKind, highlightFault }) => {
  const p = useSvgPrefix('sci4-fault');
  return (
    <svg
      viewBox="0 0 340 190"
      className="w-full max-w-[350px] h-[185px] rounded-2xl bg-slate-950 border-2 border-slate-600 shrink-0 shadow-xs"
      role="img"
      aria-label="故障電路除錯檢修圖"
    >
      <ScienceCircuitDefs prefix={p} />
      <rect x="0" y="0" width="340" height="190" fill={`url(#${p}-wood-bench)`} />
      <rect x="8" y="8" width="324" height="174" rx="12" fill="#0f172a" fillOpacity="0.62" />

      {/* 基礎絕緣迴路框 */}
      <rect x="42" y="44" width="254" height="104" rx="14" fill="none" stroke="#60a5fa" strokeWidth="4" />

      {/* 電池 ① */}
      <Battery3D prefix={p} x={126} y={132} width={82} height={32} fontSize={13} />
      <circle cx="106" cy="148" r="11" fill="#f59e0b" stroke="#fef3c7" strokeWidth="1.5" />
      <text x="106" y="152" fill="#0f172a" fontSize="12" fontWeight="900" textAnchor="middle">
        1
      </text>

      {faultKind === 'insulator_clip' && (
        <g>
          <rect
            x="122"
            y="25"
            width="96"
            height="38"
            rx="8"
            fill="#1e293b"
            stroke={highlightFault ? '#fde047' : '#94a3b8'}
            strokeWidth={highlightFault ? '3.5' : '2'}
          />
          <g transform="translate(138, 25) scale(1, 0.72)">
            {renderMaterialArtwork('plastic_ruler', `${p}-fr`)}
          </g>
          <text x="170" y="59" fill="#f8fafc" fontSize="9.5" fontWeight="900" textAnchor="middle">
            夾著：塑膠尺
          </text>
          <circle cx="170" cy="14" r="10.5" fill={highlightFault ? '#fde047' : '#f59e0b'} stroke="#fef3c7" strokeWidth="1.4" />
          <text x="170" y="18" fill="#0f172a" fontSize="11.5" fontWeight="900" textAnchor="middle">
            2
          </text>

          <GlassBulb3D prefix={p} cx={296} cy={92} radius={13} brightness="off" />
          <circle cx="322" cy="92" r="10.5" fill="#f59e0b" stroke="#fef3c7" strokeWidth="1.4" />
          <text x="322" y="96" fill="#0f172a" fontSize="11.5" fontWeight="900" textAnchor="middle">
            3
          </text>
        </g>
      )}

      {faultKind === 'led_reversed' && (
        <g>
          <line x1="136" y1="44" x2="204" y2="44" stroke="#34d399" strokeWidth="5.2" strokeLinecap="round" />
          <text x="170" y="34" fill="#6ee7b7" fontSize="11" fontWeight="900" textAnchor="middle">
            銅導線開關已閉合
          </text>
          <circle cx="170" cy="64" r="10.5" fill="#f59e0b" stroke="#fef3c7" strokeWidth="1.4" />
          <text x="170" y="68" fill="#0f172a" fontSize="11.5" fontWeight="900" textAnchor="middle">
            2
          </text>

          <rect
            x="258"
            y="64"
            width="66"
            height="62"
            rx="10"
            fill="#1e293b"
            stroke={highlightFault ? '#fde047' : '#f59e0b'}
            strokeWidth={highlightFault ? '3.5' : '2'}
          />
          <LedDome3D prefix={p} x={291} y={85} longLegSide="right" isLit={false} scale={0.48} />
          <text x="291" y="121" fill="#fde047" fontSize="9.5" fontWeight="900" textAnchor="middle">
            長腳接負極
          </text>
          <circle cx="291" cy="52" r="10.5" fill={highlightFault ? '#fde047' : '#f59e0b'} stroke="#fef3c7" strokeWidth="1.4" />
          <text x="291" y="56" fill="#0f172a" fontSize="11.5" fontWeight="900" textAnchor="middle">
            3
          </text>
        </g>
      )}

      {faultKind === 'series_broken_bulb' && (
        <g>
          <GlassBulb3D prefix={p} cx={120} cy={46} radius={13} brightness="off" removed />
          {highlightFault && (
            <circle cx="120" cy="44" r="20" fill="none" stroke="#fde047" strokeWidth="3" className="sci-crystal-halo" />
          )}
          <text x="120" y="72" fill="#fcd34d" fontSize="9.5" fontWeight="900" textAnchor="middle">
            1 號鬆脫
          </text>
          <circle cx="120" cy="16" r="10.5" fill={highlightFault ? '#fde047' : '#f59e0b'} stroke="#fef3c7" strokeWidth="1.4" />
          <text x="120" y="20" fill="#0f172a" fontSize="11.5" fontWeight="900" textAnchor="middle">
            2
          </text>

          <GlassBulb3D prefix={p} cx={230} cy={46} radius={13} brightness="off" />
          <text x="230" y="76" fill="#cbd5e1" fontSize="9.5" fontWeight="900" textAnchor="middle">
            2 號熄滅
          </text>
          <circle cx="230" cy="16" r="10.5" fill="#f59e0b" stroke="#fef3c7" strokeWidth="1.4" />
          <text x="230" y="20" fill="#0f172a" fontSize="11.5" fontWeight="900" textAnchor="middle">
            3
          </text>
        </g>
      )}

      {faultKind === 'same_bulb_contact' && (
        <g>
          <text x="170" y="34" fill="#bae6fd" fontSize="11.5" fontWeight="900" textAnchor="middle">
            ② 一般長度導線
          </text>
          <rect
            x="248"
            y="60"
            width="78"
            height="68"
            rx="10"
            fill="#1e293b"
            stroke={highlightFault ? '#fde047' : '#f59e0b'}
            strokeWidth={highlightFault ? '3.5' : '2'}
          />
          <GlassBulb3D prefix={p} cx={287} cy={82} radius={11} brightness="off" />
          <circle cx="280" cy="91" r="3" fill="#ef4444" stroke="#ffffff" strokeWidth="0.9" />
          <circle cx="280" cy="96" r="3" fill="#3b82f6" stroke="#ffffff" strokeWidth="0.9" />
          <text x="287" y="112" fill="#fcd34d" fontSize="9.5" fontWeight="900" textAnchor="middle">
            兩線同接
          </text>
          <text x="287" y="123" fill="#fde047" fontSize="9.5" fontWeight="900" textAnchor="middle">
            側邊螺紋
          </text>
          <circle cx="287" cy="48" r="10.5" fill={highlightFault ? '#fde047' : '#f59e0b'} stroke="#fef3c7" strokeWidth="1.4" />
          <text x="287" y="52" fill="#0f172a" fontSize="11.5" fontWeight="900" textAnchor="middle">
            3
          </text>
        </g>
      )}
    </svg>
  );
};
