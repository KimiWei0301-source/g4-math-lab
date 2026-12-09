import React from 'react';

export interface ScienceCircuitCompareSvgProps {
  /** 看圖模式：顯示輔助提示微標與燈泡真實亮度層級 */
  isStudy: boolean;
  /** 拼圖模式全對完成：動態點亮所有通路燈泡光暈與電流光點 */
  isSolved: boolean;
}

type BulbBrightness = 'off' | 'dim' | 'normal' | 'bright';

/** 繪製紅黑立體電池（含黃銅正極凸頭與 ＋ ∕ － 標示） */
function renderBattery3D(x: number, y: number, w: number, h: number, key: string) {
  const redW = Math.round(w * 0.28);
  const nubW = 7;
  const nubH = Math.round(h * 0.48);
  const nubY = y + Math.round((h - nubH) / 2);

  return (
    <g key={key}>
      {/* 正極黃銅凸頭 */}
      <rect
        x={x + w - 1}
        y={nubY}
        width={nubW}
        height={nubH}
        rx="2"
        fill="url(#sci4-brass)"
        stroke="#92400e"
        strokeWidth="1"
      />
      {/* 電池主體（深灰負極側） */}
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx="5"
        fill="url(#sci4-batt-dark)"
        stroke="#0f172a"
        strokeWidth="1.4"
      />
      {/* 電池正極紅環帶 */}
      <path
        d={`M${x + w - redW} ${y} L${x + w - 5} ${y} Q${x + w} ${y} ${x + w} ${y + 5} L${x + w} ${y + h - 5} Q${x + w} ${y + h} ${x + w - 5} ${y + h} L${x + w - redW} ${y + h} Z`}
        fill="url(#sci4-batt-red)"
      />
      {/* 圓柱高光條 */}
      <rect x={x + 4} y={y + 3} width={w - 8} height={Math.max(3, h * 0.17)} rx="2" fill="#ffffff" opacity="0.28" />
      <text
        x={x + 12}
        y={y + h * 0.67}
        textAnchor="middle"
        fontSize="11"
        fontWeight="900"
        fill="#bae6fd"
      >
        －
      </text>
      <text
        x={x + w - redW * 0.5}
        y={y + h * 0.67}
        textAnchor="middle"
        fontSize="11"
        fontWeight="900"
        fill="#fef9c3"
      >
        ＋
      </text>
    </g>
  );
}

