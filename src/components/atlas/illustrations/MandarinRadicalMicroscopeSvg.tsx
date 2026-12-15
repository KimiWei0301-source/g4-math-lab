import React, { useId } from 'react';

export interface MandarinRadicalMicroscopeSvgProps {
  /** 看圖模式：完整顯示課次、部件對照與例字提示，並點亮 6 組放大鏡片 */
  isStudy: boolean;
  /** 拼圖模式全對完成：點亮暖金微光連線與 6 組對照部件高亮，作答中嚴格隱藏所有破梗解答字 */
  isSolved: boolean;
}

/**
 * 翰林四上國語【易錯部件＆多音字顯微鏡】（L7–L12 精華）精繪動態 SVG（viewBox="0 0 800 450"）
 * - 暖羊皮紙色語文實驗桌，配置 6 組圓形黃銅放大鏡片與柔光連線：
 *   上排：① L7 欠 vs. 攵、② L8 屯左豎挑 vs. 屯右豎曲鈎、③ L9 囪窗 vs. 囟腦
 *   下排：④ L10 艹草芽 vs. 敬字頭、⑤ L11 刀撇出頭 vs. 刁提不出頭、⑥ L12 夂冬雪 vs. 夊夏陽
 * - 拼圖作答中（!isStudy && !isSolved）嚴格隱藏所有解答字、部件字、注音與課號，僅保留清晰象形／筆畫結構線索
 * - 使用 React useId() 隔離所有 <defs> ID；零 <title> Tooltip
 */
