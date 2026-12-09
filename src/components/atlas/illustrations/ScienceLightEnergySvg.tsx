import React from 'react';

export interface ScienceLightEnergySvgProps {
  /** 看圖模式：完整顯示科學輔助標籤並點亮光束 */
  isStudy: boolean;
  /** 拼圖模式全對完成：動態點亮手電筒光束、反射高光與太陽能光暈 */
  isSolved: boolean;
}

/**
 * 南一四上自然第 3 單元《光和能源》精繪插畫級 SVG（viewBox="0 0 800 450"）
 * - 左側：深夜光學實驗台（立體金屬手電筒、漸層光錐、立體木塊與地面投影、拋光平面鏡反射）
 * - 右側：小鎮能源園區（太陽與格紋太陽能板、風力發電機、水力水壩 vs. 煤礦車、油井、天然氣儲槽）
 * - 嚴禁 <title> Tooltip；拼圖作答中（!isStudy && !isSolved）隱藏破梗標籤並維持待機微光
 */
export const ScienceLightEnergySvg: React.FC<ScienceLightEnergySvgProps> = ({
  isStudy,
  isSolved,
}) => {
  const isLit = isStudy || isSolved;

  return (
    <g data-testid="svg-science-u3-light-energy" data-lit={isLit ? 'true' : 'false'}>
      <defs>
        {/* 畫布柔和淺青底色 */}
        <linearGradient id="sci3-canvas-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ecfdf5" />
          <stop offset="50%" stopColor="#f0fdfa" />
          <stop offset="100%" stopColor="#e6fffa" />
        </linearGradient>

        {/* 左側光學暗房背景 */}
        <radialGradient id="sci3-room-bg" cx="25%" cy="46%" r="78%">
          <stop offset="0%" stopColor="#1e355e" />
          <stop offset="55%" stopColor="#0f1f3d" />
          <stop offset="100%" stopColor="#091326" />
        </radialGradient>

        {/* 光學實驗木桌 */}
        <linearGradient id="sci3-bench-top" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#475569" />
          <stop offset="28%" stopColor="#334155" />
          <stop offset="100%" stopColor="#1e293b" />
        </linearGradient>

        {/* 立體手電筒金屬筒身 */}
        <linearGradient id="sci3-torch-body" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#94a3b8" />
          <stop offset="28%" stopColor="#475569" />
          <stop offset="72%" stopColor="#1e293b" />
          <stop offset="100%" stopColor="#0f172a" />
        </linearGradient>
        <linearGradient id="sci3-torch-head" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#e2e8f0" />
          <stop offset="35%" stopColor="#94a3b8" />
          <stop offset="78%" stopColor="#475569" />
          <stop offset="100%" stopColor="#1e293b" />
        </linearGradient>
        <radialGradient id="sci3-torch-lens" cx="45%" cy="45%" r="55%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="45%" stopColor="#fef08a" />
          <stop offset="100%" stopColor="#f59e0b" />
        </radialGradient>

        {/* 柔和漸層光錐 */}
        <linearGradient id="sci3-cone-main" x1="0" y1="0.5" x2="1" y2="0.4">
          <stop offset="0%" stopColor="#fef08a" stopOpacity={isLit ? 0.56 : 0.2} />
          <stop offset="55%" stopColor="#fde047" stopOpacity={isLit ? 0.28 : 0.09} />
          <stop offset="100%" stopColor="#facc15" stopOpacity={isLit ? 0.14 : 0.04} />
        </linearGradient>
        <linearGradient id="sci3-beam-core" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#fef9c3" />
          <stop offset="50%" stopColor="#fde047" />
          <stop offset="100%" stopColor="#facc15" />
        </linearGradient>
        <linearGradient id="sci3-beam-reflect" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fef9c3" />
          <stop offset="55%" stopColor="#fde047" />
          <stop offset="100%" stopColor="#f59e0b" stopOpacity="0.88" />
        </linearGradient>

        {/* 立體木塊漸層 */}
        <linearGradient id="sci3-wood-front" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#d97706" />
          <stop offset="60%" stopColor="#b45309" />
          <stop offset="100%" stopColor="#78350f" />
        </linearGradient>
        <linearGradient id="sci3-wood-lit" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fcd34d" />
          <stop offset="100%" stopColor="#d97706" />
        </linearGradient>
        <linearGradient id="sci3-shadow-grad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#020617" stopOpacity="0.92" />
          <stop offset="72%" stopColor="#020617" stopOpacity="0.62" />
          <stop offset="100%" stopColor="#0f172a" stopOpacity="0.08" />
        </linearGradient>

        {/* 拋光平面鏡 */}
        <linearGradient id="sci3-mirror-glass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#e0f2fe" />
          <stop offset="38%" stopColor="#7dd3fc" />
          <stop offset="65%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#0284c7" />
        </linearGradient>

        {/* 右側能源園區天空與草地 */}
        <linearGradient id="sci3-park-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#cffafe" />
          <stop offset="55%" stopColor="#ecfeff" />
          <stop offset="100%" stopColor="#d1fae5" />
        </linearGradient>
        <radialGradient id="sci3-sun-halo" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fde047" stopOpacity={isLit ? 0.9 : 0.45} />
          <stop offset="50%" stopColor="#facc15" stopOpacity={isLit ? 0.36 : 0.14} />
          <stop offset="100%" stopColor="#fef08a" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="sci3-sun-core" cx="38%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#fef9c3" />
          <stop offset="55%" stopColor="#facc15" />
          <stop offset="100%" stopColor="#ea580c" />
        </radialGradient>
        <linearGradient id="sci3-solar-panel" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#2563eb" />
          <stop offset="50%" stopColor="#1d4ed8" />
          <stop offset="100%" stopColor="#1e3a8a" />
        </linearGradient>
        <radialGradient id="sci3-gas-tank" cx="35%" cy="32%" r="68%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="58%" stopColor="#cbd5e1" />
          <stop offset="100%" stopColor="#64748b" />
        </radialGradient>
        <linearGradient id="sci3-water-flow" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#7dd3fc" />
          <stop offset="55%" stopColor="#0ea5e9" />
          <stop offset="100%" stopColor="#0369a1" />
        </linearGradient>

        {/* 柔和陰影與光束微光濾鏡 */}
        <filter id="sci3-card-shadow" x="-4%" y="-4%" width="108%" height="112%">
          <feDropShadow dx="0" dy="4" stdDeviation="5" floodColor="#0f172a" floodOpacity="0.14" />
        </filter>
        <filter id="sci3-beam-glow" x="-25%" y="-25%" width="150%" height="150%">
          <feGaussianBlur stdDeviation="4.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* 整體柔和底板 */}
      <rect x="0" y="0" width="800" height="450" fill="url(#sci3-canvas-bg)" />

      {/* ══════════════ 左側：深夜光學實驗台 ══════════════ */}
      <g filter="url(#sci3-card-shadow)">
        <rect
          x="18"
          y="86"
          width="374"
          height="278"
          rx="20"
          fill="url(#sci3-room-bg)"
          stroke={isSolved ? '#10b981' : '#0d9488'}
          strokeWidth={isSolved ? 3 : 2.2}
        />
      </g>

      {/* 暗房細微星格線飾底 */}
      <g opacity="0.12" stroke="#93c5fd" strokeWidth="1">
        <line x1="18" y1="152" x2="392" y2="152" />
        <line x1="18" y1="218" x2="392" y2="218" />
        <line x1="18" y1="284" x2="392" y2="284" />
        <line x1="112" y1="86" x2="112" y2="308" />
        <line x1="206" y1="86" x2="206" y2="308" />
        <line x1="300" y1="86" x2="300" y2="308" />
      </g>

      {/* 暗房桌面與前緣厚度 */}
      <path
        d="M20 308 L390 308 L390 344 Q390 362 372 362 L38 362 Q20 362 20 344 Z"
        fill="url(#sci3-bench-top)"
      />
      <line x1="20" y1="308" x2="390" y2="308" stroke="#64748b" strokeWidth="2" />

      {/* 左區小標題膠囊 */}
      <rect
        x="32"
        y="99"
        width="116"
        height="24"
        rx="12"
        fill="#0f172a"
        fillOpacity="0.72"
        stroke="#2dd4bf"
        strokeWidth="1.2"
      />
      <text x="90" y="115" textAnchor="middle" fontSize="11" fontWeight="900" fill="#5eead4">
        光束與影子實驗台
      </text>

      {/* 柔和漸層上光錐（射向平面鏡）與下光錐（射向木塊） */}
      <polygon points="112,199 322,158 318,190 112,216" fill="url(#sci3-cone-main)" />
      <polygon points="112,214 176,236 176,310 112,226" fill="url(#sci3-cone-main)" />

      {/* 反射光錐與桌面照亮光斑 */}
      <polygon
        points="310,178 331,170 364,310 330,310"
        fill="url(#sci3-beam-reflect)"
        opacity={isLit ? 0.28 : 0.08}
      />
      <ellipse
        cx="347"
        cy="312"
        rx={isLit ? 26 : 14}
        ry={isLit ? 7 : 4}
        fill="#fef08a"
        opacity={isLit ? 0.72 : 0.2}
      />

      {/* 主光束與反射光束核心（點亮時發光＋流動光點） */}
      <g filter={isLit ? 'url(#sci3-beam-glow)' : undefined} opacity={isLit ? 1 : 0.36}>
        <line
          x1="112"
          y1="208"
          x2="320"
          y2="174"
          stroke="url(#sci3-beam-core)"
          strokeWidth={isLit ? 5.5 : 3.5}
          strokeLinecap="round"
        />
        <line
          x1="112"
          y1="219"
          x2="176"
          y2="246"
          stroke="#fde047"
          strokeWidth={isLit ? 3.5 : 2.5}
          strokeLinecap="round"
        />
        <line
          x1="320"
          y1="174"
          x2="347"
          y2="300"
          stroke="url(#sci3-beam-reflect)"
          strokeWidth={isLit ? 5.5 : 3.5}
          strokeLinecap="round"
        />
        <polygon points="347,310 338,294 356,294" fill="#fef08a" />
        {isLit && (
          <>
            <line
              x1="120"
              y1="207"
              x2="314"
              y2="175"
              stroke="#ffffff"
              strokeWidth="2"
              strokeDasharray="10 14"
              strokeLinecap="round"
              className="atlas-beam-flow"
            />
            <line
              x1="322"
              y1="182"
              x2="345"
              y2="294"
              stroke="#ffffff"
              strokeWidth="2"
              strokeDasharray="8 12"
              strokeLinecap="round"
              className="atlas-beam-flow"
            />
          </>
        )}
      </g>

      {/* 立體手電筒（含筒身防滑紋、開關與發光燈杯） */}
      <g>
        <rect x="44" y="294" width="44" height="14" rx="4" fill="#1e293b" stroke="#64748b" strokeWidth="1.2" />
        <rect x="61" y="232" width="10" height="62" rx="3" fill="#475569" />
        <rect x="34" y="198" width="60" height="32" rx="7" fill="url(#sci3-torch-body)" stroke="#94a3b8" strokeWidth="1.5" />
        <line x1="46" y1="201" x2="46" y2="227" stroke="#0f172a" strokeWidth="2" opacity="0.65" />
        <line x1="53" y1="201" x2="53" y2="227" stroke="#0f172a" strokeWidth="2" opacity="0.65" />
        <line x1="60" y1="201" x2="60" y2="227" stroke="#0f172a" strokeWidth="2" opacity="0.65" />
        <rect x="72" y="194" width="14" height="6" rx="2.5" fill={isLit ? '#f59e0b' : '#64748b'} stroke="#fef3c7" strokeWidth="0.9" />
        <polygon points="92,196 113,189 113,239 92,232" fill="url(#sci3-torch-head)" stroke="#cbd5e1" strokeWidth="1.5" />
        <ellipse
          cx="113"
          cy="214"
          rx="5.5"
          ry="24"
          fill={isLit ? 'url(#sci3-torch-lens)' : '#64748b'}
          stroke="#fef08a"
          strokeWidth="1.2"
        />
      </g>

      {/* 不透光立體木塊與反方向地面投影 */}
      <polygon points="205,274 298,308 298,322 205,318" fill="url(#sci3-shadow-grad)" />
      <polygon points="175,244 205,244 205,316 175,316" fill="url(#sci3-wood-front)" stroke="#451a03" strokeWidth="1.5" />
      <polygon points="175,244 182,244 182,316 175,316" fill="url(#sci3-wood-lit)" opacity={isLit ? 0.92 : 0.45} />
      <polygon points="175,244 185,235 213,235 205,244" fill="#f59e0b" stroke="#78350f" strokeWidth="1.2" />
      <polygon points="205,244 213,235 213,307 205,316" fill="#451a03" />
      <line x1="188" y1="250" x2="188" y2="310" stroke="#78350f" strokeWidth="1.2" opacity="0.45" />
      <line x1="196" y1="248" x2="196" y2="312" stroke="#78350f" strokeWidth="1.1" opacity="0.4" />

      {/* 拋光斜置平面鏡與高光切面 */}
      <g>
        <line x1="336" y1="158" x2="362" y2="146" stroke="#64748b" strokeWidth="3.5" strokeLinecap="round" />
        <circle cx="364" cy="145" r="4.5" fill="#94a3b8" />
        <line x1="302" y1="201" x2="345" y2="152" stroke="#334155" strokeWidth="12" strokeLinecap="round" />
        <line x1="299" y1="198" x2="342" y2="149" stroke="url(#sci3-mirror-glass)" strokeWidth="7" strokeLinecap="round" />
        <line x1="304" y1="192" x2="334" y2="158" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" opacity="0.9" />
        {isLit && (
          <circle cx="320" cy="174" r="13" fill="#fef9c3" opacity="0.55" filter="url(#sci3-beam-glow)" />
        )}
      </g>

      {/* 左側看圖輔助微標（拼圖中嚴格隱藏防破梗） */}
      {isStudy && (
        <g fontSize="10.5" fontWeight="900">
          <text x="206" y="168" textAnchor="middle" fill="#fef08a">
            直線前進光束
          </text>
          <text x="320" y="246" textAnchor="end" fill="#bae6fd">
            遇鏡反射
          </text>
          <text x="268" y="344" textAnchor="middle" fill="#cbd5e1">
            背對光源產生暗影
          </text>
        </g>
      )}

      {/* ══════════════ 右側：小鎮能源分類園區 ══════════════ */}
      <g filter="url(#sci3-card-shadow)">
        <rect
          x="408"
          y="86"
          width="374"
          height="278"
          rx="20"
          fill="url(#sci3-park-sky)"
          stroke={isSolved ? '#059669' : '#10b981'}
          strokeWidth={isSolved ? 3 : 2.2}
        />
      </g>

      {/* 柔和遠山與草坡 */}
      <path d="M410 302 Q474 268 548 296 Q648 272 780 300 L780 344 Q780 362 762 362 L428 362 Q410 362 410 344 Z" fill="#a7f3d0" opacity="0.72" />
      <path d="M410 326 Q492 312 560 330 L560 362 L428 362 Q410 362 410 344 Z" fill="#6ee7b7" opacity="0.6" />

      {/* 右區小標題膠囊 */}
      <rect
        x="422"
        y="99"
        width="102"
        height="24"
        rx="12"
        fill="#ffffff"
        fillOpacity="0.9"
        stroke="#10b981"
        strokeWidth="1.2"
      />
      <text x="473" y="115" textAnchor="middle" fontSize="11" fontWeight="900" fill="#047857">
        小鎮能源園區
      </text>

      {/* 漸層發光太陽與迎光射線 */}
      <g>
        <circle cx="472" cy="164" r={isLit ? 42 : 30} fill="url(#sci3-sun-halo)" />
        <g stroke="#f59e0b" strokeWidth="2.4" strokeLinecap="round" opacity={isLit ? 0.85 : 0.45}>
          <line x1="472" y1="131" x2="472" y2="125" />
          <line x1="444" y1="146" x2="439" y2="142" />
          <line x1="500" y1="146" x2="505" y2="142" />
          <line x1="438" y1="168" x2="432" y2="169" />
          <line x1="506" y1="168" x2="512" y2="169" />
        </g>
        <circle cx="472" cy="164" r="22" fill="url(#sci3-sun-core)" stroke="#d97706" strokeWidth="1.8" />
        {/* 射向太陽能板的光能路徑 */}
        <line
          x1="466"
          y1="190"
          x2="476"
          y2="244"
          stroke="#f59e0b"
          strokeWidth="2.8"
          strokeDasharray="6 5"
          className={isLit ? 'atlas-beam-flow' : undefined}
        />
        <line
          x1="482"
          y1="189"
          x2="494"
          y2="244"
          stroke="#fbbf24"
          strokeWidth="2.4"
          strokeDasharray="6 5"
          className={isLit ? 'atlas-beam-flow' : undefined}
        />
      </g>

      {/* 綠能小屋與格紋藍矽太陽能板 */}
      <g>
        <rect x="438" y="276" width="88" height="58" rx="4" fill="#ffffff" stroke="#0f766e" strokeWidth="2" />
        <rect x="451" y="294" width="24" height="22" rx="3" fill={isLit ? '#fef08a' : '#cbd5e1'} stroke="#0f766e" strokeWidth="1.6" />
        <line x1="463" y1="294" x2="463" y2="316" stroke="#0f766e" strokeWidth="1.2" />
        <line x1="451" y1="305" x2="475" y2="305" stroke="#0f766e" strokeWidth="1.2" />
        <rect x="488" y="296" width="22" height="38" rx="3" fill="#b45309" stroke="#78350f" strokeWidth="1.5" />
        <circle cx="505" cy="316" r="2" fill="#fde68a" />
        <polygon points="426,279 482,235 538,279" fill="#0f766e" stroke="#115e59" strokeWidth="1.8" />
        {/* 屋頂格紋太陽能板 */}
        <polygon points="444,274 482,244 520,274" fill="url(#sci3-solar-panel)" stroke="#bae6fd" strokeWidth="2" />
        <g stroke="#93c5fd" strokeWidth="1.1" opacity="0.85">
          <line x1="482" y1="244" x2="482" y2="274" />
          <line x1="463" y1="259" x2="463" y2="274" />
          <line x1="501" y1="259" x2="501" y2="274" />
          <line x1="457" y1="264" x2="507" y2="264" />
          <line x1="469" y1="254" x2="495" y2="254" />
        </g>
        {/* 小屋旁綠叢 */}
        <circle cx="433" cy="330" r="10" fill="#16a34a" />
        <circle cx="443" cy="332" r="8" fill="#22c55e" />
        <circle cx="530" cy="331" r="9" fill="#16a34a" />
      </g>

      {/* 右上子盒：風力發電機 ＋ 水力水壩 */}
      <rect
        x="560"
        y="112"
        width="206"
        height="104"
        rx="14"
        fill="#ffffff"
        fillOpacity="0.82"
        stroke="#059669"
        strokeWidth="2"
      />
      {/* 雙風機（大＋遠景小） */}
      <polygon points="604,200 610,148 614,148 620,200" fill="#e2e8f0" stroke="#475569" strokeWidth="1.2" />
      <g stroke="#047857" strokeWidth="1.2" fill="#ffffff">
        <path d="M612 148 L592 125 Q598 122 612 143 Z" />
        <path d="M612 148 L641 142 Q641 148 616 151 Z" />
        <path d="M612 148 L603 177 Q598 174 609 150 Z" />
      </g>
      <circle cx="612" cy="148" r="4" fill="#0f766e" />
      <line x1="581" y1="200" x2="581" y2="167" stroke="#64748b" strokeWidth="2.4" />
      <g stroke="#0f766e" strokeWidth="2.2" strokeLinecap="round">
        <line x1="581" y1="167" x2="570" y2="156" />
        <line x1="581" y1="167" x2="594" y2="164" />
        <line x1="581" y1="167" x2="579" y2="181" />
      </g>
      {/* 拱形水力水壩與奔流 */}
      <rect x="656" y="138" width="96" height="62" rx="8" fill="#dbeafe" />
      <path d="M656 146 Q684 140 708 148 L708 164 L656 164 Z" fill="#0284c7" />
      <polygon points="668,144 742,144 750,198 660,198" fill="#94a3b8" stroke="#475569" strokeWidth="1.5" />
      <path d="M680 156 L694 156 L698 194 L676 194 Z" fill="url(#sci3-water-flow)" />
      <path d="M708 156 L722 156 L726 194 L704 194 Z" fill="url(#sci3-water-flow)" />
      <path d="M656 192 Q682 184 706 192 Q730 184 752 192 L752 201 L656 201 Z" fill="#38bdf8" />
      {isStudy && (
        <text x="663" y="212" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#065f46">
          風力 ・ 水力（可自然補充）
        </text>
      )}

      {/* 右下子盒：煤礦車 ＋ 油井抽油機 ＋ 天然氣球形儲槽 */}
      <rect
        x="560"
        y="232"
        width="206"
        height="104"
        rx="14"
        fill="#f1f5f9"
        fillOpacity="0.92"
        stroke="#64748b"
        strokeWidth="2"
      />
      {/* 淡淡背景煙雲 */}
      <g fill="#cbd5e1" opacity="0.65">
        <circle cx="654" cy="252" r="9" />
        <circle cx="668" cy="249" r="11" />
        <circle cx="682" cy="252" r="8" />
      </g>
      {/* 煤礦車 */}
      <g>
        <polygon points="579,289 587,276 597,280 606,274 617,282 622,289" fill="#1e293b" stroke="#0f172a" strokeWidth="1.2" />
        <polygon points="575,289 625,289 618,312 582,312" fill="#475569" stroke="#1e293b" strokeWidth="1.6" />
        <line x1="584" y1="296" x2="616" y2="296" stroke="#94a3b8" strokeWidth="1.2" />
        <circle cx="589" cy="316" r="5" fill="#0f172a" stroke="#cbd5e1" strokeWidth="1.4" />
        <circle cx="611" cy="316" r="5" fill="#0f172a" stroke="#cbd5e1" strokeWidth="1.4" />
      </g>
      {/* 石油抽油機 */}
      <g stroke="#1e293b" strokeLinecap="round" strokeLinejoin="round">
        <line x1="652" y1="321" x2="665" y2="282" strokeWidth="2.8" />
        <line x1="678" y1="321" x2="665" y2="282" strokeWidth="2.8" />
        <line x1="657" y1="305" x2="673" y2="305" strokeWidth="2" />
        <line x1="642" y1="274" x2="689" y2="289" stroke="#d97706" strokeWidth="4.2" />
        <path d="M640 264 Q634 275 642 286 Z" fill="#1e293b" />
        <line x1="641" y1="286" x2="641" y2="321" stroke="#334155" strokeWidth="2" />
      </g>
      {/* 天然氣球形儲槽 */}
      <g>
        <line x1="712" y1="300" x2="709" y2="321" stroke="#475569" strokeWidth="2.6" />
        <line x1="730" y1="306" x2="730" y2="321" stroke="#475569" strokeWidth="2.6" />
        <line x1="748" y1="300" x2="751" y2="321" stroke="#475569" strokeWidth="2.6" />
        <circle cx="730" cy="288" r="22" fill="url(#sci3-gas-tank)" stroke="#475569" strokeWidth="1.6" />
        <line x1="708.5" y1="288" x2="751.5" y2="288" stroke="#ea580c" strokeWidth="3.2" />
      </g>
      {isStudy && (
        <text x="663" y="352" textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#334155">
          煤礦 ・ 石油 ・ 天然氣
        </text>
      )}
    </g>
  );
};
