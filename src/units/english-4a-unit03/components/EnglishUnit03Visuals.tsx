import React from 'react';
import {
  ITEM_COLORS,
  type DistanceKind,
  type ItemColorId,
  type MagicEPair,
  type StationeryId,
} from '../../../utils/englishUnit03Engine';

// ==================== 1. 內嵌純文具圖形（供單獨 SVG 或距離圖複用，零 Tooltip） ====================

const StationeryGlyph: React.FC<{ item: StationeryId; colorId: ItemColorId }> = ({
  item,
  colorId,
}) => {
  const c = ITEM_COLORS[colorId];

  if (item === 'book') {
    return (
      <g>
        {/* 精裝書本 */}
        <rect x="16" y="12" width="48" height="56" rx="5" fill={c.fill} stroke={c.dark} strokeWidth="2.8" />
        <rect x="16" y="12" width="10" height="56" rx="3" fill={c.dark} />
        <rect x="30" y="21" width="27" height="14" rx="2.5" fill="#FFFFFF" />
        <line x1="34" y1="26" x2="53" y2="26" stroke={c.dark} strokeWidth="2.2" strokeLinecap="round" />
        <line x1="34" y1="31" x2="48" y2="31" stroke="#64748B" strokeWidth="2" strokeLinecap="round" />
        {/* 右側書頁厚度 */}
        <rect x="61" y="15" width="4" height="50" rx="1.5" fill="#FEF9C3" stroke={c.dark} strokeWidth="1.2" />
        <path d="M51 64 V73 L55 70 L59 73 V64 Z" fill="#FDE047" stroke={c.dark} strokeWidth="1.2" />
      </g>
    );
  }

  if (item === 'eraser') {
    return (
      <g transform="rotate(-14 40 40)">
        {/* 雙色橡皮擦（含紙套） */}
        <rect x="12" y="24" width="56" height="32" rx="7" fill="#FFFFFF" stroke="#334155" strokeWidth="2.6" />
        <rect x="32" y="24" width="36" height="32" rx="5" fill={c.fill} stroke={c.dark} strokeWidth="2.6" />
        <rect x="38" y="33" width="22" height="14" rx="2.5" fill={c.soft} />
        <line x1="42" y1="40" x2="56" y2="40" stroke={c.dark} strokeWidth="2.5" strokeLinecap="round" />
        <rect x="12" y="24" width="21" height="32" rx="6" fill="#F1F5F9" stroke="#334155" strokeWidth="2.4" />
      </g>
    );
  }

  if (item === 'marker') {
    return (
      <g transform="rotate(-32 40 40)">
        {/* 粗彩色筆／麥克筆 */}
        <rect x="12" y="28" width="42" height="24" rx="5" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2.6" />
        <rect x="17" y="33" width="30" height="14" rx="3" fill={c.fill} />
        <rect x="52" y="30" width="12" height="20" rx="2" fill={c.fill} stroke={c.dark} strokeWidth="2.4" />
        {/* 粗圓筆頭 */}
        <path d="M64 33 L73 36 V44 L64 47 Z" fill={c.dark} />
        <rect x="7" y="30" width="7" height="20" rx="2" fill={c.dark} />
      </g>
    );
  }

  if (item === 'pen') {
    return (
      <g transform="rotate(-36 40 40)">
        {/* 細原子筆（含筆夾與金屬筆尖） */}
        <rect x="12" y="33" width="46" height="14" rx="6" fill={c.fill} stroke={c.dark} strokeWidth="2.4" />
        {/* 筆夾 */}
        <path d="M18 33 V27 H38" fill="none" stroke="#CBD5E1" strokeWidth="3" strokeLinecap="round" />
        {/* 按壓頭 */}
        <rect x="6" y="36" width="6" height="8" rx="2" fill="#94A3B8" stroke="#334155" strokeWidth="1.6" />
        {/* 金屬筆尖 */}
        <polygon points="58,33 74,40 58,47" fill="#E2E8F0" stroke="#334155" strokeWidth="2" />
        <circle cx="73" cy="40" r="2" fill={c.dark} />
      </g>
    );
  }

  if (item === 'pencil') {
    return (
      <g transform="rotate(-36 40 40)">
        {/* 經典木頭鉛筆（尾端粉紅橡皮擦＋金屬箍＋尖銳筆芯） */}
        <rect x="8" y="33" width="9" height="14" rx="3" fill="#FDA4AF" stroke="#881337" strokeWidth="2" />
        <rect x="16" y="33" width="7" height="14" fill="#CBD5E1" stroke="#334155" strokeWidth="1.8" />
        <rect x="23" y="33" width="35" height="14" fill={c.fill} stroke={c.dark} strokeWidth="2.2" />
        <line x1="23" y1="38" x2="58" y2="38" stroke={c.dark} strokeWidth="1.4" strokeOpacity="0.45" />
        <line x1="23" y1="42" x2="58" y2="42" stroke={c.dark} strokeWidth="1.4" strokeOpacity="0.45" />
        <polygon points="58,33 74,40 58,47" fill="#FDE68A" stroke="#78350F" strokeWidth="2" />
        <polygon points="68,37.5 74,40 68,42.5" fill="#1E293B" />
      </g>
    );
  }

  // ruler
  return (
    <g transform="rotate(-22 40 40)">
      <rect x="6" y="28" width="68" height="24" rx="4" fill={c.fill} stroke={c.dark} strokeWidth="2.6" />
      <rect x="10" y="30" width="60" height="8" rx="1.5" fill={c.soft} fillOpacity="0.5" />
      {[14, 22, 30, 38, 46, 54, 62, 68].map((lx, idx) => (
        <line
          key={lx}
          x1={lx}
          y1="28"
          x2={lx}
          y2={idx % 2 === 0 ? '40' : '35'}
          stroke={c.dark}
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      ))}
    </g>
  );
};

