import React, { useId, useState } from 'react';
import { Building2, Factory, Lock, MapPin, Sprout, Truck } from 'lucide-react';
import type { StageMeta } from '../../types/unit';
import type {
  Social4bU1Stage1Question,
  Social4bU1Stage2Question,
  Social4bU1Stage3Question,
  Social4bU1Stage4Question,
  SupplyChainStationId,
} from './social4bU1Engine';

/* ============================================================================
 * 1. 單元原創 SVG 標章（HomePage 雙欄大卡右上角）與 5 枚榮譽徽章櫃
 *    嚴格規範：所有 defs id 使用 useId().replace(/:/g, '')，零 <title>、零 title=、零 data-tooltip
 * ========================================================================== */

export const Social4bU1EmblemSvg: React.FC<{ className?: string }> = ({
  className = 'w-12 h-12',
}) => {
  const uid = useId().replace(/:/g, '');
  const bgId = `soc4b-u1-emb-bg-${uid}`;
  const truckId = `soc4b-u1-emb-truck-${uid}`;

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
          <stop offset="0%" stopColor="#7C2D12" />
          <stop offset="55%" stopColor="#C2410C" />
          <stop offset="100%" stopColor="#EA580C" />
        </linearGradient>
        <linearGradient id={truckId} x1="20" y1="36" x2="52" y2="52" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FDE047" />
          <stop offset="100%" stopColor="#F59E0B" />
        </linearGradient>
      </defs>
      <rect
        x="4"
        y="4"
        width="56"
        height="56"
        rx="15"
        fill={`url(#${bgId})`}
        stroke="#FDBA74"
        strokeWidth="2.5"
      />
      {/* 顆粒積木綠色田園丘陵 */}
      <rect x="10" y="24" width="16" height="12" rx="2.5" fill="#22C55E" stroke="#14532D" strokeWidth="1.5" />
      <rect x="12.5" y="21" width="4" height="3" rx="1" fill="#4ADE80" />
      <rect x="19.5" y="21" width="4" height="3" rx="1" fill="#4ADE80" />
      {/* 顆粒積木現代工廠與屋頂太陽能 */}
      <rect x="28" y="16" width="24" height="20" rx="2.5" fill="#FEF3C7" stroke="#78350F" strokeWidth="1.6" />
      <rect x="31" y="12.5" width="5" height="3.5" rx="1" fill="#38BDF8" stroke="#0369A1" strokeWidth="1" />
      <rect x="39" y="12.5" width="5" height="3.5" rx="1" fill="#38BDF8" stroke="#0369A1" strokeWidth="1" />
      <rect x="46" y="11" width="4" height="5" rx="1" fill="#FB923C" />
      <rect x="32" y="22" width="5" height="5" rx="1" fill="#0EA5E9" />
      <rect x="41" y="22" width="5" height="5" rx="1" fill="#0EA5E9" />
      {/* 迷你合金物流小貨車 */}
      <line x1="9" y1="51" x2="55" y2="51" stroke="#FED7AA" strokeWidth="2" strokeLinecap="round" />
      <rect x="15" y="38" width="22" height="10" rx="2.5" fill={`url(#${truckId})`} stroke="#78350F" strokeWidth="1.6" />
      <path d="M37 40 H45 L49 44.5 V48 H37 Z" fill="#EF4444" stroke="#7F1D1D" strokeWidth="1.6" strokeLinejoin="round" />
      <rect x="40" y="41.5" width="5" height="3.5" rx="1" fill="#E0F2FE" />
      <circle cx="22" cy="49" r="3.5" fill="#1E293B" stroke="#E2E8F0" strokeWidth="1.4" />
      <circle cx="43" cy="49" r="3.5" fill="#1E293B" stroke="#E2E8F0" strokeWidth="1.4" />
    </svg>
  );
};

