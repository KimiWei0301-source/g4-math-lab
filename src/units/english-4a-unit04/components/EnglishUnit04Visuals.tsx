import React from 'react';
import type { ItemColorId, StationeryId } from '../../../utils/englishUnit03Engine';
import type {
  ClassroomSpotId,
  DrillStepId,
  MagicOPair,
  SupplyItemId,
  TreasureItemId,
} from '../../../utils/englishUnit04Engine';
import { StationerySvg } from '../../english-4a-unit03/components/EnglishUnit03Visuals';
import { ENGLISH_STORYBOOK_ASSETS } from '../../english-shared/englishStorybookAssets';

// ==================== 1. 防災裝備 SVG（helmet / flashlight / water，零 Tooltip） ====================

export const SupplyItemSvg: React.FC<{ item: SupplyItemId; className?: string }> = ({
  item,
  className = 'w-14 h-14',
}) => {
  if (item === 'helmet') {
    return (
      <svg viewBox="0 0 64 64" className={className} role="img" aria-label="安全頭盔">
        <path
          d="M12 40 C12 22 21 13 32 13 C43 13 52 22 52 40 Z"
          fill="#FACC15"
          stroke="#78350F"
          strokeWidth="3"
        />
        <rect x="8" y="38" width="48" height="8" rx="4" fill="#F59E0B" stroke="#78350F" strokeWidth="2.5" />
        <rect x="28" y="15" width="8" height="23" rx="2" fill="#FEF08A" />
        <rect x="30" y="21" width="4" height="10" rx="1" fill="#0E7490" />
        <rect x="27" y="24" width="10" height="4" rx="1" fill="#0E7490" />
      </svg>
    );
  }
  if (item === 'flashlight') {
    return (
      <svg viewBox="0 0 64 64" className={className} role="img" aria-label="手電筒">
        <g transform="rotate(-25 32 32)">
          {/* 光束 */}
          <polygon points="48,22 61,13 61,51 48,42" fill="#FEF08A" fillOpacity="0.7" />
          {/* 筒身 */}
          <rect x="10" y="25" width="30" height="14" rx="4" fill="#0E7490" stroke="#083344" strokeWidth="2.6" />
          {/* 開關 */}
          <rect x="24" y="22" width="7" height="4" rx="1.5" fill="#EF4444" />
          {/* 燈頭 */}
          <polygon points="39,24 49,19 49,45 39,40" fill="#F59E0B" stroke="#78350F" strokeWidth="2.4" />
          <rect x="47" y="21" width="4" height="22" rx="1.5" fill="#FEF9C3" />
        </g>
      </svg>
    );
  }
  // water
  return (
    <svg viewBox="0 0 64 64" className={className} role="img" aria-label="飲用水">
      <rect x="26" y="8" width="12" height="7" rx="2" fill="#0284C7" stroke="#0C4A6E" strokeWidth="2.2" />
      <path
        d="M24 15 H40 L44 24 V52 C44 55 41.5 57 38.5 57 H25.5 C22.5 57 20 55 20 52 V24 Z"
        fill="#BAE6FD"
        stroke="#0369A1"
        strokeWidth="2.6"
      />
      <rect x="21" y="30" width="22" height="14" fill="#38BDF8" fillOpacity="0.55" />
      <path d="M32 32 C35 36 36.5 38.2 36.5 40 A4.5 4.5 0 0 1 27.5 40 C27.5 38.2 29 36 32 32 Z" fill="#0369A1" />
    </svg>
  );
};

export const TreasureItemSvg: React.FC<{
  item: TreasureItemId;
  colorId?: ItemColorId;
  className?: string;
}> = ({ item, colorId = 'blue', className = 'w-14 h-14' }) => {
  if (item === 'helmet' || item === 'flashlight' || item === 'water') {
    return <SupplyItemSvg item={item} className={className} />;
  }
  return <StationerySvg item={item as StationeryId} colorId={colorId} className={className} />;
};

// ==================== 2. 關卡 1 魔法 o_e 雙模態迷你圖示（不露英文拼字！） ====================