export const StationerySvg: React.FC<{
  item: StationeryId;
  colorId?: ItemColorId;
  className?: string;
}> = ({ item, colorId = 'blue', className = 'w-20 h-20' }) => (
  <svg
    viewBox="0 0 80 80"
    className={className}
    role="img"
    aria-label="文具插圖"
  >
    <StationeryGlyph item={item} colorId={colorId} />
  </svg>
);

// ==================== 2. 教室近／遠距離示意圖 SVG（嚴禁寫出 this / that 洩題！） ====================

export const ClassroomDistanceSvg: React.FC<{
  item: StationeryId;
  colorId: ItemColorId;
  distance: DistanceKind;
  className?: string;
}> = ({ item, colorId, distance, className = 'w-[310px] max-w-full h-[148px]' }) => {
  return (
    <svg
      viewBox="0 0 320 152"
      className={`${className} rounded-2xl border-2 border-indigo-200 bg-sky-50 overflow-hidden shrink-0`}
      role="img"
      aria-label={distance === 'near' ? '小偵探手上拿著文具（近距離）' : '小偵探手指遠方課桌上的文具（遠距離）'}
    >
      {/* 教室背景牆與地板 */}
      <rect x="0" y="0" width="320" height="106" fill="#EEF2FF" />
      <rect x="0" y="106" width="320" height="46" fill="#E2E8F0" />
      <line x1="0" y1="106" x2="320" y2="106" stroke="#CBD5E1" strokeWidth="2" />
      {/* 淡色黑板背景 */}
      <rect x="92" y="14" width="136" height="44" rx="6" fill="#14532D" fillOpacity="0.22" stroke="#15803D" strokeOpacity="0.3" strokeWidth="2" />

      {distance === 'near' ? (
        <g>
          {/* 頂部中性距離提示膠囊（絕不洩漏英文單字） */}
          <rect x="106" y="7" width="108" height="20" rx="10" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="1.5" />
          <text x="160" y="21" fill="#92400E" fontSize="11" fontWeight="900" textAnchor="middle">
            距離：拿在手上
          </text>

          {/* 小偵探在畫面中央 */}
          <g transform="translate(108, 36)">
            {/* 身體 */}
            <rect x="16" y="46" width="40" height="50" rx="14" fill="#4F46E5" stroke="#1E1B4B" strokeWidth="2.5" />
            {/* 頭 */}
            <circle cx="36" cy="28" r="20" fill="#FDE68A" stroke="#78350F" strokeWidth="2.2" />
            {/* 偵探帽 */}
            <path d="M12 20 Q36 2 60 20 Z" fill="#92400E" stroke="#451A03" strokeWidth="2" />
            <rect x="9" y="18" width="54" height="5" rx="2.5" fill="#78350F" />
            {/* 眼睛與微笑 */}
            <circle cx="30" cy="28" r="2.5" fill="#1E293B" />
            <circle cx="43" cy="28" r="2.5" fill="#1E293B" />
            <path d="M31 36 Q36 41 42 36" fill="none" stroke="#78350F" strokeWidth="2" strokeLinecap="round" />
            {/* 伸出拿物品的手臂 */}
            <path d="M52 60 Q68 58 76 52" fill="none" stroke="#4F46E5" strokeWidth="11" strokeLinecap="round" />
            <circle cx="77" cy="52" r="6" fill="#FDE68A" stroke="#78350F" strokeWidth="1.8" />
          </g>

          {/* 手上緊握的發光文具（近距光環） */}
          <circle cx="200" cy="86" r="32" fill="#FEF08A" fillOpacity="0.65" stroke="#F59E0B" strokeWidth="2.5" strokeDasharray="5 3" />
          <g transform="translate(166, 52) scale(0.85)">
            <StationeryGlyph item={item} colorId={colorId} />
          </g>
        </g>
      ) : (
        <g>
          {/* 頂部中性距離提示膠囊（絕不洩漏英文單字） */}
          <rect x="100" y="7" width="120" height="20" rx="10" fill="#DBEAFE" stroke="#3B82F6" strokeWidth="1.5" />
          <text x="160" y="21" fill="#1E40AF" fontSize="11" fontWeight="900" textAnchor="middle">
            距離：指著遠方桌上
          </text>

          {/* 小偵探在最左側 */}
          <g transform="translate(18, 38)">
            <rect x="12" y="46" width="38" height="48" rx="13" fill="#4F46E5" stroke="#1E1B4B" strokeWidth="2.4" />
            <circle cx="31" cy="28" r="19" fill="#FDE68A" stroke="#78350F" strokeWidth="2.2" />
            <path d="M9 20 Q31 3 53 20 Z" fill="#92400E" stroke="#451A03" strokeWidth="2" />
            <rect x="6" y="18" width="50" height="5" rx="2.5" fill="#78350F" />
            <circle cx="27" cy="28" r="2.3" fill="#1E293B" />
            <circle cx="39" cy="28" r="2.3" fill="#1E293B" />
            <path d="M29 36 Q34 40 40 36" fill="none" stroke="#78350F" strokeWidth="2" strokeLinecap="round" />
            {/* 伸直手指遠方的手臂 */}
            <line x1="48" y1="58" x2="82" y2="54" stroke="#4F46E5" strokeWidth="10" strokeLinecap="round" />
            <circle cx="85" cy="54" r="5.5" fill="#FDE68A" stroke="#78350F" strokeWidth="1.8" />
          </g>

          {/* 長距離虛線視線箭頭 */}
          <line x1="112" y1="90" x2="218" y2="74" stroke="#2563EB" strokeWidth="3.2" strokeDasharray="7 5" strokeLinecap="round" />
          <polygon points="222,73 211,68 213,80" fill="#2563EB" />
          <text x="166" y="71" fill="#1E40AF" fontSize="10" fontWeight="900" textAnchor="middle">
            遠遠的
          </text>

          {/* 遠方右側課桌 */}
          <rect x="224" y="88" width="80" height="12" rx="4" fill="#B45309" stroke="#78350F" strokeWidth="2" />
          <rect x="234" y="100" width="7" height="36" fill="#92400E" />
          <rect x="287" y="100" width="7" height="36" fill="#92400E" />

          {/* 遠方桌上的文具 */}
          <circle cx="264" cy="65" r="26" fill="#FFFFFF" fillOpacity="0.88" stroke="#3B82F6" strokeWidth="2" />
          <g transform="translate(237, 38) scale(0.68)">
            <StationeryGlyph item={item} colorId={colorId} />
          </g>
        </g>
      )}
    </svg>
  );
};