const Social4bU1BadgeGraphic: React.FC<{ stageNumber: number; accentColor: string }> = ({
  stageNumber,
  accentColor,
}) => {
  const uid = useId().replace(/:/g, '');
  const cupId = `soc4b-u1-cup-${uid}`;
  const cardBgId = `soc4b-u1-badge-bg-${uid}`;

  if (stageNumber === 5) {
    return (
      <svg viewBox="0 0 48 48" className="w-10 h-10 shrink-0" aria-hidden="true">
        <defs>
          <linearGradient id={cupId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FDE047" />
            <stop offset="100%" stopColor="#D97706" />
          </linearGradient>
        </defs>
        <circle cx="24" cy="24" r="21" fill="#FFF7ED" stroke="#C2410C" strokeWidth="2.5" />
        <path
          d="M15 13H33V22.5C33 27.2 29 30.5 24 30.5C19 30.5 15 27.2 15 22.5V13Z"
          fill={`url(#${cupId})`}
          stroke="#7C2D12"
          strokeWidth="2"
        />
        <path d="M15 16H11C11 20 12.6 22.5 15 23" stroke="#7C2D12" strokeWidth="2" fill="none" />
        <path d="M33 16H37C37 20 35.4 22.5 33 23" stroke="#7C2D12" strokeWidth="2" fill="none" />
        <path d="M24 30.5V35.5M17 35.5H31" stroke="#7C2D12" strokeWidth="2.5" strokeLinecap="round" />
        <rect x="19" y="18.5" width="10" height="5" rx="1.5" fill="#EA580C" />
        <rect x="20.5" y="16.5" width="2.5" height="2" rx="0.6" fill="#FED7AA" />
        <rect x="25" y="16.5" width="2.5" height="2" rx="0.6" fill="#FED7AA" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 48 48" className="w-10 h-10 shrink-0" aria-hidden="true">
      <defs>
        <linearGradient id={cardBgId} x1="8" y1="8" x2="40" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1E293B" />
          <stop offset="100%" stopColor="#7C2D12" />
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
      <rect x="9" y="9" width="30" height="30" rx="8" fill={`url(#${cardBgId})`} stroke={accentColor} strokeWidth="2" />
      {stageNumber === 1 && (
        <>
          {/* 積木梯田與魚塭水波 */}
          <rect x="14" y="17" width="20" height="8" rx="2" fill="#4ADE80" />
          <rect x="17" y="14.5" width="4" height="2.5" rx="0.8" fill="#86EFAC" />
          <rect x="27" y="14.5" width="4" height="2.5" rx="0.8" fill="#86EFAC" />
          <path d="M13 31 Q18.5 28 24 31 T35 31" stroke="#38BDF8" strokeWidth="2.4" fill="none" strokeLinecap="round" />
        </>
      )}
      {stageNumber === 2 && (
        <>
          {/* 積木現代工廠齒輪與屋頂 */}
          <rect x="14" y="21" width="20" height="12" rx="2" fill="#FDBA74" />
          <rect x="17" y="15" width="5" height="6" rx="1" fill="#F97316" />
          <circle cx="26" cy="27" r="4" fill="#0F172A" stroke="#FDE047" strokeWidth="2" />
        </>
      )}
      {stageNumber === 3 && (
        <>
          {/* 迷你合金物流小貨車 */}
          <rect x="13" y="19" width="14" height="10" rx="2" fill="#FDE047" />
          <path d="M27 21 H33 L35 25 V29 H27 Z" fill="#EF4444" />
          <circle cx="18" cy="30.5" r="2.8" fill="#E2E8F0" />
          <circle cx="31" cy="30.5" r="2.8" fill="#E2E8F0" />
        </>
      )}
      {stageNumber === 4 && (
        <>
          {/* 四站供應鏈接力環 */}
          <circle cx="17" cy="18" r="3.5" fill="#4ADE80" />
          <circle cx="31" cy="18" r="3.5" fill="#FB923C" />
          <circle cx="31" cy="30" r="3.5" fill="#38BDF8" />
          <circle cx="17" cy="30" r="3.5" fill="#FDE047" />
          <path d="M21 18 H27 M31 22 V26 M27 30 H21" stroke="#F8FAFC" strokeWidth="2" strokeLinecap="round" />
        </>
      )}
    </svg>
  );
};

export interface Social4bU1BadgesProps {
  stages: StageMeta[];
  unlockedMap: Record<string, boolean>;
}

/**
 * 康軒四下社會 U1 5 枚原創 SVG 榮譽徽章櫃（單列五格，適合 1024×768 單屏鎖高）
 */
export const Social4bU1Badges: React.FC<Social4bU1BadgesProps> = ({ stages, unlockedMap }) => {
  const unlockedCount = stages.filter((s) => unlockedMap[s.id]).length;

  return (
    <section
      aria-label="積木產業城榮譽徽章櫃"
      className="bg-white rounded-2xl border-2 border-orange-200 px-4 py-2.5 space-y-2"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Truck className="w-5 h-5 text-orange-700" />
          <h3 className="text-sm font-black text-slate-900">積木產業城 × 合金物流城榮譽徽章櫃</h3>
        </div>
        <span className="text-xs font-black bg-slate-900 text-amber-300 px-3 py-0.5 rounded-full tabular-nums-mono">
          已解鎖 {unlockedCount} ∕ {stages.length}
        </span>
      </div>

      <div className="grid grid-cols-5 gap-2">
        {stages.map((stage) => {
          const unlocked = Boolean(unlockedMap[stage.id]);
          return (
            <div
              key={stage.badge.id}
              data-testid={`g4s2-soc-u1-badge-slot-${stage.id}`}
              data-unlocked={unlocked ? 'true' : 'false'}
              className={`rounded-xl border-2 px-2.5 py-2 flex items-center gap-2 transition-all ${
                unlocked
                  ? 'bg-orange-50/85 border-orange-400 shadow-xs'
                  : 'bg-slate-50 border-slate-200 opacity-75'
              }`}
            >
              {unlocked ? (
                <Social4bU1BadgeGraphic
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
 * 2. 關卡 1 互動地形與農漁牧觀察台 SVG（零 Tooltip、不預先破梗正解）
 * ========================================================================== */

type AgriViewMode = 'overview' | 'land' | 'coast' | 'ranch';

export interface AgriTerrainStationSvgProps {
  question: Social4bU1Stage1Question;
}

export const AgriTerrainStationSvg: React.FC<AgriTerrainStationSvgProps> = ({ question }) => {
  const uid = useId().replace(/:/g, '');
  const skyId = `soc4b-u1-s1-sky-${uid}`;
  const seaId = `soc4b-u1-s1-sea-${uid}`;

  const [viewMode, setViewMode] = useState<AgriViewMode>('overview');
  const [prevQId, setPrevQId] = useState(question.id);
  if (prevQId !== question.id) {
    setPrevQId(question.id);
    setViewMode('overview');
  }

  return (
    <div
      data-testid="g4s2-soc-u1-s1-visual"
      className="w-full h-full bg-white rounded-3xl border-2 border-emerald-300 p-3 flex flex-col justify-between gap-2 shadow-xs"
    >
      <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-1">
        <span className="inline-flex items-center gap-1.5 text-xs font-black bg-emerald-900 text-emerald-100 px-2.5 py-1 rounded-xl shrink-0 w-fit">
          <Sprout className="w-3.5 h-3.5 text-lime-300" />
          <span>積木地形與農漁牧觀察台</span>
        </span>
        <span className="text-xs font-bold text-slate-600 leading-snug">
          {question.sceneCaption}
        </span>
      </div>

      <svg
        viewBox="0 0 360 210"
        className="w-full flex-1 min-h-0 max-h-[240px] rounded-2xl border border-slate-200"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={skyId} x1="0" y1="0" x2="0" y2="120" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0F172A" />
            <stop offset="100%" stopColor="#1E3A5F" />
          </linearGradient>
          <linearGradient id={seaId} x1="0" y1="120" x2="360" y2="210" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0284C7" />
            <stop offset="100%" stopColor="#0369A1" />
          </linearGradient>
        </defs>

        <rect width="360" height="210" rx="14" fill={`url(#${skyId})`} />

        {viewMode === 'overview' && (
          <>
            {/* 積木地形四分區：丘陵 ➔ 平原 ➔ 牧場 ➔ 沿海魚塭 */}
            <circle cx="316" cy="34" r="14" fill="#FDE047" />
            {/* 丘陵積木梯田 */}
            <rect x="16" y="76" width="84" height="24" rx="4" fill="#15803D" stroke="#BBF7D0" strokeWidth="1.5" />
            <rect x="26" y="54" width="60" height="22" rx="4" fill="#16A34A" stroke="#BBF7D0" strokeWidth="1.5" />
            <rect x="34" y="48" width="12" height="6" rx="2" fill="#4ADE80" />
            <rect x="64" y="48" width="12" height="6" rx="2" fill="#4ADE80" />
            <text x="58" y="92" textAnchor="middle" fill="#ECFDF5" fontSize="10.5" fontWeight="900">
              丘陵緩坡
            </text>

            {/* 平原水田與溫室 */}
            <rect x="104" y="100" width="86" height="64" rx="6" fill="#65A30D" stroke="#ECFCCB" strokeWidth="1.6" />
            <rect x="114" y="108" width="32" height="20" rx="3" fill="#E0F2FE" fillOpacity="0.88" stroke="#38BDF8" strokeWidth="1.5" />
            <line x1="152" y1="106" x2="152" y2="156" stroke="#38BDF8" strokeWidth="4" strokeLinecap="round" />
            <text x="147" y="148" textAnchor="middle" fill="#FEFCE8" fontSize="10.5" fontWeight="900">
              平原田園
            </text>

            {/* 草地牧場 */}
            <rect x="194" y="100" width="76" height="64" rx="6" fill="#22C55E" stroke="#DCFCE7" strokeWidth="1.6" />
            <rect x="206" y="112" width="28" height="20" rx="3" fill="#EA580C" stroke="#FED7AA" strokeWidth="1.5" />
            <polygon points="203,112 220,100 237,112" fill="#9A3412" />
            <circle cx="250" cy="126" r="7" fill="#FFFFFF" stroke="#1E293B" strokeWidth="1.5" />
            <circle cx="252" cy="125" r="2" fill="#1E293B" />
            <text x="232" y="148" textAnchor="middle" fill="#052E16" fontSize="10.5" fontWeight="900">
              草地牧場
            </text>

            {/* 沿海魚塭與漁船 */}
            <rect x="274" y="100" width="72" height="64" rx="6" fill={`url(#${seaId})`} stroke="#7DD3FC" strokeWidth="1.6" />
            <rect x="282" y="110" width="24" height="18" rx="3" fill="#38BDF8" stroke="#E0F2FE" strokeWidth="1.4" />
            <rect x="312" y="110" width="24" height="18" rx="3" fill="#38BDF8" stroke="#E0F2FE" strokeWidth="1.4" />
            <path d="M294 142 H330 L324 150 H300 Z" fill="#FDE047" stroke="#78350F" strokeWidth="1.4" />
            <text x="310" y="160" textAnchor="middle" fill="#E0F2FE" fontSize="10" fontWeight="900">
              沿海魚塭
            </text>

            {/* 底部積木底座與中性指引 */}
            <rect x="16" y="172" width="328" height="26" rx="8" fill="#0F172A" stroke="#334155" strokeWidth="1.5" />
            <text x="180" y="189" textAnchor="middle" fill="#BAE6FD" fontSize="11" fontWeight="800">
              點下方分區按鈕，觀察不同自然地形與現代設施
            </text>
          </>
        )}

        {viewMode === 'land' && (
          <>
            {/* 左：平原水田與透明溫室 */}
            <rect x="18" y="24" width="156" height="142" rx="12" fill="#14532D" stroke="#86EFAC" strokeWidth="2" />
            <text x="96" y="44" textAnchor="middle" fill="#ECFDF5" fontSize="12" fontWeight="900">
              平坦灌溉平原
            </text>
            <rect x="32" y="56" width="56" height="40" rx="5" fill="#E0F2FE" fillOpacity="0.9" stroke="#38BDF8" strokeWidth="2" />
            <line x1="46" y1="56" x2="46" y2="96" stroke="#7DD3FC" strokeWidth="1.5" />
            <line x1="74" y1="56" x2="74" y2="96" stroke="#7DD3FC" strokeWidth="1.5" />
            <rect x="98" y="56" width="62" height="40" rx="5" fill="#84CC16" stroke="#D9F99D" strokeWidth="1.8" />
            <line x1="98" y1="76" x2="160" y2="76" stroke="#38BDF8" strokeWidth="4" />
            <text x="96" y="120" textAnchor="middle" fill="#FEF08A" fontSize="10.5" fontWeight="800">
              地勢平坦・灌溉水圳充足
            </text>
            <text x="96" y="138" textAnchor="middle" fill="#BBF7D0" fontSize="10" fontWeight="700">
              可建溫室、滴灌與防蟲網
            </text>

            {/* 右：丘陵排水緩坡 */}
            <rect x="186" y="24" width="156" height="142" rx="12" fill="#064E3B" stroke="#6EE7B7" strokeWidth="2" />
            <text x="264" y="44" textAnchor="middle" fill="#ECFDF5" fontSize="12" fontWeight="900">
              排水良好丘陵坡地
            </text>
            <rect x="204" y="84" width="120" height="18" rx="4" fill="#22C55E" stroke="#DCFCE7" strokeWidth="1.5" />
            <rect x="218" y="66" width="92" height="18" rx="4" fill="#16A34A" stroke="#DCFCE7" strokeWidth="1.5" />
            <rect x="234" y="50" width="60" height="16" rx="4" fill="#15803D" stroke="#DCFCE7" strokeWidth="1.5" />
            <circle cx="238" cy="74" r="5" fill="#F97316" />
            <circle cx="286" cy="74" r="5" fill="#FACC15" />
            <text x="264" y="120" textAnchor="middle" fill="#FEF08A" fontSize="10.5" fontWeight="800">
              坡度平緩・雨水不易積水
            </text>
            <text x="264" y="138" textAnchor="middle" fill="#A7F3D0" fontSize="10" fontWeight="700">
              亦可結合休閒果園導覽
            </text>

            <rect x="18" y="174" width="324" height="24" rx="8" fill="#0F172A" stroke="#334155" strokeWidth="1.5" />
            <text x="180" y="190" textAnchor="middle" fill="#BAE6FD" fontSize="11" fontWeight="800">
              比較「平原水田」與「丘陵緩坡」的排水與地形特色
            </text>
          </>
        )}

        {viewMode === 'coast' && (
          <>
            <rect x="18" y="24" width="324" height="142" rx="12" fill={`url(#${seaId})`} stroke="#7DD3FC" strokeWidth="2" />
            {/* 魚塭防風棚與打氣水車 */}
            <rect x="34" y="52" width="132" height="72" rx="8" fill="#0EA5E9" stroke="#E0F2FE" strokeWidth="2" />
            <path d="M34 52 L100 32 L166 52 Z" fill="#F8FAFC" fillOpacity="0.88" stroke="#CBD5E1" strokeWidth="2" />
            <circle cx="72" cy="88" r="12" fill="#FDE047" stroke="#78350F" strokeWidth="2" />
            <circle cx="128" cy="88" r="12" fill="#38BDF8" stroke="#E0F2FE" strokeWidth="2" strokeDasharray="4 3" />
            <text x="100" y="146" textAnchor="middle" fill="#FEF9C3" fontSize="11" fontWeight="900">
              沿海魚塭・防風棚與打氣保溫
            </text>

            {/* 港灣漁船與觀光魚市 */}
            <rect x="190" y="50" width="134" height="74" rx="8" fill="#0C4A6E" stroke="#BAE6FD" strokeWidth="2" />
            <path d="M214 96 H298 L286 112 H226 Z" fill="#F59E0B" stroke="#FEF3C7" strokeWidth="2" />
            <rect x="242" y="76" width="28" height="20" rx="3" fill="#FFFFFF" stroke="#0369A1" strokeWidth="1.6" />
            <text x="257" y="146" textAnchor="middle" fill="#E0F2FE" fontSize="11" fontWeight="900">
              天然港灣・漁船與觀光魚市
            </text>

            <rect x="18" y="174" width="324" height="24" rx="8" fill="#0F172A" stroke="#334155" strokeWidth="1.5" />
            <text x="180" y="190" textAnchor="middle" fill="#BAE6FD" fontSize="11" fontWeight="800">
              沿海低地適合魚塭養殖，天然港灣發展近海漁業與觀光
            </text>
          </>
        )}

        {viewMode === 'ranch' && (
          <>
            <rect x="18" y="24" width="324" height="142" rx="12" fill="#14532D" stroke="#86EFAC" strokeWidth="2" />
            {/* 寬廣牧場牛舍 */}
            <rect x="34" y="64" width="110" height="62" rx="8" fill="#EA580C" stroke="#FED7AA" strokeWidth="2" />
            <polygon points="28,66 89,36 150,66" fill="#9A3412" stroke="#FDBA74" strokeWidth="1.8" />
            <rect x="74" y="88" width="30" height="38" rx="4" fill="#FEF3C7" />
            <text x="89" y="148" textAnchor="middle" fill="#FEF08A" fontSize="11" fontWeight="900">
              寬廣草地・衛生畜舍與儲乳槽
            </text>

            {/* 產銷履歷與循環肥料卡片 */}
            <rect x="172" y="46" width="152" height="88" rx="10" fill="#0F172A" stroke="#4ADE80" strokeWidth="2" />
            <rect x="188" y="60" width="36" height="36" rx="6" fill="#22C55E" />
            <path d="M196 78 L203 85 L216 70" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
            <text x="274" y="74" textAnchor="middle" fill="#ECFDF5" fontSize="11.5" fontWeight="900">
              產銷履歷標章
            </text>
            <text x="274" y="92" textAnchor="middle" fill="#A7F3D0" fontSize="10" fontWeight="700">
              產地紀錄可追蹤
            </text>
            <text x="248" y="120" textAnchor="middle" fill="#FDE047" fontSize="10.5" fontWeight="800">
              畜牧發酵堆肥 ➔ 循環滋養農田
            </text>

            <rect x="18" y="174" width="324" height="24" rx="8" fill="#0F172A" stroke="#334155" strokeWidth="1.5" />
            <text x="180" y="190" textAnchor="middle" fill="#BAE6FD" fontSize="11" fontWeight="800">
              現代農漁牧結合衛生管理、產銷履歷與友善循環
            </text>
          </>
        )}
      </svg>

      {/* 互動分區觀察鈕（touch-target >= 48px，零巢狀 button） */}
      <div className="grid grid-cols-4 gap-1.5">
        {(
          [
            { id: 'overview', label: '地形全景' },
            { id: 'land', label: '平原丘陵' },
            { id: 'coast', label: '沿海魚塭' },
            { id: 'ranch', label: '牧場轉型' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            data-testid={`g4s2-soc-u1-s1-tab-${tab.id}`}
            aria-pressed={viewMode === tab.id}
            onClick={() => setViewMode(tab.id)}
            className={`touch-target rounded-xl border-2 px-2 py-1 text-xs font-black cursor-pointer transition-colors ${
              viewMode === tab.id
                ? 'bg-emerald-700 text-white border-emerald-900'
                : 'bg-slate-50 text-slate-700 border-slate-300 hover:bg-emerald-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>
    </div>
  );
};

/* ============================================================================
 * 3. 關卡 2 互動古今工業對照板 SVG（早期手工藝作坊 vs 現代自動化機械工廠）
 * ========================================================================== */

type FactoryViewMode = 'compare' | 'craft' | 'modern';

export interface FactoryEvolutionBenchSvgProps {
  question: Social4bU1Stage2Question;
}

export const FactoryEvolutionBenchSvg: React.FC<FactoryEvolutionBenchSvgProps> = ({ question }) => {
  const uid = useId().replace(/:/g, '');
  const bgId = `soc4b-u1-s2-bg-${uid}`;
  const modernId = `soc4b-u1-s2-mod-${uid}`;

  const [viewMode, setViewMode] = useState<FactoryViewMode>('compare');
  const [prevQId, setPrevQId] = useState(question.id);
  if (prevQId !== question.id) {
    setPrevQId(question.id);
    setViewMode('compare');
  }

  return (
    <div
      data-testid="g4s2-soc-u1-s2-visual"
      className="w-full h-full bg-white rounded-3xl border-2 border-orange-300 p-3 flex flex-col justify-between gap-2 shadow-xs"
    >
      <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-1">
        <span className="inline-flex items-center gap-1.5 text-xs font-black bg-orange-900 text-orange-100 px-2.5 py-1 rounded-xl shrink-0 w-fit">
          <Factory className="w-3.5 h-3.5 text-amber-300" />
          <span>積木工廠古今進化台</span>
        </span>
        <span className="text-xs font-bold text-slate-600 leading-snug">
          {question.sceneCaption}
        </span>
      </div>

      <svg
        viewBox="0 0 360 210"
        className="w-full flex-1 min-h-0 max-h-[240px] rounded-2xl border border-slate-200"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={bgId} x1="0" y1="0" x2="360" y2="210" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#1C1917" />
            <stop offset="100%" stopColor="#431407" />
          </linearGradient>
          <linearGradient id={modernId} x1="0" y1="0" x2="360" y2="210" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0F172A" />
            <stop offset="100%" stopColor="#1E3A5F" />
          </linearGradient>
        </defs>

        <rect width="360" height="210" rx="14" fill={viewMode === 'modern' ? `url(#${modernId})` : `url(#${bgId})`} />

        {viewMode === 'compare' && (
          <>
            {/* 左：早期手工藝作坊 */}
            <rect x="14" y="18" width="160" height="148" rx="12" fill="#451A03" stroke="#FDBA74" strokeWidth="2" />
            <text x="94" y="38" textAnchor="middle" fill="#FEF3C7" fontSize="12" fontWeight="900">
              早期手工藝作坊
            </text>
            {/* 木作工作台與手拉陶罐 */}
            <rect x="34" y="100" width="120" height="12" rx="3" fill="#B45309" stroke="#FDE68A" strokeWidth="1.4" />
            <rect x="44" y="112" width="10" height="24" rx="2" fill="#92400E" />
            <rect x="134" y="112" width="10" height="24" rx="2" fill="#92400E" />
            <ellipse cx="94" cy="84" rx="16" ry="14" fill="#FB923C" stroke="#FFEDD5" strokeWidth="2" />
            <rect x="84" y="64" width="20" height="8" rx="3" fill="#F97316" />
            <text x="94" y="152" textAnchor="middle" fill="#FDE68A" fontSize="10.5" fontWeight="800">
              雙手經驗・簡易工具
            </text>

            {/* 右：現代自動化機械工廠 */}
            <rect x="186" y="18" width="160" height="148" rx="12" fill="#0F172A" stroke="#38BDF8" strokeWidth="2" />
            <text x="266" y="38" textAnchor="middle" fill="#E0F2FE" fontSize="12" fontWeight="900">
              現代自動化機械工廠
            </text>
            {/* 屋頂太陽能板 */}
            <rect x="206" y="48" width="38" height="10" rx="2" fill="#38BDF8" stroke="#BAE6FD" strokeWidth="1.2" />
            <rect x="250" y="48" width="38" height="10" rx="2" fill="#38BDF8" stroke="#BAE6FD" strokeWidth="1.2" />
            {/* 機械手臂與輸送帶 */}
            <path d="M226 98 L244 72 L274 78" stroke="#FDE047" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <circle cx="244" cy="72" r="5" fill="#F97316" />
            <rect x="200" y="108" width="132" height="12" rx="6" fill="#475569" stroke="#CBD5E1" strokeWidth="1.5" />
            <rect x="214" y="92" width="18" height="16" rx="3" fill="#34D399" />
            <rect x="246" y="92" width="18" height="16" rx="3" fill="#34D399" />
            <rect x="278" y="92" width="18" height="16" rx="3" fill="#34D399" />
            <text x="266" y="152" textAnchor="middle" fill="#BAE6FD" fontSize="10.5" fontWeight="800">
              機械輸送・員工監控維護
            </text>

            <rect x="14" y="174" width="332" height="24" rx="8" fill="#0F172A" stroke="#475569" strokeWidth="1.5" />
            <text x="180" y="190" textAnchor="middle" fill="#FED7AA" fontSize="11" fontWeight="800">
              點下方按鈕可單獨放大檢視早期作坊或現代工廠細節
            </text>
          </>
        )}

        {viewMode === 'craft' && (
          <>
            <rect x="20" y="20" width="320" height="146" rx="12" fill="#451A03" stroke="#FDBA74" strokeWidth="2" />
            <text x="180" y="42" textAnchor="middle" fill="#FEF3C7" fontSize="13" fontWeight="900">
              早期手工藝作坊細節觀察
            </text>
            {/* 師傅工作台、竹籃與陶器 */}
            <rect x="44" y="108" width="272" height="14" rx="4" fill="#B45309" stroke="#FDE68A" strokeWidth="1.8" />
            {/* 陶罐 */}
            <ellipse cx="104" cy="88" rx="22" ry="18" fill="#FB923C" stroke="#FFEDD5" strokeWidth="2" />
            <rect x="92" y="64" width="24" height="9" rx="3" fill="#F97316" />
            <text x="104" y="140" textAnchor="middle" fill="#FED7AA" fontSize="10.5" fontWeight="800">
              拉坯陶藝・手工塑形
            </text>
            {/* 竹編籃 */}
            <path d="M168 78 H222 L214 106 H176 Z" fill="#FACC15" stroke="#78350F" strokeWidth="2" />
            <line x1="172" y1="88" x2="218" y2="88" stroke="#92400E" strokeWidth="1.6" />
            <line x1="175" y1="98" x2="215" y2="98" stroke="#92400E" strokeWidth="1.6" />
            <text x="195" y="140" textAnchor="middle" fill="#FED7AA" fontSize="10.5" fontWeight="800">
              竹編器物・仰賴經驗
            </text>
            {/* 文創轉型小標牌 */}
            <rect x="242" y="64" width="66" height="40" rx="6" fill="#7C2D12" stroke="#FDE047" strokeWidth="1.6" />
            <text x="275" y="82" textAnchor="middle" fill="#FEF08A" fontSize="10" fontWeight="900">
              手作溫度
            </text>
            <text x="275" y="96" textAnchor="middle" fill="#FFEDD5" fontSize="9.5" fontWeight="700">
              文創與體驗
            </text>

            <rect x="20" y="174" width="320" height="24" rx="8" fill="#0F172A" stroke="#78350F" strokeWidth="1.5" />
            <text x="180" y="190" textAnchor="middle" fill="#FED7AA" fontSize="11" fontWeight="800">
              早期以雙手與簡易工具為主，靠師傅熟練經驗慢慢製作
            </text>
          </>
        )}

        {viewMode === 'modern' && (
          <>
            <rect x="20" y="20" width="320" height="146" rx="12" fill="#0F172A" stroke="#38BDF8" strokeWidth="2" />
            <text x="180" y="40" textAnchor="middle" fill="#E0F2FE" fontSize="13" fontWeight="900">
              現代自動化機械工廠細節觀察
            </text>
            {/* 屋頂太陽能與淨水標示 */}
            <rect x="38" y="50" width="84" height="18" rx="4" fill="#0284C7" stroke="#BAE6FD" strokeWidth="1.5" />
            <text x="80" y="63" textAnchor="middle" fill="#E0F2FE" fontSize="10" fontWeight="800">
              太陽能＋淨水
            </text>
            {/* 中控面板與進修員工 */}
            <rect x="234" y="50" width="88" height="44" rx="6" fill="#1E293B" stroke="#34D399" strokeWidth="1.8" />
            <text x="278" y="69" textAnchor="middle" fill="#A7F3D0" fontSize="10" fontWeight="900">
              員工中控台
            </text>
            <text x="278" y="84" textAnchor="middle" fill="#E2E8F0" fontSize="9.5" fontWeight="700">
              設定・品管・維修
            </text>
            {/* 自動化輸送帶與積木成品 */}
            <path d="M98 112 L124 80 L164 88" stroke="#FDE047" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <circle cx="124" cy="80" r="6" fill="#F97316" />
            <rect x="38" y="120" width="212" height="14" rx="7" fill="#475569" stroke="#CBD5E1" strokeWidth="1.6" />
            {[56, 94, 132, 170, 208].map((x) => (
              <rect key={x} x={x} y="102" width="22" height="18" rx="3" fill="#34D399" stroke="#ECFDF5" strokeWidth="1.5" />
            ))}
            {/* 接軌出貨貨車 */}
            <rect x="262" y="106" width="38" height="24" rx="4" fill="#FDE047" stroke="#78350F" strokeWidth="1.6" />
            <path d="M300 112 H316 L322 120 V130 H300 Z" fill="#EF4444" />
            <circle cx="274" cy="133" r="5" fill="#E2E8F0" />
            <circle cx="310" cy="133" r="5" fill="#E2E8F0" />
            <text x="180" y="156" textAnchor="middle" fill="#BAE6FD" fontSize="10.5" fontWeight="800">
              機械大量穩定生產 ➔ 員工監控維護 ➔ 銜接物流車隊
            </text>

            <rect x="20" y="174" width="320" height="24" rx="8" fill="#1E293B" stroke="#38BDF8" strokeWidth="1.5" />
            <text x="180" y="190" textAnchor="middle" fill="#BAE6FD" fontSize="11" fontWeight="800">
              現代工廠兼顧效率、員工進修、跨業合作與節能環保
            </text>
          </>
        )}
      </svg>

      {/* 互動視角切換鈕（touch-target >= 48px，零巢狀 button） */}
      <div className="grid grid-cols-3 gap-1.5">
        {(
          [
            { id: 'compare', label: '古今對照' },
            { id: 'craft', label: '早期手作' },
            { id: 'modern', label: '現代機械' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            data-testid={`g4s2-soc-u1-s2-tab-${tab.id}`}
            aria-pressed={viewMode === tab.id}
            onClick={() => setViewMode(tab.id)}
            className={`touch-target rounded-xl border-2 px-2 py-1 text-xs xl:text-sm font-black cursor-pointer transition-colors ${
              viewMode === tab.id
                ? 'bg-orange-700 text-white border-orange-900'
                : 'bg-slate-50 text-slate-700 border-slate-300 hover:bg-orange-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>
    </div>
  );
};

/* ============================================================================
 * 4. 關卡 3 互動合金車城服務街區圖 SVG（超商金融、物流交通、醫療媒體）
 * ========================================================================== */

type ServiceDistrictView = 'all' | 'retail' | 'logistics' | 'care';

export interface AlloyCityServiceMapSvgProps {
  question: Social4bU1Stage3Question;
}

export const AlloyCityServiceMapSvg: React.FC<AlloyCityServiceMapSvgProps> = ({ question }) => {
  const uid = useId().replace(/:/g, '');
  const bgId = `soc4b-u1-s3-bg-${uid}`;

  const [district, setDistrict] = useState<ServiceDistrictView>('all');
  const [prevQId, setPrevQId] = useState(question.id);
  if (prevQId !== question.id) {
    setPrevQId(question.id);
    setDistrict('all');
  }

  const isDim = (zone: Exclude<ServiceDistrictView, 'all'>) =>
    district !== 'all' && district !== zone;

  return (
    <div
      data-testid="g4s2-soc-u1-s3-visual"
      className="w-full h-full bg-white rounded-3xl border-2 border-amber-300 p-3 flex flex-col justify-between gap-2 shadow-xs"
    >
      <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-1">
        <span className="inline-flex items-center gap-1.5 text-xs font-black bg-amber-900 text-amber-100 px-2.5 py-1 rounded-xl shrink-0 w-fit">
          <Building2 className="w-3.5 h-3.5 text-amber-300" />
          <span>合金車城服務街區圖</span>
        </span>
        <span className="text-xs font-bold text-slate-600 leading-snug">
          {question.sceneCaption}
        </span>
      </div>

      <svg
        viewBox="0 0 360 210"
        className="w-full flex-1 min-h-0 max-h-[240px] rounded-2xl border border-slate-200"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={bgId} x1="0" y1="0" x2="360" y2="210" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0F172A" />
            <stop offset="100%" stopColor="#1E293B" />
          </linearGradient>
        </defs>

        <rect width="360" height="210" rx="14" fill={`url(#${bgId})`} />

        {/* 街區道路 */}
        <rect x="14" y="118" width="332" height="44" rx="8" fill="#334155" stroke="#64748B" strokeWidth="1.5" />
        <line x1="28" y1="140" x2="332" y2="140" stroke="#FDE047" strokeWidth="2.5" strokeDasharray="12 10" />

        {/* 建築 1：街口便利商店（零售與生活服務） */}
        <g opacity={isDim('retail') ? 0.35 : 1}>
          <rect x="20" y="34" width="76" height="72" rx="6" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="2" />
          <rect x="20" y="34" width="76" height="16" rx="4" fill="#EA580C" />
          <rect x="28" y="28" width="12" height="6" rx="1.5" fill="#FDBA74" />
          <rect x="74" y="28" width="12" height="6" rx="1.5" fill="#FDBA74" />
          <text x="58" y="45" textAnchor="middle" fill="#FFFFFF" fontSize="9.5" fontWeight="900">
            便利商店
          </text>
          <rect x="30" y="58" width="24" height="24" rx="3" fill="#38BDF8" />
          <rect x="62" y="58" width="24" height="36" rx="3" fill="#92400E" />
          <text x="58" y="102" textAnchor="middle" fill="#78350F" fontSize="9" fontWeight="800">
            咖啡・代收
          </text>
        </g>

        {/* 建築 2：銀行（金融服務） */}
        <g opacity={isDim('retail') ? 0.35 : 1}>
          <rect x="104" y="30" width="74" height="76" rx="6" fill="#E0F2FE" stroke="#0284C7" strokeWidth="2" />
          <polygon points="100,32 141,14 182,32" fill="#0369A1" />
          <text x="141" y="48" textAnchor="middle" fill="#0C4A6E" fontSize="10" fontWeight="900">
            銀行金融
          </text>
          <rect x="114" y="56" width="10" height="32" rx="2" fill="#7DD3FC" />
          <rect x="136" y="56" width="10" height="32" rx="2" fill="#7DD3FC" />
          <rect x="158" y="56" width="10" height="32" rx="2" fill="#7DD3FC" />
          <text x="141" y="101" textAnchor="middle" fill="#0369A1" fontSize="9" fontWeight="800">
            開戶・存提款
          </text>
        </g>

        {/* 建築 3：社區診所（醫療照護） */}
        <g opacity={isDim('care') ? 0.35 : 1}>
          <rect x="186" y="34" width="74" height="72" rx="6" fill="#ECFDF5" stroke="#10B981" strokeWidth="2" />
          <rect x="216" y="44" width="14" height="32" rx="2" fill="#10B981" />
          <rect x="207" y="53" width="32" height="14" rx="2" fill="#10B981" />
          <text x="223" y="96" textAnchor="middle" fill="#065F46" fontSize="9.5" fontWeight="900">
            醫療診所
          </text>
        </g>

        {/* 建築 4：新聞媒體與餐飲旅宿 */}
        <g opacity={isDim('care') ? 0.35 : 1}>
          <rect x="268" y="34" width="74" height="72" rx="6" fill="#EDE9FE" stroke="#8B5CF6" strokeWidth="2" />
          <circle cx="305" cy="58" r="11" fill="#6D28D9" />
          <path d="M298 52 Q305 44 312 52" stroke="#FDE047" strokeWidth="2" fill="none" />
          <text x="305" y="84" textAnchor="middle" fill="#4C1D95" fontSize="9.5" fontWeight="900">
            媒體・觀光
          </text>
          <text x="305" y="99" textAnchor="middle" fill="#5B21B6" fontSize="8.5" fontWeight="800">
            採訪・餐飲
          </text>
        </g>

        {/* 道路上的迷你合金冷藏物流車與公車 */}
        <g opacity={isDim('logistics') ? 0.35 : 1}>
          {/* 合金物流小貨車 */}
          <rect x="52" y="122" width="54" height="24" rx="4" fill="#FDE047" stroke="#78350F" strokeWidth="1.8" />
          <path d="M106 127 H122 L128 135 V146 H106 Z" fill="#EF4444" stroke="#7F1D1D" strokeWidth="1.6" />
          <rect x="110" y="129" width="9" height="6" rx="1.5" fill="#E0F2FE" />
          <circle cx="68" cy="148" r="6" fill="#0F172A" stroke="#E2E8F0" strokeWidth="2" />
          <circle cx="116" cy="148" r="6" fill="#0F172A" stroke="#E2E8F0" strokeWidth="2" />
          <text x="79" y="138" textAnchor="middle" fill="#78350F" fontSize="9" fontWeight="900">
            冷藏物流
          </text>

          {/* 大眾接駁公車 */}
          <rect x="208" y="122" width="92" height="24" rx="5" fill="#38BDF8" stroke="#0C4A6E" strokeWidth="1.8" />
          <rect x="218" y="126" width="16" height="9" rx="2" fill="#E0F2FE" />
          <rect x="240" y="126" width="16" height="9" rx="2" fill="#E0F2FE" />
          <rect x="262" y="126" width="16" height="9" rx="2" fill="#E0F2FE" />
          <circle cx="228" cy="148" r="6" fill="#0F172A" stroke="#E2E8F0" strokeWidth="2" />
          <circle cx="282" cy="148" r="6" fill="#0F172A" stroke="#E2E8F0" strokeWidth="2" />
        </g>

        <rect x="14" y="174" width="332" height="24" rx="8" fill="#0F172A" stroke="#475569" strokeWidth="1.5" />
        <text x="180" y="190" textAnchor="middle" fill="#FDE68A" fontSize="11" fontWeight="800">
          {district === 'all'
            ? '街區全覽：多元服務業分工互助，守護日常食衣住行'
            : district === 'retail'
              ? '超商金融區：日用品販售、煮咖啡、代收費、開戶與存提款'
              : district === 'logistics'
                ? '物流交通道：冷藏合金貨車配送生鮮包裹與大眾接駁公車'
                : '醫療媒體區：診所醫護照護、新聞採訪報導與餐飲觀光接待'}
        </text>
      </svg>

      {/* 互動街區檢視鈕（touch-target >= 48px，零巢狀 button） */}
      <div className="grid grid-cols-4 gap-1.5">
        {(
          [
            { id: 'all', label: '街區全覽' },
            { id: 'retail', label: '超商金融' },
            { id: 'logistics', label: '物流交通' },
            { id: 'care', label: '醫療媒體' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            data-testid={`g4s2-soc-u1-s3-tab-${tab.id}`}
            aria-pressed={district === tab.id}
            onClick={() => setDistrict(tab.id)}
            className={`touch-target rounded-xl border-2 px-2 py-1 text-xs font-black cursor-pointer transition-colors ${
              district === tab.id
                ? 'bg-amber-700 text-white border-amber-900'
                : 'bg-slate-50 text-slate-700 border-slate-300 hover:bg-amber-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>
    </div>
  );
};

/* ============================================================================
 * 5. 關卡 4 互動供應鏈圖 SVG（農漁牧原料 ➔ 工業加工 ➔ 物流配送 ➔ 商店服務）
 *    嚴格防破梗：作答前絕不預先亮起答案站點，點擊按鈕只檢視該站一般分工說明
 * ========================================================================== */

const STATION_META: readonly {
  id: SupplyChainStationId;
  shortLabel: string;
  svgLabel: string;
  desc: string;
  x: number;
  accent: string;
}[] = [
  {
    id: 'farm',
    shortLabel: '1 農漁牧',
    svgLabel: '農漁牧原料',
    desc: '農田、茶園、魚塭與牧場順應自然環境，生產新鮮食材與天然原料。',
    x: 16,
    accent: '#22C55E',
  },
  {
    id: 'factory',
    shortLabel: '2 工業加工',
    svgLabel: '工業加工',
    desc: '工廠將原料殺菌、烘焙、分切或裝罐密封，製成安全好保存的商品。',
    x: 102,
    accent: '#F97316',
  },
  {
    id: 'logistics',
    shortLabel: '3 物流配送',
    svgLabel: '物流配送',
    desc: '合金貨車隊依需求常溫或冷藏控溫，將商品安全準時送往各地門市。',
    x: 188,
    accent: '#38BDF8',
  },
  {
    id: 'retail',
    shortLabel: '4 商店服務',
    svgLabel: '商店服務',
    desc: '超商、超市、茶行與早餐店上架陳列並親切結帳，送到消費者手上。',
    x: 274,
    accent: '#FACC15',
  },
];

export interface SupplyChainMapSvgProps {
  question: Social4bU1Stage4Question;
  stepSolved: boolean;
}

export const SupplyChainMapSvg: React.FC<SupplyChainMapSvgProps> = ({ question, stepSolved }) => {
  const uid = useId().replace(/:/g, '');
  const bgId = `soc4b-u1-s4-bg-${uid}`;

  // 嚴格防破梗：每題開始預設為 null（絕不預先亮起任何答案站點）
  const [inspected, setInspected] = useState<SupplyChainStationId | null>(null);
  const [prevQId, setPrevQId] = useState(question.id);
  if (prevQId !== question.id) {
    setPrevQId(question.id);
    setInspected(null);
  }

  const activeInfo = inspected ? STATION_META.find((s) => s.id === inspected) : null;

  return (
    <div
      data-testid="g4s2-soc-u1-s4-visual"
      className="w-full h-full bg-white rounded-3xl border-2 border-teal-300 p-3 flex flex-col justify-between gap-2 shadow-xs"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-black bg-teal-900 text-teal-100 px-2.5 py-1 rounded-xl shrink-0">
          <MapPin className="w-3.5 h-3.5 text-teal-300" />
          <span>從產地到餐桌供應鏈圖</span>
        </span>
        <span className="text-xs font-black text-teal-900 bg-teal-50 px-2.5 py-0.5 rounded-lg border border-teal-200 truncate">
          追蹤：{question.productName}
        </span>
      </div>

      <svg
        viewBox="0 0 360 210"
        className="w-full flex-1 min-h-0 max-h-[240px] rounded-2xl border border-slate-200"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={bgId} x1="0" y1="0" x2="360" y2="210" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0F172A" />
            <stop offset="100%" stopColor="#134E4A" />
          </linearGradient>
        </defs>

        <rect width="360" height="210" rx="14" fill={`url(#${bgId})`} />

        <text x="180" y="26" textAnchor="middle" fill="#99F6E4" fontSize="11.5" fontWeight="900">
          跨產業四站接力（點擊下方站點按鈕自由檢視分工）
        </text>

        {/* 四站積木方塊與接力箭頭 */}
        {STATION_META.map((st, idx) => {
          const isInspected = inspected === st.id;
          const isSolvedLit =
            stepSolved &&
            (question.solvedHighlightStation === 'all' ||
              question.solvedHighlightStation === st.id);

          const strokeColor = isSolvedLit
            ? '#34D399'
            : isInspected
              ? '#FDE047'
              : '#64748B';
          const fillColor = isSolvedLit
            ? '#065F46'
            : isInspected
              ? '#1E293B'
              : '#0F172A';

          return (
            <g key={st.id}>
              {/* 積木上方凸點 */}
              <rect x={st.x + 12} y="38" width="14" height="6" rx="2" fill={st.accent} />
              <rect x={st.x + 44} y="38" width="14" height="6" rx="2" fill={st.accent} />
              {/* 站點卡片 */}
              <rect
                x={st.x}
                y="44"
                width="70"
                height="86"
                rx="10"
                fill={fillColor}
                stroke={strokeColor}
                strokeWidth={isSolvedLit || isInspected ? 3 : 1.8}
              />
              {/* 站點編號膠囊 */}
              <circle cx={st.x + 35} cy="64" r="12" fill={st.accent} />
              <text
                x={st.x + 35}
                y="68"
                textAnchor="middle"
                fill="#0F172A"
                fontSize="12"
                fontWeight="900"
              >
                {idx + 1}
              </text>
              {/* 簡潔圖示線條 */}
              <rect x={st.x + 14} y="84" width="42" height="10" rx="3" fill={st.accent} fillOpacity="0.28" />
              <text
                x={st.x + 35}
                y="114"
                textAnchor="middle"
                fill="#F8FAFC"
                fontSize="10.5"
                fontWeight="900"
              >
                {st.svgLabel}
              </text>

              {/* 往下一站的接力箭頭 */}
              {idx < 3 && (
                <path
                  d={`M${st.x + 73} 87 H${st.x + 83} M${st.x + 79} 82 L${st.x + 84} 87 L${st.x + 79} 92`}
                  stroke={isSolvedLit ? '#34D399' : '#99F6E4'}
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}
            </g>
          );
        })}

        {/* 底部檢視資訊面板（中性角色介紹，絕不提前破梗） */}
        <rect x="16" y="144" width="328" height="52" rx="10" fill="#0F172A" stroke="#5EEAD4" strokeWidth="1.6" />
        {activeInfo ? (
          <>
            <text x="180" y="164" textAnchor="middle" fill="#FDE047" fontSize="11.5" fontWeight="900">
              站點檢視：{activeInfo.svgLabel}
            </text>
            <text x="180" y="183" textAnchor="middle" fill="#E2E8F0" fontSize="10.2" fontWeight="700">
              {activeInfo.desc}
            </text>
          </>
        ) : (
          <>
            <text x="180" y="165" textAnchor="middle" fill="#99F6E4" fontSize="11.5" fontWeight="900">
              {stepSolved
                ? '接力確認完成！各站產業環環相扣、缺一不可！'
                : '尚未點選檢視站點（作答前不預先亮起答案）'}
            </text>
            <text x="180" y="183" textAnchor="middle" fill="#CBD5E1" fontSize="10.5" fontWeight="700">
              點下方 1～4 站按鈕，可自由查看每站負責的工作角色
            </text>
          </>
        )}
      </svg>

      {/* 四站互動檢視鈕（touch-target >= 48px，零巢狀 button） */}
      <div className="grid grid-cols-4 gap-1.5">
        {STATION_META.map((st) => {
          const isSelected = inspected === st.id;
          return (
            <button
              key={st.id}
              type="button"
              data-testid={`g4s2-soc-u1-s4-station-${st.id}`}
              aria-pressed={isSelected}
              onClick={() => setInspected((prev) => (prev === st.id ? null : st.id))}
              className={`touch-target rounded-xl border-2 px-1.5 py-1 text-xs font-black cursor-pointer transition-colors ${
                isSelected
                  ? 'bg-teal-700 text-white border-teal-900'
                  : 'bg-slate-50 text-slate-700 border-slate-300 hover:bg-teal-50'
              }`}
            >
              {st.shortLabel}
            </button>
          );
        })}
      </div>
    </div>
  );
};
