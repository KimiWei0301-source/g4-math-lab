import React, { useId } from 'react';

export interface MathGeoNumberSvgProps {
  /** 看圖模式：完整顯示幾何與數感輔助標籤、直式分數與高亮發光 */
  isStudy: boolean;
  /** 拼圖模式全對完成：動態點亮幾何角標、十進位格尺與油桶光暈 */
  isSolved: boolean;
}

/** 繪製 SVG 內部標準直式分數（分子在上、橫線在中、分母在下，絕不使用斜線） */
function renderSvgVerticalFraction(
  cx: number,
  cy: number,
  numerator: number,
  denominator: number,
  color: string,
  whole?: number
) {
  const fracX = whole !== undefined ? cx + 10 : cx;
  return (
    <g>
      {whole !== undefined && (
        <text
          x={cx - 8}
          y={cy + 5}
          textAnchor="middle"
          fontSize="16"
          fontWeight="900"
          fill={color}
        >
          {whole}
        </text>
      )}
      <text
        x={fracX}
        y={cy - 4}
        textAnchor="middle"
        fontSize="11.5"
        fontWeight="900"
        fill={color}
      >
        {numerator}
      </text>
      <line
        x1={fracX - 9}
        y1={cy}
        x2={fracX + 9}
        y2={cy}
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
      />
      <text
        x={fracX}
        y={cy + 12}
        textAnchor="middle"
        fontSize="11.5"
        fontWeight="900"
        fill={color}
      >
        {denominator}
      </text>
    </g>
  );
}

/**
 * 康軒四上數學【幾何＆數感圖解站】（U6 三角形・U7 小數・U9 分數）精繪動態 SVG（viewBox="0 0 800 450"）
 * - 上排 3 區（U6 三角形）：① 銳角／直角／鈍角三色塊、② 等腰＆正三角形邊角記號、③ 全等旋轉翻轉對照
 * - 下排 3 區（U7 小數＋U9 分數）：④ 十進位對齊格尺（1.5 = 1.50 > 1.25）、⑤ 同桶 4 格 vs. 8 格分母對比、⑥ 滿桶拆裝假帶分數換算
 * - 使用 React useId() 隔離所有 <defs> ID；零 <title> Tooltip；拼圖模式隱藏所有破梗文字
 */
