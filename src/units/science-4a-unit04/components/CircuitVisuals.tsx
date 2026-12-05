import React from 'react';
import type {
  BasicCircuitConfig,
  BasicCircuitEval,
  BatteryWiring,
  BulbBrightness,
  BulbWiring,
  LedCircuitEval,
  MaterialItem,
  SideDir,
} from '../../../utils/circuitEngine';
import type { CircuitMythKind, FaultCircuitKind } from '../utils/scienceUnit04Generator';

// ==================== 共用發亮小燈泡 SVG 片段 ====================

const BulbGraphic: React.FC<{
  cx: number;
  cy: number;
  brightness: BulbBrightness;
  removed?: boolean;
  label?: string;
}> = ({ cx, cy, brightness, removed = false, label }) => {
  const glowColor =
    brightness === 'bright'
      ? '#FEF08A'
      : brightness === 'normal'
        ? '#FDE047'
        : brightness === 'dim'
          ? '#FCD34D'
          : '#334155';

  const glowOpacity =
    brightness === 'bright' ? 0.5 : brightness === 'normal' ? 0.3 : brightness === 'dim' ? 0.14 : 0;

  return (
    <g transform={`translate(${cx}, ${cy})`}>
      {removed ? (
        <>
          <circle
            cx="0"
            cy="0"
            r="22"
            fill="#0F172A"
            stroke="#64748B"
            strokeWidth="2.5"
            strokeDasharray="5 4"
          />
          <text x="0" y="5" fill="#94A3B8" fontSize="12" fontWeight="900" textAnchor="middle">
            已拆下
          </text>
        </>
      ) : (
        <>
          {brightness !== 'off' && (
            <>
              <circle
                cx="0"
                cy="-4"
                r={brightness === 'bright' ? 40 : brightness === 'normal' ? 32 : 24}
                fill={glowColor}
                fillOpacity={glowOpacity}
              />
              {brightness === 'bright' && (
                <g stroke="#FEF08A" strokeWidth="2.5" strokeLinecap="round">
                  <line x1="0" y1="-34" x2="0" y2="-44" />
                  <line x1="-26" y1="-22" x2="-34" y2="-28" />
                  <line x1="26" y1="-22" x2="34" y2="-28" />
                  <line x1="-32" y1="0" x2="-42" y2="0" />
                  <line x1="32" y1="0" x2="42" y2="0" />
                </g>
              )}
            </>
          )}
          {/* 燈泡玻璃球 */}
          <circle
            cx="0"
            cy="-4"
            r="20"
            fill={brightness === 'off' ? '#1E293B' : glowColor}
            stroke={brightness === 'off' ? '#94A3B8' : '#FEF9C3'}
            strokeWidth="2.5"
          />
          {/* 燈絲 */}
          <path
            d="M -6 8 L -6 -3 L -2 -9 L 2 -3 L 6 -9 L 6 8"
            fill="none"
            stroke={brightness === 'off' ? '#64748B' : '#B45309'}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* 側邊螺紋金屬殼 */}
          <rect x="-10" y="13" width="20" height="12" rx="2" fill="#CBD5E1" stroke="#475569" strokeWidth="1.8" />
          <line x1="-10" y1="17" x2="10" y2="17" stroke="#64748B" strokeWidth="1.5" />
          <line x1="-10" y1="21" x2="10" y2="21" stroke="#64748B" strokeWidth="1.5" />
          {/* 底部灰色錫點 */}
          <ellipse cx="0" cy="28" rx="6" ry="3.5" fill="#64748B" stroke="#E2E8F0" strokeWidth="1.2" />
        </>
      )}
      {label && (
        <text x="0" y="73" fill="#E2E8F0" fontSize="11.5" fontWeight="900" textAnchor="middle">
          {label}
        </text>
      )}
    </g>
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
  const isLit = Boolean(evalResult?.isLit);
  const overheat = Boolean(evalResult?.batteryOverheat);
  const brightness: BulbBrightness = isLit ? 'normal' : 'off';

  const batPos = { x: 162, y: 126 };
  const batNeg = { x: 76, y: 126 };
  const bulbSide = { x: 392, y: 108 };
  const bulbBottom = { x: 404, y: 120 };

  const resolveBatPt = (end: BasicCircuitConfig['wireA']['batteryEnd'], offsetY: number) => {
    if (end === 'positive') return { x: batPos.x, y: batPos.y + offsetY };
    if (end === 'negative') return { x: batNeg.x, y: batNeg.y + offsetY };
    return { x: 118, y: 175 + offsetY };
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
    return { x: 315, y: isWireA ? 64 : 178 };
  };

  const aStart = resolveBatPt(config.wireA.batteryEnd, -6);
  const aEnd = resolveBulbPt(config.wireA.bulbEnd, config.wireA.batteryEnd, true);
  const bStart = resolveBatPt(config.wireB.batteryEnd, 6);
  const bEnd = resolveBulbPt(config.wireB.bulbEnd, config.wireB.batteryEnd, false);

  return (
    <svg
      viewBox="0 0 540 220"
      className="w-full max-w-[560px] h-[210px] rounded-2xl bg-slate-900 border-2 border-slate-700"
      role="img"
      aria-label="電池與小燈泡接點實驗桌"
    >
      {/* 短路發燙警示光暈（僅按通電後發生短路時出現） */}
      {overheat && (
        <g data-testid="battery-overheat-warning">
          <rect x="64" y="88" width="110" height="76" rx="14" fill="#EF4444" fillOpacity="0.28" stroke="#F87171" strokeWidth="2.5" strokeDasharray="5 4" />
          <text x="119" y="78" fill="#FCA5A5" fontSize="13" fontWeight="900" textAnchor="middle">
            危險短路！電池發燙了！
          </text>
        </g>
      )}

      {/* 電池本體 */}
      <g>
        <rect
          x="76"
          y="102"
          width="82"
          height="48"
          rx="8"
          fill={overheat ? '#DC2626' : '#2563EB'}
          stroke={overheat ? '#FCA5A5' : '#93C5FD'}
          strokeWidth="2.5"
        />
        {/* 正極凸起金屬頭 */}
        <rect x="158" y="114" width="10" height="24" rx="3" fill="#FDE047" stroke="#FEF9C3" strokeWidth="1.5" />
        <text x="142" y="131" fill="#FEF08A" fontSize="18" fontWeight="900" textAnchor="middle">
          ＋
        </text>
        <text x="94" y="131" fill="#E2E8F0" fontSize="18" fontWeight="900" textAnchor="middle">
          －
        </text>
        <text x="118" y="206" fill="#CBD5E1" fontSize="12" fontWeight="800" textAnchor="middle">
          乾電池（左負右正）
        </text>
      </g>

      {/* 小燈泡與兩個接點標註 */}
      <BulbGraphic cx={404} cy={90} brightness={brightness} />
      <text x="466" y="109" fill="#93C5FD" fontSize="11.5" fontWeight="800">
        ← 側邊螺紋
      </text>
      <text x="466" y="128" fill="#FDE047" fontSize="11.5" fontWeight="800">
        ← 底部錫點
      </text>

      {/* 紅線 A */}
      <path
        d={
          config.wireA.bulbEnd === 'direct_other_pole'
            ? `M ${aStart.x} ${aStart.y} C 190 48, 45 48, ${aEnd.x} ${aEnd.y}`
            : `M ${aStart.x} ${aStart.y} C 235 42, 305 42, ${aEnd.x} ${aEnd.y}`
        }
        fill="none"
        stroke="#F87171"
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      <circle cx={aStart.x} cy={aStart.y} r="5.5" fill="#F87171" stroke="#FFFFFF" strokeWidth="1.5" />
      <circle cx={aEnd.x} cy={aEnd.y} r="5.5" fill="#F87171" stroke="#FFFFFF" strokeWidth="1.5" />

      {/* 藍線 B（若含開關則於中段顯示開合開關） */}
      {config.switchPresent ? (
        <>
          <path
            d={`M ${bStart.x} ${bStart.y} C 120 194, 175 194, 224 190`}
            fill="none"
            stroke="#60A5FA"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
          <path
            d={`M 294 190 C 340 192, 370 165, ${bEnd.x} ${bEnd.y}`}
            fill="none"
            stroke="#60A5FA"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
          {/* 開關閘刀 */}
          <circle cx="224" cy="190" r="5.5" fill="#FDE047" />
          <circle cx="294" cy="190" r="5.5" fill="#FDE047" />
          <line
            x1="224"
            y1="190"
            x2={config.switchClosed ? 294 : 282}
            y2={config.switchClosed ? 190 : 162}
            stroke={config.switchClosed ? '#34D399' : '#FB923C'}
            strokeWidth="5"
            strokeLinecap="round"
          />
          <text x="259" y="212" fill={config.switchClosed ? '#6EE7B7' : '#FDBA74'} fontSize="11.5" fontWeight="900" textAnchor="middle">
            {config.switchClosed ? '開關：已壓下閉合' : '開關：打開斷路'}
          </text>
        </>
      ) : (
        <path
          d={
            config.wireB.bulbEnd === 'direct_other_pole'
              ? `M ${bStart.x} ${bStart.y} C 45 196, 195 196, ${bEnd.x} ${bEnd.y}`
              : `M ${bStart.x} ${bStart.y} C 180 196, 330 192, ${bEnd.x} ${bEnd.y}`
          }
          fill="none"
          stroke="#60A5FA"
          strokeWidth="4.5"
          strokeLinecap="round"
        />
      )}
      <circle cx={bStart.x} cy={bStart.y} r="5.5" fill="#60A5FA" stroke="#FFFFFF" strokeWidth="1.5" />
      <circle cx={bEnd.x} cy={bEnd.y} r="5.5" fill="#60A5FA" stroke="#FFFFFF" strokeWidth="1.5" />

      {/* 狀態標記（未測試前一律保持待機） */}
      <text x="275" y="24" fill={isLit ? '#FDE047' : overheat ? '#FCA5A5' : '#94A3B8'} fontSize="13" fontWeight="900" textAnchor="middle">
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
  const isLit = Boolean(revealedEval?.isLit);
  const overheat = Boolean(revealedEval?.batteryOverheat);

  const aBat = config.wireA.batteryEnd === 'positive' ? { x: 86, y: 74 } : { x: 34, y: 74 };
  const bBat = config.wireB.batteryEnd === 'positive' ? { x: 86, y: 84 } : { x: 34, y: 84 };

  const resolveMiniBulb = (
    end: BasicCircuitConfig['wireA']['bulbEnd'],
    fromPole: BasicCircuitConfig['wireA']['batteryEnd']
  ) => {
    if (end === 'side_thread') return { x: 164, y: 66 };
    if (end === 'bottom_tip') return { x: 174, y: 78 };
    if (end === 'direct_other_pole') return fromPole === 'positive' ? { x: 34, y: 84 } : { x: 86, y: 84 };
    return { x: 136, y: 102 };
  };

  const aEnd = resolveMiniBulb(config.wireA.bulbEnd, config.wireA.batteryEnd);
  const bEnd = resolveMiniBulb(config.wireB.bulbEnd, config.wireB.batteryEnd);

  return (
    <svg viewBox="0 0 220 120" className="w-full h-[112px] rounded-xl bg-slate-900" aria-hidden="true">
      {/* 電池 */}
      <rect
        x="34"
        y="62"
        width="50"
        height="30"
        rx="5"
        fill={overheat ? '#DC2626' : '#2563EB'}
        stroke={overheat ? '#FCA5A5' : '#93C5FD'}
        strokeWidth="2"
      />
      <rect x="84" y="70" width="6" height="14" rx="2" fill="#FDE047" />
      <text x="72" y="82" fill="#FEF08A" fontSize="13" fontWeight="900" textAnchor="middle">
        ＋
      </text>
      <text x="46" y="82" fill="#E2E8F0" fontSize="13" fontWeight="900" textAnchor="middle">
        －
      </text>

      {/* 小燈泡 */}
      {isLit && <circle cx="174" cy="48" r="22" fill="#FDE047" fillOpacity="0.35" />}
      <circle
        cx="174"
        cy="48"
        r="13"
        fill={isLit ? '#FDE047' : '#1E293B'}
        stroke={isLit ? '#FEF9C3' : '#94A3B8'}
        strokeWidth="2"
      />
      <rect x="167" y="61" width="14" height="10" rx="2" fill="#CBD5E1" />
      <ellipse cx="174" cy="75" rx="4.5" ry="2.5" fill="#64748B" />

      {/* 紅線 */}
      <path
        d={
          config.wireA.bulbEnd === 'direct_other_pole'
            ? `M ${aBat.x} ${aBat.y} C 102 22, 18 22, ${aEnd.x} ${aEnd.y}`
            : `M ${aBat.x} ${aBat.y} C 115 24, 140 24, ${aEnd.x} ${aEnd.y}`
        }
        fill="none"
        stroke="#F87171"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      {/* 藍線 */}
      <path
        d={`M ${bBat.x} ${bBat.y} C 64 108, 145 108, ${bEnd.x} ${bEnd.y}`}
        fill="none"
        stroke="#60A5FA"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <circle cx={aEnd.x} cy={aEnd.y} r="3.5" fill="#FFFFFF" />
      <circle cx={bEnd.x} cy={bEnd.y} r="3.5" fill="#FFFFFF" />
    </svg>
  );
};

// ==================== 3. 關卡 2：導電測試夾電路台 SVG ====================

export interface ConductorTesterSvgProps {
  items: MaterialItem[];
  /** 是否已按下「夾上通電驗證！」；false 時全部燈泡保持暗態絕不洩題 */
  tested: boolean;
}

export const ConductorTesterSvg: React.FC<ConductorTesterSvgProps> = ({ items, tested }) => (
  <svg
    viewBox="0 0 640 120"
    className="w-full max-w-[680px] h-[112px] rounded-2xl bg-slate-900 border-2 border-slate-700"
    role="img"
    aria-label="四組材質導電測試電路台"
  >
    {items.map((item, idx) => {
      const x0 = 16 + idx * 156;
      const lit = tested && item.isConductor;
      return (
        <g key={item.id} transform={`translate(${x0}, 10)`}>
          <rect
            x="0"
            y="0"
            width="144"
            height="100"
            rx="12"
            fill="#1E293B"
            stroke={tested ? (lit ? '#FDE047' : '#64748B') : '#334155'}
            strokeWidth="2"
          />
          {/* 小迴路導線 */}
          <rect x="18" y="34" width="108" height="46" rx="8" fill="none" stroke="#60A5FA" strokeWidth="2.5" />
          {/* 夾住的測試物 */}
          <rect x="34" y="68" width="76" height="22" rx="6" fill="#0F172A" stroke="#38BDF8" strokeWidth="1.8" />
          <text x="72" y="83" fill="#F8FAFC" fontSize="11.5" fontWeight="900" textAnchor="middle">
            {item.name}
          </text>
          {/* 上方燈泡 */}
          {lit && <circle cx="72" cy="28" r="19" fill="#FDE047" fillOpacity="0.35" />}
          <circle
            cx="72"
            cy="28"
            r="12"
            fill={lit ? '#FDE047' : '#0F172A'}
            stroke={lit ? '#FEF9C3' : '#64748B'}
            strokeWidth="2"
          />
          <text
            x="72"
            y="56"
            fill={tested ? (lit ? '#FDE047' : '#94A3B8') : '#64748B'}
            fontSize="10.5"
            fontWeight="900"
            textAnchor="middle"
          >
            {tested ? (lit ? '通電發亮！' : '不亮（斷路）') : '尚未夾上測試'}
          </text>
        </g>
      );
    })}
  </svg>
);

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
  const b0: BulbBrightness = bulbBrightness ? bulbBrightness[0] ?? 'off' : 'off';
  const b1: BulbBrightness = bulbBrightness ? bulbBrightness[1] ?? 'off' : 'off';

  const brightnessText = (b: BulbBrightness) =>
    b === 'bright' ? '超強亮' : b === 'normal' ? '標準亮' : b === 'dim' ? '偏暗' : '未亮';

  return (
    <svg
      viewBox="0 0 580 205"
      className="w-full max-w-[600px] h-[196px] rounded-2xl bg-slate-900 border-2 border-slate-700"
      role="img"
      aria-label="棒球場串並聯照明配電台"
    >
      {/* 球場草地剪影 */}
      <rect x="0" y="170" width="580" height="35" fill="#065F46" />
      <line x1="0" y1="170" x2="580" y2="170" stroke="#34D399" strokeWidth="2" />

      {/* 左側電池盒區 */}
      <g>
        <rect x="20" y="34" width="166" height="122" rx="14" fill="#1E293B" stroke="#475569" strokeWidth="2" />
        <text x="103" y="54" fill="#93C5FD" fontSize="12" fontWeight="900" textAnchor="middle">
          {batteryWiring === 'single'
            ? '單顆電池'
            : batteryWiring === 'two_series'
              ? '雙電池串聯（正接負）'
              : '雙電池並聯（正接正）'}
        </text>

        {batteryWiring === 'single' && (
          <g transform="translate(64, 82)">
            <rect x="0" y="0" width="70" height="36" rx="6" fill="#2563EB" stroke="#93C5FD" strokeWidth="2" />
            <rect x="70" y="9" width="8" height="18" rx="2" fill="#FDE047" />
            <text x="55" y="24" fill="#FEF08A" fontSize="15" fontWeight="900" textAnchor="middle">＋</text>
            <text x="16" y="24" fill="#E2E8F0" fontSize="15" fontWeight="900" textAnchor="middle">－</text>
          </g>
        )}

        {batteryWiring === 'two_series' && (
          <g transform="translate(30, 82)">
            <rect x="0" y="0" width="64" height="34" rx="5" fill="#2563EB" stroke="#93C5FD" strokeWidth="2" />
            <rect x="64" y="8" width="6" height="18" rx="1.5" fill="#FDE047" />
            <text x="50" y="23" fill="#FEF08A" fontSize="14" fontWeight="900" textAnchor="middle">＋</text>
            <text x="14" y="23" fill="#E2E8F0" fontSize="14" fontWeight="900" textAnchor="middle">－</text>

            <rect x="73" y="0" width="64" height="34" rx="5" fill="#2563EB" stroke="#93C5FD" strokeWidth="2" />
            <rect x="137" y="8" width="6" height="18" rx="1.5" fill="#FDE047" />
            <text x="123" y="23" fill="#FEF08A" fontSize="14" fontWeight="900" textAnchor="middle">＋</text>
            <text x="87" y="23" fill="#E2E8F0" fontSize="14" fontWeight="900" textAnchor="middle">－</text>
          </g>
        )}

        {batteryWiring === 'two_parallel' && (
          <g transform="translate(58, 64)">
            <rect x="0" y="0" width="76" height="30" rx="5" fill="#2563EB" stroke="#93C5FD" strokeWidth="2" />
            <rect x="76" y="7" width="7" height="16" rx="1.5" fill="#FDE047" />
            <text x="62" y="20" fill="#FEF08A" fontSize="13" fontWeight="900" textAnchor="middle">＋</text>
            <text x="16" y="20" fill="#E2E8F0" fontSize="13" fontWeight="900" textAnchor="middle">－</text>

            <rect x="0" y="42" width="76" height="30" rx="5" fill="#2563EB" stroke="#93C5FD" strokeWidth="2" />
            <rect x="76" y="49" width="7" height="16" rx="1.5" fill="#FDE047" />
            <text x="62" y="62" fill="#FEF08A" fontSize="13" fontWeight="900" textAnchor="middle">＋</text>
            <text x="16" y="62" fill="#E2E8F0" fontSize="13" fontWeight="900" textAnchor="middle">－</text>

            <line x1="-10" y1="15" x2="-10" y2="57" stroke="#60A5FA" strokeWidth="3" />
            <line x1="88" y1="15" x2="88" y2="57" stroke="#F87171" strokeWidth="3" />
          </g>
        )}
      </g>

      {/* 右側燈泡接線區 */}
      {bulbWiring === 'single' ? (
        <>
          <path d="M 186 78 H 390 V 104" fill="none" stroke="#F87171" strokeWidth="4" />
          <path d="M 186 132 H 404 V 118" fill="none" stroke="#60A5FA" strokeWidth="4" />
          <BulbGraphic
            cx={404}
            cy={86}
            brightness={b0}
            label={bulbBrightness ? `探照燈：${brightnessText(b0)}` : '探照燈（待機）'}
          />
        </>
      ) : bulbWiring === 'two_series' ? (
        <>
          {/* 串聯單一迴路 */}
          <path d="M 186 74 H 312 V 102" fill="none" stroke="#F87171" strokeWidth="4" />
          <path d="M 326 114 H 452 V 102" fill="none" stroke="#FBBF24" strokeWidth="4" />
          <path d="M 466 114 V 142 H 186" fill="none" stroke="#60A5FA" strokeWidth="4" />
          <g
            onClick={() => canClickRemoveBulb && onClickRemoveBulb?.(0)}
            className={canClickRemoveBulb ? 'cursor-pointer' : undefined}
          >
            <BulbGraphic
              cx={326}
              cy={86}
              brightness={b0}
              removed={removedBulbIndex === 0}
              label={bulbBrightness ? `1 號燈：${brightnessText(b0)}` : '1 號燈（串聯）'}
            />
          </g>
          <g
            onClick={() => canClickRemoveBulb && onClickRemoveBulb?.(1)}
            className={canClickRemoveBulb ? 'cursor-pointer' : undefined}
          >
            <BulbGraphic
              cx={466}
              cy={86}
              brightness={b1}
              removed={removedBulbIndex === 1}
              label={bulbBrightness ? `2 號燈：${brightnessText(b1)}` : '2 號燈（串聯）'}
            />
          </g>
        </>
      ) : (
        <>
          {/* 並聯獨立雙支路 */}
          <path d="M 186 62 H 466" fill="none" stroke="#F87171" strokeWidth="4" />
          <line x1="326" y1="62" x2="326" y2="104" stroke="#F87171" strokeWidth="3.5" />
          <line x1="466" y1="62" x2="466" y2="104" stroke="#F87171" strokeWidth="3.5" />

          <path d="M 186 142 H 480" fill="none" stroke="#60A5FA" strokeWidth="4" />
          <line x1="340" y1="114" x2="340" y2="142" stroke="#60A5FA" strokeWidth="3.5" />
          <line x1="480" y1="114" x2="480" y2="142" stroke="#60A5FA" strokeWidth="3.5" />

          <g
            onClick={() => canClickRemoveBulb && onClickRemoveBulb?.(0)}
            className={canClickRemoveBulb ? 'cursor-pointer' : undefined}
          >
            <BulbGraphic
              cx={340}
              cy={86}
              brightness={b0}
              removed={removedBulbIndex === 0}
              label={bulbBrightness ? `1 號燈：${brightnessText(b0)}` : '1 號燈（並聯）'}
            />
          </g>
          <g
            onClick={() => canClickRemoveBulb && onClickRemoveBulb?.(1)}
            className={canClickRemoveBulb ? 'cursor-pointer' : undefined}
          >
            <BulbGraphic
              cx={480}
              cy={86}
              brightness={b1}
              removed={removedBulbIndex === 1}
              label={bulbBrightness ? `2 號燈：${brightnessText(b1)}` : '2 號燈（並聯）'}
            />
          </g>
        </>
      )}

      {/* 開關標籤置於導線圖層之上，清晰呈現串接開關材質 */}
      {switchLabel && (
        <g>
          <rect x="192" y="124" width="108" height="24" rx="7" fill="#0F172A" stroke="#38BDF8" strokeWidth="2" />
          <text x="246" y="140" fill="#7DD3FC" fontSize="10.5" fontWeight="900" textAnchor="middle">
            開關：{switchLabel}
          </text>
        </g>
      )}

      <text x="290" y="191" fill="#A7F3D0" fontSize="12" fontWeight="900" textAnchor="middle">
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
  const isLit = Boolean(evalResult?.isLit);

  return (
    <svg
      viewBox="0 0 540 205"
      className="w-full max-w-[560px] h-[196px] rounded-2xl bg-slate-900 border-2 border-slate-700"
      role="img"
      aria-label="LED 正負極性實驗台"
    >
      {/* 連接導線 */}
      <path d="M 176 148 H 100 V 92 H 248" fill="none" stroke={batteryPositiveSide === 'left' ? '#F87171' : '#60A5FA'} strokeWidth="4.5" />
      <path d="M 364 148 H 440 V 92 H 292" fill="none" stroke={batteryPositiveSide === 'right' ? '#F87171' : '#60A5FA'} strokeWidth="4.5" />

      {/* 上方 LED 燈體 */}
      <g transform="translate(270, 58)">
        {isLit && <circle cx="0" cy="-6" r="36" fill="#34D399" fillOpacity="0.38" />}
        <path
          d="M -18 14 V -10 A 18 18 0 0 1 18 -10 V 14 Z"
          fill={isLit ? '#34D399' : '#334155'}
          stroke={isLit ? '#A7F3D0' : '#94A3B8'}
          strokeWidth="2.5"
        />
        <rect x="-22" y="14" width="44" height="6" rx="2" fill="#94A3B8" />

        {/* 左腳與右腳：清楚區分長腳（正極，金紅長線）與短腳（負極，銀灰短線） */}
        {ledLongLegSide === 'left' ? (
          <>
            <line x1="-11" y1="20" x2="-11" y2="52" stroke="#F87171" strokeWidth="5" strokeLinecap="round" />
            <line x1="11" y1="20" x2="11" y2="38" stroke="#94A3B8" strokeWidth="5" strokeLinecap="round" />
            <text x="-54" y="48" fill="#FCA5A5" fontSize="12" fontWeight="900" textAnchor="end">
              長腳（＋）
            </text>
            <text x="54" y="38" fill="#CBD5E1" fontSize="12" fontWeight="900" textAnchor="start">
              短腳（－）
            </text>
          </>
        ) : (
          <>
            <line x1="-11" y1="20" x2="-11" y2="38" stroke="#94A3B8" strokeWidth="5" strokeLinecap="round" />
            <line x1="11" y1="20" x2="11" y2="52" stroke="#F87171" strokeWidth="5" strokeLinecap="round" />
            <text x="-54" y="38" fill="#CBD5E1" fontSize="12" fontWeight="900" textAnchor="end">
              短腳（－）
            </text>
            <text x="54" y="48" fill="#FCA5A5" fontSize="12" fontWeight="900" textAnchor="start">
              長腳（＋）
            </text>
          </>
        )}
      </g>

      {/* 下方電池（正負極方向依題目隨機左或右） */}
      <g transform="translate(176, 126)">
        <rect x="0" y="0" width="188" height="44" rx="8" fill="#2563EB" stroke="#93C5FD" strokeWidth="2.5" />
        {batteryPositiveSide === 'left' ? (
          <>
            <rect x="-10" y="11" width="10" height="22" rx="3" fill="#FDE047" />
            <text x="26" y="28" fill="#FEF08A" fontSize="18" fontWeight="900" textAnchor="middle">
              ＋正極
            </text>
            <text x="156" y="28" fill="#E2E8F0" fontSize="18" fontWeight="900" textAnchor="middle">
              －負極
            </text>
          </>
        ) : (
          <>
            <rect x="188" y="11" width="10" height="22" rx="3" fill="#FDE047" />
            <text x="32" y="28" fill="#E2E8F0" fontSize="18" fontWeight="900" textAnchor="middle">
              －負極
            </text>
            <text x="160" y="28" fill="#FEF08A" fontSize="18" fontWeight="900" textAnchor="middle">
              ＋正極
            </text>
          </>
        )}
      </g>

      <text x="270" y="192" fill={isLit ? '#6EE7B7' : '#CBD5E1'} fontSize="12.5" fontWeight="900" textAnchor="middle">
        {evalResult === null
          ? '先觀察 LED 長短腳與電池正負極方向，再按「通電測試！」'
          : isLit
            ? '極性完全正確！LED 亮起漂亮綠光！'
            : 'LED 沒有亮！檢查長腳有沒有接到電池的「＋正極」喔！'}
      </text>
    </svg>
  );
};

// ==================== 6. 關卡 4：用電安全儀表 SVG ====================

export const SafetyInspectionMeterSvg: React.FC<{
  safetyScore: number | null;
}> = ({ safetyScore }) => {
  const isSafe = safetyScore !== null && safetyScore >= 80;
  const isDanger = safetyScore !== null && safetyScore < 80;

  return (
    <svg
      viewBox="0 0 240 190"
      className="w-full max-w-[240px] h-[185px] rounded-2xl border-2 border-slate-300"
      role="img"
      aria-label="用電安全巡檢儀表"
    >
      <rect
        x="0"
        y="0"
        width="240"
        height="190"
        fill={isSafe ? '#ECFDF5' : isDanger ? '#FEF3C7' : '#F1F5F9'}
      />
      <circle
        cx="120"
        cy="78"
        r="46"
        fill={isSafe ? '#10B981' : isDanger ? '#F59E0B' : '#334155'}
        stroke="#FFFFFF"
        strokeWidth="4"
      />
      {isSafe ? (
        <path
          d="M 100 78 L 114 92 L 144 62"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ) : isDanger ? (
        <g>
          <line x1="120" y1="54" x2="120" y2="82" stroke="#FFFFFF" strokeWidth="8" strokeLinecap="round" />
          <circle cx="120" cy="96" r="5" fill="#FFFFFF" />
        </g>
      ) : (
        <polygon points="124,52 104,82 120,82 116,104 136,74 120,74" fill="#FDE047" />
      )}
      <text
        x="120"
        y="150"
        fill={isSafe ? '#065F46' : isDanger ? '#92400E' : '#334155'}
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
      <text x="120" y="172" fill="#64748B" fontSize="11.5" fontWeight="700" textAnchor="middle">
        球場與居家用電安全檢核
      </text>
    </svg>
  );
};

// ==================== 7. 關卡 5a：菜鳥技師迷思插圖 SVG ====================

export const ElectricMythSvg: React.FC<{ mythKind: CircuitMythKind }> = ({ mythKind }) => (
  <svg
    viewBox="0 0 220 120"
    className="w-full max-w-[220px] h-[116px] rounded-2xl bg-slate-900 border-2 border-slate-700 shrink-0"
    role="img"
    aria-label="菜鳥技師電路迷思插圖"
  >
    {mythKind === 'bulb_series_brighter' && (
      <>
        <rect x="20" y="72" width="44" height="22" rx="4" fill="#2563EB" stroke="#93C5FD" strokeWidth="2" />
        <path d="M 64 83 H 190 V 40 H 42 V 72" fill="none" stroke="#60A5FA" strokeWidth="3" />
        <circle cx="95" cy="40" r="12" fill="#FCD34D" stroke="#FEF9C3" strokeWidth="2" />
        <circle cx="152" cy="40" r="12" fill="#FCD34D" stroke="#FEF9C3" strokeWidth="2" />
        <text x="110" y="110" fill="#FDE047" fontSize="11.5" fontWeight="900" textAnchor="middle">
          單電池串聯 2 燈泡會變兩倍亮？
        </text>
      </>
    )}
    {mythKind === 'led_any_direction' && (
      <>
        <path d="M 92 54 V 34 A 18 18 0 0 1 128 34 V 54 Z" fill="#334155" stroke="#34D399" strokeWidth="2.5" />
        <line x1="100" y1="54" x2="100" y2="86" stroke="#F87171" strokeWidth="4.5" strokeLinecap="round" />
        <line x1="120" y1="54" x2="120" y2="74" stroke="#94A3B8" strokeWidth="4.5" strokeLinecap="round" />
        <text x="72" y="78" fill="#FCA5A5" fontSize="11" fontWeight="900" textAnchor="middle">長腳</text>
        <text x="148" y="72" fill="#CBD5E1" fontSize="11" fontWeight="900" textAnchor="middle">短腳</text>
        <text x="110" y="108" fill="#6EE7B7" fontSize="11.5" fontWeight="900" textAnchor="middle">
          LED 不分正負極隨便接都亮？
        </text>
      </>
    )}
    {mythKind === 'battery_parallel_double' && (
      <>
        <rect x="34" y="24" width="54" height="22" rx="4" fill="#2563EB" stroke="#93C5FD" strokeWidth="2" />
        <rect x="34" y="56" width="54" height="22" rx="4" fill="#2563EB" stroke="#93C5FD" strokeWidth="2" />
        <line x1="26" y1="35" x2="26" y2="67" stroke="#60A5FA" strokeWidth="3" />
        <line x1="96" y1="35" x2="96" y2="67" stroke="#F87171" strokeWidth="3" />
        <circle cx="164" cy="51" r="16" fill="#FDE047" stroke="#FEF9C3" strokeWidth="2" />
        <text x="110" y="108" fill="#93C5FD" fontSize="11.5" fontWeight="900" textAnchor="middle">
          雙電池並聯會變兩倍亮？
        </text>
      </>
    )}
    {mythKind === 'wet_hand_fast' && (
      <>
        <rect x="32" y="28" width="44" height="52" rx="8" fill="#E2E8F0" stroke="#64748B" strokeWidth="2" />
        <rect x="44" y="42" width="6" height="18" rx="2" fill="#0F172A" />
        <rect x="58" y="42" width="6" height="18" rx="2" fill="#0F172A" />
        <circle cx="136" cy="46" r="10" fill="#38BDF8" />
        <circle cx="160" cy="60" r="8" fill="#7DD3FC" />
        <polygon points="108,36 96,56 106,56 102,74 118,52 108,52" fill="#FDE047" />
        <text x="110" y="108" fill="#FCA5A5" fontSize="11.5" fontWeight="900" textAnchor="middle">
          濕手動作快一秒拔插頭就安全？
        </text>
      </>
    )}
  </svg>
);

// ==================== 8. 關卡 5b：故障電路除錯圖 SVG ====================

export const FaultCircuitDiagramSvg: React.FC<{
  faultKind: FaultCircuitKind;
  highlightFault: boolean;
}> = ({ faultKind, highlightFault }) => (
  <svg
    viewBox="0 0 340 190"
    className="w-full max-w-[350px] h-[185px] rounded-2xl bg-slate-900 border-2 border-slate-700 shrink-0"
    role="img"
    aria-label="故障電路除錯檢修圖"
  >
    {/* 基礎迴路框 */}
    <rect x="42" y="44" width="256" height="106" rx="14" fill="none" stroke="#60A5FA" strokeWidth="3.5" />

    {/* 電池 ① */}
    <rect x="128" y="132" width="84" height="32" rx="6" fill="#2563EB" stroke="#93C5FD" strokeWidth="2" />
    <text x="194" y="153" fill="#FEF08A" fontSize="14" fontWeight="900" textAnchor="middle">＋</text>
    <text x="146" y="153" fill="#E2E8F0" fontSize="14" fontWeight="900" textAnchor="middle">－</text>
    <circle cx="110" cy="148" r="11" fill="#F59E0B" />
    <text x="110" y="152" fill="#0F172A" fontSize="12" fontWeight="900" textAnchor="middle">1</text>

    {faultKind === 'insulator_clip' && (
      <>
        <rect
          x="126"
          y="30"
          width="88"
          height="28"
          rx="6"
          fill="#334155"
          stroke={highlightFault ? '#FDE047' : '#94A3B8'}
          strokeWidth={highlightFault ? '3.5' : '2'}
        />
        <text x="170" y="49" fill="#F8FAFC" fontSize="12" fontWeight="900" textAnchor="middle">
          夾著：塑膠尺
        </text>
        <circle cx="170" cy="16" r="11" fill={highlightFault ? '#FDE047' : '#F59E0B'} />
        <text x="170" y="20" fill="#0F172A" fontSize="12" fontWeight="900" textAnchor="middle">2</text>

        <circle cx="298" cy="94" r="16" fill="#1E293B" stroke="#94A3B8" strokeWidth="2.5" />
        <circle cx="322" cy="94" r="11" fill="#F59E0B" />
        <text x="322" y="98" fill="#0F172A" fontSize="12" fontWeight="900" textAnchor="middle">3</text>
      </>
    )}

    {faultKind === 'led_reversed' && (
      <>
        {/* 閉合開關 ② */}
        <line x1="138" y1="44" x2="202" y2="44" stroke="#34D399" strokeWidth="5" strokeLinecap="round" />
        <text x="170" y="34" fill="#6EE7B7" fontSize="11" fontWeight="900" textAnchor="middle">銅導線開關已閉合</text>
        <circle cx="170" cy="64" r="11" fill="#F59E0B" />
        <text x="170" y="68" fill="#0F172A" fontSize="12" fontWeight="900" textAnchor="middle">2</text>

        {/* 反接 LED ③ */}
        <rect
          x="266"
          y="70"
          width="54"
          height="52"
          rx="10"
          fill="#1E293B"
          stroke={highlightFault ? '#FDE047' : '#F87171'}
          strokeWidth={highlightFault ? '3.5' : '2'}
        />
        <text x="293" y="92" fill="#FCA5A5" fontSize="11" fontWeight="900" textAnchor="middle">LED</text>
        <text x="293" y="109" fill="#FDE047" fontSize="10" fontWeight="900" textAnchor="middle">長腳接負極</text>
        <circle cx="293" cy="56" r="11" fill={highlightFault ? '#FDE047' : '#F59E0B'} />
        <text x="293" y="60" fill="#0F172A" fontSize="12" fontWeight="900" textAnchor="middle">3</text>
      </>
    )}

    {faultKind === 'series_broken_bulb' && (
      <>
        {/* 串聯 1 號鬆脫燈泡 ② */}
        <circle
          cx="120"
          cy="44"
          r="17"
          fill="#0F172A"
          stroke={highlightFault ? '#FDE047' : '#F87171'}
          strokeWidth="3"
          strokeDasharray="4 3"
        />
        <text x="120" y="48" fill="#FCA5A5" fontSize="10.5" fontWeight="900" textAnchor="middle">1號鬆脫</text>
        <circle cx="120" cy="18" r="11" fill={highlightFault ? '#FDE047' : '#F59E0B'} />
        <text x="120" y="22" fill="#0F172A" fontSize="12" fontWeight="900" textAnchor="middle">2</text>

        {/* 完好 2 號燈泡 ③ */}
        <circle cx="230" cy="44" r="17" fill="#1E293B" stroke="#94A3B8" strokeWidth="2.5" />
        <text x="230" y="48" fill="#CBD5E1" fontSize="10.5" fontWeight="900" textAnchor="middle">2號熄滅</text>
        <circle cx="230" cy="18" r="11" fill="#F59E0B" />
        <text x="230" y="22" fill="#0F172A" fontSize="12" fontWeight="900" textAnchor="middle">3</text>
      </>
    )}

    {faultKind === 'same_bulb_contact' && (
      <>
        <text x="170" y="34" fill="#93C5FD" fontSize="11.5" fontWeight="900" textAnchor="middle">
          ② 一般長度導線
        </text>
        <rect
          x="252"
          y="64"
          width="74"
          height="62"
          rx="10"
          fill="#1E293B"
          stroke={highlightFault ? '#FDE047' : '#F87171'}
          strokeWidth={highlightFault ? '3.5' : '2'}
        />
        <text x="289" y="88" fill="#FCA5A5" fontSize="11" fontWeight="900" textAnchor="middle">兩線同接</text>
        <text x="289" y="106" fill="#FDE047" fontSize="11" fontWeight="900" textAnchor="middle">側邊螺紋</text>
        <circle cx="289" cy="52" r="11" fill={highlightFault ? '#FDE047' : '#F59E0B'} />
        <text x="289" y="56" fill="#0F172A" fontSize="12" fontWeight="900" textAnchor="middle">3</text>
      </>
    )}
  </svg>
);