export const MagicOIconSvg: React.FC<{
  icon: MagicOPair['baseIcon'] | MagicOPair['magicIcon'];
  className?: string;
}> = ({ icon, className = 'w-24 h-24' }) => (
  <svg viewBox="0 0 80 80" className={className} role="img" aria-label="單字詞義插圖">
    <rect x="4" y="4" width="72" height="72" rx="18" fill="#ECFEFF" stroke="#67E8F9" strokeWidth="2.5" />
    {icon === 'not' && (
      <g>
        <circle cx="40" cy="40" r="22" fill="#FEF3C7" stroke="#D97706" strokeWidth="5" />
        <line x1="25" y1="25" x2="55" y2="55" stroke="#D97706" strokeWidth="5.5" strokeLinecap="round" />
      </g>
    )}
    {icon === 'note' && (
      <g>
        <rect x="18" y="16" width="44" height="48" rx="6" fill="#FEF08A" stroke="#A16207" strokeWidth="2.4" />
        <line x1="26" y1="30" x2="54" y2="30" stroke="#A16207" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="26" y1="41" x2="50" y2="41" stroke="#A16207" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="26" y1="52" x2="42" y2="52" stroke="#A16207" strokeWidth="2.5" strokeLinecap="round" />
      </g>
    )}
    {icon === 'hop' && (
      <g>
        {/* 單腳跳弧線與可愛小兔 */}
        <path d="M16 58 Q38 18 62 52" fill="none" stroke="#0891B2" strokeWidth="3" strokeDasharray="5 3" />
        <circle cx="56" cy="42" r="10" fill="#FFFFFF" stroke="#334155" strokeWidth="2.2" />
        <ellipse cx="52" cy="27" rx="3" ry="8" fill="#FFFFFF" stroke="#334155" strokeWidth="2" />
        <ellipse cx="60" cy="27" rx="3" ry="8" fill="#FFFFFF" stroke="#334155" strokeWidth="2" />
        <circle cx="59" cy="41" r="1.8" fill="#1E293B" />
      </g>
    )}
    {icon === 'hope' && (
      <g>
        {/* 許願流星 */}
        <path d="M14 58 L38 38" stroke="#38BDF8" strokeWidth="4" strokeLinecap="round" />
        <path d="M22 62 L40 46" stroke="#A5F3FC" strokeWidth="3" strokeLinecap="round" />
        <path
          d="M46 18 L50 29 L62 29 L52 36 L56 48 L46 41 L36 48 L40 36 L30 29 L42 29 Z"
          fill="#FACC15"
          stroke="#B45309"
          strokeWidth="2.2"
        />
      </g>
    )}
    {icon === 'rod' && (
      <g>
        {/* 釣魚竿 */}
        <path d="M16 62 Q30 28 58 20" fill="none" stroke="#92400E" strokeWidth="4.5" strokeLinecap="round" />
        <line x1="58" y1="20" x2="58" y2="50" stroke="#475569" strokeWidth="1.8" />
        <path d="M58 50 Q58 59 51 57" fill="none" stroke="#0284C7" strokeWidth="2.6" strokeLinecap="round" />
        <circle cx="24" cy="49" r="5" fill="#CBD5E1" stroke="#334155" strokeWidth="1.8" />
      </g>
    )}
    {icon === 'rode' && (
      <g>
        {/* 騎腳踏車 */}
        <circle cx="24" cy="52" r="11" fill="none" stroke="#0E7490" strokeWidth="3.5" />
        <circle cx="56" cy="52" r="11" fill="none" stroke="#0E7490" strokeWidth="3.5" />
        <path d="M24 52 L38 34 H52 L56 52 M38 34 L42 52 H24" fill="none" stroke="#F59E0B" strokeWidth="3" strokeLinejoin="round" />
        <line x1="33" y1="30" x2="43" y2="30" stroke="#1E293B" strokeWidth="3.5" strokeLinecap="round" />
      </g>
    )}
    {icon === 'mop' && (
      <g>
        {/* 拖把 */}
        <line x1="40" y1="12" x2="40" y2="48" stroke="#B45309" strokeWidth="5" strokeLinecap="round" />
        <rect x="27" y="45" width="26" height="7" rx="3" fill="#0284C7" />
        <path d="M22 65 L27 52 H53 L58 65 Z" fill="#CBD5E1" stroke="#475569" strokeWidth="2" />
        <line x1="33" y1="52" x2="31" y2="65" stroke="#64748B" strokeWidth="2" />
        <line x1="40" y1="52" x2="40" y2="65" stroke="#64748B" strokeWidth="2" />
        <line x1="47" y1="52" x2="49" y2="65" stroke="#64748B" strokeWidth="2" />
      </g>
    )}
    {icon === 'mope' && (
      <g>
        {/* 悶悶不樂小臉＋烏雲 */}
        <circle cx="40" cy="46" r="18" fill="#FDE68A" stroke="#92400E" strokeWidth="2.4" />
        <circle cx="34" cy="43" r="2.2" fill="#1E293B" />
        <circle cx="46" cy="43" r="2.2" fill="#1E293B" />
        <path d="M33 55 Q40 49 47 55" fill="none" stroke="#78350F" strokeWidth="2.4" strokeLinecap="round" />
        <ellipse cx="40" cy="21" rx="15" ry="7" fill="#94A3B8" />
      </g>
    )}
    {icon === 'rob' && (
      <g>
        {/* 壞蛋眼罩與錢袋 */}
        <circle cx="40" cy="40" r="20" fill="#FDE68A" stroke="#334155" strokeWidth="2.4" />
        <rect x="21" y="31" width="38" height="12" rx="6" fill="#1E293B" />
        <circle cx="33" cy="37" r="3" fill="#FFFFFF" />
        <circle cx="47" cy="37" r="3" fill="#FFFFFF" />
        <path d="M34 50 H46" stroke="#334155" strokeWidth="2.5" strokeLinecap="round" />
      </g>
    )}
    {icon === 'robe' && (
      <g>
        {/* 浴袍／長袍 */}
        <path
          d="M28 16 L15 29 L22 36 L26 32 V64 H54 V32 L58 36 L65 29 L52 16 L40 28 Z"
          fill="#6366F1"
          stroke="#312E81"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <rect x="26" y="42" width="28" height="5" fill="#FEF08A" />
      </g>
    )}
    {icon === 'cod' && (
      <g>
        {/* 鱈魚 */}
        <ellipse cx="42" cy="40" rx="22" ry="12" fill="#38BDF8" stroke="#0369A1" strokeWidth="2.4" />
        <polygon points="21,40 11,30 11,50" fill="#0284C7" stroke="#0369A1" strokeWidth="2" />
        <circle cx="53" cy="37" r="2.6" fill="#082F49" />
        <path d="M44 35 Q40 40 44 45" fill="none" stroke="#E0F2FE" strokeWidth="2.2" />
      </g>
    )}
    {icon === 'code' && (
      <g>
        {/* 密碼鎖 */}
        <path d="M29 34 V24 A11 11 0 0 1 51 24 V34" fill="none" stroke="#475569" strokeWidth="5" />
        <rect x="20" y="34" width="40" height="30" rx="7" fill="#0E7490" stroke="#083344" strokeWidth="2.4" />
        <rect x="27" y="43" width="26" height="12" rx="3" fill="#FEF08A" />
        <circle cx="33" cy="49" r="2.2" fill="#083344" />
        <circle cx="40" cy="49" r="2.2" fill="#083344" />
        <circle cx="47" cy="49" r="2.2" fill="#083344" />
      </g>
    )}
  </svg>
);

