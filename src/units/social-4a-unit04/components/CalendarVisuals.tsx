import React from 'react';
import type { EditorMythKind, SeasonSceneKind } from '../utils/socialUnit04Generator';

// ==================== 1. 關卡 1：古今 24 小時作息圓盤對照圖 SVG ====================

export interface ClockRhythmCompareSvgProps {
  focusHighlight: 'daylight' | 'night_active' | 'schedule';
  className?: string;
}

export const ClockRhythmCompareSvg: React.FC<ClockRhythmCompareSvgProps> = ({
  focusHighlight,
  className = 'w-full max-w-[430px] h-[215px]',
}) => (
  <svg
    viewBox="0 0 430 215"
    className={`${className} rounded-2xl bg-slate-50 border-2 border-rose-300 overflow-hidden shrink-0`}
    role="img"
    aria-label="古今 24 小時作息圓盤對照圖"
  >
    <rect x="0" y="0" width="430" height="215" fill="#FFF1F2" />

    {/* 左盤：傳統農業 24 小時 */}
    <g transform="translate(108, 108)">
      <rect x="-82" y="-96" width="164" height="22" rx="8" fill="#92400E" />
      <text x="0" y="-81" fill="#FEF3C7" fontSize="11.5" fontWeight="900" textAnchor="middle">
        傳統農業 24 小時作息
      </text>

      {/* 外圓底色（夜晚睡眠深藍） */}
      <circle
        cx="0"
        cy="6"
        r="60"
        fill="#1E293B"
        stroke={focusHighlight === 'daylight' ? '#F59E0B' : '#78350F'}
        strokeWidth={focusHighlight === 'daylight' ? '4' : '2.5'}
      />
      {/* 白天日出到日落耕作扇形（約 5:00～18:00，上方大半圓） */}
      <path d="M 0 6 L -58 20 A 60 60 0 1 1 58 20 Z" fill="#FDE68A" />
      {/* 傍晚返家休息（18:00～20:00） */}
      <path d="M 0 6 L 58 20 A 60 60 0 0 1 42 48 Z" fill="#FDBA74" />

      <circle cx="0" cy="6" r="19" fill="#FFFBEB" stroke="#92400E" strokeWidth="2" />
      <circle cx="0" cy="2" r="5" fill="#F59E0B" />
      <text x="0" y="16" fill="#78350F" fontSize="8.5" fontWeight="900" textAnchor="middle">
        看天色
      </text>

      <text x="0" y="-26" fill="#78350F" fontSize="11" fontWeight="900" textAnchor="middle">
        白天下田耕作
      </text>
      <text x="0" y="45" fill="#E2E8F0" fontSize="10" fontWeight="900" textAnchor="middle">
        天黑早睡
      </text>

      <text x="0" y="-58" fill="#78350F" fontSize="9.5" fontWeight="900" textAnchor="middle">
        12 時
      </text>
      <text x="-71" y="10" fill="#78350F" fontSize="9.5" fontWeight="900" textAnchor="middle">
        6 時
      </text>
      <text x="72" y="10" fill="#78350F" fontSize="9.5" fontWeight="900" textAnchor="middle">
        18 時
      </text>

      <rect x="-78" y="74" width="156" height="22" rx="8" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.2" />
      <text x="0" y="89" fill="#78350F" fontSize="10.5" fontWeight="900" textAnchor="middle">
        日出而作・隨農忙農閒
      </text>
    </g>

    {/* 中央分隔箭頭 */}
    <text x="215" y="114" fill="#9F1239" fontSize="18" fontWeight="900" textAnchor="middle">
      ➔
    </text>

    {/* 右盤：現代多元 24 小時 */}
    <g transform="translate(322, 108)">
      <rect x="-82" y="-96" width="164" height="22" rx="8" fill="#9F1239" />
      <text x="0" y="-81" fill="#FFF1F2" fontSize="11.5" fontWeight="900" textAnchor="middle">
        現代多元 24 小時作息
      </text>

      {/* 外圓底色（深夜睡眠＋輪班守護） */}
      <circle
        cx="0"
        cy="6"
        r="60"
        fill="#1E293B"
        stroke={focusHighlight === 'night_active' ? '#38BDF8' : '#881337'}
        strokeWidth={focusHighlight === 'night_active' ? '4' : '2.5'}
      />
      {/* 白天上學上班（7:00～18:00） */}
      <path d="M 0 6 L -54 -18 A 60 60 0 0 1 58 20 Z" fill="#BAE6FD" />
      {/* 夜間燈火活動（18:00～22:30） */}
      <path d="M 0 6 L 58 20 A 60 60 0 0 1 12 65 Z" fill="#FDE047" />
      {/* 深夜輪班虛線環 */}
      <path
        d="M 10 60 A 54 54 0 0 1 -50 -14"
        fill="none"
        stroke="#38BDF8"
        strokeWidth="2.6"
        strokeDasharray="4 3"
      />

      <circle cx="0" cy="6" r="19" fill="#FFFFFF" stroke="#9F1239" strokeWidth="2" />
      <line x1="0" y1="6" x2="0" y2="-4" stroke="#9F1239" strokeWidth="2.2" strokeLinecap="round" />
      <line x1="0" y1="6" x2="7" y2="9" stroke="#9F1239" strokeWidth="2" strokeLinecap="round" />

      <text x="2" y="-26" fill="#0C4A6E" fontSize="10.5" fontWeight="900" textAnchor="middle">
        準時上學上班
      </text>
      <text x="34" y="34" fill="#713F12" fontSize="9" fontWeight="900" textAnchor="middle">
        燈火
      </text>
      <text x="-17" y="40" fill="#7DD3FC" fontSize="8.5" fontWeight="900" textAnchor="middle">
        輪班守護
      </text>

      <text x="0" y="-58" fill="#881337" fontSize="9.5" fontWeight="900" textAnchor="middle">
        12 時
      </text>
      <text x="-71" y="10" fill="#881337" fontSize="9.5" fontWeight="900" textAnchor="middle">
        6 時
      </text>
      <text x="72" y="10" fill="#881337" fontSize="9.5" fontWeight="900" textAnchor="middle">
        18 時
      </text>

      <rect x="-78" y="74" width="156" height="22" rx="8" fill="#FFE4E6" stroke="#E11D48" strokeWidth="1.2" />
      <text x="0" y="89" fill="#881337" fontSize="10.5" fontWeight="900" textAnchor="middle">
        看時鐘・週休二日與輪班
      </text>
    </g>
  </svg>
);