// ==================== 3. 關卡 1 魔法 e 雙模態詞義迷你圖示（不露英文拼字！） ====================

export const MagicEIconSvg: React.FC<{
  icon: MagicEPair['baseIcon'] | MagicEPair['magicIcon'];
  className?: string;
}> = ({ icon, className = 'w-20 h-20' }) => {
  return (
    <svg viewBox="0 0 80 80" className={className} role="img" aria-label="單字詞義插圖">
      <rect x="4" y="4" width="72" height="72" rx="18" fill="#EEF2FF" stroke="#A5B4FC" strokeWidth="2.5" />
      {icon === 'pin' && (
        <g>
          <circle cx="40" cy="24" r="11" fill="#EF4444" stroke="#991B1B" strokeWidth="2.5" />
          <circle cx="36" cy="20" r="3" fill="#FCA5A5" />
          <line x1="40" y1="35" x2="40" y2="64" stroke="#64748B" strokeWidth="4" strokeLinecap="round" />
        </g>
      )}
      {icon === 'pine' && (
        <g>
          <rect x="35" y="54" width="10" height="14" rx="2" fill="#92400E" />
          <polygon points="40,12 22,36 58,36" fill="#15803D" stroke="#14532D" strokeWidth="2" />
          <polygon points="40,26 16,56 64,56" fill="#16A34A" stroke="#14532D" strokeWidth="2" />
        </g>
      )}
      {icon === 'kit' && (
        <g>
          <path d="M30 26 V20 H50 V26" fill="none" stroke="#991B1B" strokeWidth="4" strokeLinecap="round" />
          <rect x="16" y="26" width="48" height="36" rx="6" fill="#DC2626" stroke="#7F1D1D" strokeWidth="2.4" />
          <rect x="36" y="34" width="8" height="20" rx="1.5" fill="#FFFFFF" />
          <rect x="30" y="40" width="20" height="8" rx="1.5" fill="#FFFFFF" />
        </g>
      )}
      {icon === 'kite' && (
        <g>
          <polygon points="40,12 58,34 40,56 22,34" fill="#F59E0B" stroke="#92400E" strokeWidth="2.4" />
          <polygon points="40,12 58,34 40,34" fill="#3B82F6" />
          <polygon points="40,34 40,56 22,34" fill="#EF4444" />
          <path d="M40 56 Q50 64 34 70" fill="none" stroke="#334155" strokeWidth="2.4" strokeLinecap="round" />
        </g>
      )}
      {icon === 'fin' && (
        <g>
          <path d="M12 54 Q26 48 40 54 T68 54 V66 H12 Z" fill="#38BDF8" />
          <path d="M26 53 C30 28 46 20 52 20 C47 32 48 44 54 53 Z" fill="#475569" stroke="#1E293B" strokeWidth="2.4" />
        </g>
      )}
      {icon === 'fine' && (
        <g>
          <circle cx="40" cy="40" r="16" fill="#FACC15" stroke="#B45309" strokeWidth="2.4" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <line
              key={deg}
              x1="40"
              y1="14"
              x2="40"
              y2="20"
              stroke="#D97706"
              strokeWidth="3.5"
              strokeLinecap="round"
              transform={`rotate(${deg} 40 40)`}
            />
          ))}
          <circle cx="35" cy="38" r="2" fill="#78350F" />
          <circle cx="45" cy="38" r="2" fill="#78350F" />
          <path d="M34 45 Q40 50 46 45" fill="none" stroke="#78350F" strokeWidth="2.2" strokeLinecap="round" />
        </g>
      )}
      {icon === 'bit' && (
        <g>
          <polygon points="30,36 48,32 54,48 34,52" fill="#D97706" stroke="#78350F" strokeWidth="2.2" />
          <circle cx="39" cy="40" r="2" fill="#451A03" />
          <circle cx="46" cy="44" r="1.8" fill="#451A03" />
          <circle cx="24" cy="48" r="3" fill="#F59E0B" />
          <circle cx="58" cy="38" r="2.2" fill="#F59E0B" />
        </g>
      )}
      {icon === 'bite' && (
        <g>
          {/* 被咬一口的紅蘋果 */}
          <path d="M40 20 Q44 12 50 14" fill="none" stroke="#15803D" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="38" cy="44" r="20" fill="#EF4444" stroke="#991B1B" strokeWidth="2.4" />
          <circle cx="57" cy="40" r="10" fill="#EEF2FF" />
          <circle cx="54" cy="48" r="7" fill="#EEF2FF" />
        </g>
      )}
      {icon === 'hid' && (
        <g>
          {/* 剛才躲在草叢後的小腳印與問號 */}
          <ellipse cx="40" cy="54" rx="26" ry="14" fill="#16A34A" stroke="#14532D" strokeWidth="2.2" />
          <ellipse cx="26" cy="48" rx="12" ry="10" fill="#22C55E" />
          <ellipse cx="54" cy="48" rx="12" ry="10" fill="#22C55E" />
          <text x="40" y="34" fill="#4F46E5" fontSize="18" fontWeight="900" textAnchor="middle">
            ?
          </text>
        </g>
      )}
      {icon === 'hide' && (
        <g>
          {/* 躲在箱子後偷看的小眼睛 */}
          <rect x="18" y="38" width="44" height="28" rx="5" fill="#D97706" stroke="#78350F" strokeWidth="2.4" />
          <path d="M26 38 A14 14 0 0 1 54 38 Z" fill="#FDE68A" stroke="#78350F" strokeWidth="2.2" />
          <circle cx="34" cy="32" r="2.5" fill="#1E293B" />
          <circle cx="46" cy="32" r="2.5" fill="#1E293B" />
        </g>
      )}
      {icon === 'dim' && (
        <g>
          {/* 微暗小燈泡 */}
          <rect x="10" y="10" width="60" height="60" rx="14" fill="#1E293B" />
          <circle cx="40" cy="36" r="13" fill="#64748B" stroke="#94A3B8" strokeWidth="2" />
          <circle cx="40" cy="36" r="6" fill="#FDE047" fillOpacity="0.45" />
          <rect x="34" y="49" width="12" height="9" rx="2" fill="#94A3B8" />
        </g>
      )}
      {icon === 'dime' && (
        <g>
          {/* 十分銀幣 */}
          <circle cx="40" cy="40" r="22" fill="#CBD5E1" stroke="#475569" strokeWidth="3" />
          <circle cx="40" cy="40" r="17" fill="#E2E8F0" stroke="#64748B" strokeWidth="1.5" strokeDasharray="3 2" />
          <text x="40" y="47" fill="#1E293B" fontSize="18" fontWeight="900" textAnchor="middle">
            10¢
          </text>
        </g>
      )}
    </svg>
  );
};
