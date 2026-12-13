import React, { useId } from 'react';

export type StarFoxMood = 'confused' | 'thinking' | 'aha' | 'cheer';

export interface StarFoxAvatarProps {
  mood: StarFoxMood;
  className?: string;
  testId?: string;
}

/**
 * 原創藍色星狐精靈頭像（純向量 SVG）：
 * - 4 種表情：confused（歪頭困惑＋問號）、thinking（眨眼思考）、aha（眼睛發亮冒星星）、cheer（舉小旗歡呼）
 * - 嚴格零 <title> 或 title 屬性（杜絕 Tooltip），動態效果遵循 prefers-reduced-motion
 */
export const StarFoxAvatar: React.FC<StarFoxAvatarProps> = ({
  mood,
  className = 'w-32 h-32',
  testId = 'starfox-avatar',
}) => {
  const uid = useId().replace(/:/g, '');
  const bgGlowId = `${uid}-bg-glow`;
  const furMainId = `${uid}-fur-main`;
  const furDarkId = `${uid}-fur-dark`;

  const headTransform =
    mood === 'confused'
      ? 'rotate(-7 100 108)'
      : mood === 'thinking'
        ? 'rotate(5 100 108)'
        : mood === 'cheer'
          ? 'translate(0 -4)'
          : 'translate(0 0)';

  return (
    <svg
      viewBox="0 0 200 200"
      aria-hidden="true"
      data-testid={testId}
      data-mood={mood}
      className={`block shrink-0 select-none pointer-events-none ${className}`}
    >
      <defs>
        <radialGradient id={bgGlowId} cx="50%" cy="45%" r="52%">
          <stop offset="0%" stopColor={mood === 'cheer' ? '#fef3c7' : mood === 'aha' ? '#e0f2fe' : '#dbeafe'} />
          <stop offset="100%" stopColor={mood === 'cheer' ? '#fde68a' : mood === 'aha' ? '#bae6fd' : '#bfdbfe'} stopOpacity="0.45" />
        </radialGradient>
        <linearGradient id={furMainId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#60a5fa" />
          <stop offset="55%" stopColor="#3b82f6" />
          <stop offset="100%" stopColor="#1d4ed8" />
        </linearGradient>
        <linearGradient id={furDarkId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#2563eb" />
          <stop offset="100%" stopColor="#1e3a8a" />
        </linearGradient>
      </defs>

      {/* 柔和背景光暈圓 */}
      <circle cx="100" cy="106" r="82" fill={`url(#${bgGlowId})`} />

      {/* 蓬鬆星尾（自右後方探出） */}
      <g className={mood === 'cheer' || mood === 'aha' ? 'starfox-float' : ''}>
        <path
          d="M142 156 C174 152, 188 124, 174 102 C164 114, 152 118, 138 134 Z"
          fill={`url(#${furDarkId})`}
          stroke="#1e3a8a"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        <path
          d="M167 112 C173 107, 176 105, 174 102 C178 110, 178 121, 171 129 C166 123, 165 117, 167 112 Z"
          fill="#f8fafc"
        />
      </g>

      {/* 小巧身體與奶油胸毛 */}
      <ellipse cx="100" cy="166" rx="40" ry="26" fill={`url(#${furMainId})`} stroke="#1e3a8a" strokeWidth="3.5" />
      <path d="M81 152 Q100 176 119 152 Q108 182 100 185 Q92 182 81 152 Z" fill="#f8fafc" />

      {/* 琥珀小領巾 */}
      <path
        d="M69 148 Q100 163 131 148 L124 159 Q100 172 76 159 Z"
        fill="#f59e0b"
        stroke="#92400e"
        strokeWidth="2.8"
        strokeLinejoin="round"
      />
      <circle cx="100" cy="160" r="5" fill="#fef08a" stroke="#92400e" strokeWidth="2" />

      {/* 頭部群組（依表情微歪頭或輕彈） */}
      <g transform={headTransform} className={mood === 'aha' ? 'starfox-float' : ''}>
        {/* 左耳 */}
        <path
          d="M52 94 L38 36 L86 64 Z"
          fill={`url(#${furMainId})`}
          stroke="#1e3a8a"
          strokeWidth="3.8"
          strokeLinejoin="round"
        />
        <path d="M55 83 L47 49 L76 66 Z" fill="#fed7aa" />

        {/* 右耳 */}
        <path
          d="M148 94 L162 36 L114 64 Z"
          fill={`url(#${furMainId})`}
          stroke="#1e3a8a"
          strokeWidth="3.8"
          strokeLinejoin="round"
        />
        <path d="M145 83 L153 49 L124 66 Z" fill="#fed7aa" />

        {/* 頭頂呆毛 */}
        <path
          d="M92 56 Q100 38 109 55 Q115 47 115 58"
          fill="none"
          stroke="#1e3a8a"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* 狐狸圓潤臉龐 */}
        <path
          d="M42 106 C42 71, 68 54, 100 54 C132 54, 158 71, 158 106 C158 134, 132 152, 100 152 C68 152, 42 134, 42 106 Z"
          fill={`url(#${furMainId})`}
          stroke="#1e3a8a"
          strokeWidth="3.8"
        />

        {/* 奶油色蓬蓬雙頰與口鼻區 */}
        <path
          d="M45 108 C52 101, 64 102, 74 111 C84 119, 92 115, 100 112 C108 115, 116 119, 126 111 C136 102, 148 101, 155 108 C153 135, 129 150, 100 150 C71 150, 47 135, 45 108 Z"
          fill="#f8fafc"
        />

        {/* 額頭金色星紋 */}
        <polygon
          points="100,64 103.6,73.2 113.5,73.8 105.8,80.1 108.3,89.6 100,84.2 91.7,89.6 94.2,80.1 86.5,73.8 96.4,73.2"
          fill="#fbbf24"
          stroke="#b45309"
          strokeWidth="2"
          strokeLinejoin="round"
        />

        {/* 害羞／開心腮紅 */}
        <ellipse
          cx="65"
          cy="122"
          rx="9"
          ry="5"
          fill={mood === 'cheer' || mood === 'aha' ? '#fb7185' : '#fda4af'}
          opacity={mood === 'cheer' ? '0.68' : '0.45'}
        />
        <ellipse
          cx="135"
          cy="122"
          rx="9"
          ry="5"
          fill={mood === 'cheer' || mood === 'aha' ? '#fb7185' : '#fda4af'}
          opacity={mood === 'cheer' ? '0.68' : '0.45'}
        />

        {/* 眼睛（四種表情獨立繪製） */}
        {mood === 'confused' && (
          <>
            {/* 挑高與微壓眉毛 */}
            <path d="M66 90 Q77 83 87 89" fill="none" stroke="#1e293b" strokeWidth="3.2" strokeLinecap="round" />
            <path d="M113 92 Q123 89 134 95" fill="none" stroke="#1e293b" strokeWidth="3.2" strokeLinecap="round" />
            {/* 一大一小好奇圓眼 */}
            <circle cx="77" cy="105" r="9.5" fill="#0f172a" />
            <circle cx="74" cy="102" r="3.4" fill="#ffffff" />
            <circle cx="80" cy="108" r="1.6" fill="#ffffff" />

            <circle cx="123" cy="107" r="7.5" fill="#0f172a" />
            <circle cx="121" cy="104.5" r="2.8" fill="#ffffff" />
          </>
        )}

        {mood === 'thinking' && (
          <>
            <path d="M67 90 Q77 86 87 90" fill="none" stroke="#1e293b" strokeWidth="3.2" strokeLinecap="round" />
            <path d="M113 88 Q123 83 134 88" fill="none" stroke="#1e293b" strokeWidth="3.2" strokeLinecap="round" />
            {/* 左眼輕眨、右眼往上思索 */}
            <path d="M68 106 Q77 100 86 106" fill="none" stroke="#0f172a" strokeWidth="4" strokeLinecap="round" />
            <circle cx="123" cy="104" r="8.8" fill="#0f172a" />
            <circle cx="126" cy="100.5" r="3.3" fill="#ffffff" />
            <circle cx="120" cy="107.5" r="1.6" fill="#93c5fd" />
          </>
        )}

        {mood === 'aha' && (
          <>
            <path d="M66 86 Q77 79 88 86" fill="none" stroke="#1e293b" strokeWidth="3.2" strokeLinecap="round" />
            <path d="M112 86 Q123 79 134 86" fill="none" stroke="#1e293b" strokeWidth="3.2" strokeLinecap="round" />
            {/* 眼睛發亮冒金色四角星 */}
            <circle cx="77" cy="104" r="10.2" fill="#0f172a" />
            <path d="M77 95 L79.3 101.7 L86 104 L79.3 106.3 L77 113 L74.7 106.3 L68 104 L74.7 101.7 Z" fill="#fde047" />
            <circle cx="123" cy="104" r="10.2" fill="#0f172a" />
            <path d="M123 95 L125.3 101.7 L132 104 L125.3 106.3 L123 113 L120.7 106.3 L114 104 L120.7 101.7 Z" fill="#fde047" />
          </>
        )}

        {mood === 'cheer' && (
          <>
            <path d="M66 87 Q77 80 88 87" fill="none" stroke="#1e293b" strokeWidth="3.2" strokeLinecap="round" />
            <path d="M112 87 Q123 80 134 87" fill="none" stroke="#1e293b" strokeWidth="3.2" strokeLinecap="round" />
            {/* 彎彎笑眼 */}
            <path d="M66 107 Q77 94 88 107" fill="none" stroke="#0f172a" strokeWidth="4.4" strokeLinecap="round" />
            <path d="M112 107 Q123 94 134 107" fill="none" stroke="#0f172a" strokeWidth="4.4" strokeLinecap="round" />
          </>
        )}

        {/* 小巧鼻頭 */}
        <ellipse cx="100" cy="117" rx="6" ry="4.2" fill="#0f172a" />
        <ellipse cx="98.4" cy="115.6" rx="1.8" ry="1.1" fill="#94a3b8" />

        {/* 嘴巴 */}
        {mood === 'confused' && (
          <path
            d="M89 131 Q94.5 126 100 131 Q105.5 136 111 130"
            fill="none"
            stroke="#0f172a"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
        )}
        {mood === 'thinking' && (
          <path
            d="M93 131 Q101 128 108 132"
            fill="none"
            stroke="#0f172a"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
        )}
        {(mood === 'aha' || mood === 'cheer') && (
          <>
            <path
              d="M87 125 Q100 144 113 125 Z"
              fill="#fb7185"
              stroke="#0f172a"
              strokeWidth="3"
              strokeLinejoin="round"
            />
            <path d="M93 132 Q100 138 107 132" fill="none" stroke="#fecdd3" strokeWidth="2.4" strokeLinecap="round" />
          </>
        )}
      </g>

      {/* 手爪與情緒小道具 */}
      {mood === 'confused' && (
        <g className="starfox-float">
          <circle cx="164" cy="54" r="19" fill="#fef3c7" stroke="#d97706" strokeWidth="3.2" />
          <text
            x="164"
            y="63"
            textAnchor="middle"
            fontSize="26"
            fontWeight="900"
            fill="#b45309"
          >
            ?
          </text>
        </g>
      )}

      {mood === 'thinking' && (
        <>
          {/* 托腮小藍爪 */}
          <ellipse
            cx="77"
            cy="148"
            rx="12"
            ry="10"
            transform="rotate(-18 77 148)"
            fill="#60a5fa"
            stroke="#1e3a8a"
            strokeWidth="3"
          />
          {/* 思索泡泡點 */}
          <g className="starfox-star-twinkle">
            <circle cx="152" cy="74" r="5" fill="#ffffff" stroke="#0284c7" strokeWidth="2.4" />
            <circle cx="164" cy="59" r="7.2" fill="#ffffff" stroke="#0284c7" strokeWidth="2.4" />
            <circle cx="177" cy="41" r="10" fill="#e0f2fe" stroke="#0284c7" strokeWidth="2.6" />
          </g>
        </>
      )}

      {mood === 'aha' && (
        <g className="starfox-star-twinkle">
          <path
            d="M32 64 L36 74 L46 78 L36 82 L32 92 L28 82 L18 78 L28 74 Z"
            fill="#fbbf24"
            stroke="#b45309"
            strokeWidth="2"
          />
          <path
            d="M168 44 L171.8 53.2 L181 57 L171.8 60.8 L168 70 L164.2 60.8 L155 57 L164.2 53.2 Z"
            fill="#fde047"
            stroke="#b45309"
            strokeWidth="2"
          />
          <circle cx="172" cy="90" r="4.5" fill="#38bdf8" />
          <circle cx="28" cy="112" r="4" fill="#fbbf24" />
        </g>
      )}

      {mood === 'cheer' && (
        <>
          {/* 高舉的左爪 */}
          <ellipse
            cx="50"
            cy="140"
            rx="12"
            ry="10"
            transform="rotate(-35 50 140)"
            fill="#60a5fa"
            stroke="#1e3a8a"
            strokeWidth="3"
          />
          {/* 右爪揮舞金色小星旗 */}
          <g className="starfox-flag-wave">
            <line x1="154" y1="142" x2="170" y2="66" stroke="#78350f" strokeWidth="4.2" strokeLinecap="round" />
            <path
              d="M169 68 L194 82 L163 96 Z"
              fill="#f59e0b"
              stroke="#92400e"
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
            <polygon
              points="174,77 175.6,81.1 180,81.4 176.6,84.1 177.7,88.2 174,85.9 170.3,88.2 171.4,84.1 168,81.4 172.4,81.1"
              fill="#ffffff"
            />
          </g>
          <ellipse
            cx="153"
            cy="140"
            rx="12"
            ry="10"
            transform="rotate(25 153 140)"
            fill="#60a5fa"
            stroke="#1e3a8a"
            strokeWidth="3"
          />
          {/* 歡呼彩點 */}
          <g className="starfox-star-twinkle">
            <path
              d="M34 52 L37.5 60.5 L46 64 L37.5 67.5 L34 76 L30.5 67.5 L22 64 L30.5 60.5 Z"
              fill="#fbbf24"
              stroke="#b45309"
              strokeWidth="1.8"
            />
            <circle cx="28" cy="102" r="4.5" fill="#fb7185" />
            <circle cx="152" cy="40" r="4.8" fill="#34d399" />
            <circle cx="62" cy="34" r="4" fill="#38bdf8" />
          </g>
        </>
      )}
    </svg>
  );
};
