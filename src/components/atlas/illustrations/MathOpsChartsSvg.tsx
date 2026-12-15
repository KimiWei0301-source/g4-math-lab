import React, { useId } from 'react';

export interface MathOpsChartsSvgProps {
  /** 看圖模式：完整顯示四則口訣與統計圖對照微標並點亮動態發光 */
  isStudy: boolean;
  /** 拼圖模式全對完成：動態點亮階梯運算光流、連減打包與圖表趨勢線 */
  isSolved: boolean;
}

/**
 * 康軒四上數學【四則＆圖表避雷雷達】（U8 整數四則・U10 統計圖）精繪動態 SVG（viewBox="0 0 800 450"）
 * - 左側（U8 整數四則）：三層優先階梯（( ) 第一優先 ➔ × ÷ 第二層 ➔ ＋ － 第三層）＋ 連減打包條狀模型
 * - 右側（U10 統計圖）：長條圖縱軸波浪省略符號避雷放大鏡 ＋ 長條圖 vs. 折線圖雙圖對照面板
 * - 使用 React useId() 隔離所有 <defs> ID；零 <title> Tooltip；拼圖模式隱藏所有破梗文字
 */
export const MathOpsChartsSvg: React.FC<MathOpsChartsSvgProps> = ({ isStudy, isSolved }) => {
  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9_-]/g, '');
  const id = (name: string) => `mops-${uid}-${name}`;
  const isLit = isStudy || isSolved;

  return (
    <g data-testid="svg-math-ops-charts" data-lit={isLit ? 'true' : 'false'}>
      <defs>
        <linearGradient id={id('canvas-bg')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ecfdf5" />
          <stop offset="50%" stopColor="#fffbeb" />
          <stop offset="100%" stopColor="#fff7ed" />
        </linearGradient>

        <linearGradient id={id('ops-panel')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#ecfdf5" />
        </linearGradient>
        <linearGradient id={id('chart-panel')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#fff7ed" />
        </linearGradient>

        <linearGradient id={id('step-gold')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fde68a" />
          <stop offset="100%" stopColor="#f59e0b" />
        </linearGradient>
        <linearGradient id={id('step-teal')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#5eead4" />
          <stop offset="100%" stopColor="#0d9488" />
        </linearGradient>
        <linearGradient id={id('step-slate')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#cbd5e1" />
          <stop offset="100%" stopColor="#64748b" />
        </linearGradient>

        <linearGradient id={id('bar-orange')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fb923c" />
          <stop offset="100%" stopColor="#ea580c" />
        </linearGradient>
        <linearGradient id={id('bar-sky')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#0284c7" />
        </linearGradient>

        <filter id={id('shadow')} x="-4%" y="-4%" width="108%" height="114%">
          <feDropShadow dx="0" dy="3" stdDeviation="3.5" floodColor="#0f172a" floodOpacity="0.11" />
        </filter>
        <filter id={id('glow')} x="-25%" y="-25%" width="150%" height="150%">
          <feGaussianBlur stdDeviation="3.2" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <rect x="0" y="0" width="800" height="450" fill={`url(#${id('canvas-bg')})`} />

      {/* ══════════════ 左側大區：U8 整數四則運算規則台（x: 18..454, y: 86..364） ══════════════ */}
      <g filter={`url(#${id('shadow')})`}>
        <rect
          x="18"
          y="86"
          width="436"
          height="278"
          rx="20"
          fill={`url(#${id('ops-panel')})`}
          stroke={isSolved ? '#059669' : '#10b981'}
          strokeWidth={isSolved ? 3 : 2.2}
        />
      </g>

      {/* 上下對照虛線分隔（上方三層優先階梯 vs. 下方連減打包條） */}
      <line x1="34" y1="246" x2="438" y2="246" stroke="#a7f3d0" strokeWidth="2" strokeDasharray="6 4" />

      {/* ── 槽位 1 視覺：第 1 層最高黃金階梯「(   )」 ── */}
      <g>
        {isLit && (
          <rect
            x="40"
            y="108"
            width="134"
            height="62"
            rx="16"
            fill="#fef08a"
            opacity="0.52"
            filter={`url(#${id('glow')})`}
            className="atlas-glow-pulse"
          />
        )}
        {/* 立體階梯底座與頂板 */}
        <rect
          x="44"
          y="112"
          width="126"
          height="54"
          rx="14"
          fill={isLit ? `url(#${id('step-gold')})` : '#fde68a'}
          stroke="#92400e"
          strokeWidth="2.2"
        />
        <rect x="44" y="162" width="126" height="66" rx="8" fill="#fef3c7" stroke="#d97706" strokeWidth="1.6" />
        {/* 皇冠星標與大括號視覺符號 */}
        <polygon points="97,106 102,97 107,103 112,97 117,106" fill="#f59e0b" stroke="#92400e" strokeWidth="1.2" />
        <text x="107" y="149" textAnchor="middle" fontSize="29" fontWeight="900" fill="#78350f">
          (　)
        </text>
        {isStudy && (
          <text x="107" y="201" textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#92400e">
            第 1 優先：先算括號內
          </text>
        )}
      </g>

      {/* ── 槽位 2 視覺：第 2 層「× ÷」➔ 第 3 層「＋ －」雙階梯落差 ── */}
      <g>
        {/* 階梯下降流動虛線箭頭 */}
        <path
          d="M174 138 L194 138 L194 166 L202 166"
          fill="none"
          stroke="#0f766e"
          strokeWidth="2.6"
          strokeDasharray="5 3"
          className={isLit ? 'atlas-beam-flow' : undefined}
        />
        <polygon points="207,166 199,161 199,171" fill="#0f766e" />

        {/* 第 2 層階梯（× ÷，較高） */}
        <rect
          x="208"
          y="144"
          width="108"
          height="46"
          rx="12"
          fill={isLit ? `url(#${id('step-teal')})` : '#99f6e4'}
          stroke="#115e59"
          strokeWidth="2"
        />
        <rect x="208" y="188" width="108" height="40" rx="6" fill="#ccfbf1" stroke="#0d9488" strokeWidth="1.5" />
        <text x="262" y="176" textAnchor="middle" fontSize="25" fontWeight="900" fill="#ffffff">
          ×　÷
        </text>

        {/* 階梯下降流動箭頭（× ÷ ➔ ＋ －） */}
        <path
          d="M318 168 L328 168 L328 194 L334 194"
          fill="none"
          stroke="#475569"
          strokeWidth="2.4"
          strokeDasharray="4 3"
          className={isLit ? 'atlas-beam-flow' : undefined}
        />
        <polygon points="338,194 331,189 331,199" fill="#475569" />

        {/* 第 3 層階梯（＋ －，最低） */}
        <rect
          x="338"
          y="176"
          width="100"
          height="42"
          rx="12"
          fill={isLit ? `url(#${id('step-slate')})` : '#e2e8f0'}
          stroke="#334155"
          strokeWidth="2"
        />
        <rect x="338" y="216" width="100" height="12" rx="4" fill="#e2e8f0" stroke="#64748b" strokeWidth="1.2" />
        <text x="388" y="205" textAnchor="middle" fontSize="24" fontWeight="900" fill={isLit ? '#ffffff' : '#334155'}>
          ＋　−
        </text>

        {isStudy && (
          <text x="322" y="130" textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#065f46">
            沒括號時：先乘除 ➔ 後加減
          </text>
        )}
      </g>

      {/* ── 槽位 3 視覺：連減兩筆 ＝ 打包減掉兩筆總和（條狀方塊模型） ── */}
      <g>
        {/* 總長條 A（由左至右：剩餘綠條 ＋ 減去紅塊 ＋ 減去橘塊） */}
        <rect x="44" y="266" width="384" height="36" rx="10" fill="#ffffff" stroke="#0f766e" strokeWidth="2" />
        <rect x="47" y="269" width="174" height="30" rx="7" fill={isLit ? '#6ee7b7' : '#d1fae5'} stroke="#059669" strokeWidth="1.3" />
        <rect x="225" y="269" width="96" height="30" rx="7" fill={isLit ? '#fda4af' : '#ffe4e6'} stroke="#e11d48" strokeWidth="1.4" />
        <rect x="325" y="269" width="100" height="30" rx="7" fill={isLit ? '#fdba74' : '#ffedd5'} stroke="#ea580c" strokeWidth="1.4" />

        {/* 紅塊與橘塊之間發光「＋」合併圓點 */}
        <circle cx="323" cy="284" r="11" fill={isLit ? '#dc2626' : '#94a3b8'} stroke="#ffffff" strokeWidth="2" />
        <text x="323" y="289" textAnchor="middle" fontSize="14" fontWeight="900" fill="#ffffff">
          ＋
        </text>

        {/* 下方虛線括號框把兩段減去區塊打包 */}
        <path
          d="M225 308 L225 318 L425 318 L425 308"
          fill="none"
          stroke={isLit ? '#e11d48' : '#64748b'}
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <line x1="325" y1="318" x2="325" y2="328" stroke={isLit ? '#e11d48' : '#64748b'} strokeWidth="2.6" />

        {/* 看圖模式才顯示公式字（拼圖中嚴格隱藏防破梗） */}
        {isStudy && (
          <g fontWeight="900">
            <text x="134" y="288" textAnchor="middle" fontSize="11.5" fill="#065f46">
              剩下的量
            </text>
            <text x="273" y="288" textAnchor="middle" fontSize="11.5" fill="#9f1239">
              減 B
            </text>
            <text x="375" y="288" textAnchor="middle" fontSize="11.5" fill="#9a3412">
              減 C
            </text>
            <text x="236" y="348" textAnchor="middle" fontSize="11.2" fill="#9f1239">
              A − B − C ＝ A − (B ＋ C)（減掉兩筆總和）
            </text>
          </g>
        )}
      </g>

      {/* ══════════════ 右側大區：U10 統計圖避雷雷達（x: 472..782, y: 86..364） ══════════════ */}
      <g filter={`url(#${id('shadow')})`}>
        <rect
          x="472"
          y="86"
          width="310"
          height="278"
          rx="20"
          fill={`url(#${id('chart-panel')})`}
          stroke={isSolved ? '#059669' : '#f97316'}
          strokeWidth={isSolved ? 3 : 2.2}
        />
      </g>

      {/* 上下分隔虛線 */}
      <line x1="488" y1="226" x2="766" y2="226" stroke="#fed7aa" strokeWidth="2" strokeDasharray="6 4" />

      {/* ── 槽位 4 視覺：縱軸波浪省略符號陷阱長條圖 ── */}
      <g>
        {/* 網格底線 */}
        <line x1="534" y1="114" x2="758" y2="114" stroke="#fed7aa" strokeWidth="1" />
        <line x1="534" y1="142" x2="758" y2="142" stroke="#fed7aa" strokeWidth="1" />
        <line x1="534" y1="170" x2="758" y2="170" stroke="#fed7aa" strokeWidth="1" />

        {/* X 軸與 Y 軸（中段留給波浪折線省略符號） */}
        <line x1="534" y1="104" x2="534" y2="173" stroke="#334155" strokeWidth="2.4" strokeLinecap="round" />
        <line x1="534" y1="192" x2="534" y2="204" stroke="#334155" strokeWidth="2.4" strokeLinecap="round" />
        <line x1="534" y1="204" x2="760" y2="204" stroke="#334155" strokeWidth="2.4" strokeLinecap="round" />

        {/* 明顯發光波浪省略符號（鋸齒折疊線＋警示光圈） */}
        {isLit && (
          <circle
            cx="534"
            cy="182"
            r="16"
            fill="#fef08a"
            stroke="#f59e0b"
            strokeWidth="2"
            opacity="0.7"
            className="atlas-glow-pulse"
          />
        )}
        <path
          d="M524 177 L531 173 L537 181 L544 177"
          fill="none"
          stroke="#dc2626"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M524 187 L531 183 L537 191 L544 187"
          fill="none"
          stroke="#dc2626"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* 縱軸數字刻度（視覺對比 60 與 70 看似差很多，實際絕非倍數！） */}
        <g fontSize="10" fontWeight="900" fill="#475569" textAnchor="end">
          <text x="514" y="118">70</text>
          <text x="514" y="146">60</text>
          <text x="514" y="167">50</text>
          <text x="514" y="207">0</text>
        </g>

        {/* 兩根高反差長條（60 視覺短 vs. 70 視覺高兩倍） */}
        <rect
          x="582"
          y="142"
          width="46"
          height="62"
          rx="6"
          fill={isLit ? `url(#${id('bar-sky')})` : '#7dd3fc'}
          stroke="#0369a1"
          strokeWidth="1.6"
        />
        <rect
          x="668"
          y="114"
          width="46"
          height="90"
          rx="6"
          fill={isLit ? `url(#${id('bar-orange')})` : '#fdba74'}
          stroke="#c2410c"
          strokeWidth="1.6"
        />
        <text x="605" y="137" textAnchor="middle" fontSize="11" fontWeight="900" fill="#0369a1">
          60
        </text>
        <text x="691" y="109" textAnchor="middle" fontSize="11" fontWeight="900" fill="#c2410c">
          70
        </text>

        {isStudy && (
          <text x="638" y="219" textAnchor="middle" fontSize="10" fontWeight="900" fill="#b91c1c">
            看到波浪線 ➔ 比倍數必看實際數字！
          </text>
        )}
      </g>

      {/* ── 槽位 5 視覺：長條圖（比類別高低）vs. 折線圖（看時間趨勢） ── */}
      <g>
        {/* 左小盒：類別長條圖 */}
        <rect x="490" y="242" width="126" height="96" rx="12" fill="#ffffff" stroke="#fdba74" strokeWidth="1.8" />
        <line x1="504" y1="322" x2="604" y2="322" stroke="#334155" strokeWidth="2" />
        <line x1="504" y1="254" x2="504" y2="322" stroke="#334155" strokeWidth="2" />
        <rect x="514" y="286" width="18" height="36" rx="3" fill={isLit ? '#f97316' : '#fed7aa'} />
        <rect x="540" y="264" width="18" height="58" rx="3" fill={isLit ? '#0ea5e9' : '#bae6fd'} />
        <rect x="566" y="294" width="18" height="28" rx="3" fill={isLit ? '#10b981' : '#a7f3d0'} />
        <rect x="590" y="276" width="12" height="46" rx="3" fill={isLit ? '#8b5cf6' : '#ddd6fe'} />

        {/* 中央 vs. 膠囊 */}
        <circle cx="628" cy="290" r="11" fill="#334155" />
        <text x="628" y="293.5" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#ffffff">
          VS
        </text>

        {/* 右小盒：時間趨勢折線圖 */}
        <rect x="640" y="242" width="126" height="96" rx="12" fill="#ffffff" stroke="#7dd3fc" strokeWidth="1.8" />
        <line x1="654" y1="322" x2="754" y2="322" stroke="#334155" strokeWidth="2" />
        <line x1="654" y1="254" x2="654" y2="322" stroke="#334155" strokeWidth="2" />
        <polyline
          points="664,308 686,294 708,300 730,274 748,262"
          fill="none"
          stroke={isLit ? '#0284c7' : '#94a3b8'}
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {isLit && (
          <polyline
            points="664,308 686,294 708,300 730,274 748,262"
            fill="none"
            stroke="#bae6fd"
            strokeWidth="1.6"
            strokeDasharray="6 8"
            className="atlas-beam-flow"
          />
        )}
        {[
          [664, 308],
          [686, 294],
          [708, 300],
          [730, 274],
          [748, 262],
        ].map(([px, py], idx) => (
          <circle
            key={`pt-${idx}`}
            cx={px}
            cy={py}
            r="4"
            fill={isLit ? '#0284c7' : '#64748b'}
            stroke="#ffffff"
            strokeWidth="1.5"
          />
        ))}

        {isStudy && (
          <g fontSize="10" fontWeight="900">
            <text x="553" y="354" textAnchor="middle" fill="#c2410c">
              長條圖：比類別高低
            </text>
            <text x="703" y="354" textAnchor="middle" fill="#0369a1">
              折線圖：看時間趨勢
            </text>
          </g>
        )}
      </g>
    </g>
  );
};