// ==================== 2. 關卡 2：四季與自然環境插圖 SVG ====================

export const FestivalSeasonSceneSvg: React.FC<{ scene: SeasonSceneKind }> = ({ scene }) => (
  <svg
    viewBox="0 0 210 130"
    className="w-[210px] h-[130px] rounded-2xl border-2 border-slate-300 overflow-hidden shrink-0"
    role="img"
    aria-label="節慶自然季節環境插圖"
  >
    {scene === 'spring_bloom' && (
      <>
        <rect x="0" y="0" width="210" height="130" fill="#ECFDF5" />
        <circle cx="42" cy="34" r="16" fill="#FBBF24" />
        <path d="M0 98 Q60 74 125 95 T210 88 V130 H0 Z" fill="#6EE7B7" />
        <circle cx="135" cy="64" r="12" fill="#FDA4AF" />
        <circle cx="152" cy="56" r="10" fill="#FB7185" />
        <circle cx="164" cy="68" r="11" fill="#FECDD3" />
        <rect x="147" y="72" width="6" height="26" fill="#78350F" />
        <rect x="14" y="102" width="182" height="20" rx="6" fill="#065F46" />
        <text x="105" y="116" fill="#ECFDF5" fontSize="10.5" fontWeight="900" textAnchor="middle">
          冬盡春來・氣溫回暖草木新芽
        </text>
      </>
    )}
    {scene === 'summer_sea' && (
      <>
        <rect x="0" y="0" width="210" height="130" fill="#E0F2FE" />
        <circle cx="164" cy="32" r="16" fill="#F59E0B" />
        <path d="M0 78 Q35 66 70 78 T140 78 T210 78 V130 H0 Z" fill="#0284C7" />
        {/* 拼板舟剪影與飛魚 */}
        <path d="M36 74 Q64 88 92 74 L84 82 H44 Z" fill="#FFFFFF" stroke="#9F1239" strokeWidth="2" />
        <path d="M126 56 Q142 46 156 56 Q142 62 126 56 Z" fill="#38BDF8" stroke="#0369A1" strokeWidth="1.5" />
        <rect x="14" y="102" width="182" height="20" rx="6" fill="#0C4A6E" />
        <text x="105" y="116" fill="#E0F2FE" fontSize="10.5" fontWeight="900" textAnchor="middle">
          春夏黑潮・海洋洄游生態
        </text>
      </>
    )}
    {scene === 'summer_harvest' && (
      <>
        <rect x="0" y="0" width="210" height="130" fill="#FEF9C3" />
        <circle cx="48" cy="34" r="18" fill="#F97316" />
        <path d="M0 86 Q105 64 210 86 V130 H0 Z" fill="#EAB308" />
        <line x1="72" y1="88" x2="72" y2="62" stroke="#854D0E" strokeWidth="2.5" />
        <line x1="94" y1="85" x2="94" y2="58" stroke="#854D0E" strokeWidth="2.5" />
        <line x1="116" y1="85" x2="116" y2="58" stroke="#854D0E" strokeWidth="2.5" />
        <line x1="138" y1="88" x2="138" y2="62" stroke="#854D0E" strokeWidth="2.5" />
        <rect x="14" y="102" width="182" height="20" rx="6" fill="#713F12" />
        <text x="105" y="116" fill="#FEF9C3" fontSize="10.5" fontWeight="900" textAnchor="middle">
          盛夏陽光・作物成熟與保健
        </text>
      </>
    )}
    {scene === 'autumn_moon' && (
      <>
        <rect x="0" y="0" width="210" height="130" fill="#1E293B" />
        <circle cx="152" cy="40" r="22" fill="#FDE047" stroke="#FEF9C3" strokeWidth="3" />
        <circle cx="46" cy="30" r="2.5" fill="#FEF08A" />
        <circle cx="88" cy="24" r="2" fill="#FEF08A" />
        <circle cx="72" cy="48" r="2" fill="#FEF08A" />
        <path d="M0 96 Q75 72 150 92 T210 86 V130 H0 Z" fill="#334155" />
        <rect x="14" y="102" width="182" height="20" rx="6" fill="#B45309" />
        <text x="105" y="116" fill="#FEF3C7" fontSize="10.5" fontWeight="900" textAnchor="middle">
          秋夜月圓・收成感恩團圓時節
        </text>
      </>
    )}
    {scene === 'mountain_ritual' && (
      <>
        <rect x="0" y="0" width="210" height="130" fill="#E0E7FF" />
        <polygon points="10,104 68,36 126,104" fill="#0F766E" />
        <polygon points="88,104 148,28 206,104" fill="#115E59" />
        <circle cx="42" cy="30" r="12" fill="#FDE68A" />
        <rect x="14" y="102" width="182" height="20" rx="6" fill="#134E4A" />
        <text x="105" y="116" fill="#CCFBF1" fontSize="10.5" fontWeight="900" textAnchor="middle">
          中央山林・部落祖靈與傳承
        </text>
      </>
    )}
  </svg>
);

