import React, { useId } from 'react';
import { AudioWaveform, Compass, Home, Lock, Search, Sparkles } from 'lucide-react';
import type { StageMeta } from '../../types/unit';
import {
  CORE_ROOM_MAP,
  type CharacterAvatarKind,
  type CoreRoomId,
  type Stage1Mode,
  type ThVoicing,
} from './english4bU1Engine';

/* ============================================================================
 * 1. 單元原創 SVG 標章（HomePage 雙欄大卡右上角）與 5 枚榮譽徽章櫃
 *    嚴格規範：所有 <defs> id 使用 useId().replace(/:/g, '')，零 <title>、零 title=、零 data-tooltip
 * ========================================================================== */

export const English4bU1EmblemSvg: React.FC<{ className?: string }> = ({
  className = 'w-12 h-12',
}) => {
  const uid = useId().replace(/:/g, '');
  const bgId = `eng4b-u1-emb-bg-${uid}`;
  const roofId = `eng4b-u1-emb-roof-${uid}`;
  const lensId = `eng4b-u1-emb-lens-${uid}`;

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={bgId} x1="4" y1="4" x2="60" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1E1B4B" />
          <stop offset="55%" stopColor="#3730A3" />
          <stop offset="100%" stopColor="#4F46E5" />
        </linearGradient>
        <linearGradient id={roofId} x1="12" y1="14" x2="48" y2="26" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FB923C" />
          <stop offset="100%" stopColor="#EA580C" />
        </linearGradient>
        <linearGradient id={lensId} x1="34" y1="30" x2="50" y2="46" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#EEF2FF" />
          <stop offset="100%" stopColor="#C7D2FE" />
        </linearGradient>
      </defs>

      <rect
        x="4"
        y="4"
        width="56"
        height="56"
        rx="15"
        fill={`url(#${bgId})`}
        stroke="#A5B4FC"
        strokeWidth="2.5"
      />
      {/* 剖面偵探屋橘紅屋頂與六格空間輪廓 */}
      <polygon
        points="11,25 31,11 51,25"
        fill={`url(#${roofId})`}
        stroke="#FFEDD5"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <rect
        x="14"
        y="25"
        width="34"
        height="24"
        rx="3"
        fill="#FEFCE8"
        stroke="#FDE68A"
        strokeWidth="1.6"
      />
      <line x1="14" y1="36" x2="48" y2="36" stroke="#D97706" strokeWidth="1.4" />
      <line x1="31" y1="25" x2="31" y2="49" stroke="#D97706" strokeWidth="1.4" />
      {/* 室內小窗與床／沙發簡影 */}
      <rect x="17" y="28" width="10" height="5" rx="1.5" fill="#818CF8" />
      <rect x="34" y="28" width="10" height="5" rx="1.5" fill="#38BDF8" />
      <rect x="17" y="39" width="10" height="6" rx="1.5" fill="#F59E0B" />
      {/* 偵探放大鏡 */}
      <circle
        cx="42"
        cy="40"
        r="9.5"
        fill={`url(#${lensId})`}
        stroke="#FBBF24"
        strokeWidth="2.8"
      />
      <line
        x1="49"
        y1="47"
        x2="55"
        y2="53"
        stroke="#FBBF24"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <path
        d="M42 35 L43.4 38.2 L46.8 38.6 L44.1 40.8 L44.9 44.2 L42 42.4 L39.1 44.2 L39.9 40.8 L37.2 38.6 L40.6 38.2 Z"
        fill="#4F46E5"
      />
      {/* 星狐閃星 */}
      <path
        d="M52 12 L53.4 15.2 L56.6 16.4 L53.4 17.6 L52 20.8 L50.6 17.6 L47.4 16.4 L50.6 15.2 Z"
        fill="#FDE047"
      />
    </svg>
  );
};