// ==================== 3. 關卡 2 & 5(b)：方位近景特寫 SVG（答錯才發光標示接觸面！） ====================

export const SpatialCloseupSvg: React.FC<{
  spotId: ClassroomSpotId;
  item: TreasureItemId;
  colorId?: ItemColorId;
  /** 預設 false；僅於答錯介系詞時亮起金色接觸面／箱內／底部空間提醒 */
  showContactGlow?: boolean;
  className?: string;
}> = ({
  spotId,
  item,
  colorId = 'red',
  showContactGlow = false,
  className = 'w-[220px] h-[165px]',
}) => {
  // 以絕對定位搭配清晰家具 SVG，確保任何文具／裝備都精準置於 in / on / under
  const itemPosClass: Record<ClassroomSpotId, string> = {
    in_box: 'top-[20%] left-1/2 -translate-x-1/2 w-[26%] h-[34%] z-10',
    on_box: 'top-[6%] left-1/2 -translate-x-1/2 w-[26%] h-[34%] z-30',
    on_chair: 'top-[22%] left-1/2 -translate-x-1/2 w-[25%] h-[32%] z-20',
    under_chair: 'bottom-[12%] left-1/2 -translate-x-1/2 w-[23%] h-[29%] z-20',
    on_desk: 'top-[10%] left-1/2 -translate-x-1/2 w-[25%] h-[32%] z-20',
    under_desk: 'bottom-[12%] left-1/2 -translate-x-1/2 w-[25%] h-[32%] z-20',
  };

  return (
    <div
      className={`relative rounded-2xl border-2 border-cyan-200 bg-gradient-to-b from-sky-50 to-slate-100 overflow-hidden shrink-0 ${className}`}
    >
      {/* 底層家具與背景 */}
      <svg viewBox="0 0 220 165" className="w-full h-full block" aria-hidden="true">
        {/* 地板 */}
        <rect x="0" y="132" width="220" height="33" fill="#E2E8F0" />
        <line x1="0" y1="132" x2="220" y2="132" stroke="#CBD5E1" strokeWidth="2" />

        {/* BOX（置物箱） */}
        {(spotId === 'in_box' || spotId === 'on_box') && (
          <g>
            {/* 箱子背面內牆 */}
            <polygon
              points="54,70 68,52 152,52 166,70"
              fill={showContactGlow && spotId === 'in_box' ? '#FDE047' : '#92400E'}
              stroke="#451A03"
              strokeWidth="2.5"
            />
            {spotId === 'on_box' && (
              <>
                <rect x="52" y="64" width="116" height="12" rx="3" fill="#D97706" stroke="#78350F" strokeWidth="2.4" />
                {showContactGlow && (
                  <rect
                    data-testid="eng4-contact-glow"
                    x="50"
                    y="60"
                    width="120"
                    height="9"
                    rx="4"
                    fill="#FACC15"
                    stroke="#B45309"
                    strokeWidth="2"
                  />
                )}
              </>
            )}
            {spotId === 'in_box' && showContactGlow && (
              <ellipse
                data-testid="eng4-contact-glow"
                cx="110"
                cy="68"
                rx="46"
                ry="12"
                fill="#FACC15"
                fillOpacity="0.85"
                stroke="#B45309"
                strokeWidth="2.5"
              />
            )}
          </g>
        )}

        {/* CHAIR（椅子） */}
        {(spotId === 'on_chair' || spotId === 'under_chair') && (
          <g>
            {/* 椅背 */}
            <rect x="66" y="24" width="10" height="62" rx="3" fill="#B45309" stroke="#78350F" strokeWidth="2" />
            <rect x="144" y="24" width="10" height="62" rx="3" fill="#B45309" stroke="#78350F" strokeWidth="2" />
            <rect x="64" y="28" width="92" height="20" rx="5" fill="#D97706" stroke="#78350F" strokeWidth="2.4" />
            {/* 椅腳 */}
            <rect x="66" y="92" width="10" height="46" rx="2" fill="#92400E" stroke="#451A03" strokeWidth="1.8" />
            <rect x="144" y="92" width="10" height="46" rx="2" fill="#92400E" stroke="#451A03" strokeWidth="1.8" />
            {/* 椅面 */}
            <rect x="58" y="82" width="104" height="13" rx="4" fill="#F59E0B" stroke="#78350F" strokeWidth="2.4" />
            {showContactGlow && spotId === 'on_chair' && (
              <rect
                data-testid="eng4-contact-glow"
                x="56"
                y="78"
                width="108"
                height="9"
                rx="4"
                fill="#FACC15"
                stroke="#B45309"
                strokeWidth="2"
              />
            )}
            {showContactGlow && spotId === 'under_chair' && (
              <rect
                data-testid="eng4-contact-glow"
                x="78"
                y="97"
                width="64"
                height="40"
                rx="8"
                fill="#FACC15"
                fillOpacity="0.45"
                stroke="#D97706"
                strokeWidth="2.5"
                strokeDasharray="5 3"
              />
            )}
          </g>
        )}

        {/* DESK（課桌） */}
        {(spotId === 'on_desk' || spotId === 'under_desk') && (
          <g>
            {/* 桌腳 */}
            <rect x="38" y="78" width="12" height="62" rx="2" fill="#475569" stroke="#1E293B" strokeWidth="2" />
            <rect x="170" y="78" width="12" height="62" rx="2" fill="#475569" stroke="#1E293B" strokeWidth="2" />
            {/* 抽屜層 */}
            <rect x="46" y="76" width="128" height="16" rx="2" fill="#92400E" stroke="#451A03" strokeWidth="2" />
            {/* 桌面 */}
            <rect x="28" y="64" width="164" height="14" rx="4" fill="#D97706" stroke="#78350F" strokeWidth="2.4" />
            {showContactGlow && spotId === 'on_desk' && (
              <rect
                data-testid="eng4-contact-glow"
                x="26"
                y="60"
                width="168"
                height="9"
                rx="4"
                fill="#FACC15"
                stroke="#B45309"
                strokeWidth="2"
              />
            )}
            {showContactGlow && spotId === 'under_desk' && (
              <rect
                data-testid="eng4-contact-glow"
                x="56"
                y="95"
                width="108"
                height="45"
                rx="10"
                fill="#FACC15"
                fillOpacity="0.45"
                stroke="#D97706"
                strokeWidth="2.5"
                strokeDasharray="5 3"
              />
            )}
          </g>
        )}
      </svg>

      {/* 中層：物品本身 */}
      <div className={`absolute pointer-events-none flex items-center justify-center ${itemPosClass[spotId]}`}>
        <TreasureItemSvg item={item} colorId={colorId} className="w-full h-full drop-shadow-xs" />
      </div>

      {/* 前層：置物箱正面外牆（讓 in_box 呈現「真的裝在箱子裡面」的遮擋層次！） */}
      {(spotId === 'in_box' || spotId === 'on_box') && (
        <svg
          viewBox="0 0 220 165"
          className="w-full h-full absolute inset-0 pointer-events-none z-20"
          aria-hidden="true"
        >
          <rect
            x="54"
            y={spotId === 'in_box' ? 76 : 74}
            width="112"
            height={spotId === 'in_box' ? 62 : 64}
            rx="4"
            fill="#F59E0B"
            stroke="#78350F"
            strokeWidth="2.6"
          />
          <rect x="88" y="96" width="44" height="10" rx="5" fill="#78350F" />
          <rect x="54" y={spotId === 'in_box' ? 76 : 74} width="112" height="7" fill="#FDE68A" fillOpacity="0.45" />
        </svg>
      )}
    </div>
  );
};