// ==================== 3. 關卡 3：國曆／農曆雙軌行事曆示意圖 SVG ====================

export const DualTrackCalendarSvg: React.FC = () => (
  <svg
    viewBox="0 0 640 78"
    className="w-[640px] max-w-full h-[78px] rounded-2xl border-2 border-indigo-200 overflow-hidden shrink-0"
    role="img"
    aria-label="國曆與農曆雙軌行事曆對照示意圖"
  >
    <rect x="0" y="0" width="640" height="78" fill="#F8FAFC" />

    {/* 上軌：國曆（固定日期） */}
    <rect x="12" y="10" width="136" height="24" rx="8" fill="#4338CA" />
    <text x="80" y="26" fill="#FFFFFF" fontSize="11.5" fontWeight="900" textAnchor="middle">
      國曆（太陽曆）
    </text>
    <line x1="158" y1="22" x2="624" y2="22" stroke="#6366F1" strokeWidth="3.5" />
    <rect x="176" y="12" width="134" height="20" rx="6" fill="#E0E7FF" stroke="#4338CA" strokeWidth="1.2" />
    <text x="243" y="25.5" fill="#1E1B4B" fontSize="10.5" fontWeight="900" textAnchor="middle">
      去年・今年日期相同
    </text>
    <rect x="342" y="12" width="268" height="20" rx="6" fill="#EEF2FF" stroke="#4338CA" strokeWidth="1.2" />
    <text x="476" y="25.5" fill="#1E1B4B" fontSize="10.5" fontWeight="900" textAnchor="middle">
      多為現代紀念日・感恩與身分節日
    </text>

    {/* 下軌：農曆（每年國曆日期變動） */}
    <rect x="12" y="44" width="136" height="24" rx="8" fill="#9F1239" />
    <text x="80" y="60" fill="#FFFFFF" fontSize="11.5" fontWeight="900" textAnchor="middle">
      農曆（看月亮圓缺）
    </text>
    <line x1="158" y1="56" x2="624" y2="56" stroke="#FB7185" strokeWidth="3.5" strokeDasharray="6 4" />
    <rect x="176" y="46" width="134" height="20" rx="6" fill="#FFE4E6" stroke="#9F1239" strokeWidth="1.2" />
    <text x="243" y="59.5" fill="#881337" fontSize="10.5" fontWeight="900" textAnchor="middle">
      每年國曆日期會移動
    </text>
    <rect x="342" y="46" width="268" height="20" rx="6" fill="#FFF1F2" stroke="#9F1239" strokeWidth="1.2" />
    <text x="476" y="59.5" fill="#881337" fontSize="10.5" fontWeight="900" textAnchor="middle">
      多為傳統歲時佳節（初一・十五等）
    </text>
  </svg>
);