export const MandarinRadicalMicroscopeSvg: React.FC<MandarinRadicalMicroscopeSvgProps> = ({
  isStudy,
  isSolved,
}) => {
  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9_-]/g, '');
  const id = (name: string) => `mrad-${uid}-${name}`;
  const isLit = isStudy || isSolved;

  const lenses = [
    { cx: 141, cy: 160, leftChar: '欠', rightChar: '攵', studyCaption: 'L7 歌・吹｜收・啟' },
    { cx: 400, cy: 160, leftChar: '頓', rightChar: '純', studyCaption: 'L8 屯在左豎挑｜右豎曲鈎' },
    { cx: 659, cy: 160, leftChar: '囪', rightChar: '囟', studyCaption: 'L9 窗・總｜腦・惱' },
    { cx: 141, cy: 290, leftChar: '艹', rightChar: '敬', studyCaption: 'L10 海藻草頭｜尊敬非草頭' },
    { cx: 400, cy: 290, leftChar: '刀', rightChar: '刁', studyCaption: 'L11 撇出頭叨召｜提不出頭叼' },
    { cx: 659, cy: 290, leftChar: '夂', rightChar: '夊', studyCaption: 'L12 各・冬｜夏・優' },
  ] as const;

  return (
    <g data-testid="svg-mandarin-radical-microscope" data-lit={isLit ? 'true' : 'false'}>
      <defs>
        {/* 暖羊皮紙實驗桌底紋 */}
        <linearGradient id={id('parchment')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fdf8ec" />
          <stop offset="50%" stopColor="#f8eed7" />
          <stop offset="100%" stopColor="#f1e1be" />
        </linearGradient>

        {/* 木質實驗桌面框 */}
        <linearGradient id={id('desk-wood')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fefbf3" />
          <stop offset="100%" stopColor="#f5e7c8" />
        </linearGradient>

        {/* 黃銅放大鏡外框 */}
        <linearGradient id={id('brass-ring')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fde68a" />
          <stop offset="48%" stopColor="#d97706" />
          <stop offset="100%" stopColor="#78350f" />
        </linearGradient>

        {/* 鏡片柔光玻璃底 */}
        <radialGradient id={id('lens-glass')} cx="35%" cy="30%" r="72%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="68%" stopColor={isLit ? '#fffdf5' : '#f8fafc'} />
          <stop offset="100%" stopColor={isLit ? '#fef3c7' : '#e2e8f0'} />
        </radialGradient>

        {/* 全對翠金微光光暈 */}
        <radialGradient id={id('lens-aura')} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={isSolved ? '#6ee7b7' : '#fde68a'} stopOpacity="0.65" />
          <stop offset="100%" stopColor="#fde68a" stopOpacity="0" />
        </radialGradient>

        <filter id={id('desk-shadow')} x="-4%" y="-4%" width="108%" height="114%">
          <feDropShadow dx="0" dy="3" stdDeviation="4" floodColor="#78350f" floodOpacity="0.16" />
        </filter>
      </defs>

      {/* 整體暖羊皮紙畫布 */}
      <rect x="0" y="0" width="800" height="450" fill={`url(#${id('parchment')})`} />

      {/* 中央語文顯微實驗桌面板 */}
      <g filter={`url(#${id('desk-shadow')})`}>
        <rect
          x="22"
          y="86"
          width="756"
          height="278"
          rx="22"
          fill={`url(#${id('desk-wood')})`}
          stroke={isSolved ? '#059669' : '#b45309'}
          strokeWidth={isSolved ? 3 : 2.2}
        />
      </g>

      {/* 桌角四顆柔和黃銅鉚釘與羊皮紙細線紋 */}
      <g fill="#d97706" stroke="#78350f" strokeWidth="1.2" opacity="0.8">
        <circle cx="38" cy="102" r="4" />
        <circle cx="762" cy="102" r="4" />
        <circle cx="38" cy="348" r="4" />
        <circle cx="762" cy="348" r="4" />
      </g>
      <g stroke="#d6bc8b" strokeWidth="1" opacity="0.45">
        <line x1="48" y1="225" x2="752" y2="225" strokeDasharray="6 6" />
        <line x1="270" y1="100" x2="270" y2="350" strokeDasharray="6 6" />
        <line x1="530" y1="100" x2="530" y2="350" strokeDasharray="6 6" />
      </g>

      {/* 6 組放大鏡片之間的微光星圖連線 */}
      <g
        stroke={isLit ? '#d97706' : '#cbd5e1'}
        strokeWidth={isLit ? 2.4 : 1.8}
        strokeDasharray="6 6"
        opacity={isLit ? 0.72 : 0.45}
      >
        <line x1="190" y1="160" x2="350" y2="160" className={isLit ? 'atlas-beam-flow' : undefined} />
        <line x1="450" y1="160" x2="610" y2="160" className={isLit ? 'atlas-beam-flow' : undefined} />
        <line x1="190" y1="290" x2="350" y2="290" className={isLit ? 'atlas-beam-flow' : undefined} />
        <line x1="450" y1="290" x2="610" y2="290" className={isLit ? 'atlas-beam-flow' : undefined} />
        <line x1="141" y1="208" x2="141" y2="242" />
        <line x1="400" y1="208" x2="400" y2="242" />
        <line x1="659" y1="208" x2="659" y2="242" />
      </g>

      {/* 繪製 6 組圓形黃銅放大鏡底座、握柄、光暈與玻璃片 */}
      {lenses.map((lens, idx) => (
        <g key={`lens-frame-${idx}`}>
          {isLit && (
            <circle
              cx={lens.cx}
              cy={lens.cy}
              r="58"
              fill={`url(#${id('lens-aura')})`}
              className="atlas-glow-pulse"
            />
          )}
          {/* 右下斜向短木柄（裝飾鏡柄） */}
          <line
            x1={lens.cx + 34}
            y1={lens.cy + 34}
            x2={lens.cx + 51}
            y2={lens.cy + 51}
            stroke="#78350f"
            strokeWidth="8.5"
            strokeLinecap="round"
          />
          <line
            x1={lens.cx + 34}
            y1={lens.cy + 34}
            x2={lens.cx + 49}
            y2={lens.cy + 49}
            stroke="#b45309"
            strokeWidth="4.2"
            strokeLinecap="round"
          />
          {/* 黃銅圓環與玻璃鏡面 */}
          <circle
            cx={lens.cx}
            cy={lens.cy}
            r="48"
            fill={`url(#${id('lens-glass')})`}
            stroke={isSolved ? '#059669' : `url(#${id('brass-ring')})`}
            strokeWidth="5.2"
          />
          {/* 鏡片中線對照分隔 */}
          <line
            x1={lens.cx}
            y1={lens.cy - 38}
            x2={lens.cx}
            y2={lens.cy + 38}
            stroke="#cbd5e1"
            strokeWidth="1.4"
            strokeDasharray="3 3"
          />
          {/* 玻璃弧形高光 */}
          <path
            d={`M${lens.cx - 32} ${lens.cy - 22} A36 36 0 0 1 ${lens.cx - 8} ${lens.cy - 37}`}
            fill="none"
            stroke="#ffffff"
            strokeWidth="3"
            strokeLinecap="round"
            opacity="0.88"
          />
        </g>
      ))}

      {/* ══════════════ 鏡片 1 內部（L7：張口出氣 vs. 手持器物） ══════════════ */}
      <g>
        {/* 左半：張口吹氣／唱歌波紋圖示 */}
        <circle cx="116" cy="146" r="10" fill="#ffe4e6" stroke="#be123c" strokeWidth="1.8" />
        <path d="M123 144 Q128 146 123 150" fill="#be123c" />
        <path d="M129 140 Q135 145 129 151" fill="none" stroke="#e11d48" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M134 137 Q140 145 134 154" fill="none" stroke="#fb7185" strokeWidth="1.5" strokeLinecap="round" />
        {/* 右半：手持器物敲動圖示 */}
        <line x1="154" y1="156" x2="173" y2="136" stroke="#0f766e" strokeWidth="3.2" strokeLinecap="round" />
        <circle cx="155" cy="155" r="5" fill="#99f6e4" stroke="#0f766e" strokeWidth="1.6" />
        <circle cx="174" cy="135" r="3" fill="#f59e0b" />
        {/* 看圖與全對時高亮「欠 vs. 攵」 */}
        {isLit && (
          <g fontSize="22" fontWeight="900" textAnchor="middle">
            <text x="120" y="186" fill="#be123c">
              {lenses[0].leftChar}
            </text>
            <text x="162" y="186" fill="#0f766e">
              {lenses[0].rightChar}
            </text>
          </g>
        )}
      </g>

      {/* ══════════════ 鏡片 2 內部（L8：左豎挑 vs. 右豎曲鈎筆畫變形） ══════════════ */}
      <g>
        {/* 左半：左欄紅框 ＋ 綠色向上豎挑筆畫 */}
        <rect x="366" y="134" width="24" height="28" rx="4" fill="#fef3c7" stroke="#d97706" strokeWidth="1.6" />
        <path
          d="M376 138 L376 156 L387 148"
          fill="none"
          stroke="#059669"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* 右半：右欄藍框 ＋ 藍色圓轉豎曲鈎筆畫 */}
        <rect x="410" y="134" width="24" height="28" rx="4" fill="#e0f2fe" stroke="#0284c7" strokeWidth="1.6" />
        <path
          d="M417 138 L417 152 Q417 158 424 158 L430 158 L430 152"
          fill="none"
          stroke="#2563eb"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {isLit && (
          <g fontSize="21" fontWeight="900" textAnchor="middle">
            <text x="379" y="187" fill="#b45309">
              {lenses[1].leftChar}
            </text>
            <text x="421" y="187" fill="#1d4ed8">
              {lenses[1].rightChar}
            </text>
          </g>
        )}
      </g>

      {/* ══════════════ 鏡片 3 內部（L9：格子窗煙囪 vs. 頭腦輪廓） ══════════════ */}
      <g>
        {/* 左半：屋頂與格子窗圖示 */}
        <rect x="626" y="136" width="24" height="24" rx="3" fill="#e0f2fe" stroke="#0369a1" strokeWidth="2" />
        <line x1="638" y1="136" x2="638" y2="160" stroke="#0369a1" strokeWidth="1.5" />
        <line x1="626" y1="148" x2="650" y2="148" stroke="#0369a1" strokeWidth="1.5" />
        <line x1="630" y1="136" x2="636" y2="128" stroke="#0284c7" strokeWidth="2" strokeLinecap="round" />
        {/* 右半：圓潤大腦／頭頂囟門圖示 */}
        <circle cx="680" cy="148" r="13" fill="#fce7f3" stroke="#be185d" strokeWidth="1.9" />
        <line x1="675" y1="143" x2="685" y2="153" stroke="#be185d" strokeWidth="2" strokeLinecap="round" />
        <line x1="685" y1="143" x2="675" y2="153" stroke="#be185d" strokeWidth="2" strokeLinecap="round" />
        {isLit && (
          <g fontSize="22" fontWeight="900" textAnchor="middle">
            <text x="638" y="187" fill="#0369a1">
              {lenses[2].leftChar}
            </text>
            <text x="680" y="187" fill="#be185d">
              {lenses[2].rightChar}
            </text>
          </g>
        )}
      </g>

      {/* ══════════════ 鏡片 4 內部（L10：雙株草芽海藻 vs. 禮敬冠飾非草頭） ══════════════ */}
      <g>
        {/* 左半：翠綠雙草芽 */}
        <line x1="108" y1="286" x2="134" y2="286" stroke="#15803d" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M115 286 Q113 272 108 268" fill="none" stroke="#16a34a" strokeWidth="2.6" strokeLinecap="round" />
        <path d="M115 286 Q118 273 122 269" fill="none" stroke="#22c55e" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M128 286 Q126 272 124 268" fill="none" stroke="#16a34a" strokeWidth="2.6" strokeLinecap="round" />
        <path d="M128 286 Q132 273 136 269" fill="none" stroke="#22c55e" strokeWidth="2.2" strokeLinecap="round" />
        {/* 右半：皇冠／鈴鐺非草頭對比標誌 */}
        <path
          d="M152 284 L156 268 L163 276 L170 268 L174 284 Z"
          fill="#fef3c7"
          stroke="#b45309"
          strokeWidth="1.9"
          strokeLinejoin="round"
        />
        <circle cx="163" cy="264" r="2.6" fill="#d97706" />
        {isLit && (
          <g fontSize="21" fontWeight="900" textAnchor="middle">
            <text x="120" y="317" fill="#15803d">
              {lenses[3].leftChar}
            </text>
            <text x="162" y="317" fill="#b45309">
              {lenses[3].rightChar}
            </text>
          </g>
        )}
      </g>

      {/* ══════════════ 鏡片 5 內部（L11：撇出頭 vs. 提不出頭筆畫微距） ══════════════ */}
      <g>
        {/* 左半：橫折鈎 ＋ 明顯「撇穿過頂橫出頭」（琥珀圓點標示出頭處） */}
        <path d="M366 268 L390 268 L387 290 L381 287" fill="none" stroke="#334155" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M380 261 L367 291" fill="none" stroke="#dc2626" strokeWidth="3.2" strokeLinecap="round" />
        <circle cx="378" cy="264" r="4" fill="#f59e0b" stroke="#ffffff" strokeWidth="1.2" />

        {/* 右半：橫折鈎 ＋ 內側短「提不出頭」（天藍圓點標示停在內側） */}
        <path d="M410 268 L434 268 L431 290 L425 287" fill="none" stroke="#334155" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M412 288 L424 277" fill="none" stroke="#0284c7" strokeWidth="3.2" strokeLinecap="round" />
        <circle cx="424" cy="277" r="3.6" fill="#38bdf8" stroke="#ffffff" strokeWidth="1.2" />

        {isLit && (
          <g fontSize="22" fontWeight="900" textAnchor="middle">
            <text x="379" y="318" fill="#dc2626">
              {lenses[4].leftChar}
            </text>
            <text x="421" y="318" fill="#0369a1">
              {lenses[4].rightChar}
            </text>
          </g>
        )}
      </g>

      {/* ══════════════ 鏡片 6 內部（L12：冬日雪花頂部 vs. 夏日暖陽底部） ══════════════ */}
      <g>
        {/* 左半：冰藍雪花晶體（代表冬／各） */}
        <g stroke="#0284c7" strokeWidth="2.2" strokeLinecap="round">
          <line x1="638" y1="264" x2="638" y2="288" />
          <line x1="626" y1="276" x2="650" y2="276" />
          <line x1="630" y1="268" x2="646" y2="284" />
          <line x1="646" y1="268" x2="630" y2="284" />
        </g>
        <circle cx="638" cy="276" r="3.5" fill="#e0f2fe" stroke="#0284c7" strokeWidth="1.4" />

        {/* 右半：金黃夏日太陽（代表夏／優） */}
        <circle cx="680" cy="276" r="8" fill="#fbbf24" stroke="#d97706" strokeWidth="1.8" />
        <g stroke="#f59e0b" strokeWidth="2" strokeLinecap="round">
          <line x1="680" y1="262" x2="680" y2="265" />
          <line x1="680" y1="287" x2="680" y2="290" />
          <line x1="666" y1="276" x2="669" y2="276" />
          <line x1="691" y1="276" x2="694" y2="276" />
          <line x1="670" y1="266" x2="672" y2="268" />
          <line x1="688" y1="284" x2="690" y2="286" />
        </g>

        {isLit && (
          <g fontSize="22" fontWeight="900" textAnchor="middle">
            <text x="638" y="318" fill="#0369a1">
              {lenses[5].leftChar}
            </text>
            <text x="680" y="318" fill="#c2410c">
              {lenses[5].rightChar}
            </text>
          </g>
        )}
      </g>

      {/* 看圖模式才顯示 6 組說明微標（置於上下兩列之間的潔淨帶，絕不與引線重疊；拼圖模式嚴格隱藏防破梗） */}
      {isStudy && (
        <g fontSize="9.6" fontWeight="900" textAnchor="middle">
          {lenses.map((lens, idx) => (
            <text
              key={`cap-${idx}`}
              x={lens.cx}
              y={idx < 3 ? 221 : 239}
              fill={idx < 3 ? '#78350f' : '#065f46'}
            >
              {lens.studyCaption}
            </text>
          ))}
        </g>
      )}
    </g>
  );
};
