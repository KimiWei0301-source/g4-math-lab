import React from 'react';
import type { StreetPartId } from '../../../utils/socialUnit03Engine';
import type { GuideMythKind, MapSiteId } from '../utils/socialUnit03Generator';

// ==================== 1. 關卡 2：社區空氣品質與多元和諧度雙儀表 SVG ====================

export interface CommunityAirHarmonyMeterSvgProps {
  airScore: number | null;
  harmonyScore: number | null;
}

export const CommunityAirHarmonyMeterSvg: React.FC<CommunityAirHarmonyMeterSvgProps> = ({
  airScore,
  harmonyScore,
}) => {
  const ready = airScore !== null && harmonyScore !== null;
  const airGood = ready && airScore >= 75;
  const harmonyGood = ready && harmonyScore >= 75;
  const skyFill = ready ? (airGood ? '#E0F2FE' : '#CBD5E1') : '#F1F5F9';

  return (
    <svg
      viewBox="0 0 250 205"
      className="w-full max-w-[250px] h-[196px] rounded-2xl border-2 border-slate-300"
      role="img"
      aria-label="社區空氣品質與和諧度儀表"
    >
      <rect x="0" y="0" width="250" height="205" fill={skyFill} />
      {/* 上方社區剪影與天空 */}
      {ready && airGood && <circle cx="38" cy="30" r="14" fill="#FBBF24" stroke="#FEF08A" strokeWidth="2.5" />}
      {ready && !airGood && (
        <g fill="#64748B">
          <circle cx="42" cy="32" r="14" />
          <circle cx="62" cy="28" r="16" />
          <circle cx="82" cy="34" r="13" />
        </g>
      )}

      <text x="125" y="28" fill="#0F172A" fontSize="13.5" fontWeight="900" textAnchor="middle">
        社區永續與和諧儀表
      </text>

      {/* 指標 1：空氣與環境品質 */}
      <g transform="translate(20, 56)">
        <text x="0" y="14" fill="#1E293B" fontSize="12" fontWeight="900">
          空氣與環境品質
        </text>
        <text x="210" y="14" fill={airGood ? '#047857' : ready ? '#B45309' : '#64748B'} fontSize="12" fontWeight="900" textAnchor="end">
          {ready ? `${airScore} 分` : '等待決策'}
        </text>
        <rect x="0" y="22" width="210" height="18" rx="9" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="1.5" />
        {ready && (
          <rect
            x="2"
            y="24"
            width={Math.max(12, Math.round((airScore / 100) * 206))}
            height="14"
            rx="7"
            fill={airGood ? '#10B981' : '#F59E0B'}
          />
        )}
      </g>

      {/* 指標 2：多元信仰和諧度 */}
      <g transform="translate(20, 114)">
        <text x="0" y="14" fill="#1E293B" fontSize="12" fontWeight="900">
          多元信仰和諧度
        </text>
        <text x="210" y="14" fill={harmonyGood ? '#047857' : ready ? '#B45309' : '#64748B'} fontSize="12" fontWeight="900" textAnchor="end">
          {ready ? `${harmonyScore} 分` : '等待決策'}
        </text>
        <rect x="0" y="22" width="210" height="18" rx="9" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="1.5" />
        {ready && (
          <rect
            x="2"
            y="24"
            width={Math.max(12, Math.round((harmonyScore / 100) * 206))}
            height="14"
            rx="7"
            fill={harmonyGood ? '#0EA5E9' : '#EA580C'}
          />
        )}
      </g>

      <rect
        x="16"
        y="168"
        width="218"
        height="26"
        rx="10"
        fill={ready ? (airGood && harmonyGood ? '#065F46' : '#92400E') : '#334155'}
      />
      <text x="125" y="185" fill="#FFFFFF" fontSize="12" fontWeight="900" textAnchor="middle">
        {!ready
          ? '選出方案後即時檢驗社區變化'
          : airGood && harmonyGood
            ? '空氣清淨・彼此尊重好和諧！'
            : '社區出現空汙或不和諧・再想想！'}
      </text>
    </svg>
  );
};