/** 繪製玻璃小燈泡（明確呈現微亮、標準亮與明亮大光暈三段亮度差） */
function renderBulb3D(
  cx: number,
  cy: number,
  r: number,
  brightness: BulbBrightness,
  isLit: boolean,
  key: string
) {
  const activeLevel: BulbBrightness = isLit ? brightness : 'off';
  const haloSpec =
    activeLevel === 'bright'
      ? { r: r * 2.55, opacity: 0.92, fill: 'url(#sci4-glow-bright)', globe: 'url(#sci4-bulb-bright)' }
      : activeLevel === 'normal'
        ? { r: r * 2.0, opacity: 0.72, fill: 'url(#sci4-glow-normal)', globe: 'url(#sci4-bulb-normal)' }
        : activeLevel === 'dim'
          ? { r: r * 1.4, opacity: 0.38, fill: 'url(#sci4-glow-dim)', globe: 'url(#sci4-bulb-dim)' }
          : { r: 0, opacity: 0, fill: '', globe: 'url(#sci4-bulb-off)' };

  return (
    <g key={key}>
      {haloSpec.r > 0 && (
        <circle
          cx={cx}
          cy={cy}
          r={haloSpec.r}
          fill={haloSpec.fill}
          opacity={haloSpec.opacity}
          className={activeLevel === 'bright' ? 'atlas-glow-pulse' : undefined}
        />
      )}
      {/* 螺紋金屬底座與底部灰色錫點 */}
      <rect
        x={cx - r * 0.44}
        y={cy + r * 0.72}
        width={r * 0.88}
        height={r * 0.56}
        rx="2"
        fill="url(#sci4-screw)"
        stroke="#475569"
        strokeWidth="1"
      />
      <line x1={cx - r * 0.42} y1={cy + r * 0.92} x2={cx + r * 0.42} y2={cy + r * 0.92} stroke="#475569" strokeWidth="1" />
      <line x1={cx - r * 0.42} y1={cy + r * 1.12} x2={cx + r * 0.42} y2={cy + r * 1.12} stroke="#475569" strokeWidth="1" />
      <ellipse cx={cx} cy={cy + r * 1.32} rx={r * 0.24} ry={r * 0.14} fill="#334155" />

      {/* 玻璃燈罩 */}
      <circle
        cx={cx}
        cy={cy}
        r={r}
        fill={haloSpec.globe}
        stroke={activeLevel === 'off' ? '#64748b' : activeLevel === 'dim' ? '#d97706' : '#b45309'}
        strokeWidth={activeLevel === 'bright' ? 2.2 : 1.7}
      />
      {/* 鎢絲線圈 */}
      <path
        d={`M${cx - r * 0.26} ${cy + r * 0.65} L${cx - r * 0.26} ${cy + r * 0.05} Q${cx} ${cy - r * 0.35} ${cx + r * 0.26} ${cy + r * 0.05} L${cx + r * 0.26} ${cy + r * 0.65}`}
        fill="none"
        stroke={activeLevel === 'off' ? '#64748b' : activeLevel === 'dim' ? '#b45309' : '#ffffff'}
        strokeWidth={activeLevel === 'bright' ? 2.2 : 1.5}
        strokeLinecap="round"
      />
      {/* 玻璃彎月反光 */}
      <path
        d={`M${cx - r * 0.56} ${cy - r * 0.22} A${r * 0.62} ${r * 0.62} 0 0 1 ${cx - r * 0.14} ${cy - r * 0.64}`}
        fill="none"
        stroke="#ffffff"
        strokeWidth="2.2"
        strokeLinecap="round"
        opacity="0.82"
      />
    </g>
  );
}

/**
 * 南一四上自然第 4 單元《電路好好玩》精繪插畫級 SVG（viewBox="0 0 800 450"）
 * - 三座並排溫潤木紋 ∕ 薄荷實驗桌卡片：
 *   左：完整通路亮燈 ∕ 導體夾（鉛筆芯、金屬鑰匙 vs. 雙色橡皮擦）
 *   中：電池串聯（更亮大光暈）∕ 電池並聯（維持標準亮）
 *   右：燈泡串聯（單圈微亮＋拔一全滅）∕ 燈泡並聯（拆一仍亮大光暈）＋ 立體紅色 LED（長＋短－）
 * - 嚴禁 <title> Tooltip；拼圖作答中隱藏破梗字，拼對全亮時燈泡光暈與電流通路亮起
 */