// ==================== 4. 關卡 5(a)：菜鳥編輯迷思插圖 SVG ====================

export const EditorMythSvg: React.FC<{ mythKind: EditorMythKind }> = ({ mythKind }) => (
  <svg
    viewBox="0 0 220 116"
    className="w-[220px] h-[116px] rounded-2xl bg-slate-900 border-2 border-slate-700 overflow-hidden shrink-0"
    role="img"
    aria-label="菜鳥編輯迷思插圖"
  >
    <rect x="0" y="0" width="220" height="116" fill="#0F172A" />
    {mythKind === 'midautumn_sep15' && (
      <>
        <rect x="52" y="18" width="116" height="62" rx="8" fill="#FFF1F2" stroke="#FB7185" strokeWidth="2" />
        <rect x="52" y="18" width="116" height="18" rx="4" fill="#9F1239" />
        <text x="110" y="31" fill="#FFFFFF" fontSize="10" fontWeight="900" textAnchor="middle">
          國曆 9 月
        </text>
        <text x="110" y="64" fill="#881337" fontSize="22" fontWeight="900" textAnchor="middle">
          15？
        </text>
        <text x="110" y="102" fill="#FDE047" fontSize="11" fontWeight="900" textAnchor="middle">
          中秋每年都 9 月 15 日？
        </text>
      </>
    )}
    {mythKind === 'only_harvest_festival' && (
      <>
        <circle cx="58" cy="48" r="18" fill="#0284C7" stroke="#7DD3FC" strokeWidth="2" />
        <text x="58" y="52" fill="#FFFFFF" fontSize="9.5" fontWeight="900" textAnchor="middle">
          飛魚
        </text>
        <circle cx="110" cy="48" r="18" fill="#0F766E" stroke="#5EEAD4" strokeWidth="2" />
        <text x="110" y="52" fill="#FFFFFF" fontSize="9.5" fontWeight="900" textAnchor="middle">
          豐年
        </text>
        <circle cx="162" cy="48" r="18" fill="#B45309" stroke="#FDE68A" strokeWidth="2" />
        <text x="162" y="52" fill="#FFFFFF" fontSize="9.5" fontWeight="900" textAnchor="middle">
          射耳
        </text>
        <text x="110" y="102" fill="#6EE7B7" fontSize="11" fontWeight="900" textAnchor="middle">
          原住民族只有豐年祭嗎？
        </text>
      </>
    )}
    {mythKind === 'lamp_no_clock' && (
      <>
        <circle cx="76" cy="46" r="18" fill="#FDE047" />
        <rect x="69" y="64" width="14" height="8" rx="2" fill="#94A3B8" />
        <circle cx="144" cy="48" r="20" fill="#F8FAFC" stroke="#38BDF8" strokeWidth="2.5" />
        <line x1="144" y1="48" x2="144" y2="36" stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="144" y1="48" x2="154" y2="52" stroke="#0F172A" strokeWidth="2" strokeLinecap="round" />
        <text x="110" y="102" fill="#BAE6FD" fontSize="11" fontWeight="900" textAnchor="middle">
          有電燈就不用看時鐘？
        </text>
      </>
    )}
    {mythKind === 'enter_ritual_photo' && (
      <>
        <rect x="62" y="28" width="96" height="48" rx="8" fill="#334155" stroke="#FDA4AF" strokeWidth="2" />
        <circle cx="110" cy="52" r="14" fill="#1E293B" stroke="#FDE047" strokeWidth="2.5" />
        <circle cx="144" cy="38" r="4" fill="#FDE047" />
        <text x="110" y="102" fill="#FECDD3" fontSize="11" fontWeight="900" textAnchor="middle">
          可以闖入祭場開閃光拍？
        </text>
      </>
    )}
  </svg>
);