// ==================== 2. 關卡 3：家鄉古早地形交通圖 SVG ====================

export interface OldTownMapSvgProps {
  focusSite: MapSiteId;
  highlightFlow: boolean;
}

export const OldTownMapSvg: React.FC<OldTownMapSvgProps> = ({ focusSite, highlightFlow }) => (
  <svg
    viewBox="0 0 460 220"
    className="w-full max-w-[470px] h-[215px] rounded-2xl bg-[#FEF3C7] border-2 border-amber-700/60 shrink-0"
    role="img"
    aria-label="家鄉古早地形交通圖"
  >
    {/* 右上偏遠高山 */}
    <polygon points="340,78 390,22 444,78" fill="#A7F3D0" stroke="#047857" strokeWidth="2" />
    <polygon points="384,78 424,36 456,78" fill="#6EE7B7" stroke="#047857" strokeWidth="2" />
    <text x="398" y="94" fill="#065F46" fontSize="11.5" fontWeight="900" textAnchor="middle">
      偏遠深山
    </text>

    {/* 左側大河與帆船 */}
    <path d="M 55 0 C 35 70, 95 140, 62 220 L 116 220 C 145 140, 88 70, 108 0 Z" fill="#38BDF8" stroke="#0284C7" strokeWidth="2" />
    {/* 古早帆船 */}
    <polygon points="62,62 84,62 78,72 66,72" fill="#78350F" />
    <polygon points="73,40 73,60 88,58" fill="#FFFBEB" stroke="#92400E" strokeWidth="1.2" />

    {/* 陸上主要道路（連結渡口 ➔ 廟口 ➔ 交通要道交會） */}
    <path d="M 116 118 L 228 118 L 368 158" fill="none" stroke="#D97706" strokeWidth="8" strokeLinecap="round" />
    <path d="M 228 118 L 265 44" fill="none" stroke="#D97706" strokeWidth="7" strokeLinecap="round" />
    <path d="M 368 158 L 444 128" fill="none" stroke="#D97706" strokeWidth="7" strokeLinecap="round" />
    <path d="M 368 158 L 336 214" fill="none" stroke="#D97706" strokeWidth="7" strokeLinecap="round" />

    {/* 答錯或過關後高亮人潮與貨物匯集流向 */}
    {highlightFlow && (
      <g stroke="#DC2626" strokeWidth="3.5" strokeDasharray="6 4" fill="none">
        {focusSite === 'port' && <path d="M 80 30 Q 92 85 112 118" />}
        {focusSite === 'temple' && <path d="M 132 118 H 228 L 260 56" />}
        {focusSite === 'crossroad' && <path d="M 244 122 L 368 158 L 434 132" />}
      </g>
    )}

    {/* 標記 1：河港渡口 */}
    <g>
      <circle
        cx="116"
        cy="118"
        r="19"
        fill={focusSite === 'port' ? '#9A3412' : '#475569'}
        stroke={focusSite === 'port' ? '#FEF08A' : '#FFFFFF'}
        strokeWidth="3"
      />
      <text x="116" y="122" fill="#FFFFFF" fontSize="11.5" fontWeight="900" textAnchor="middle">
        河港
      </text>
      <rect x="82" y="140" width="68" height="19" rx="6" fill="#FFFBEB" fillOpacity="0.94" stroke="#D97706" strokeWidth="1.2" />
      <text x="116" y="153.5" fill="#7C2D12" fontSize="11.5" fontWeight="900" textAnchor="middle">
        河港渡口
      </text>
    </g>

    {/* 標記 2：廟口廣場 */}
    <g>
      <circle
        cx="228"
        cy="118"
        r="19"
        fill={focusSite === 'temple' ? '#9A3412' : '#475569'}
        stroke={focusSite === 'temple' ? '#FEF08A' : '#FFFFFF'}
        strokeWidth="3"
      />
      <text x="228" y="122" fill="#FFFFFF" fontSize="11.5" fontWeight="900" textAnchor="middle">
        廟口
      </text>
      <rect x="194" y="140" width="68" height="19" rx="6" fill="#FFFBEB" fillOpacity="0.94" stroke="#D97706" strokeWidth="1.2" />
      <text x="228" y="153.5" fill="#7C2D12" fontSize="11.5" fontWeight="900" textAnchor="middle">
        大廟廣場
      </text>
    </g>

    {/* 標記 3：交通要道交會處 */}
    <g>
      <circle
        cx="368"
        cy="158"
        r="19"
        fill={focusSite === 'crossroad' ? '#9A3412' : '#475569'}
        stroke={focusSite === 'crossroad' ? '#FEF08A' : '#FFFFFF'}
        strokeWidth="3"
      />
      <text x="368" y="162" fill="#FFFFFF" fontSize="11" fontWeight="900" textAnchor="middle">
        要道
      </text>
      <rect x="330" y="180" width="90" height="19" rx="6" fill="#FFFBEB" fillOpacity="0.94" stroke="#D97706" strokeWidth="1.2" />
      <text x="375" y="193.5" fill="#7C2D12" fontSize="11.5" fontWeight="900" textAnchor="middle">
        交通要道交會
      </text>
    </g>

    <rect x="14" y="12" width="144" height="26" rx="8" fill="#78350F" />
    <text x="86" y="29" fill="#FEF3C7" fontSize="12" fontWeight="900" textAnchor="middle">
      100 年前家鄉古早地圖
    </text>
  </svg>
);