// ==================== 4. 關卡 4：地震防災三步驟姿勢 SVG ====================

export const DrillPoseSvg: React.FC<{ step: DrillStepId; className?: string }> = ({
  step,
  className = 'w-20 h-20',
}) => (
  <svg viewBox="0 0 80 80" className={className} role="img" aria-label="地震防災姿勢圖">
    <rect x="4" y="4" width="72" height="72" rx="16" fill="#ECFEFF" stroke="#22D3EE" strokeWidth="2.4" />
    <line x1="10" y1="64" x2="70" y2="64" stroke="#64748B" strokeWidth="3" strokeLinecap="round" />
    {step === 'drop' && (
      <g>
        {/* 向下箭頭＋低姿跪趴 */}
        <path d="M40 12 V26 M34 20 L40 26 L46 20" fill="none" stroke="#D97706" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="52" cy="40" r="8" fill="#FDE68A" stroke="#78350F" strokeWidth="2" />
        <rect x="26" y="42" width="24" height="12" rx="6" fill="#0E7490" />
        <line x1="28" y1="54" x2="22" y2="63" stroke="#1E293B" strokeWidth="5" strokeLinecap="round" />
        <line x1="46" y1="53" x2="54" y2="63" stroke="#0E7490" strokeWidth="4.5" strokeLinecap="round" />
      </g>
    )}
    {step === 'cover' && (
      <g>
        {/* 堅固課桌下護頭頸 */}
        <rect x="14" y="28" width="52" height="7" rx="2.5" fill="#D97706" stroke="#78350F" strokeWidth="2" />
        <rect x="18" y="35" width="6" height="29" fill="#475569" />
        <rect x="56" y="35" width="6" height="29" fill="#475569" />
        <circle cx="44" cy="47" r="7.5" fill="#FDE68A" stroke="#78350F" strokeWidth="2" />
        <path d="M36 42 Q44 37 51 43" fill="none" stroke="#FACC15" strokeWidth="4" strokeLinecap="round" />
        <rect x="28" y="50" width="20" height="11" rx="5" fill="#0E7490" />
      </g>
    )}
    {step === 'hold_on' && (
      <g>
        {/* 雙手緊抓桌腳 */}
        <rect x="14" y="26" width="52" height="7" rx="2.5" fill="#D97706" stroke="#78350F" strokeWidth="2" />
        <rect x="18" y="33" width="6" height="31" fill="#475569" />
        <rect x="56" y="33" width="6" height="31" fill="#475569" />
        <circle cx="38" cy="46" r="7" fill="#FDE68A" stroke="#78350F" strokeWidth="2" />
        <rect x="30" y="50" width="18" height="11" rx="5" fill="#059669" />
        {/* 抓牢右側桌腳的手＋強調圓環 */}
        <line x1="46" y1="51" x2="57" y2="48" stroke="#059669" strokeWidth="4.5" strokeLinecap="round" />
        <circle cx="58" cy="48" r="5" fill="#FACC15" fillOpacity="0.6" stroke="#B45309" strokeWidth="2" />
      </g>
    )}
  </svg>
);