// ==================== 5. 關卡 5(c)：文化委員會審查儀表 SVG ====================

export interface CommitteeReviewMeterSvgProps {
  /** null 表示尚未提交文化委員會審查 */
  isValid: boolean | null;
  hitTrap?: boolean;
  className?: string;
}

export const CommitteeReviewMeterSvg: React.FC<CommitteeReviewMeterSvgProps> = ({
  isValid,
  hitTrap = false,
  className = 'w-[220px] h-[90px]',
}) => (
  <svg
    viewBox="0 0 220 90"
    className={`${className} rounded-2xl border-2 border-slate-300 overflow-hidden shrink-0`}
    role="img"
    aria-label="文化委員會審查儀表"
  >
    <rect
      x="0"
      y="0"
      width="220"
      height="90"
      fill={isValid === null ? '#F1F5F9' : isValid ? '#ECFDF5' : '#FEF3C7'}
    />
    <circle
      cx="42"
      cy="45"
      r="24"
      fill={isValid === null ? '#334155' : isValid ? '#10B981' : '#D97706'}
    />
    {isValid === true ? (
      <path
        d="M 31 45 L 39 53 L 54 37"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    ) : isValid === false ? (
      <g>
        <line x1="42" y1="33" x2="42" y2="48" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" />
        <circle cx="42" cy="56" r="3" fill="#FFFFFF" />
      </g>
    ) : (
      <text x="42" y="51" fill="#FDE047" fontSize="22" fontWeight="900" textAnchor="middle">
        ？
      </text>
    )}
    <text
      x="140"
      y="38"
      fill={isValid === null ? '#334155' : isValid ? '#065F46' : '#92400E'}
      fontSize="13.5"
      fontWeight="900"
      textAnchor="middle"
    >
      {isValid === null
        ? '文化委員會待機中'
        : isValid
          ? '年度月曆審查通過！'
          : hitTrap
            ? '退回純商業抽獎！'
            : '預算或分數未達標'}
    </text>
    <text x="140" y="60" fill="#64748B" fontSize="11" fontWeight="800" textAnchor="middle">
      {isValid === null ? '自己算好再提交審查' : isValid ? '文化與包容雙贏！' : '調整活動再送審一次'}
    </text>
  </svg>
);