// ==================== 3. 關卡 3：老街街屋剖面解剖圖（四處 >= 48x48px 可直接點擊熱區） ====================

export interface StreetHouseAnatomyPanelProps {
  selectedPart: StreetPartId | null;
  locked?: boolean;
  onSelectPart: (part: StreetPartId) => void;
}

export const StreetHouseAnatomyPanel: React.FC<StreetHouseAnatomyPanelProps> = ({
  selectedPart,
  locked = false,
  onSelectPart,
}) => {
  const activeClass =
    'bg-amber-400 text-slate-950 border-amber-900 shadow-[0_3px_0_#78350f] scale-[1.02]';
  const idleClass =
    'bg-white/95 hover:bg-amber-100 text-slate-900 border-amber-700/80 shadow-sm';

  return (
    <div
      data-testid="street-house-anatomy"
      className="relative w-full max-w-[660px] h-[252px] rounded-2xl border-2 border-amber-800/70 bg-gradient-to-b from-sky-100 via-amber-50 to-stone-200 overflow-hidden select-none"
    >
      {/* 背景自繪老街長條街屋剖面 SVG（零 Tooltip） */}
      <svg
        viewBox="0 0 660 252"
        className="w-full h-full pointer-events-none"
        role="img"
        aria-label="台灣傳統老街街屋剖面解剖圖"
      >
        {/* 天空太陽與陣雨意象（左上方） */}
        <circle cx="52" cy="36" r="18" fill="#FBBF24" stroke="#FEF08A" strokeWidth="3" />
        <line x1="86" y1="24" x2="78" y2="42" stroke="#38BDF8" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="100" y1="24" x2="92" y2="42" stroke="#38BDF8" strokeWidth="2.5" strokeLinecap="round" />

        {/* 街道柏油／石板路面 */}
        <rect x="0" y="216" width="660" height="36" fill="#57534E" />
        <text x="58" y="238" fill="#FEF3C7" fontSize="13" fontWeight="900" textAnchor="middle">
          ← 熱鬧街道
        </text>
        <text x="545" y="238" fill="#E7E5E4" fontSize="12" fontWeight="800" textAnchor="middle">
          越往街屋深處越安靜 →
        </text>

        {/* 1. 牌樓（立面山牆） */}
        <path
          d="M 118 76 Q 152 24 186 76 Z"
          fill="#B45309"
          stroke="#78350F"
          strokeWidth="3"
        />
        <rect x="122" y="76" width="60" height="34" fill="#9A3412" stroke="#78350F" strokeWidth="2.5" />
        <rect x="134" y="84" width="36" height="16" rx="3" fill="#FEF3C7" />

        {/* 2. 騎樓（一樓臨街遮雨廊道） */}
        <rect x="122" y="110" width="84" height="106" fill="#FDE68A" fillOpacity="0.65" stroke="#92400E" strokeWidth="2.5" />
        {/* 騎樓紅磚柱與拱門 */}
        <rect x="122" y="110" width="14" height="106" fill="#9A3412" />
        <path d="M 136 144 Q 168 118 206 144" fill="none" stroke="#9A3412" strokeWidth="4" />

        {/* 3. 前店（臨街店面） */}
        <rect x="206" y="88" width="194" height="128" fill="#FFFBEB" stroke="#78350F" strokeWidth="3" />
        <polygon points="186,88 400,88 386,62 198,62" fill="#9A3412" stroke="#78350F" strokeWidth="2.5" />
        {/* 櫃檯與貨架意象 */}
        <rect x="226" y="182" width="64" height="34" rx="4" fill="#D97706" stroke="#78350F" strokeWidth="2" />
        <rect x="316" y="158" width="64" height="58" rx="4" fill="#FDE68A" stroke="#B45309" strokeWidth="2" />

        {/* 4. 後住（後方家庭起居與天井） */}
        <rect x="400" y="92" width="232" height="124" fill="#FEF3C7" stroke="#78350F" strokeWidth="3" />
        <polygon points="400,92 638,92 622,66 414,66" fill="#7C2D12" stroke="#451A03" strokeWidth="2.5" />
        {/* 天井採光線與起居桌椅意象 */}
        <line x1="418" y1="92" x2="418" y2="216" stroke="#78350F" strokeWidth="2" strokeDasharray="5 4" />
        <rect x="458" y="180" width="54" height="36" rx="4" fill="#A16207" />
        <rect x="536" y="188" width="76" height="28" rx="6" fill="#0F766E" />
      </svg>

      {/* 四個直接對齊於建築構造上的 >= 48x48px 互動點擊按鈕 */}
      <button
        id="btn-anatomy-archway"
        data-testid="soc3-s3-part-archway"
        type="button"
        disabled={locked}
        onClick={() => onSelectPart('archway')}
        className={`touch-target absolute top-3 left-[112px] px-3 py-2 rounded-2xl border-2 font-black text-sm cursor-pointer transition-transform ${
          selectedPart === 'archway' ? activeClass : idleClass
        }`}
      >
        牌樓（立面）
      </button>

      <button
        id="btn-anatomy-arcade"
        data-testid="soc3-s3-part-arcade"
        type="button"
        disabled={locked}
        onClick={() => onSelectPart('arcade')}
        className={`touch-target absolute bottom-11 left-[112px] px-3 py-2 rounded-2xl border-2 font-black text-sm cursor-pointer transition-transform ${
          selectedPart === 'arcade' ? activeClass : idleClass
        }`}
      >
        騎樓（走廊）
      </button>

      <button
        id="btn-anatomy-front_shop"
        data-testid="soc3-s3-part-front_shop"
        type="button"
        disabled={locked}
        onClick={() => onSelectPart('front_shop')}
        className={`touch-target absolute top-[104px] left-[242px] px-4 py-2 rounded-2xl border-2 font-black text-sm cursor-pointer transition-transform ${
          selectedPart === 'front_shop' ? activeClass : idleClass
        }`}
      >
        前店（店面）
      </button>

      <button
        id="btn-anatomy-back_home"
        data-testid="soc3-s3-part-back_home"
        type="button"
        disabled={locked}
        onClick={() => onSelectPart('back_home')}
        className={`touch-target absolute top-[104px] left-[456px] px-4 py-2 rounded-2xl border-2 font-black text-sm cursor-pointer transition-transform ${
          selectedPart === 'back_home' ? activeClass : idleClass
        }`}
      >
        後住（住宅）
      </button>
    </div>
  );
};