// ==================== 5. 共用 6 格位互動教室場景圖（>= 48x48px 熱區，零 Tooltip） ====================

export interface InteractiveClassroomMapProps {
  idPrefix: string;
  /** 模式：display（純看圖）、pick（關卡 3 尋寶熱區點選）、deploy（關卡 5c 放置 3 件防災物資） */
  mode: 'display' | 'pick' | 'deploy';
  /** display 模式或揭曉後要顯示的單一寶物 */
  revealedItem?: { spotId: ClassroomSpotId; item: TreasureItemId; colorId: ItemColorId } | null;
  /** pick 模式已選取之熱區 */
  selectedSpotId?: ClassroomSpotId | null;
  /** deploy 模式各格位已放置之物資 */
  deployedBySpot?: Partial<Record<ClassroomSpotId, SupplyItemId>>;
  /** 是否在格位上顯示英文標籤（關卡 3 尋寶時隱藏英文以防破梗，只顯示中性中文／圖示！） */
  showEnglishLabels?: boolean;
  disabled?: boolean;
  onClickSpot?: (spotId: ClassroomSpotId) => void;
}

const SPOT_LABEL_ZH: Record<ClassroomSpotId, string> = {
  on_box: '箱子上',
  in_box: '箱子裡',
  on_chair: '椅子上',
  under_chair: '椅子下',
  on_desk: '課桌上',
  under_desk: '課桌下',
};