const English4bU1BadgeGraphic: React.FC<{ stageNumber: number; accentColor: string }> = ({
  stageNumber,
  accentColor,
}) => {
  const uid = useId().replace(/:/g, '');
  const cupId = `eng4b-u1-cup-${uid}`;
  const cardBgId = `eng4b-u1-badge-bg-${uid}`;

  if (stageNumber === 5) {
    return (
      <svg viewBox="0 0 48 48" className="w-10 h-10 shrink-0" aria-hidden="true">
        <defs>
          <linearGradient id={cupId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FDE047" />
            <stop offset="100%" stopColor="#D97706" />
          </linearGradient>
        </defs>
        <circle cx="24" cy="24" r="21" fill="#EEF2FF" stroke="#4F46E5" strokeWidth="2.5" />
        <path
          d="M15 13H33V22.5C33 27.2 29 30.5 24 30.5C19 30.5 15 27.2 15 22.5V13Z"
          fill={`url(#${cupId})`}
          stroke="#312E81"
          strokeWidth="2"
        />
        <path d="M15 16H11C11 20 12.6 22.5 15 23" stroke="#312E81" strokeWidth="2" fill="none" />
        <path d="M33 16H37C37 20 35.4 22.5 33 23" stroke="#312E81" strokeWidth="2" fill="none" />
        <path d="M24 30.5V35.5M17 35.5H31" stroke="#312E81" strokeWidth="2.5" strokeLinecap="round" />
        <polygon points="24,16 25.8,20.2 30.2,20.6 26.8,23.4 27.8,27.8 24,25.5 20.2,27.8 21.2,23.4 17.8,20.6 22.2,20.2" fill="#312E81" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 48 48" className="w-10 h-10 shrink-0" aria-hidden="true">
      <defs>
        <linearGradient id={cardBgId} x1="8" y1="8" x2="40" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1E1B4B" />
          <stop offset="100%" stopColor="#312E81" />
        </linearGradient>
      </defs>
      <rect
        x="4"
        y="4"
        width="40"
        height="40"
        rx="12"
        fill={accentColor}
        fillOpacity="0.16"
        stroke={accentColor}
        strokeWidth="2.5"
      />
      <rect
        x="9"
        y="9"
        width="30"
        height="30"
        rx="8"
        fill={`url(#${cardBgId})`}
        stroke={accentColor}
        strokeWidth="2"
      />
      {stageNumber === 1 && (
        <>
          <polygon points="14,22 24,14 34,22" fill="#FB923C" />
          <rect x="16" y="22" width="16" height="11" rx="1.5" fill="#FEF3C7" />
          <line x1="24" y1="22" x2="24" y2="33" stroke="#D97706" strokeWidth="1.5" />
          <line x1="16" y1="27.5" x2="32" y2="27.5" stroke="#D97706" strokeWidth="1.5" />
        </>
      )}
      {stageNumber === 2 && (
        <>
          <circle cx="24" cy="24" r="9" stroke="#38BDF8" strokeWidth="2.2" fill="none" />
          <circle cx="24" cy="24" r="4" fill="#FDE047" />
          <line x1="24" y1="12" x2="24" y2="17" stroke="#BAE6FD" strokeWidth="2" strokeLinecap="round" />
          <line x1="24" y1="31" x2="24" y2="36" stroke="#BAE6FD" strokeWidth="2" strokeLinecap="round" />
        </>
      )}
      {stageNumber === 3 && (
        <>
          <text x="24" y="24" textAnchor="middle" fill="#FDE047" fontSize="11" fontWeight="900">
            th
          </text>
          <path d="M14 30 Q19 25 24 30 T34 30" stroke="#C4B5FD" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        </>
      )}
      {stageNumber === 4 && (
        <>
          <rect x="13" y="16" width="9" height="6" rx="1.5" fill="#5EEAD4" />
          <rect x="25" y="16" width="10" height="6" rx="1.5" fill="#FDE047" />
          <rect x="15" y="26" width="18" height="6" rx="1.5" fill="#A5B4FC" />
        </>
      )}
    </svg>
  );
};

export interface English4bU1BadgesProps {
  stages: StageMeta[];
  unlockedMap: Record<string, boolean>;
}

/**
 * 康軒四下英語 U1 5 枚原創 SVG 榮譽徽章櫃（精簡單列五格，與 Social4bU1Badges 同高）
 */
export const English4bU1Badges: React.FC<English4bU1BadgesProps> = ({ stages, unlockedMap }) => {
  const unlockedCount = stages.filter((s) => unlockedMap[s.id]).length;

  return (
    <section
      aria-label="小小偵探屋榮譽徽章櫃"
      className="bg-white rounded-2xl border-2 border-indigo-200 px-4 py-2.5 space-y-2"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Search className="w-5 h-5 text-indigo-700" />
          <h3 className="text-sm font-black text-slate-900">星狐小小偵探屋榮譽徽章櫃</h3>
        </div>
        <span className="text-xs font-black bg-indigo-950 text-amber-300 px-3 py-0.5 rounded-full tabular-nums-mono">
          已解鎖 {unlockedCount} ∕ {stages.length}
        </span>
      </div>

      <div className="grid grid-cols-5 gap-2">
        {stages.map((stage) => {
          const unlocked = Boolean(unlockedMap[stage.id]);
          return (
            <div
              key={stage.badge.id}
              data-testid={`g4s2-eng-u1-badge-slot-${stage.id}`}
              data-unlocked={unlocked ? 'true' : 'false'}
              className={`rounded-xl border-2 px-2.5 py-2 flex items-center gap-2 transition-all ${
                unlocked
                  ? 'bg-indigo-50/85 border-indigo-400 shadow-xs'
                  : 'bg-slate-50 border-slate-200 opacity-75'
              }`}
            >
              {unlocked ? (
                <English4bU1BadgeGraphic
                  stageNumber={stage.stageNumber}
                  accentColor={stage.badge.accentColor}
                />
              ) : (
                <div className="w-10 h-10 rounded-xl bg-slate-200 flex items-center justify-center text-slate-500 shrink-0">
                  <Lock className="w-5 h-5" />
                </div>
              )}

              <div className="min-w-0">
                <div className="text-xs font-black text-slate-900 truncate">
                  {unlocked ? stage.badge.name : `關卡 ${stage.stageNumber} 榮譽章`}
                </div>
                <div className="text-[11px] font-bold text-slate-500 truncate">
                  {unlocked ? stage.badge.subtitle : `通過關卡 ${stage.stageNumber} 解鎖`}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

/* ============================================================================
 * 2. 共用原創角色頭像與房間家具迷你插圖（無任何文字破梗）
 * ========================================================================== */

const AvatarGlyph: React.FC<{ kind: CharacterAvatarKind; cx: number; cy: number }> = ({
  kind,
  cx,
  cy,
}) => {
  if (kind === 'cat') {
    return (
      <g transform={`translate(${cx}, ${cy})`}>
        <circle cx="0" cy="0" r="28" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="2.5" />
        <polygon points="-16,-8 -12,-22 -3,-13" fill="#FB923C" stroke="#9A3412" strokeWidth="1.6" />
        <polygon points="16,-8 12,-22 3,-13" fill="#FB923C" stroke="#9A3412" strokeWidth="1.6" />
        <circle cx="0" cy="3" r="15" fill="#FDBA74" stroke="#9A3412" strokeWidth="1.8" />
        <circle cx="-5.5" cy="1" r="2.2" fill="#1E293B" />
        <circle cx="5.5" cy="1" r="2.2" fill="#1E293B" />
        <polygon points="0,5 -2.5,8 2.5,8" fill="#EA580C" />
        <path d="M-14 5 H-7 M7 5 H14" stroke="#7C2D12" strokeWidth="1.4" strokeLinecap="round" />
      </g>
    );
  }
  if (kind === 'book') {
    return (
      <g transform={`translate(${cx}, ${cy})`}>
        <circle cx="0" cy="0" r="28" fill="#E0E7FF" stroke="#4F46E5" strokeWidth="2.5" />
        <rect x="-15" y="-14" width="30" height="28" rx="4" fill="#4F46E5" stroke="#1E1B4B" strokeWidth="2" />
        <rect x="-10" y="-10" width="21" height="20" rx="2" fill="#EEF2FF" />
        <line x1="-6" y1="-4" x2="7" y2="-4" stroke="#4F46E5" strokeWidth="2.2" strokeLinecap="round" />
        <line x1="-6" y1="2" x2="5" y2="2" stroke="#818CF8" strokeWidth="2.2" strokeLinecap="round" />
        <line x1="-6" y1="7" x2="3" y2="7" stroke="#818CF8" strokeWidth="2" strokeLinecap="round" />
      </g>
    );
  }
  if (kind === 'you') {
    // 戴偵探帽的星狐小偵探徽章頭像
    return (
      <g transform={`translate(${cx}, ${cy})`}>
        <circle cx="0" cy="0" r="28" fill="#EEF2FF" stroke="#4F46E5" strokeWidth="2.5" />
        <ellipse cx="0" cy="-12" rx="16" ry="5" fill="#B45309" stroke="#78350F" strokeWidth="1.6" />
        <path d="M-12,-12 C-12,-23 12,-23 12,-12 Z" fill="#D97706" stroke="#78350F" strokeWidth="1.6" />
        <circle cx="0" cy="4" r="14" fill="#FDE68A" stroke="#92400E" strokeWidth="1.6" />
        <circle cx="-4.8" cy="2" r="2" fill="#1E293B" />
        <circle cx="4.8" cy="2" r="2" fill="#1E293B" />
        <path d="M-4 9 Q0 13 4 9" stroke="#9A3412" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      </g>
    );
  }

  const palette: Record<
    Exclude<CharacterAvatarKind, 'cat' | 'book' | 'you'>,
    { bg: string; ring: string; hair: string; shirt: string; isFemale: boolean; glasses?: boolean }
  > = {
    mom: { bg: '#FCE7F3', ring: '#DB2777', hair: '#451A03', shirt: '#EC4899', isFemale: true },
    girl: { bg: '#FCE7F3', ring: '#E11D48', hair: '#57270A', shirt: '#F43F5E', isFemale: true },
    grandma: { bg: '#F3E8FF', ring: '#9333EA', hair: '#CBD5E1', shirt: '#A855F7', isFemale: true, glasses: true },
    dad: { bg: '#DBEAFE', ring: '#2563EB', hair: '#1E293B', shirt: '#2563EB', isFemale: false },
    boy: { bg: '#E0F2FE', ring: '#0284C7', hair: '#334155', shirt: '#0EA5E9', isFemale: false },
    grandpa: { bg: '#CCFBF1', ring: '#0D9488', hair: '#CBD5E1', shirt: '#0F766E', isFemale: false, glasses: true },
  };
  const p = palette[kind];

  return (
    <g transform={`translate(${cx}, ${cy})`}>
      <circle cx="0" cy="0" r="28" fill={p.bg} stroke={p.ring} strokeWidth="2.5" />
      {/* 頭髮背層（女性長髮或圓髻） */}
      {p.isFemale && (
        <>
          <circle cx="-13" cy="0" r="7" fill={p.hair} />
          <circle cx="13" cy="0" r="7" fill={p.hair} />
          {kind === 'grandma' && <circle cx="0" cy="-19" r="6" fill={p.hair} stroke="#64748B" strokeWidth="1.2" />}
        </>
      )}
      {/* 衣領肩膀 */}
      <path d="M-16 21 C-14 11 14 11 16 21 Z" fill={p.shirt} />
      {/* 臉蛋 */}
      <circle cx="0" cy="0" r="13.5" fill="#FDE68A" stroke="#92400E" strokeWidth="1.5" />
      {/* 瀏海 */}
      <path d="M-13 -3 C-12 -15 12 -15 13 -3 C7 -8 -7 -8 -13 -3 Z" fill={p.hair} />
      {/* 眼睛與微笑 */}
      <circle cx="-4.5" cy="0" r="1.9" fill="#1E293B" />
      <circle cx="4.5" cy="0" r="1.9" fill="#1E293B" />
      {p.glasses && (
        <g stroke="#334155" strokeWidth="1.4" fill="none">
          <circle cx="-4.8" cy="0" r="4" />
          <circle cx="4.8" cy="0" r="4" />
          <line x1="-0.8" y1="0" x2="0.8" y2="0" />
        </g>
      )}
      <path d="M-4 6.5 Q0 10 4 6.5" stroke="#9A3412" strokeWidth="1.7" fill="none" strokeLinecap="round" />
    </g>
  );
};

/** 房間家具純圖案（供關卡 2 與關卡 4 使用，完全不含英文或中文破梗字） */
const RoomMiniScene: React.FC<{ roomId: CoreRoomId; x: number; y: number; w: number; h: number }> = ({
  roomId,
  x,
  y,
  w,
  h,
}) => {
  return (
    <g transform={`translate(${x}, ${y})`}>
      {roomId === 'bedroom' && (
        <>
          <rect x="0" y="0" width={w} height={h} rx="12" fill="#FEF3C7" stroke="#D97706" strokeWidth="2" />
          {/* 窗戶 */}
          <rect x="14" y="12" width="28" height="24" rx="3" fill="#E0F2FE" stroke="#92400E" strokeWidth="1.8" />
          <line x1="28" y1="12" x2="28" y2="36" stroke="#92400E" strokeWidth="1.4" />
          <line x1="14" y1="24" x2="42" y2="24" stroke="#92400E" strokeWidth="1.4" />
          {/* 床鋪與格紋被 */}
          <rect x="48" y="42" width="76" height="34" rx="6" fill="#92400E" />
          <rect x="52" y="46" width="22" height="14" rx="4" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.3" />
          <rect x="74" y="46" width="46" height="26" rx="4" fill="#FB923C" stroke="#FED7AA" strokeWidth="1.5" />
          <line x1="90" y1="46" x2="90" y2="72" stroke="#FEF3C7" strokeWidth="1.5" />
          <line x1="105" y1="46" x2="105" y2="72" stroke="#FEF3C7" strokeWidth="1.5" />
          {/* 床頭櫃與小夜燈 */}
          <rect x="16" y="54" width="22" height="22" rx="3" fill="#B45309" />
          <path d="M21 52 L27 40 L33 52 Z" fill="#FDE047" stroke="#D97706" strokeWidth="1.4" />
        </>
      )}

      {roomId === 'bathroom' && (
        <>
          <rect x="0" y="0" width={w} height={h} rx="12" fill="#E0F2FE" stroke="#0284C7" strokeWidth="2" />
          {/* 橢圓鏡子與毛巾 */}
          <ellipse cx="32" cy="28" rx="11" ry="15" fill="#F8FAFC" stroke="#0369A1" strokeWidth="2" />
          <rect x="52" y="20" width="16" height="22" rx="3" fill="#FDA4AF" stroke="#E11D48" strokeWidth="1.5" />
          {/* 白色浴缸與泡泡 */}
          <path
            d="M42 54 H126 V68 C126 77 118 82 108 82 H60 C50 82 42 77 42 68 Z"
            fill="#FFFFFF"
            stroke="#0284C7"
            strokeWidth="2.2"
          />
          <circle cx="72" cy="48" r="6" fill="#BAE6FD" stroke="#FFFFFF" strokeWidth="1.5" />
          <circle cx="84" cy="44" r="5" fill="#E0F2FE" stroke="#FFFFFF" strokeWidth="1.4" />
          <circle cx="96" cy="49" r="4" fill="#BAE6FD" />
          {/* 水龍頭 */}
          <path d="M114 54 V44 C114 40 120 40 120 44" stroke="#64748B" strokeWidth="2.6" fill="none" strokeLinecap="round" />
        </>
      )}

      {roomId === 'living_room' && (
        <>
          <rect x="0" y="0" width={w} height={h} rx="12" fill="#FFEDD5" stroke="#EA580C" strokeWidth="2" />
          {/* 書櫃 */}
          <rect x="96" y="14" width="32" height="54" rx="3" fill="#B45309" stroke="#78350F" strokeWidth="1.6" />
          <rect x="100" y="20" width="6" height="14" rx="1" fill="#38BDF8" />
          <rect x="108" y="20" width="6" height="14" rx="1" fill="#FDE047" />
          <rect x="116" y="20" width="6" height="14" rx="1" fill="#4ADE80" />
          <rect x="100" y="42" width="8" height="14" rx="1" fill="#F43F5E" />
          <rect x="110" y="42" width="12" height="14" rx="1" fill="#818CF8" />
          {/* 沙發 */}
          <rect x="14" y="38" width="72" height="28" rx="7" fill="#6366F1" stroke="#312E81" strokeWidth="1.8" />
          <rect x="18" y="48" width="64" height="16" rx="4" fill="#818CF8" />
          <rect x="10" y="48" width="10" height="18" rx="4" fill="#4F46E5" />
          <rect x="80" y="48" width="10" height="18" rx="4" fill="#4F46E5" />
          {/* 茶几與地毯 */}
          <ellipse cx="50" cy="80" rx="32" ry="6" fill="#FDBA74" />
          <rect x="34" y="70" width="32" height="7" rx="2" fill="#92400E" />
        </>
      )}

      {roomId === 'dining_room' && (
        <>
          <rect x="0" y="0" width={w} height={h} rx="12" fill="#FEF9C3" stroke="#CA8A04" strokeWidth="2" />
          {/* 溫暖吊燈 */}
          <line x1="70" y1="0" x2="70" y2="16" stroke="#78350F" strokeWidth="2" />
          <path d="M54 26 Q70 12 86 26 Z" fill="#FBBF24" stroke="#B45309" strokeWidth="1.8" />
          {/* 左右餐椅 */}
          <rect x="18" y="44" width="16" height="34" rx="3" fill="#B45309" />
          <rect x="106" y="44" width="16" height="34" rx="3" fill="#B45309" />
          {/* 木頭圓餐桌與碗盤 */}
          <ellipse cx="70" cy="56" rx="34" ry="12" fill="#D97706" stroke="#78350F" strokeWidth="2" />
          <rect x="64" y="64" width="12" height="18" rx="2" fill="#92400E" />
          <ellipse cx="56" cy="54" rx="6" ry="3.5" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1.2" />
          <ellipse cx="84" cy="54" rx="6" ry="3.5" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1.2" />
          <circle cx="70" cy="52" r="4.5" fill="#4ADE80" />
        </>
      )}

      {roomId === 'kitchen' && (
        <>
          <rect x="0" y="0" width={w} height={h} rx="12" fill="#ECFDF5" stroke="#059669" strokeWidth="2" />
          {/* 廚具吊架 */}
          <line x1="16" y1="22" x2="72" y2="22" stroke="#64748B" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="30" cy="30" r="6" fill="#475569" />
          <circle cx="52" cy="30" r="6" fill="#475569" />
          {/* 流理台櫥櫃 */}
          <rect x="12" y="52" width="116" height="32" rx="4" fill="#FDE68A" stroke="#B45309" strokeWidth="1.8" />
          {/* 瓦斯爐與湯鍋 */}
          <rect x="20" y="38" width="28" height="14" rx="3" fill="#EF4444" stroke="#991B1B" strokeWidth="1.6" />
          <line x1="25" y1="34" x2="43" y2="34" stroke="#991B1B" strokeWidth="2.2" strokeLinecap="round" />
          {/* 電鍋與水壺 */}
          <rect x="60" y="36" width="24" height="16" rx="5" fill="#FFFFFF" stroke="#0F766E" strokeWidth="1.8" />
          <circle cx="104" cy="44" r="9" fill="#38BDF8" stroke="#0369A1" strokeWidth="1.8" />
          <path d="M112 42 L120 38" stroke="#0369A1" strokeWidth="2.2" strokeLinecap="round" />
        </>
      )}

      {roomId === 'yard' && (
        <>
          <rect x="0" y="0" width={w} height={h} rx="12" fill="#DCFCE7" stroke="#16A34A" strokeWidth="2" />
          {/* 天空與太陽 */}
          <rect x="2" y="2" width={w - 4} height="34" rx="10" fill="#BAE6FD" />
          <circle cx="114" cy="18" r="9" fill="#FDE047" />
          {/* 草皮與石板路 */}
          <rect x="2" y="34" width={w - 4} height={h - 36} rx="8" fill="#4ADE80" />
          <ellipse cx="44" cy="64" rx="12" ry="5" fill="#CBD5E1" stroke="#64748B" strokeWidth="1.4" />
          <ellipse cx="76" cy="56" rx="12" ry="5" fill="#CBD5E1" stroke="#64748B" strokeWidth="1.4" />
          {/* 花盆與花朵 */}
          <path d="M14 58 H32 L29 72 H17 Z" fill="#C2410C" />
          <circle cx="23" cy="50" r="6" fill="#F43F5E" />
          <circle cx="23" cy="50" r="2.5" fill="#FDE047" />
          {/* 澆花壺 */}
          <rect x="96" y="54" width="20" height="16" rx="4" fill="#0EA5E9" stroke="#0369A1" strokeWidth="1.6" />
          <path d="M96 60 L84 52" stroke="#0369A1" strokeWidth="2.4" strokeLinecap="round" />
        </>
      )}
    </g>
  );
};

/* ============================================================================
 * 3. 關卡 1：互動剖面偵探屋 SVG（6 大空間同步高亮、答對亮起放大鏡星光、零作答前破梗）
 * ========================================================================== */

export interface DetectiveHouseSvgProps {
  mode: Stage1Mode;
  targetRoomId: CoreRoomId;
  selectedRoomId: CoreRoomId | null;
  wrongRoomId: CoreRoomId | null;
  stepSolved: boolean;
}

interface RoomRectSpec {
  id: CoreRoomId;
  x: number;
  y: number;
  w: number;
  h: number;
  fill: string;
}

const HOUSE_ROOMS: readonly RoomRectSpec[] = [
  { id: 'bedroom', x: 24, y: 54, w: 184, h: 74, fill: '#FEF3C7' },
  { id: 'bathroom', x: 212, y: 54, w: 184, h: 74, fill: '#E0F2FE' },
  { id: 'living_room', x: 24, y: 132, w: 120, h: 74, fill: '#FFEDD5' },
  { id: 'dining_room', x: 148, y: 132, w: 124, h: 74, fill: '#FEF9C3' },
  { id: 'kitchen', x: 276, y: 132, w: 120, h: 74, fill: '#ECFDF5' },
  { id: 'yard', x: 24, y: 212, w: 372, h: 48, fill: '#DCFCE7' },
];

export const DetectiveHouseSvg: React.FC<DetectiveHouseSvgProps> = ({
  mode,
  targetRoomId,
  selectedRoomId,
  wrongRoomId,
  stepSolved,
}) => {
  const uid = useId().replace(/:/g, '');
  const skyId = `eng4b-u1-house-sky-${uid}`;
  const roofId = `eng4b-u1-house-roof-${uid}`;

  return (
    <div
      data-testid="g4s2-eng-u1-s1-house-visual"
      className="w-full h-full bg-white rounded-3xl border-2 border-indigo-300 p-3 flex flex-col justify-between gap-2 shadow-xs"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-black bg-indigo-950 text-indigo-100 px-2.5 py-1 rounded-xl shrink-0">
          <Home className="w-3.5 h-3.5 text-amber-300" />
          <span>剖面偵探屋平面圖</span>
        </span>
        <span className="text-xs font-bold text-slate-600 truncate">
          {stepSolved
            ? `已鎖定：${CORE_ROOM_MAP[targetRoomId].en}（${CORE_ROOM_MAP[targetRoomId].zh}）`
            : mode === 'listen'
              ? '點右側空間卡，剖面屋同步掃描高亮'
              : '觀察星狐放大鏡標記的房間擺設'}
        </span>
      </div>

      <svg
        viewBox="0 0 420 272"
        className="w-full flex-1 min-h-0 max-h-[260px] xl:max-h-[300px] rounded-2xl border border-slate-200"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={skyId} x1="0" y1="0" x2="0" y2="272" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#E0E7FF" />
            <stop offset="100%" stopColor="#F8FAFC" />
          </linearGradient>
          <linearGradient id={roofId} x1="20" y1="8" x2="400" y2="52" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FB923C" />
            <stop offset="100%" stopColor="#C2410C" />
          </linearGradient>
        </defs>

        <rect width="420" height="272" rx="14" fill={`url(#${skyId})`} />

        {/* 溫暖陶瓦斜屋頂 */}
        <polygon
          points="14,54 210,10 406,54"
          fill={`url(#${roofId})`}
          stroke="#7C2D12"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <line x1="76" y1="40" x2="344" y2="40" stroke="#FED7AA" strokeWidth="1.6" strokeDasharray="8 6" />
        <text x="210" y="34" textAnchor="middle" fill="#FFFBEB" fontSize="11" fontWeight="900">
          STAR-FOX DETECTIVE HOUSE
        </text>

        {/* 屋身外框 */}
        <rect x="20" y="50" width="380" height="160" rx="6" fill="#78350F" />

        {/* 六大居家空間（繪製家具細節＋同步偵探高亮框） */}
        {HOUSE_ROOMS.map((room) => {
          const meta = CORE_ROOM_MAP[room.id];
          const isTarget = room.id === targetRoomId;
          const isSelectedListen = mode === 'listen' && !stepSolved && selectedRoomId === room.id;
          const isWrongListen = mode === 'listen' && !stepSolved && wrongRoomId === room.id;
          const isClueMarked = mode === 'clue' && !stepSolved && isTarget;
          const isSolvedTarget = stepSolved && isTarget;

          const strokeColor = isSolvedTarget
            ? '#059669'
            : isWrongListen
              ? '#D97706'
              : isClueMarked
                ? '#D97706'
                : isSelectedListen
                  ? '#4F46E5'
                  : '#92400E';
          const strokeWidth = isSolvedTarget || isSelectedListen || isClueMarked || isWrongListen ? 3.5 : 1.8;

          return (
            <g key={room.id}>
              <rect
                x={room.x}
                y={room.y}
                width={room.w}
                height={room.h}
                rx="5"
                fill={room.fill}
                stroke={strokeColor}
                strokeWidth={strokeWidth}
              />

              {/* 各房間簡潔原創家具矢量圖 */}
              {room.id === 'bedroom' && (
                <g>
                  <rect x="34" y="64" width="24" height="20" rx="2" fill="#E0F2FE" stroke="#92400E" strokeWidth="1.4" />
                  <rect x="74" y="88" width="76" height="30" rx="5" fill="#92400E" />
                  <rect x="78" y="92" width="20" height="12" rx="3" fill="#FFFFFF" />
                  <rect x="100" y="92" width="46" height="22" rx="3" fill="#FB923C" />
                  <rect x="160" y="94" width="32" height="24" rx="3" fill="#B45309" />
                  <path d="M169 92 L176 80 L183 92 Z" fill="#FDE047" />
                </g>
              )}

              {room.id === 'bathroom' && (
                <g>
                  <ellipse cx="242" cy="80" rx="10" ry="13" fill="#FFFFFF" stroke="#0284C7" strokeWidth="1.8" />
                  <rect x="262" y="72" width="14" height="20" rx="2" fill="#FDA4AF" />
                  <path
                    d="M286 94 H382 V108 C382 115 375 120 366 120 H302 C293 120 286 115 286 108 Z"
                    fill="#FFFFFF"
                    stroke="#0284C7"
                    strokeWidth="2"
                  />
                  <circle cx="318" cy="88" r="5" fill="#BAE6FD" />
                  <circle cx="332" cy="85" r="4" fill="#FFFFFF" />
                </g>
              )}

              {room.id === 'living_room' && (
                <g>
                  <rect x="34" y="160" width="58" height="26" rx="6" fill="#6366F1" stroke="#312E81" strokeWidth="1.5" />
                  <rect x="38" y="168" width="50" height="14" rx="3" fill="#818CF8" />
                  <rect x="102" y="148" width="30" height="46" rx="3" fill="#B45309" />
                  <rect x="106" y="154" width="6" height="12" fill="#FDE047" />
                  <rect x="114" y="154" width="6" height="12" fill="#38BDF8" />
                  <rect x="122" y="154" width="6" height="12" fill="#4ADE80" />
                  <rect x="48" y="191" width="32" height="7" rx="2" fill="#92400E" />
                </g>
              )}

              {room.id === 'dining_room' && (
                <g>
                  <line x1="210" y1="132" x2="210" y2="144" stroke="#78350F" strokeWidth="1.8" />
                  <path d="M198 152 Q210 140 222 152 Z" fill="#FBBF24" stroke="#B45309" strokeWidth="1.4" />
                  <rect x="164" y="170" width="12" height="26" rx="2" fill="#B45309" />
                  <rect x="244" y="170" width="12" height="26" rx="2" fill="#B45309" />
                  <ellipse cx="210" cy="176" rx="28" ry="10" fill="#D97706" stroke="#78350F" strokeWidth="1.6" />
                  <circle cx="200" cy="174" r="3.5" fill="#FFFFFF" />
                  <circle cx="220" cy="174" r="3.5" fill="#FFFFFF" />
                </g>
              )}

              {room.id === 'kitchen' && (
                <g>
                  <rect x="286" y="174" width="100" height="24" rx="3" fill="#FDE68A" stroke="#B45309" strokeWidth="1.5" />
                  <rect x="294" y="160" width="24" height="14" rx="3" fill="#EF4444" stroke="#991B1B" strokeWidth="1.4" />
                  <rect x="328" y="160" width="22" height="14" rx="4" fill="#FFFFFF" stroke="#0F766E" strokeWidth="1.5" />
                  <circle cx="368" cy="166" r="8" fill="#38BDF8" stroke="#0369A1" strokeWidth="1.5" />
                </g>
              )}

              {room.id === 'yard' && (
                <g>
                  <ellipse cx="110" cy="236" rx="16" ry="6" fill="#CBD5E1" stroke="#64748B" strokeWidth="1.3" />
                  <ellipse cx="154" cy="232" rx="16" ry="6" fill="#CBD5E1" stroke="#64748B" strokeWidth="1.3" />
                  <ellipse cx="198" cy="238" rx="16" ry="6" fill="#CBD5E1" stroke="#64748B" strokeWidth="1.3" />
                  <path d="M40 232 H58 L55 248 H43 Z" fill="#C2410C" />
                  <circle cx="49" cy="224" r="6" fill="#F43F5E" />
                  <circle cx="49" cy="224" r="2.2" fill="#FDE047" />
                  <rect x="330" y="226" width="22" height="16" rx="4" fill="#0EA5E9" stroke="#0369A1" strokeWidth="1.5" />
                  <path d="M330 232 L318 224" stroke="#0369A1" strokeWidth="2.2" strokeLinecap="round" />
                </g>
              )}

              {/* 房間標籤膠囊（聽音模式作答前僅顯示中文、線索模式作答前不顯示房名、答對後顯示中英完整名稱） */}
              {stepSolved && isTarget ? (
                <g>
                  <rect
                    x={room.x + 6}
                    y={room.y + 5}
                    width={Math.min(room.w - 12, 134)}
                    height="22"
                    rx="11"
                    fill="#059669"
                  />
                  <text
                    x={room.x + 16}
                    y={room.y + 20}
                    fill="#FFFFFF"
                    fontSize="10.5"
                    fontWeight="900"
                  >
                    ★ {meta.en}・{meta.zh}
                  </text>
                </g>
              ) : mode === 'listen' ? (
                <g>
                  <rect
                    x={room.x + 6}
                    y={room.y + 5}
                    width="44"
                    height="19"
                    rx="9.5"
                    fill={isWrongListen ? '#D97706' : isSelectedListen ? '#4F46E5' : '#1E293B'}
                    fillOpacity="0.9"
                  />
                  <text
                    x={room.x + 28}
                    y={room.y + 18}
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize="10"
                    fontWeight="900"
                  >
                    {meta.zh}
                  </text>
                </g>
              ) : isClueMarked ? (
                <g>
                  <rect
                    x={room.id === 'yard' ? room.x + 168 : room.x + 6}
                    y={room.y + 5}
                    width="74"
                    height="20"
                    rx="10"
                    fill="#D97706"
                  />
                  <text
                    x={room.id === 'yard' ? room.x + 205 : room.x + 43}
                    y={room.y + 18.5}
                    textAnchor="middle"
                    fill="#FFFBEB"
                    fontSize="10"
                    fontWeight="900"
                  >
                    放大鏡鎖定
                  </text>
                </g>
              ) : null}

              {/* 答對後亮起放大鏡星光標記 */}
              {isSolvedTarget && (
                <g transform={`translate(${room.x + room.w - 22}, ${room.y + 22})`}>
                  <circle cx="0" cy="0" r="14" fill="#ECFDF5" stroke="#059669" strokeWidth="2.5" />
                  <path
                    d="M0 -8 L2.2 -2.4 L8 -1.8 L3.5 2 L4.8 7.8 L0 4.6 L-4.8 7.8 L-3.5 2 L-8 -1.8 L-2.2 -2.4 Z"
                    fill="#F59E0B"
                  />
                </g>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
};

/* ============================================================================
 * 4. 關卡 2：問答定位儀雷達 SVG（角色頭像 ＋ 房間家具雙線索，作答前不透露英文房名）
 * ========================================================================== */

export interface CharacterRoomRadarSvgProps {
  characterNameEn: string;
  characterRoleZh: string;
  avatarKind: CharacterAvatarKind;
  roomId: CoreRoomId;
  stepSolved: boolean;
}

export const CharacterRoomRadarSvg: React.FC<CharacterRoomRadarSvgProps> = ({
  characterNameEn,
  characterRoleZh,
  avatarKind,
  roomId,
  stepSolved,
}) => {
  const uid = useId().replace(/:/g, '');
  const bgId = `eng4b-u1-radar-bg-${uid}`;
  const room = CORE_ROOM_MAP[roomId];

  return (
    <div
      data-testid="g4s2-eng-u1-s2-radar-visual"
      className="w-full h-full bg-white rounded-3xl border-2 border-sky-300 p-3 flex flex-col justify-between gap-2 shadow-xs"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-black bg-sky-950 text-sky-100 px-2.5 py-1 rounded-xl shrink-0">
          <Compass className="w-3.5 h-3.5 text-amber-300" />
          <span>問答定位雷達</span>
        </span>
        <span className="text-xs font-bold text-slate-600 truncate">
          {stepSolved ? `已定位：${room.en}（${room.zh}）` : '先認主角性別與空間擺設'}
        </span>
      </div>

      <svg
        viewBox="0 0 380 220"
        className="w-full flex-1 min-h-0 max-h-[245px] xl:max-h-[280px] rounded-2xl border border-slate-200"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={bgId} x1="0" y1="0" x2="380" y2="220" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0F172A" />
            <stop offset="100%" stopColor="#1E1B4B" />
          </linearGradient>
        </defs>

        <rect width="380" height="220" rx="14" fill={`url(#${bgId})`} />

        {/* 雷達同心背景環 */}
        <circle cx="190" cy="110" r="90" stroke="#312E81" strokeWidth="1.5" fill="none" strokeDasharray="5 5" />
        <circle cx="190" cy="110" r="54" stroke="#3730A3" strokeWidth="1.2" fill="none" />

        {/* 左側角色卡 */}
        <rect x="18" y="26" width="132" height="148" rx="14" fill="#1E293B" stroke="#818CF8" strokeWidth="2" />
        <text x="84" y="46" textAnchor="middle" fill="#C7D2FE" fontSize="10.5" fontWeight="900">
          搜尋目標對象
        </text>
        <AvatarGlyph kind={avatarKind} cx={84} cy={92} />
        <text x="84" y="142" textAnchor="middle" fill="#FFFFFF" fontSize="14" fontWeight="900">
          {characterNameEn}
        </text>
        <text x="84" y="160" textAnchor="middle" fill="#FDE047" fontSize="11" fontWeight="800">
          {characterRoleZh}
        </text>

        {/* 中間雷達定位連線 */}
        <line
          x1="154"
          y1="100"
          x2="206"
          y2="100"
          stroke={stepSolved ? '#34D399' : '#FBBF24'}
          strokeWidth="3.5"
          strokeDasharray={stepSolved ? undefined : '6 5'}
          strokeLinecap="round"
        />
        <polygon
          points="204,93 216,100 204,107"
          fill={stepSolved ? '#34D399' : '#FBBF24'}
        />

        {/* 右側房間現場圖（作答前不顯示英文單字，避免破梗） */}
        <rect
          x="218"
          y="26"
          width="148"
          height="148"
          rx="14"
          fill="#1E293B"
          stroke={stepSolved ? '#34D399' : '#38BDF8'}
          strokeWidth="2"
        />
        <text x="292" y="46" textAnchor="middle" fill="#BAE6FD" fontSize="10.5" fontWeight="900">
          定位空間現場
        </text>
        <RoomMiniScene roomId={roomId} x={224} y={56} w={136} h={92} />
        <text
          x="292"
          y="165"
          textAnchor="middle"
          fill={stepSolved ? '#6EE7B7' : '#CBD5E1'}
          fontSize="11"
          fontWeight="900"
        >
          {stepSolved ? `${room.en}・${room.zh}` : '觀察家具判斷空間'}
        </text>

        {/* 底部狀態列 */}
        <rect x="18" y="184" width="348" height="24" rx="8" fill="#0F172A" stroke="#334155" strokeWidth="1.4" />
        <text x="192" y="200" textAnchor="middle" fill={stepSolved ? '#6EE7B7' : '#BAE6FD'} fontSize="11" fontWeight="800">
          {stepSolved
            ? '定位驗證完成！代名詞、in the 與空間完全吻合'
            : '核對「問句主角 ➔ 代名詞」與「現場家具 ➔ 英文空間」'}
        </text>
      </svg>
    </div>
  );
};

/* ============================================================================
 * 5. 關卡 3：th 聲紋波形分析台 SVG（作答前絕不顯示目標字拼寫，答對才解密聲紋）
 * ========================================================================== */

export interface ThSoundWaveSvgProps {
  voicing: ThVoicing;
  targetWord: string;
  targetZh: string;
  stepSolved: boolean;
}

const WAVE_BARS_VOICELESS = [14, 22, 30, 18, 26, 20, 14, 28, 22, 16, 24, 18];
const WAVE_BARS_VOICED = [22, 42, 56, 36, 54, 46, 28, 52, 44, 34, 48, 26];
const WAVE_BARS_NEUTRAL = [18, 32, 24, 38, 28, 42, 26, 36, 30, 22, 34, 20];

export const ThSoundWaveSvg: React.FC<ThSoundWaveSvgProps> = ({
  voicing,
  targetWord,
  targetZh,
  stepSolved,
}) => {
  const uid = useId().replace(/:/g, '');
  const bgId = `eng4b-u1-wave-bg-${uid}`;

  const bars = !stepSolved
    ? WAVE_BARS_NEUTRAL
    : voicing === 'voiceless'
      ? WAVE_BARS_VOICELESS
      : WAVE_BARS_VOICED;
  const barFill = !stepSolved
    ? '#818CF8'
    : voicing === 'voiceless'
      ? '#38BDF8'
      : '#C084FC';

  return (
    <div
      data-testid="g4s2-eng-u1-s3-wave-visual"
      className="w-full bg-white rounded-3xl border-2 border-violet-300 p-3 flex flex-col justify-between gap-2 shadow-xs"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-black bg-violet-950 text-violet-100 px-2.5 py-1 rounded-xl shrink-0">
          <AudioWaveform className="w-3.5 h-3.5 text-amber-300" />
          <span>th 聲紋偵測儀</span>
        </span>
        <span className="text-xs font-bold text-slate-600">
          {stepSolved
            ? voicing === 'voiceless'
              ? '無聲吐氣 th（喉嚨不震動）'
              : '有聲震動 th（喉嚨震動）'
            : '舌尖輕碰上下門牙・聽音辨聲'}
        </span>
      </div>

      <svg
        viewBox="0 0 380 200"
        className="w-full max-h-[215px] xl:max-h-[250px] rounded-2xl border border-slate-200"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={bgId} x1="0" y1="0" x2="380" y2="200" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0F172A" />
            <stop offset="100%" stopColor="#2E1065" />
          </linearGradient>
        </defs>

        <rect width="380" height="200" rx="14" fill={`url(#${bgId})`} />

        {/* 橫向網格線 */}
        <line x1="20" y1="54" x2="360" y2="54" stroke="#312E81" strokeWidth="1" strokeDasharray="4 4" />
        <line x1="20" y1="92" x2="360" y2="92" stroke="#4338CA" strokeWidth="1.2" />
        <line x1="20" y1="130" x2="360" y2="130" stroke="#312E81" strokeWidth="1" strokeDasharray="4 4" />

        {/* 聲紋柱狀圖 */}
        {bars.map((h, idx) => {
          const bx = 42 + idx * 25;
          const by = 92 - h / 2;
          return (
            <rect
              key={idx}
              x={bx}
              y={by}
              width="14"
              height={h}
              rx="7"
              fill={barFill}
              fillOpacity={stepSolved ? '0.95' : '0.78'}
            />
          );
        })}

        {/* 上方狀態膠囊（作答前嚴禁透露 targetWord） */}
        <rect x="86" y="14" width="208" height="26" rx="13" fill="#1E1B4B" stroke={barFill} strokeWidth="1.8" />
        <text x="190" y="31" textAnchor="middle" fill="#FEF08A" fontSize="12" fontWeight="900">
          {stepSolved
            ? `${targetWord}（${targetZh}）`
            : '加密聲紋・點下方小喇叭試聽'}
        </text>

        {/* 底部發音小提示 */}
        <rect x="20" y="150" width="340" height="36" rx="10" fill="#1E293B" stroke="#475569" strokeWidth="1.5" />
        <text x="190" y="165" textAnchor="middle" fill="#E0E7FF" fontSize="11" fontWeight="900">
          {stepSolved
            ? voicing === 'voiceless'
              ? '解碼完成：無聲吐氣 th（輕輕吹氣、喉嚨不震動）'
              : '解碼完成：有聲震動 th（發音時喉嚨明顯嗡嗡震動）'
            : '小祕訣：把兩根手指輕放喉嚨，跟著小喇叭唸唸看！'}
        </text>
        <text x="190" y="180" textAnchor="middle" fill="#94A3B8" fontSize="10" fontWeight="700">
          右上角可隨時切換「標準」與「慢速」清楚聽見 th 尾音與開頭音
        </text>
      </svg>
    </div>
  );
};

/* ============================================================================
 * 6. 關卡 4：線索紙條組句場景卡 SVG（角色＋房間雙視覺提示，零英文答案破梗）
 * ========================================================================== */

export interface ClueStripVisualSvgProps {
  characterNameEn: string;
  characterRoleZh: string;
  avatarKind: CharacterAvatarKind;
  roomId: CoreRoomId;
  stepSolved: boolean;
}

export const ClueStripVisualSvg: React.FC<ClueStripVisualSvgProps> = ({
  characterNameEn,
  characterRoleZh,
  avatarKind,
  roomId,
  stepSolved,
}) => {
  const uid = useId().replace(/:/g, '');
  const bgId = `eng4b-u1-s4-bg-${uid}`;
  const room = CORE_ROOM_MAP[roomId];

  return (
    <div
      data-testid="g4s2-eng-u1-s4-clue-visual"
      className="w-full bg-white rounded-3xl border-2 border-teal-300 p-3 flex flex-col gap-2 shadow-xs"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-black bg-teal-950 text-teal-100 px-2.5 py-1 rounded-xl shrink-0">
          <Sparkles className="w-3.5 h-3.5 text-amber-300" />
          <span>線索現場畫面</span>
        </span>
        <span className="text-xs font-bold text-slate-600 truncate">
          {stepSolved ? `${room.en}（${room.zh}）` : '依畫面排字卡'}
        </span>
      </div>

      <svg
        viewBox="0 0 340 166"
        className="w-full max-h-[176px] xl:max-h-[210px] rounded-2xl border border-slate-200"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={bgId} x1="0" y1="0" x2="340" y2="166" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0F172A" />
            <stop offset="100%" stopColor="#134E4A" />
          </linearGradient>
        </defs>

        <rect width="340" height="166" rx="14" fill={`url(#${bgId})`} />

        {/* 左側角色 */}
        <rect x="14" y="16" width="122" height="134" rx="12" fill="#1E293B" stroke="#5EEAD4" strokeWidth="1.8" />
        <AvatarGlyph kind={avatarKind} cx={75} cy={68} />
        <text x="75" y="116" textAnchor="middle" fill="#FFFFFF" fontSize="13" fontWeight="900">
          {characterNameEn}
        </text>
        <text x="75" y="135" textAnchor="middle" fill="#FDE047" fontSize="10.5" fontWeight="800">
          {characterRoleZh}
        </text>

        {/* 箭頭 */}
        <path d="M144 83 H166" stroke={stepSolved ? '#34D399' : '#FBBF24'} strokeWidth="3.5" strokeLinecap="round" />
        <polygon points="163,76 175,83 163,90" fill={stepSolved ? '#34D399' : '#FBBF24'} />

        {/* 右側空間 */}
        <rect
          x="180"
          y="16"
          width="146"
          height="134"
          rx="12"
          fill="#1E293B"
          stroke={stepSolved ? '#34D399' : '#99F6E4'}
          strokeWidth="1.8"
        />
        <RoomMiniScene roomId={roomId} x={185} y={24} w={136} h={92} />
        <text
          x="253"
          y="136"
          textAnchor="middle"
          fill={stepSolved ? '#6EE7B7' : '#CCFBF1'}
          fontSize="11"
          fontWeight="900"
        >
          {stepSolved ? `${room.en}・${room.zh}` : '對應空間圖示'}
        </text>
      </svg>
    </div>
  );
};