// ==================== 4. 關卡 5a：菜鳥導覽員迷思插圖 SVG ====================

export const GuideMythSvg: React.FC<{ mythKind: GuideMythKind }> = ({ mythKind }) => (
  <svg
    viewBox="0 0 220 120"
    className="w-full max-w-[220px] h-[116px] rounded-2xl bg-slate-900 border-2 border-slate-700 shrink-0"
    role="img"
    aria-label="菜鳥導覽員迷思插圖"
  >
    {mythKind === 'arcade_decoration' && (
      <>
        <circle cx="38" cy="28" r="12" fill="#FBBF24" />
        <line x1="72" y1="18" x2="64" y2="34" stroke="#38BDF8" strokeWidth="2.5" />
        <line x1="86" y1="18" x2="78" y2="34" stroke="#38BDF8" strokeWidth="2.5" />
        <rect x="44" y="48" width="132" height="44" rx="4" fill="#9A3412" stroke="#FDBA74" strokeWidth="2" />
        <path d="M 68 92 V 64 A 18 18 0 0 1 104 64 V 92" fill="#FEF3C7" />
        <text x="110" y="110" fill="#FDE68A" fontSize="11.5" fontWeight="900" textAnchor="middle">
          騎樓真的跟天氣無關嗎？
        </text>
      </>
    )}
    {mythKind === 'reduce_incense_ban' && (
      <>
        <path d="M 74 52 L 110 24 L 146 52 Z" fill="#B45309" stroke="#FDE68A" strokeWidth="2" />
        <rect x="82" y="52" width="56" height="36" fill="#9A3412" />
        <circle cx="164" cy="40" r="14" fill="#10B981" />
        <text x="164" y="44" fill="#FFFFFF" fontSize="11" fontWeight="900" textAnchor="middle">
          米
        </text>
        <text x="110" y="108" fill="#6EE7B7" fontSize="11.5" fontWeight="900" textAnchor="middle">
          減香代表不能誠心拜拜？
        </text>
      </>
    )}
    {mythKind === 'decline_bad_food' && (
      <>
        <path d="M 20 62 Q 110 42 200 62" fill="none" stroke="#F59E0B" strokeWidth="6" />
        <rect x="40" y="72" width="46" height="22" rx="4" fill="#475569" />
        <rect x="134" y="72" width="46" height="22" rx="4" fill="#475569" />
        <text x="110" y="34" fill="#FDBA74" fontSize="11" fontWeight="900" textAnchor="middle">
          新公路改道・河港淤積
        </text>
        <text x="110" y="110" fill="#FEF3C7" fontSize="11.5" fontWeight="900" textAnchor="middle">
          沒落全因東西變難吃？
        </text>
      </>
    )}
    {mythKind === 'force_same_religion' && (
      <>
        <circle cx="64" cy="54" r="18" fill="#0F766E" stroke="#5EEAD4" strokeWidth="2" />
        <circle cx="110" cy="54" r="18" fill="#B45309" stroke="#FDE68A" strokeWidth="2" />
        <circle cx="156" cy="54" r="18" fill="#2563EB" stroke="#93C5FD" strokeWidth="2" />
        <text x="110" y="106" fill="#FEF08A" fontSize="11.5" fontWeight="900" textAnchor="middle">
          多元信仰應該互相尊重嗎？
        </text>
      </>
    )}
  </svg>
);

// ==================== 5. 關卡 5c：鎮民滿意度表決儀表 SVG ====================

export interface TownHallMeterSvgProps {
  /** null 表示尚未提交鎮民大會表決 */
  isValid: boolean | null;
  hitTrap?: boolean;
  label?: string;
}

export const TownHallMeterSvg: React.FC<TownHallMeterSvgProps> = ({
  isValid,
  hitTrap = false,
  label,
}) => (
  <svg
    viewBox="0 0 220 90"
    className="w-[220px] h-[90px] rounded-2xl border-2 border-slate-300 overflow-hidden shrink-0"
    role="img"
    aria-label="鎮民大會滿意度儀表"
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
      {label ??
        (isValid === null
          ? '鎮民大會待機中'
          : isValid
            ? '鎮民表決高票通過！'
            : hitTrap
              ? '鎮民反對拆老屋！'
              : '預算或分數未達標')}
    </text>
    <text x="140" y="60" fill="#64748B" fontSize="11" fontWeight="800" textAnchor="middle">
      {isValid === null ? '自己算好再提交表決' : isValid ? '文化與活力雙贏！' : '調整方案再表決一次'}
    </text>
  </svg>
);