const SPOT_LABEL_EN: Record<ClassroomSpotId, string> = {
  on_box: 'on the box',
  in_box: 'in the box',
  on_chair: 'on the chair',
  under_chair: 'under the chair',
  on_desk: 'on the desk',
  under_desk: 'under the desk',
};

const COLUMNS: { titleZh: string; top: ClassroomSpotId; bottom: ClassroomSpotId }[] = [
  { titleZh: '置物箱（box）', top: 'on_box', bottom: 'in_box' },
  { titleZh: '椅子（chair）', top: 'on_chair', bottom: 'under_chair' },
  { titleZh: '課桌（desk）', top: 'on_desk', bottom: 'under_desk' },
];

export const InteractiveClassroomMap: React.FC<InteractiveClassroomMapProps> = ({
  idPrefix,
  mode,
  revealedItem = null,
  selectedSpotId = null,
  deployedBySpot = {},
  showEnglishLabels = false,
  disabled = false,
  onClickSpot,
}) => {
  const renderSlot = (spotId: ClassroomSpotId) => {
    const isSel = selectedSpotId === spotId;
    const isRevealedHere = revealedItem?.spotId === spotId;
    const deployedItem = deployedBySpot[spotId];

    if (mode === 'display') {
      return (
        <div
          key={spotId}
          data-testid={`${idPrefix}-spot-${spotId}`}
          className={`h-[64px] rounded-2xl border-2 flex items-center justify-center gap-1.5 px-2 ${
            isRevealedHere
              ? 'bg-amber-100/95 border-amber-500 shadow-sm'
              : 'bg-white/45 border-dashed border-slate-300/80'
          }`}
        >
          {isRevealedHere ? (
            <TreasureItemSvg
              item={revealedItem.item}
              colorId={revealedItem.colorId}
              className="w-12 h-12"
            />
          ) : (
            <span className="text-[11px] font-bold text-slate-400">{SPOT_LABEL_ZH[spotId]}</span>
          )}
        </div>
      );
    }

    return (
      <button
        key={spotId}
        id={`${idPrefix}-spot-${spotId}`}
        data-testid={`${idPrefix}-spot-${spotId}`}
        type="button"
        disabled={disabled}
        onClick={() => onClickSpot?.(spotId)}
        className={`pit-btn touch-target w-full min-h-[60px] rounded-2xl border-2 px-2 py-1 flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
          isRevealedHere
            ? 'bg-emerald-100 border-emerald-600 ring-2 ring-emerald-300'
            : deployedItem
              ? 'bg-amber-50 border-amber-500 shadow-[0_2px_0_#b45309]'
              : isSel
                ? 'bg-cyan-600 text-white border-cyan-900 ring-2 ring-cyan-300 shadow-[0_3px_0_#164e63]'
                : 'bg-white/90 hover:bg-cyan-50 border-cyan-400/80 text-slate-800 border-dashed'
        }`}
      >
        {isRevealedHere ? (
          <TreasureItemSvg
            item={revealedItem.item}
            colorId={revealedItem.colorId}
            className="w-11 h-11 shrink-0"
          />
        ) : deployedItem ? (
          <>
            <SupplyItemSvg item={deployedItem} className="w-10 h-10 shrink-0" />
            <div className="text-left leading-tight">
              <div className="text-xs font-black text-slate-900">{deployedItem}</div>
              <div className="text-[10px] font-bold text-amber-800">{SPOT_LABEL_ZH[spotId]}</div>
            </div>
          </>
        ) : (
          <div className="text-center leading-tight">
            <div className={`text-xs font-black ${isSel ? 'text-white' : 'text-slate-800'}`}>
              {mode === 'pick' ? `點這裡・${SPOT_LABEL_ZH[spotId]}` : SPOT_LABEL_ZH[spotId]}
            </div>
            {showEnglishLabels && (
              <div className={`text-[10px] font-mono font-bold ${isSel ? 'text-cyan-100' : 'text-slate-500'}`}>
                {SPOT_LABEL_EN[spotId]}
              </div>
            )}
          </div>
        )}
      </button>
    );
  };

  return (
    <div
      data-testid={`${idPrefix}-map`}
      className="relative overflow-hidden w-full rounded-3xl border-2 border-cyan-300 bg-amber-50 p-3 shadow-inner"
    >
      <img
        src={ENGLISH_STORYBOOK_ASSETS.u4ClassroomMap}
        alt="教室置物箱、椅子與課桌立體方位水彩繪本底圖"
        draggable={false}
        className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover object-center opacity-70"
      />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-amber-50/32" />
      <div className="relative z-10 grid grid-cols-3 gap-2.5">
        {COLUMNS.map((col, idx) => (
          <div
            key={col.titleZh}
            className="rounded-2xl bg-white/78 backdrop-blur-xs border-2 border-slate-300/90 p-2 flex flex-col gap-1.5 shadow-2xs"
          >
            {/* 上方熱區（on_box / on_chair / on_desk） */}
            {renderSlot(col.top)}

            {/* 清晰家具實體橫條 SVG */}
            <svg viewBox="0 0 140 34" className="w-full h-[30px] block" aria-hidden="true">
              {idx === 0 ? (
                <g>
                  <polygon points="18,10 30,3 110,3 122,10" fill="#B45309" stroke="#78350F" strokeWidth="1.5" />
                  <rect x="18" y="10" width="104" height="22" rx="3" fill="#F59E0B" stroke="#78350F" strokeWidth="2" />
                  <text x="70" y="25" fill="#451A03" fontSize="11" fontWeight="900" textAnchor="middle">
                    置物箱
                  </text>
                </g>
              ) : idx === 1 ? (
                <g>
                  <rect x="24" y="2" width="10" height="30" rx="2" fill="#92400E" />
                  <rect x="106" y="2" width="10" height="30" rx="2" fill="#92400E" />
                  <rect x="18" y="10" width="104" height="14" rx="4" fill="#D97706" stroke="#78350F" strokeWidth="2" />
                  <text x="70" y="21" fill="#FFFFFF" fontSize="10" fontWeight="900" textAnchor="middle">
                    椅面
                  </text>
                </g>
              ) : (
                <g>
                  <rect x="14" y="14" width="10" height="20" fill="#475569" />
                  <rect x="116" y="14" width="10" height="20" fill="#475569" />
                  <rect x="6" y="6" width="128" height="14" rx="3" fill="#B45309" stroke="#451A03" strokeWidth="2" />
                  <text x="70" y="17" fill="#FEF3C7" fontSize="10" fontWeight="900" textAnchor="middle">
                    課桌面
                  </text>
                </g>
              )}
            </svg>

            {/* 下方／內部熱區（in_box / under_chair / under_desk） */}
            {renderSlot(col.bottom)}
          </div>
        ))}
      </div>
    </div>
  );
};