export const ScienceCircuitCompareSvg: React.FC<ScienceCircuitCompareSvgProps> = ({
  isStudy,
  isSolved,
}) => {
  const isLit = isStudy || isSolved;

  return (
    <g data-testid="svg-science-u4-circuit-compare" data-lit={isLit ? 'true' : 'false'}>
      <defs>
        <linearGradient id="sci4-canvas-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f0f9ff" />
          <stop offset="52%" stopColor="#f0fdfa" />
          <stop offset="100%" stopColor="#eff6ff" />
        </linearGradient>

        {/* 三張實驗桌溫潤底紋漸層 */}
        <linearGradient id="sci4-desk-wood" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fffdf8" />
          <stop offset="100%" stopColor="#fef3dc" />
        </linearGradient>
        <linearGradient id="sci4-desk-mint" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f7fefb" />
          <stop offset="100%" stopColor="#e2f7ef" />
        </linearGradient>
        <linearGradient id="sci4-desk-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f8fbff" />
          <stop offset="100%" stopColor="#e4eeff" />
        </linearGradient>

        {/* 立體紅黑電池與金屬件 */}
        <linearGradient id="sci4-batt-dark" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#475569" />
          <stop offset="38%" stopColor="#1e293b" />
          <stop offset="100%" stopColor="#0f172a" />
        </linearGradient>
        <linearGradient id="sci4-batt-red" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f87171" />
          <stop offset="40%" stopColor="#dc2626" />
          <stop offset="100%" stopColor="#991b1b" />
        </linearGradient>
        <linearGradient id="sci4-brass" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="50%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#b45309" />
        </linearGradient>
        <linearGradient id="sci4-screw" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#94a3b8" />
          <stop offset="45%" stopColor="#e2e8f0" />
          <stop offset="100%" stopColor="#64748b" />
        </linearGradient>

        {/* 燈泡三段玻璃色與光暈 */}
        <radialGradient id="sci4-bulb-off" cx="38%" cy="32%" r="68%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="65%" stopColor="#e2e8f0" />
          <stop offset="100%" stopColor="#cbd5e1" />
        </radialGradient>
        <radialGradient id="sci4-bulb-dim" cx="42%" cy="36%" r="65%">
          <stop offset="0%" stopColor="#fefce8" />
          <stop offset="60%" stopColor="#fde68a" />
          <stop offset="100%" stopColor="#f59e0b" />
        </radialGradient>
        <radialGradient id="sci4-bulb-normal" cx="42%" cy="36%" r="65%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="48%" stopColor="#fef08a" />
          <stop offset="100%" stopColor="#eab308" />
        </radialGradient>
        <radialGradient id="sci4-bulb-bright" cx="45%" cy="40%" r="62%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="42%" stopColor="#fef9c3" />
          <stop offset="78%" stopColor="#facc15" />
          <stop offset="100%" stopColor="#ea580c" />
        </radialGradient>

        <radialGradient id="sci4-glow-dim" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fde68a" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#fbbf24" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="sci4-glow-normal" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fef08a" stopOpacity="0.95" />
          <stop offset="55%" stopColor="#facc15" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#facc15" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="sci4-glow-bright" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fef9c3" stopOpacity="1" />
          <stop offset="42%" stopColor="#facc15" stopOpacity="0.68" />
          <stop offset="76%" stopColor="#fb923c" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#fb923c" stopOpacity="0" />
        </radialGradient>

        {/* 立體紅色 LED 穹頂 */}
        <radialGradient id="sci4-led-ruby" cx="36%" cy="30%" r="68%">
          <stop offset="0%" stopColor={isLit ? '#fecdd3' : '#fda4af'} />
          <stop offset="45%" stopColor={isLit ? '#f43f5e' : '#e11d48'} />
          <stop offset="100%" stopColor="#881337" />
        </radialGradient>

        <filter id="sci4-desk-shadow" x="-4%" y="-4%" width="108%" height="112%">
          <feDropShadow dx="0" dy="3" stdDeviation="4" floodColor="#0f172a" floodOpacity="0.12" />
        </filter>
      </defs>

      <rect x="0" y="0" width="800" height="450" fill="url(#sci4-canvas-bg)" />

      {/* 三張實驗桌卡片 */}
      <g filter="url(#sci4-desk-shadow)">
        <rect
          x="18"
          y="86"
          width="246"
          height="278"
          rx="18"
          fill="url(#sci4-desk-wood)"
          stroke={isSolved ? '#059669' : '#d97706'}
          strokeWidth={isSolved ? 2.8 : 2}
        />
        <rect
          x="277"
          y="86"
          width="246"
          height="278"
          rx="18"
          fill="url(#sci4-desk-mint)"
          stroke={isSolved ? '#059669' : '#0d9488'}
          strokeWidth={isSolved ? 2.8 : 2}
        />
        <rect
          x="536"
          y="86"
          width="246"
          height="278"
          rx="18"
          fill="url(#sci4-desk-sky)"
          stroke={isSolved ? '#059669' : '#4f46e5'}
          strokeWidth={isSolved ? 2.8 : 2}
        />
      </g>

      {/* 上下對照虛線分隔 */}
      <g stroke="#94a3b8" strokeWidth="1.6" strokeDasharray="5 4" opacity="0.65">
        <line x1="34" y1="228" x2="248" y2="228" />
        <line x1="293" y1="228" x2="507" y2="228" />
        <line x1="552" y1="228" x2="766" y2="228" />
      </g>

      {/* ══════════════ 左桌上方：1. 完整通路亮燈 ══════════════ */}
      <g>
        {/* 藍負極導線（接側邊螺紋）與紅正極導線（接底部錫點） */}
        <path d="M108 197 L66 197 Q54 197 54 185 L54 152 Q54 140 66 140 L132 140" fill="none" stroke="#2563eb" strokeWidth="4" strokeLinecap="round" />
        <path d="M179 197 L216 197 Q228 197 228 185 L228 158 Q228 148 216 148 L141 148 L141 144" fill="none" stroke="#dc2626" strokeWidth="4" strokeLinecap="round" />
        {isLit && (
          <path
            d="M179 197 L216 197 Q228 197 228 185 L228 158 Q228 148 216 148 L141 148"
            fill="none"
            stroke="#fef08a"
            strokeWidth="1.8"
            strokeDasharray="6 10"
            className="atlas-beam-flow"
          />
        )}
        {renderBattery3D(108, 184, 65, 26, 'c1-batt')}
        {renderBulb3D(141, 124, 15, 'normal', isLit, 'c1-bulb')}
        {isStudy && (
          <text x="141" y="221" textAnchor="middle" fontSize="9.8" fontWeight="900" fill="#92400e">
            正負極分接螺紋與底部錫點
          </text>
        )}
      </g>

      {/* ══════════════ 左桌下方：4. 導體夾與實物對照 ══════════════ */}
      <g>
        {/* 藍紅導線與鋸齒鱷魚夾 */}
        <line x1="36" y1="274" x2="84" y2="274" stroke="#2563eb" strokeWidth="4.2" strokeLinecap="round" />
        <line x1="198" y1="274" x2="246" y2="274" stroke="#dc2626" strokeWidth="4.2" strokeLinecap="round" />
        <polygon points="78,264 104,274 78,284" fill="#64748b" stroke="#1e293b" strokeWidth="1.4" />
        <polygon points="204,264 178,274 204,284" fill="#64748b" stroke="#1e293b" strokeWidth="1.4" />
        {/* 削尖鉛筆露出的深灰鉛筆芯 */}
        <rect x="98" y="270" width="86" height="8" rx="3" fill="#1e293b" stroke="#0f172a" strokeWidth="1.2" />
        <rect x="118" y="266" width="46" height="16" rx="2" fill="#f59e0b" stroke="#92400e" strokeWidth="1.3" />
        <polygon points="106,274 118,266 118,282" fill="#fde68a" stroke="#92400e" strokeWidth="1" />
        <polygon points="176,274 164,266 164,282" fill="#fde68a" stroke="#92400e" strokeWidth="1" />

        {/* 底部實物對照：黃銅鑰匙 vs. 雙色橡皮擦 */}
        <g transform="translate(56, 308)">
          <circle cx="12" cy="11" r="8" fill="url(#sci4-brass)" stroke="#92400e" strokeWidth="1.4" />
          <circle cx="10" cy="11" r="2.8" fill="#fef3dc" />
          <rect x="19" y="8.5" width="24" height="5" rx="1.5" fill="url(#sci4-brass)" stroke="#92400e" strokeWidth="1.1" />
          <rect x="33" y="13" width="3.5" height="5" fill="#d97706" />
          <rect x="39" y="13" width="3.5" height="6" fill="#d97706" />
        </g>
        <g transform="translate(166, 309)">
          <rect x="0" y="2" width="42" height="19" rx="4" fill="#f472b6" stroke="#9d174d" strokeWidth="1.4" />
          <rect x="0" y="2" width="16" height="19" rx="3" fill="#60a5fa" stroke="#1d4ed8" strokeWidth="1.4" />
          <rect x="14" y="2" width="6" height="19" fill="#ffffff" />
        </g>
        {isStudy && (
          <text x="141" y="352" textAnchor="middle" fontSize="9.8" fontWeight="900" fill="#78350f">
            鉛筆芯・鑰匙導電｜橡皮擦不導電
          </text>
        )}
      </g>

      {/* ══════════════ 中桌上方：2. 電池串聯（更亮大光暈） ══════════════ */}
      <g>
        <path d="M322 197 L300 197 Q292 197 292 189 L292 140 Q292 132 300 132 L391 132" fill="none" stroke="#2563eb" strokeWidth="4" strokeLinecap="round" />
        <path d="M477 197 L499 197 Q507 197 507 189 L507 146 Q507 139 499 139 L400 139" fill="none" stroke="#dc2626" strokeWidth="4" strokeLinecap="round" />
        {isLit && (
          <path
            d="M477 197 L499 197 Q507 197 507 189 L507 146 Q507 139 499 139 L400 139"
            fill="none"
            stroke="#fef08a"
            strokeWidth="2.2"
            strokeDasharray="7 8"
            className="atlas-beam-flow"
          />
        )}
        {renderBattery3D(322, 184, 70, 26, 'c2-batt-1')}
        {renderBattery3D(400, 184, 70, 26, 'c2-batt-2')}
        {renderBulb3D(400, 122, 16, 'bright', isLit, 'c2-bulb')}
        {isStudy && (
          <text x="400" y="221" textAnchor="middle" fontSize="9.8" fontWeight="900" fill="#065f46">
            正接負成一排 ・ 亮度更亮！
          </text>
        )}
      </g>

      {/* ══════════════ 中桌下方：5. 電池並聯（維持標準亮） ══════════════ */}
      <g>
        {/* 左右並聯匯流銅排 */}
        <line x1="316" y1="274" x2="316" y2="322" stroke="#2563eb" strokeWidth="4" strokeLinecap="round" />
        <line x1="432" y1="274" x2="432" y2="322" stroke="#dc2626" strokeWidth="4" strokeLinecap="round" />
        <line x1="316" y1="274" x2="334" y2="274" stroke="#2563eb" strokeWidth="3.5" />
        <line x1="316" y1="322" x2="334" y2="322" stroke="#2563eb" strokeWidth="3.5" />
        <line x1="418" y1="274" x2="432" y2="274" stroke="#dc2626" strokeWidth="3.5" />
        <line x1="418" y1="322" x2="432" y2="322" stroke="#dc2626" strokeWidth="3.5" />
        {/* 接往右側單顆參考燈泡 */}
        <path d="M432 298 L478 298 Q484 298 484 292 L484 276" fill="none" stroke="#dc2626" strokeWidth="3.2" />
        <path d="M316 254 L316 248 Q316 244 322 244 L478 244 Q484 244 484 250 L484 256" fill="none" stroke="#2563eb" strokeWidth="3.2" />
        <line x1="316" y1="254" x2="316" y2="274" stroke="#2563eb" strokeWidth="3.2" />

        {renderBattery3D(334, 262, 77, 24, 'c5-batt-1')}
        {renderBattery3D(334, 310, 77, 24, 'c5-batt-2')}
        {renderBulb3D(484, 270, 12.5, 'normal', isLit, 'c5-bulb')}
        {isStudy && (
          <text x="400" y="352" textAnchor="middle" fontSize="9.8" fontWeight="900" fill="#0f766e">
            並排同極相接 ・ 維持標準亮
          </text>
        )}
      </g>

      {/* ══════════════ 右桌上方：3. 燈泡串聯（單圈微亮 vs. 拔一全滅） ══════════════ */}
      <g>
        <rect
          x="568"
          y="138"
          width="182"
          height="58"
          rx="14"
          fill="none"
          stroke={isLit ? '#d97706' : '#64748b'}
          strokeWidth="3.8"
        />
        {renderBattery3D(628, 184, 58, 22, 'c3-batt')}
        {/* 雙燈共走單一迴路：明確呈現較微弱的小光暈 */}
        {renderBulb3D(616, 127, 13.5, 'dim', isLit, 'c3-bulb-1')}
        {renderBulb3D(704, 127, 13.5, 'dim', isLit, 'c3-bulb-2')}
        {/* 微小虛線向上箭頭示意「拔起任一顆即斷路」 */}
        <line x1="616" y1="109" x2="616" y2="96" stroke="#64748b" strokeWidth="1.6" strokeDasharray="3 2" />
        <polygon points="616,92 612,98 620,98" fill="#64748b" />
        {isStudy && (
          <text x="659" y="221" textAnchor="middle" fontSize="9.8" fontWeight="900" fill="#3730a3">
            單圈串聯微亮 ・ 拔一顆全滅
          </text>
        )}
      </g>

      {/* ══════════════ 右桌下方：6. 燈泡並聯（大光暈拆一仍亮）＋ 立體 LED ══════════════ */}
      <g>
        {/* 上分支（拔起虛線空位）與下分支（獨立閉合、照常明亮發光！） */}
        <path d="M558 290 L558 258 L592 258" fill="none" stroke="#94a3b8" strokeWidth="3" strokeDasharray="4 3" />
        <path d="M626 258 L692 258 L692 290" fill="none" stroke="#94a3b8" strokeWidth="3" strokeDasharray="4 3" />
        <circle cx="609" cy="256" r="11" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="1.8" strokeDasharray="3 2" />
        <rect x="558" y="290" width="134" height="36" rx="10" fill="none" stroke="#16a34a" strokeWidth="3.8" />
        {isLit && (
          <line
            x1="566"
            y1="290"
            x2="684"
            y2="290"
            stroke="#fef08a"
            strokeWidth="2"
            strokeDasharray="6 9"
            className="atlas-beam-flow"
          />
        )}
        {renderBulb3D(612, 279, 14.5, 'bright', isLit, 'c6-bulb-on')}
        {renderBattery3D(596, 315, 52, 20, 'c6-batt')}

        {/* 立體紅色 LED（明確 2 ∶ 1 長腳正極 ∕ 短腳負極） */}
        <g>
          {isLit && (
            <circle cx="742" cy="264" r="24" fill="#fda4af" opacity="0.45" className="atlas-glow-pulse" />
          )}
          {/* 長腳正極（紅）vs 短腳負極（深灰） */}
          <line x1="735" y1="281" x2="735" y2="332" stroke="#dc2626" strokeWidth="3.8" strokeLinecap="round" />
          <line x1="749" y1="281" x2="749" y2="306" stroke="#334155" strokeWidth="3.8" strokeLinecap="round" />
          {/* 穹頂底緣凸邊與半透明紅寶石罩 */}
          <rect x="723" y="276" width="38" height="6" rx="2.5" fill="#be123c" stroke="#881337" strokeWidth="1.2" />
          <path
            d="M726 276 L726 262 A16 17 0 0 1 758 262 L758 276 Z"
            fill="url(#sci4-led-ruby)"
            stroke="#881337"
            strokeWidth="1.5"
          />
          <path d="M732 260 A10 11 0 0 1 739 250" fill="none" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" opacity="0.82" />
          <text x="725" y="330" textAnchor="end" fontSize="9.5" fontWeight="900" fill="#dc2626">
            {isStudy ? '長＋' : '＋'}
          </text>
          <text x="756" y="308" textAnchor="start" fontSize="9.5" fontWeight="900" fill="#334155">
            {isStudy ? '短－' : '－'}
          </text>
        </g>

        {isStudy && (
          <text x="659" y="352" textAnchor="middle" fontSize="9.8" fontWeight="900" fill="#166534">
            並聯大光暈拆一仍亮｜LED 長＋短－
          </text>
        )}
      </g>
    </g>
  );
};