export const MathGeoNumberSvg: React.FC<MathGeoNumberSvgProps> = ({ isStudy, isSolved }) => {
  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9_-]/g, '');
  const id = (name: string) => `mgeo-${uid}-${name}`;
  const isLit = isStudy || isSolved;

  return (
    <g data-testid="svg-math-geo-number" data-lit={isLit ? 'true' : 'false'}>
      <defs>
        <linearGradient id={id('canvas-bg')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f5f3ff" />
          <stop offset="50%" stopColor="#f0f9ff" />
          <stop offset="100%" stopColor="#fff7ed" />
        </linearGradient>

        <linearGradient id={id('card-geo')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#ede9fe" />
        </linearGradient>
        <linearGradient id={id('card-dec')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#e0f2fe" />
        </linearGradient>
        <linearGradient id={id('card-frac')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#fef2f2" />
        </linearGradient>

        <linearGradient id={id('fuel-red')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fb7185" />
          <stop offset="55%" stopColor="#e11d48" />
          <stop offset="100%" stopColor="#9f1239" />
        </linearGradient>
        <linearGradient id={id('fuel-sky')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="60%" stopColor="#0284c7" />
          <stop offset="100%" stopColor="#0369a1" />
        </linearGradient>
        <linearGradient id={id('fuel-amber')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fcd34d" />
          <stop offset="55%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#b45309" />
        </linearGradient>

        <filter id={id('card-shadow')} x="-4%" y="-4%" width="108%" height="114%">
          <feDropShadow dx="0" dy="3" stdDeviation="3.5" floodColor="#1e1b4b" floodOpacity="0.11" />
        </filter>
        <filter id={id('soft-glow')} x="-25%" y="-25%" width="150%" height="150%">
          <feGaussianBlur stdDeviation="3.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* 整體背景畫布 */}
      <rect x="0" y="0" width="800" height="450" fill={`url(#${id('canvas-bg')})`} />

      {/* ══════════════ 上排 3 區：U6 三角形幾何站（y: 86..218） ══════════════ */}
      <g filter={`url(#${id('card-shadow')})`}>
        <rect
          x="18"
          y="86"
          width="246"
          height="132"
          rx="18"
          fill={`url(#${id('card-geo')})`}
          stroke={isSolved ? '#059669' : '#7c3aed'}
          strokeWidth={isSolved ? 2.8 : 2}
        />
        <rect
          x="277"
          y="86"
          width="246"
          height="132"
          rx="18"
          fill={`url(#${id('card-geo')})`}
          stroke={isSolved ? '#059669' : '#6366f1'}
          strokeWidth={isSolved ? 2.8 : 2}
        />
        <rect
          x="536"
          y="86"
          width="246"
          height="132"
          rx="18"
          fill={`url(#${id('card-geo')})`}
          stroke={isSolved ? '#059669' : '#8b5cf6'}
          strokeWidth={isSolved ? 2.8 : 2}
        />
      </g>

      {/* ── 區 1：銳角／直角／鈍角三色塊三角形 ── */}
      <g>
        {/* 銳角三角形（翠綠，三個銳角弧） */}
        <polygon
          points="32,188 64,126 94,188"
          fill={isLit ? '#6ee7b7' : '#d1fae5'}
          stroke="#047857"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <path d="M56 140 A13 13 0 0 0 71 140" fill="none" stroke="#047857" strokeWidth="1.8" />
        <path d="M44 188 A12 12 0 0 0 39 176" fill="none" stroke="#047857" strokeWidth="1.8" />
        <path d="M82 188 A12 12 0 0 1 87 176" fill="none" stroke="#047857" strokeWidth="1.8" />

        {/* 直角三角形（琥珀，明顯 90 度直角小方格） */}
        <polygon
          points="110,188 110,126 168,188"
          fill={isLit ? '#fde68a' : '#fef3c7'}
          stroke="#b45309"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <rect
          x="110"
          y="174"
          width="14"
          height="14"
          fill={isLit ? '#f59e0b' : 'none'}
          fillOpacity={isLit ? 0.45 : 0}
          stroke="#dc2626"
          strokeWidth="2.2"
          className={isLit ? 'atlas-glow-pulse' : undefined}
        />

        {/* 鈍角三角形（玫紅，寬大 116° 鈍角高亮弧） */}
        <polygon
          points="176,188 202,166 252,188"
          fill={isLit ? '#fecdd3' : '#ffe4e6'}
          stroke="#be123c"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <path
          d="M191 176 A15 15 0 0 0 216 172"
          fill="none"
          stroke="#e11d48"
          strokeWidth="3"
          strokeLinecap="round"
          filter={isLit ? `url(#${id('soft-glow')})` : undefined}
        />

        {isStudy && (
          <text x="141" y="209" textAnchor="middle" fontSize="10.2" fontWeight="900" fill="#4c1d95">
            三銳角 ｜ 一直角（90°）｜ 一鈍角
          </text>
        )}
      </g>

      {/* ── 區 2：等腰三角形 ＆ 正三角形邊角記號 ── */}
      <g>
        {/* 等腰三角形：兩腰雙等長記號 ＋ 兩底角同色弧 */}
        <polygon
          points="306,190 342,118 378,190"
          fill={isLit ? '#c7d2fe' : '#e0e7ff'}
          stroke="#3730a3"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        {/* 兩腰等長刻度線 */}
        <line x1="318" y1="152" x2="329" y2="157" stroke="#dc2626" strokeWidth="2.6" strokeLinecap="round" />
        <line x1="366" y1="152" x2="355" y2="157" stroke="#dc2626" strokeWidth="2.6" strokeLinecap="round" />
        {/* 兩底角相等光弧 */}
        <path
          d="M320 190 A14 14 0 0 0 313 177"
          fill="none"
          stroke="#e11d48"
          strokeWidth="2.8"
          className={isLit ? 'atlas-glow-pulse' : undefined}
        />
        <path
          d="M364 190 A14 14 0 0 1 371 177"
          fill="none"
          stroke="#e11d48"
          strokeWidth="2.8"
          className={isLit ? 'atlas-glow-pulse' : undefined}
        />

        {/* 分隔虛線 */}
        <line x1="400" y1="112" x2="400" y2="194" stroke="#a5b4fc" strokeWidth="1.5" strokeDasharray="4 3" />

        {/* 正三角形：三邊三等長記號 ＋ 三角相等弧 */}
        <polygon
          points="422,190 458,128 494,190"
          fill={isLit ? '#99f6e4' : '#ccfbf1'}
          stroke="#0f766e"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        {/* 三邊等長雙短線 */}
        <line x1="435" y1="156" x2="444" y2="161" stroke="#d97706" strokeWidth="2.4" strokeLinecap="round" />
        <line x1="481" y1="156" x2="472" y2="161" stroke="#d97706" strokeWidth="2.4" strokeLinecap="round" />
        <line x1="458" y1="184" x2="458" y2="196" stroke="#d97706" strokeWidth="2.4" strokeLinecap="round" />
        {/* 三角皆 60 度相等弧 */}
        <path d="M450 140 A13 13 0 0 0 466 140" fill="none" stroke="#0d9488" strokeWidth="2.4" />
        <path d="M435 190 A13 13 0 0 0 429 178" fill="none" stroke="#0d9488" strokeWidth="2.4" />
        <path d="M481 190 A13 13 0 0 1 487 178" fill="none" stroke="#0d9488" strokeWidth="2.4" />

        {isStudy && (
          <text x="400" y="209" textAnchor="middle" fontSize="10" fontWeight="900" fill="#312e81">
            等腰（兩腰兩底角）｜ 正三角形（皆 60°）
          </text>
        )}
      </g>

      {/* ── 區 3：全等三角形（旋轉／翻轉完全疊合） ── */}
      <g>
        {/* 左：原始三角形（彩色頂點與邊色對應） */}
        <polygon
          points="560,188 576,126 632,174"
          fill={isLit ? '#ddd6fe' : '#ede9fe'}
          stroke="#5b21b6"
          strokeWidth="2.3"
          strokeLinejoin="round"
        />
        <line x1="560" y1="188" x2="576" y2="126" stroke="#e11d48" strokeWidth="3.2" strokeLinecap="round" />
        <line x1="576" y1="126" x2="632" y2="174" stroke="#0284c7" strokeWidth="3.2" strokeLinecap="round" />
        <line x1="560" y1="188" x2="632" y2="174" stroke="#059669" strokeWidth="3.2" strokeLinecap="round" />
        <circle cx="560" cy="188" r="4.5" fill="#dc2626" stroke="#ffffff" strokeWidth="1.4" />
        <circle cx="576" cy="126" r="4.5" fill="#f59e0b" stroke="#ffffff" strokeWidth="1.4" />
        <circle cx="632" cy="174" r="4.5" fill="#0d9488" stroke="#ffffff" strokeWidth="1.4" />

        {/* 中間旋轉翻轉弧形流動箭頭 */}
        <path
          d="M634 134 Q662 114 688 134"
          fill="none"
          stroke="#7c3aed"
          strokeWidth="2.6"
          strokeDasharray="5 4"
          className={isLit ? 'atlas-beam-flow' : undefined}
        />
        <polygon points="692,137 682,136 688,127" fill="#7c3aed" />

        {/* 右：水平翻轉＋微旋轉後的全等三角形（邊色與頂點色 100% 對應） */}
        <polygon
          points="758,186 742,124 686,172"
          fill={isLit ? '#ddd6fe' : '#ede9fe'}
          stroke="#5b21b6"
          strokeWidth="2.3"
          strokeLinejoin="round"
        />
        <line x1="758" y1="186" x2="742" y2="124" stroke="#e11d48" strokeWidth="3.2" strokeLinecap="round" />
        <line x1="742" y1="124" x2="686" y2="172" stroke="#0284c7" strokeWidth="3.2" strokeLinecap="round" />
        <line x1="758" y1="186" x2="686" y2="172" stroke="#059669" strokeWidth="3.2" strokeLinecap="round" />
        <circle cx="758" cy="186" r="4.5" fill="#dc2626" stroke="#ffffff" strokeWidth="1.4" />
        <circle cx="742" cy="124" r="4.5" fill="#f59e0b" stroke="#ffffff" strokeWidth="1.4" />
        <circle cx="686" cy="172" r="4.5" fill="#0d9488" stroke="#ffffff" strokeWidth="1.4" />

        {isStudy && (
          <text x="659" y="209" textAnchor="middle" fontSize="10.2" fontWeight="900" fill="#5b21b6">
            對應邊角全相同 ・ 旋轉翻面都全等
          </text>
        )}
      </g>

      {/* ══════════════ 下排 3 區：U7 小數格尺 ＋ U9 分數油桶（y: 230..364） ══════════════ */}
      <g filter={`url(#${id('card-shadow')})`}>
        <rect
          x="18"
          y="230"
          width="246"
          height="134"
          rx="18"
          fill={`url(#${id('card-dec')})`}
          stroke={isSolved ? '#059669' : '#0284c7'}
          strokeWidth={isSolved ? 2.8 : 2}
        />
        <rect
          x="277"
          y="230"
          width="246"
          height="134"
          rx="18"
          fill={`url(#${id('card-frac')})`}
          stroke={isSolved ? '#059669' : '#e11d48'}
          strokeWidth={isSolved ? 2.8 : 2}
        />
        <rect
          x="536"
          y="230"
          width="246"
          height="134"
          rx="18"
          fill={`url(#${id('card-frac')})`}
          stroke={isSolved ? '#059669' : '#d97706'}
          strokeWidth={isSolved ? 2.8 : 2}
        />
      </g>

      {/* ── 區 4：U7 十進位對齊格尺（視覺化 1.5 = 1.50 > 1.25） ── */}
      <g>
        {/* 位值直欄對齊底線 */}
        <rect x="34" y="246" width="84" height="84" rx="8" fill="#ffffff" fillOpacity="0.72" stroke="#bae6fd" strokeWidth="1.2" />
        <rect x="128" y="246" width="122" height="84" rx="8" fill="#ffffff" fillOpacity="0.72" stroke="#bae6fd" strokeWidth="1.2" />
        {/* 小數點垂直對齊紅點線 */}
        <line x1="123" y1="248" x2="123" y2="332" stroke="#0284c7" strokeWidth="1.6" strokeDasharray="3 3" />

        {/* 上列長條：1 整格 ＋ 5 個十分格（＝ 50 個百分小格） */}
        <rect
          x="40"
          y="268"
          width="72"
          height="22"
          rx="5"
          fill={isLit ? `url(#${id('fuel-sky')})` : '#7dd3fc'}
          stroke="#0369a1"
          strokeWidth="1.5"
        />
        <circle cx="123" cy="285" r="3" fill="#0369a1" />
        {[0, 1, 2, 3, 4].map((i) => (
          <rect
            key={`d1-${i}`}
            x={134 + i * 11}
            y="268"
            width="10"
            height="22"
            rx="2"
            fill={isLit ? '#38bdf8' : '#bae6fd'}
            stroke="#0284c7"
            strokeWidth="1.2"
          />
        ))}
        {/* 未填的 5 個十分空位 */}
        {[5, 6, 7, 8, 9].map((i) => (
          <rect
            key={`d1e-${i}`}
            x={134 + i * 11}
            y="268"
            width="10"
            height="22"
            rx="2"
            fill="#f1f5f9"
            stroke="#cbd5e1"
            strokeWidth="1"
          />
        ))}

        {/* 下列長條：1 整格 ＋ 2.5 個十分格（＝ 25 個百分小格） */}
        <rect
          x="40"
          y="300"
          width="72"
          height="22"
          rx="5"
          fill={isLit ? `url(#${id('fuel-amber')})` : '#fde68a'}
          stroke="#b45309"
          strokeWidth="1.5"
        />
        <circle cx="123" cy="317" r="3" fill="#b45309" />
        {[0, 1].map((i) => (
          <rect
            key={`d2-${i}`}
            x={134 + i * 11}
            y="300"
            width="10"
            height="22"
            rx="2"
            fill={isLit ? '#fbbf24' : '#fde68a'}
            stroke="#d97706"
            strokeWidth="1.2"
          />
        ))}
        {/* 半個十分格（5 個百分格） */}
        <rect x="156" y="300" width="5" height="22" rx="1.5" fill={isLit ? '#fbbf24' : '#fde68a'} stroke="#d97706" strokeWidth="1.1" />
        <rect x="161" y="300" width="5" height="22" rx="1" fill="#f1f5f9" stroke="#cbd5e1" strokeWidth="1" />
        {[3, 4, 5, 6, 7, 8, 9].map((i) => (
          <rect
            key={`d2e-${i}`}
            x={134 + i * 11}
            y="300"
            width="10"
            height="22"
            rx="2"
            fill="#f1f5f9"
            stroke="#cbd5e1"
            strokeWidth="1"
          />
        ))}

        {/* 比較差距強調箭頭 */}
        <line
          x1="162"
          y1="295"
          x2="188"
          y2="295"
          stroke="#0284c7"
          strokeWidth="2.4"
          strokeDasharray="4 3"
          className={isLit ? 'atlas-beam-flow' : undefined}
        />

        {isStudy && (
          <g fontWeight="900">
            <text x="76" y="261" textAnchor="middle" fontSize="9.5" fill="#0369a1">
              個位
            </text>
            <text x="189" y="261" textAnchor="middle" fontSize="9.5" fill="#0369a1">
              十分位・百分位
            </text>
            <text x="141" y="352" textAnchor="middle" fontSize="10.2" fill="#0c4a6e">
              1.5 ＝ 1.50 ＞ 1.25（補零對齊比）
            </text>
          </g>
        )}
      </g>

      {/* ── 區 5：U9 油桶分格對比（分母越大、每一份越小） ── */}
      <g>
        {/* 左油桶：平分 4 份，亮起最下方 1 格 */}
        <rect x="308" y="246" width="52" height="86" rx="10" fill="#ffffff" stroke="#334155" strokeWidth="2.2" />
        <rect
          x="310"
          y="310.5"
          width="48"
          height="20"
          rx="6"
          fill={isLit ? `url(#${id('fuel-red')})` : '#fda4af'}
        />
        {[1, 2, 3].map((k) => (
          <line
            key={`t4-${k}`}
            x1="308"
            y1={246 + k * 21.5}
            x2="360"
            y2={246 + k * 21.5}
            stroke="#64748b"
            strokeWidth="1.5"
            strokeDasharray="3 2"
          />
        ))}

        {/* 右油桶：等高平分 8 份，亮起最下方 1 格（明顯只有一半高！） */}
        <rect x="440" y="246" width="52" height="86" rx="10" fill="#ffffff" stroke="#334155" strokeWidth="2.2" />
        <rect
          x="442"
          y="321"
          width="48"
          height="9.5"
          rx="4"
          fill={isLit ? `url(#${id('fuel-sky')})` : '#7dd3fc'}
        />
        {[1, 2, 3, 4, 5, 6, 7].map((k) => (
          <line
            key={`t8-${k}`}
            x1="440"
            y1={246 + k * 10.75}
            x2="492"
            y2={246 + k * 10.75}
            stroke="#64748b"
            strokeWidth="1.2"
            strokeDasharray="2 2"
          />
        ))}

        {/* 單格高度比較虛線 */}
        <line x1="362" y1="310.5" x2="438" y2="310.5" stroke="#e11d48" strokeWidth="1.6" strokeDasharray="4 3" />
        <line x1="362" y1="321" x2="438" y2="321" stroke="#0284c7" strokeWidth="1.6" strokeDasharray="4 3" />

        {/* 中間大於號 */}
        <text x="400" y="294" textAnchor="middle" fontSize="22" fontWeight="900" fill={isLit ? '#be123c' : '#94a3b8'}>
          ＞
        </text>

        {/* 看圖模式直式分數標註（零斜線分數） */}
        {isStudy && (
          <g>
            {renderSvgVerticalFraction(380, 266, 1, 4, '#be123c')}
            {renderSvgVerticalFraction(420, 266, 1, 8, '#0369a1')}
            <text x="400" y="352" textAnchor="middle" fontSize="10.2" fontWeight="900" fill="#9f1239">
              同桶平分越多份 ・ 每一份越小
            </text>
          </g>
        )}
      </g>

      {/* ── 區 6：U9 油桶滿桶拆裝（假分數 ⇄ 帶分數換算） ── */}
      <g>
        {/* 左側：5 格四分之一散塊（4 格成組框起 ＋ 1 格餘數） */}
        <rect
          x="556"
          y="252"
          width="50"
          height="62"
          rx="7"
          fill="#fffbeb"
          stroke="#d97706"
          strokeWidth="1.8"
          strokeDasharray="4 3"
        />
        {[0, 1, 2, 3].map((i) => (
          <rect
            key={`imp-${i}`}
            x="561"
            y={256 + i * 14}
            width="40"
            height="11.5"
            rx="3"
            fill={isLit ? `url(#${id('fuel-amber')})` : '#fde68a'}
            stroke="#92400e"
            strokeWidth="1.1"
          />
        ))}
        {/* 第 5 格餘數散塊 */}
        <rect
          x="561"
          y="319"
          width="40"
          height="11.5"
          rx="3"
          fill={isLit ? `url(#${id('fuel-red')})` : '#fda4af'}
          stroke="#9f1239"
          strokeWidth="1.2"
        />

        {/* 中央雙向換算光流箭頭 */}
        <g>
          <line
            x1="614"
            y1="286"
            x2="652"
            y2="286"
            stroke="#d97706"
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray="5 4"
            className={isLit ? 'atlas-beam-flow' : undefined}
          />
          <polygon points="656,286 647,280 647,292" fill="#d97706" />
          <polygon points="610,286 619,280 619,292" fill="#d97706" />
        </g>

        {/* 右側：1 滿桶（4 格封箱發光）＋ 1 半桶（餘 1 格） */}
        <rect
          x="664"
          y="252"
          width="44"
          height="78"
          rx="9"
          fill={isLit ? `url(#${id('fuel-amber')})` : '#fde68a'}
          stroke="#92400e"
          strokeWidth="2.2"
        />
        {[1, 2, 3].map((k) => (
          <line
            key={`full-${k}`}
            x1="664"
            y1={252 + k * 19.5}
            x2="708"
            y2={252 + k * 19.5}
            stroke="#ffffff"
            strokeOpacity="0.65"
            strokeWidth="1.3"
          />
        ))}

        <rect x="718" y="252" width="44" height="78" rx="9" fill="#ffffff" stroke="#334155" strokeWidth="2" />
        <rect
          x="720"
          y="311"
          width="40"
          height="17.5"
          rx="5"
          fill={isLit ? `url(#${id('fuel-red')})` : '#fda4af'}
        />
        {[1, 2, 3].map((k) => (
          <line
            key={`rem-${k}`}
            x1="718"
            y1={252 + k * 19.5}
            x2="762"
            y2={252 + k * 19.5}
            stroke="#64748b"
            strokeWidth="1.3"
            strokeDasharray="3 2"
          />
        ))}

        {/* 看圖模式直式假分數 ⇄ 帶分數（零斜線分數） */}
        {isStudy && (
          <g>
            {renderSvgVerticalFraction(633, 258, 5, 4, '#92400e')}
            {renderSvgVerticalFraction(633, 314, 1, 4, '#be123c', 1)}
            <text x="659" y="352" textAnchor="middle" fontSize="10.2" fontWeight="900" fill="#92400e">
              5 ÷ 4 ＝ 1 滿桶餘 1 格
            </text>
          </g>
        )}
      </g>
    </g>
  );
};
