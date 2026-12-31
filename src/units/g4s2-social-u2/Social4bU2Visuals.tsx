import React, { useEffect, useId, useState } from 'react';
import { Activity, HeartHandshake, Lock, Map, TrainFront, Users } from 'lucide-react';
import type { StageMeta } from '../../types/unit';
import type {
  Stage1VisualSpec,
  Stage2VisualSpec,
  Stage3VisualSpec,
  Stage4VisualSpec,
} from './social4bU2Engine';

/* ============================================================================
 * 1. 單元主標章（供 HomePage 大卡右上角使用）＆ 5 枚原創 SVG 榮譽徽章展示櫃
 *    所有 <defs> 一律使用 useId()（去除冒號），嚴格零 <title>、零 title=、零 data-tooltip
 * ========================================================================== */

export const Social4bU2EmblemSvg: React.FC<{ className?: string }> = ({
  className = 'w-12 h-12',
}) => {
  const uid = useId().replace(/:/g, '');
  const bgGradId = `soc4b-u2-emb-bg-${uid}`;
  const goldGradId = `soc4b-u2-emb-gold-${uid}`;
  const trainGradId = `soc4b-u2-emb-train-${uid}`;

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={bgGradId} x1="4" y1="4" x2="60" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#881337" />
          <stop offset="100%" stopColor="#be123c" />
        </linearGradient>
        <linearGradient id={goldGradId} x1="12" y1="12" x2="52" y2="52" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fde047" />
          <stop offset="100%" stopColor="#f59e0b" />
        </linearGradient>
        <linearGradient id={trainGradId} x1="20" y1="16" x2="44" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fff1f2" />
          <stop offset="100%" stopColor="#fecdd3" />
        </linearGradient>
      </defs>
      <rect
        x="4"
        y="4"
        width="56"
        height="56"
        rx="15"
        fill={`url(#${bgGradId})`}
        stroke="#fda4af"
        strokeWidth="2.8"
      />
      {/* 遠山與平原剪影 */}
      <path d="M8 44 L22 28 L34 39 L45 32 L56 44 V52 H8 Z" fill="#9f1239" opacity="0.78" />
      {/* 環島鐵軌 */}
      <path d="M14 52 L24 41 M50 52 L40 41" stroke={`url(#${goldGradId})`} strokeWidth="2.6" strokeLinecap="round" />
      <path d="M20 46 H44 M17 50 H47" stroke="#fde68a" strokeWidth="2" strokeLinecap="round" />
      {/* 迷你紅白列車車頭 */}
      <rect
        x="20"
        y="15"
        width="24"
        height="26"
        rx="7"
        fill={`url(#${trainGradId})`}
        stroke="#881337"
        strokeWidth="2.2"
      />
      <rect x="24" y="19" width="16" height="9" rx="3" fill="#0f172a" />
      <rect x="20" y="30" width="24" height="4.5" fill="#e11d48" />
      <circle cx="25.5" cy="37" r="2.2" fill="#facc15" />
      <circle cx="38.5" cy="37" r="2.2" fill="#facc15" />
      <circle cx="32" cy="11.5" r="2.3" fill="#fde047" />
    </svg>
  );
};

const Social4bU2BadgeIconSvg: React.FC<{ stageNumber: number; accentColor: string }> = ({
  stageNumber,
  accentColor,
}) => {
  const uid = useId().replace(/:/g, '');
  const cupGradId = `soc4b-u2-badge-cup-${uid}`;
  const cardGradId = `soc4b-u2-badge-card-${uid}`;

  if (stageNumber === 5) {
    return (
      <svg viewBox="0 0 48 48" className="w-10 h-10 shrink-0" aria-hidden="true">
        <defs>
          <linearGradient id={cupGradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fde047" />
            <stop offset="100%" stopColor="#d97706" />
          </linearGradient>
        </defs>
        <circle cx="24" cy="24" r="21" fill="#fff1f2" stroke="#be123c" strokeWidth="2.5" />
        <path
          d="M16 14 H32 V22.5 C32 27.2 28.5 30.5 24 30.5 C19.5 30.5 16 27.2 16 22.5 V14 Z"
          fill={`url(#${cupGradId})`}
          stroke="#881337"
          strokeWidth="2"
        />
        <path d="M16 16 H12 C12 20 13.5 22 16 22.5" stroke="#881337" strokeWidth="2" fill="none" />
        <path d="M32 16 H36 C36 20 34.5 22 32 22.5" stroke="#881337" strokeWidth="2" fill="none" />
        <path d="M24 30.5 V35.5 M17 35.5 H31" stroke="#881337" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="24" cy="22" r="2.8" fill="#881337" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 48 48" className="w-10 h-10 shrink-0" aria-hidden="true">
      <defs>
        <linearGradient id={cardGradId} x1="8" y1="8" x2="40" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#881337" />
          <stop offset="100%" stopColor="#be123c" />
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
        fill={`url(#${cardGradId})`}
        stroke={accentColor}
        strokeWidth="1.8"
      />
      {stageNumber === 1 && (
        <>
          {/* 鐵道地形探勘章 */}
          <path d="M13 31 L20 20 L26 26 L31 18 L36 31 Z" fill="#fda4af" />
          <path d="M13 33 H35" stroke="#fde047" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="17" cy="29" r="1.8" fill="#fff1f2" />
          <circle cx="22" cy="29" r="1.8" fill="#fff1f2" />
        </>
      )}
      {stageNumber === 2 && (
        <>
          {/* 車站流量調度章 */}
          <circle cx="24" cy="24" r="9.5" fill="none" stroke="#fde047" strokeWidth="2" />
          <path d="M18 22 H24 M21 19 V25" stroke="#86efac" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M26 27 H31" stroke="#fda4af" strokeWidth="2.2" strokeLinecap="round" />
        </>
      )}
      {stageNumber === 3 && (
        <>
          {/* 世代趨勢觀察章 */}
          <circle cx="18" cy="21" r="2.8" fill="#fde047" />
          <path d="M15 30 C15 26.5 21 26.5 21 30" fill="#fde047" />
          <circle cx="29" cy="19" r="3.4" fill="#fbcfe8" />
          <path d="M25 30 C25 25.5 33 25.5 33 30" fill="#fbcfe8" />
        </>
      )}
      {stageNumber === 4 && (
        <>
          {/* 友善共融家鄉章 */}
          <path d="M14 24 L24 15 L34 24 V33 H14 Z" fill="#2dd4bf" stroke="#f0fdfa" strokeWidth="1.6" />
          <path
            d="M24 28 C21 26 20 23.5 22 22.3 C23 21.8 24 22.7 24 22.7 C24 22.7 25 21.8 26 22.3 C28 23.5 27 26 24 28 Z"
            fill="#fff1f2"
          />
        </>
      )}
    </svg>
  );
};

export interface Social4bU2BadgesProps {
  stages: StageMeta[];
  unlockedMap: Record<string, boolean>;
}

export const Social4bU2Badges: React.FC<Social4bU2BadgesProps> = ({ stages, unlockedMap }) => {
  const unlockedCount = stages.filter((s) => unlockedMap[s.id]).length;

  return (
    <section
      aria-label="環島鐵道調度站榮譽徽章櫃"
      className="bg-white rounded-2xl border-2 border-rose-200 px-4 py-2.5 space-y-2"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <TrainFront className="w-5 h-5 text-rose-700" />
          <h3 className="text-sm font-black text-slate-900">鐵道調度站榮譽徽章櫃</h3>
        </div>
        <span className="text-xs font-black bg-slate-900 text-rose-200 px-3 py-0.5 rounded-full tabular-nums-mono">
          已解鎖 {unlockedCount} ∕ {stages.length}
        </span>
      </div>

      <div className="grid grid-cols-5 gap-2">
        {stages.map((stage) => {
          const unlocked = Boolean(unlockedMap[stage.id]);
          return (
            <div
              key={stage.badge.id}
              data-testid={`g4s2-soc-u2-badge-slot-${stage.id}`}
              data-unlocked={unlocked ? 'true' : 'false'}
              className={`rounded-xl border-2 px-2.5 py-2 flex items-center gap-2 transition-all ${
                unlocked
                  ? 'bg-rose-50/85 border-rose-400 shadow-xs'
                  : 'bg-slate-50 border-slate-200 opacity-75'
              }`}
            >
              {unlocked ? (
                <Social4bU2BadgeIconSvg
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
 * 2. 關卡 1 互動 SVG 地形與人口分布剖面圖（平原／盆地、早期礦區聚落、山地／丘陵）
 *    作答前不提前亮起正確答案，純由孩子手動切換檢視
 * ========================================================================== */

type TerrainTab = 'overview' | 'plain' | 'mountain' | 'mining';

export interface Stage1TerrainRailMapProps {
  visual: Stage1VisualSpec;
  stepSolved: boolean;
  resetKey: string;
}

export const Stage1TerrainRailMapSvg: React.FC<Stage1TerrainRailMapProps> = ({
  visual,
  stepSolved,
  resetKey,
}) => {
  const uid = useId().replace(/:/g, '');
  const skyGradId = `soc-u2-s1-sky-${uid}`;
  const plainGradId = `soc-u2-s1-plain-${uid}`;
  const mtnGradId = `soc-u2-s1-mtn-${uid}`;

  const [tab, setTab] = useState<TerrainTab>('overview');

  useEffect(() => {
    setTab('overview');
  }, [resetKey]);

  const captionByTab: Record<TerrainTab, string> = {
    overview: '點下方按鈕切換檢視「平原／盆地」「山地／丘陵」「早期礦區」，對照地形與房屋疏密！',
    plain: '觀察平坦開闊的平原與盆地：鐵公路筆直交會，車站、學校、商店與住宅緊密相連。',
    mountain: '觀察地勢起伏大的山地與丘陵：山路蜿蜒、平地腹地小，住家彼此相距較遠。',
    mining: '觀察早期礦區聚落（如新北瑞芳九份）：山坡上開鑿礦坑，吸引許多採礦家庭依山聚居。',
  };

  return (
    <div
      data-testid="soc-u2-s1-visual"
      className="w-full h-full flex flex-col justify-between gap-2 min-h-0"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-black bg-rose-900 text-rose-100 px-2.5 py-1 rounded-lg">
          <Map className="w-3.5 h-3.5 text-amber-300" />
          <span>環島鐵道地形剖面圖・{visual.stationLabel}</span>
        </span>
        <span className="text-xs font-bold text-slate-500">
          {stepSolved ? '勘查紀錄確認' : '自由切換區域觀察'}
        </span>
      </div>

      <div className="flex-1 min-h-0 flex items-center justify-center rounded-2xl bg-rose-50/70 border-2 border-rose-200 p-1.5 overflow-hidden">
        <svg
          viewBox="0 0 460 236"
          className="w-full h-full max-h-[236px] xl:max-h-[300px]"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={skyGradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#e0f2fe" />
              <stop offset="100%" stopColor="#fff1f2" />
            </linearGradient>
            <linearGradient id={plainGradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#bbf7d0" />
              <stop offset="100%" stopColor="#4ade80" />
            </linearGradient>
            <linearGradient id={mtnGradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#65a30d" />
              <stop offset="100%" stopColor="#166534" />
            </linearGradient>
          </defs>

          <rect width="460" height="236" rx="14" fill={`url(#${skyGradId})`} />
          {/* 柔和雲朵與暖陽 */}
          <circle cx="408" cy="36" r="18" fill="#fef08a" opacity="0.92" />
          <g fill="#ffffff" opacity="0.82">
            <ellipse cx="92" cy="36" rx="22" ry="9" />
            <ellipse cx="110" cy="34" rx="16" ry="8" />
            <ellipse cx="268" cy="40" rx="20" ry="8" />
          </g>

          {/* 右側高山與丘陵地形 */}
          <path d="M298 168 L352 62 L396 116 L432 76 L460 120 V236 H298 Z" fill={`url(#${mtnGradId})`} />
          {/* 中右早期礦區階梯山坡 */}
          <path d="M188 176 Q236 122 290 108 L324 148 L324 236 H188 Z" fill="#a16207" opacity="0.88" />
          <path d="M192 176 Q238 130 288 118 L314 148 L314 182 H192 Z" fill="#ca8a04" opacity="0.72" />

          {/* 左側廣闊平原與盆地地形 */}
          <path d="M0 168 H210 L210 236 H0 Z" fill={`url(#${plainGradId})`} />
          {/* 河岸水源藍色絲帶 */}
          <path d="M148 168 Q162 192 146 236 H170 Q186 192 168 168 Z" fill="#38bdf8" opacity="0.82" />

          {/* 左區：平原都市密集高樓與車站 */}
          <g>
            <rect x="20" y="102" width="24" height="66" rx="3" fill="#be123c" />
            <rect x="25" y="110" width="5" height="6" fill="#fef08a" />
            <rect x="34" y="110" width="5" height="6" fill="#fef08a" />
            <rect x="25" y="122" width="5" height="6" fill="#fef08a" />
            <rect x="34" y="122" width="5" height="6" fill="#fef08a" />

            <rect x="48" y="88" width="28" height="80" rx="3" fill="#0f766e" />
            <rect x="53" y="96" width="6" height="7" fill="#fde68a" />
            <rect x="64" y="96" width="6" height="7" fill="#fde68a" />
            <rect x="53" y="110" width="6" height="7" fill="#fde68a" />
            <rect x="64" y="110" width="6" height="7" fill="#fde68a" />
            <rect x="53" y="124" width="6" height="7" fill="#fde68a" />
            <rect x="64" y="124" width="6" height="7" fill="#fde68a" />

            <rect x="80" y="114" width="24" height="54" rx="3" fill="#f59e0b" />
            <rect x="108" y="124" width="34" height="44" rx="4" fill="#ffffff" stroke="#881337" strokeWidth="2" />
            <path d="M104 126 L125 110 L146 126 Z" fill="#e11d48" />
            <rect x="120" y="144" width="10" height="24" rx="2" fill="#881337" />

            {/* 密集居民光點 */}
            {[26, 40, 56, 72, 88, 102, 118, 134, 152, 178].map((px, i) => (
              <circle
                key={px}
                cx={px}
                cy={i % 2 === 0 ? 182 : 192}
                r="3.2"
                fill="#881337"
              />
            ))}
          </g>

          {/* 環島鐵軌與紅白小火車 */}
          <rect x="0" y="200" width="460" height="10" fill="#475569" />
          <path d="M0 205 H460" stroke="#e2e8f0" strokeWidth="2" strokeDasharray="8 6" />
          {/* 迷你紅白列車 */}
          <g transform="translate(52, 184)">
            <rect x="0" y="0" width="46" height="16" rx="5" fill="#ffffff" stroke="#be123c" strokeWidth="2" />
            <rect x="0" y="9" width="46" height="4" fill="#e11d48" />
            <rect x="6" y="3" width="8" height="5" rx="1" fill="#0f172a" />
            <rect x="18" y="3" width="8" height="5" rx="1" fill="#0f172a" />
            <rect x="30" y="3" width="8" height="5" rx="1" fill="#0f172a" />
            <circle cx="10" cy="17" r="3" fill="#1e293b" />
            <circle cx="36" cy="17" r="3" fill="#1e293b" />
          </g>

          {/* 中右區：早期山坡礦區聚落與礦坑拱門 */}
          <g>
            {/* 礦坑入口拱門 */}
            <path d="M248 166 V148 A12 12 0 0 1 272 148 V166 Z" fill="#1e293b" stroke="#fde047" strokeWidth="2" />
            <path d="M246 166 H274" stroke="#f59e0b" strokeWidth="2.4" />
            {/* 依山階梯小屋與紅燈籠點 */}
            <rect x="212" y="148" width="22" height="16" rx="2" fill="#fffbeb" stroke="#92400e" strokeWidth="1.6" />
            <path d="M210 148 L223 139 L236 148 Z" fill="#b45309" />
            <rect x="234" y="128" width="22" height="16" rx="2" fill="#fffbeb" stroke="#92400e" strokeWidth="1.6" />
            <path d="M232 128 L245 119 L258 128 Z" fill="#b45309" />
            <rect x="274" y="132" width="20" height="15" rx="2" fill="#fffbeb" stroke="#92400e" strokeWidth="1.6" />
            <path d="M272 132 L284 123 L296 132 Z" fill="#b45309" />
            <circle cx="228" cy="144" r="2.5" fill="#ef4444" />
            <circle cx="268" cy="136" r="2.5" fill="#ef4444" />
          </g>

          {/* 右區：山地丘陵（零星農舍與蜿蜒山路） */}
          <g>
            <path d="M328 196 Q356 170 374 152 T414 126" stroke="#fde68a" strokeWidth="2.5" strokeDasharray="4 3" fill="none" />
            <rect x="366" y="138" width="18" height="13" rx="2" fill="#f8fafc" stroke="#14532d" strokeWidth="1.5" />
            <path d="M364 138 L375 130 L386 138 Z" fill="#be123c" />
            <rect x="412" y="156" width="18" height="13" rx="2" fill="#f8fafc" stroke="#14532d" strokeWidth="1.5" />
            <path d="M410 156 L421 148 L432 156 Z" fill="#be123c" />
            {/* 森林樹木 */}
            <polygon points="348,118 340,136 356,136" fill="#15803d" />
            <polygon points="434,116 426,134 442,134" fill="#15803d" />
          </g>

          {/* 區域標籤膠囊（中性地形名稱，絕不洩答） */}
          <g fontSize="11.5" fontWeight="900">
            <rect x="14" y="14" width="96" height="22" rx="11" fill="#881337" />
            <text x="62" y="29" textAnchor="middle" fill="#fef08a">
              平原與盆地區
            </text>
            <rect x="200" y="14" width="102" height="22" rx="11" fill="#92400e" />
            <text x="251" y="29" textAnchor="middle" fill="#fef08a">
              早期礦區山城
            </text>
            <rect x="336" y="14" width="96" height="22" rx="11" fill="#14532d" />
            <text x="384" y="29" textAnchor="middle" fill="#fef08a">
              山地與丘陵區
            </text>
          </g>

          {/* 依使用者點擊切換的聚焦框（絕不依題目正解自動亮起） */}
          {tab === 'plain' && (
            <rect x="10" y="76" width="186" height="148" rx="14" fill="none" stroke="#be123c" strokeWidth="3.5" strokeDasharray="8 4" />
          )}
          {tab === 'mining' && (
            <rect x="198" y="102" width="118" height="94" rx="14" fill="none" stroke="#d97706" strokeWidth="3.5" strokeDasharray="8 4" />
          )}
          {tab === 'mountain' && (
            <rect x="316" y="56" width="134" height="144" rx="14" fill="none" stroke="#15803d" strokeWidth="3.5" strokeDasharray="8 4" />
          )}
        </svg>
      </div>

      {/* 互動地形切換列（零巢狀 button、觸控 >= 48px） */}
      <div className="grid grid-cols-4 gap-1.5">
        {(
          [
            { id: 'overview', label: '全線鳥瞰' },
            { id: 'plain', label: '平原／盆地' },
            { id: 'mountain', label: '山地／丘陵' },
            { id: 'mining', label: '早期礦區' },
          ] as const
        ).map((item) => {
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              data-testid={`soc-u2-s1-tab-${item.id}`}
              aria-pressed={active}
              onClick={() => setTab(item.id)}
              className={`touch-target min-h-[48px] px-2 py-1.5 rounded-xl border-2 text-xs xl:text-sm font-black cursor-pointer transition-colors ${
                active
                  ? 'bg-rose-700 text-white border-rose-800'
                  : 'bg-white hover:bg-rose-50 text-slate-800 border-slate-300'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      <div className="rounded-xl bg-slate-50 border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-600">
        {captionByTab[tab]}
      </div>
    </div>
  );
};

/* ============================================================================
 * 3. 關卡 2 互動 SVG 車站人口增減儀表板（出生＋、死亡－、移入＋、移出－與城鄉雙視角）
 * ========================================================================== */

type FlowTab = 'all' | 'natural' | 'migration' | 'dual';

export interface Stage2PopulationFlowDashboardProps {
  visual: Stage2VisualSpec;
  stepSolved: boolean;
  resetKey: string;
}

export const Stage2PopulationFlowDashboardSvg: React.FC<Stage2PopulationFlowDashboardProps> = ({
  visual,
  stepSolved,
  resetKey,
}) => {
  const uid = useId().replace(/:/g, '');
  const bgId = `soc-u2-s2-bg-${uid}`;
  const arrowPlusId = `soc-u2-s2-ap-${uid}`;
  const arrowMinusId = `soc-u2-s2-am-${uid}`;

  const [tab, setTab] = useState<FlowTab>('all');

  useEffect(() => {
    setTab('all');
  }, [resetKey]);

  const captionByTab: Record<FlowTab, string> = {
    all: '觀察儀表板上的四條進出軌道（＋與－），對照題目情境想想總人口怎麼變化！',
    natural: '自然增減側包含「出生」與「死亡」兩股力量，先比較哪一邊的人數比較多喔！',
    migration: '遷移流動側呈現「移入」與「移出」，想想哪些行動才算真正改變居住地？',
    dual: '觀察同一班搬家列車從出發站開往抵達站：想想兩座車站各自的人數方向！',
  };

  return (
    <div
      data-testid="soc-u2-s2-visual"
      className="w-full h-full flex flex-col justify-between gap-2 min-h-0"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-black bg-rose-900 text-rose-100 px-2.5 py-1 rounded-lg">
          <Activity className="w-3.5 h-3.5 text-amber-300" />
          <span>車站人口增減儀表板・{visual.stationLabel}</span>
        </span>
        <span className="text-xs font-bold text-slate-500">
          {stepSolved ? '流量判讀完成' : '點下方鈕切換儀表視角'}
        </span>
      </div>

      <div className="flex-1 min-h-0 flex items-center justify-center rounded-2xl bg-rose-50/70 border-2 border-rose-200 p-1.5 overflow-hidden">
        <svg
          viewBox="0 0 460 236"
          className="w-full h-full max-h-[236px] xl:max-h-[300px]"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={bgId} x1="0" y1="0" x2="460" y2="236" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#fff1f2" />
              <stop offset="100%" stopColor="#f8fafc" />
            </linearGradient>
            <marker
              id={arrowPlusId}
              viewBox="0 0 10 10"
              refX="6"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#059669" />
            </marker>
            <marker
              id={arrowMinusId}
              viewBox="0 0 10 10"
              refX="6"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#be123c" />
            </marker>
          </defs>

          <rect width="460" height="236" rx="14" fill={`url(#${bgId})`} />

          {tab === 'dual' ? (
            <g>
              {/* 左站：農漁村出發站 */}
              <rect x="20" y="54" width="144" height="132" rx="16" fill="#ffffff" stroke="#0f766e" strokeWidth="3" />
              <rect x="34" y="66" width="116" height="26" rx="8" fill="#0f766e" />
              <text x="92" y="83" textAnchor="middle" fill="#fefce8" fontSize="13" fontWeight="900">
                出發家鄉小站
              </text>
              <text x="92" y="120" textAnchor="middle" fill="#0f172a" fontSize="12" fontWeight="800">
                居民離開原本住處
              </text>
              <rect
                x="44"
                y="136"
                width="96"
                height="30"
                rx="12"
                fill={stepSolved ? '#ffe4e6' : '#fef3c7'}
                stroke={stepSolved ? '#be123c' : '#d97706'}
                strokeWidth="2"
              />
              <text
                x="92"
                y="156"
                textAnchor="middle"
                fill={stepSolved ? '#9f1239' : '#92400e'}
                fontSize="13"
                fontWeight="900"
              >
                {stepSolved ? '移出（－）' : '方向判讀？'}
              </text>

              {/* 中央搬家列車軌道 */}
              <path d="M168 120 H286" stroke="#be123c" strokeWidth="4" markerEnd={`url(#${arrowMinusId})`} />
              <rect x="192" y="82" width="76" height="26" rx="8" fill="#be123c" />
              <text x="230" y="99" textAnchor="middle" fill="#ffffff" fontSize="11.5" fontWeight="900">
                城鄉往返列車
              </text>
              <text x="230" y="146" textAnchor="middle" fill="#475569" fontSize="11" fontWeight="800">
                看清題目問哪一站
              </text>
              <text x="230" y="162" textAnchor="middle" fill="#475569" fontSize="11" fontWeight="800">
                再判斷增或減
              </text>

              {/* 右站：平原都市抵達站 */}
              <rect x="296" y="54" width="144" height="132" rx="16" fill="#ffffff" stroke="#059669" strokeWidth="3" />
              <rect x="310" y="66" width="116" height="26" rx="8" fill="#059669" />
              <text x="368" y="83" textAnchor="middle" fill="#fefce8" fontSize="13" fontWeight="900">
                抵達城鎮大站
              </text>
              <text x="368" y="120" textAnchor="middle" fill="#0f172a" fontSize="12" fontWeight="800">
                外地居民抵達新站
              </text>
              <rect
                x="320"
                y="136"
                width="96"
                height="30"
                rx="12"
                fill={stepSolved ? '#d1fae5' : '#fef3c7'}
                stroke={stepSolved ? '#059669' : '#d97706'}
                strokeWidth="2"
              />
              <text
                x="368"
                y="156"
                textAnchor="middle"
                fill={stepSolved ? '#065f46' : '#92400e'}
                fontSize="13"
                fontWeight="900"
              >
                {stepSolved ? '移入（＋）' : '方向判讀？'}
              </text>
            </g>
          ) : (
            <g>
              {/* 中央家鄉總人口主控台 */}
              <circle cx="230" cy="118" r="52" fill="#881337" stroke="#fda4af" strokeWidth="4" />
              <circle cx="230" cy="118" r="42" fill="#ffffff" />
              <text x="230" y="112" textAnchor="middle" fill="#881337" fontSize="14" fontWeight="900">
                家鄉總人口
              </text>
              <text x="230" y="132" textAnchor="middle" fill="#475569" fontSize="11" fontWeight="800">
                四股力量調節
              </text>

              {/* 左上：出生（＋） */}
              <g opacity={tab === 'migration' ? 0.3 : 1}>
                <rect x="16" y="24" width="128" height="62" rx="14" fill="#ecfdf5" stroke="#059669" strokeWidth="2.5" />
                <text x="80" y="50" textAnchor="middle" fill="#065f46" fontSize="15" fontWeight="900">
                  出生（＋）
                </text>
                <text x="80" y="70" textAnchor="middle" fill="#047857" fontSize="11" fontWeight="800">
                  新生命誕生
                </text>
                <path d="M146 66 L184 86" stroke="#059669" strokeWidth="3.5" markerEnd={`url(#${arrowPlusId})`} />
              </g>

              {/* 左下：死亡（－） */}
              <g opacity={tab === 'migration' ? 0.3 : 1}>
                <rect x="16" y="150" width="128" height="62" rx="14" fill="#fff1f2" stroke="#be123c" strokeWidth="2.5" />
                <text x="80" y="176" textAnchor="middle" fill="#9f1239" fontSize="15" fontWeight="900">
                  死亡（－）
                </text>
                <text x="80" y="196" textAnchor="middle" fill="#be123c" fontSize="11" fontWeight="800">
                  生命結束
                </text>
                <path d="M184 150 L146 170" stroke="#be123c" strokeWidth="3.5" markerEnd={`url(#${arrowMinusId})`} />
              </g>

              {/* 右上：移入（＋） */}
              <g opacity={tab === 'natural' ? 0.3 : 1}>
                <rect x="316" y="24" width="128" height="62" rx="14" fill="#ecfdf5" stroke="#059669" strokeWidth="2.5" />
                <text x="380" y="50" textAnchor="middle" fill="#065f46" fontSize="15" fontWeight="900">
                  移入（＋）
                </text>
                <text x="380" y="70" textAnchor="middle" fill="#047857" fontSize="11" fontWeight="800">
                  搬進家鄉定居
                </text>
                <path d="M314 66 L276 86" stroke="#059669" strokeWidth="3.5" markerEnd={`url(#${arrowPlusId})`} />
              </g>

              {/* 右下：移出（－） */}
              <g opacity={tab === 'natural' ? 0.3 : 1}>
                <rect x="316" y="150" width="128" height="62" rx="14" fill="#fff1f2" stroke="#be123c" strokeWidth="2.5" />
                <text x="380" y="176" textAnchor="middle" fill="#9f1239" fontSize="15" fontWeight="900">
                  移出（－）
                </text>
                <text x="380" y="196" textAnchor="middle" fill="#be123c" fontSize="11" fontWeight="800">
                  搬離家鄉外移
                </text>
                <path d="M276 150 L314 170" stroke="#be123c" strokeWidth="3.5" markerEnd={`url(#${arrowMinusId})`} />
              </g>

              {/* 頂部分類標示 */}
              <rect x="34" y="2" width="92" height="18" rx="9" fill="#0f172a" />
              <text x="80" y="14" textAnchor="middle" fill="#fef08a" fontSize="10.5" fontWeight="900">
                自然增減側
              </text>
              <rect x="334" y="2" width="92" height="18" rx="9" fill="#0f172a" />
              <text x="380" y="14" textAnchor="middle" fill="#fef08a" fontSize="10.5" fontWeight="900">
                遷移流動側
              </text>
            </g>
          )}
        </svg>
      </div>

      <div className="grid grid-cols-4 gap-1.5">
        {(
          [
            { id: 'all', label: '四力總覽' },
            { id: 'natural', label: '出生與死亡' },
            { id: 'migration', label: '移入與移出' },
            { id: 'dual', label: '城鄉雙視角' },
          ] as const
        ).map((item) => {
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              data-testid={`soc-u2-s2-tab-${item.id}`}
              aria-pressed={active}
              onClick={() => setTab(item.id)}
              className={`touch-target min-h-[48px] px-2 py-1.5 rounded-xl border-2 text-xs xl:text-sm font-black cursor-pointer transition-colors ${
                active
                  ? 'bg-rose-700 text-white border-rose-800'
                  : 'bg-white hover:bg-rose-50 text-slate-800 border-slate-300'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      <div className="rounded-xl bg-slate-50 border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-600">
        {captionByTab[tab]}
      </div>
    </div>
  );
};

/* ============================================================================
 * 4. 關卡 3 互動 SVG 社區世代觀察圖（少子化與高齡化生活觀察，零超綱公式、作答前零破梗）
 * ========================================================================== */

type GenerationTab = 'overview' | 'youth' | 'adult' | 'senior';

export interface Stage3GenerationStationProps {
  visual: Stage3VisualSpec;
  stepSolved: boolean;
  resetKey: string;
}

export const Stage3GenerationStationSvg: React.FC<Stage3GenerationStationProps> = ({
  visual,
  stepSolved,
  resetKey,
}) => {
  const uid = useId().replace(/:/g, '');
  const bgId = `soc-u2-s3-bg-${uid}`;

  const [tab, setTab] = useState<GenerationTab>('overview');

  useEffect(() => {
    setTab('overview');
  }, [resetKey]);

  const captionByTab: Record<GenerationTab, string> = {
    overview: '點下方按鈕觀察社區裡幼年、青壯年與銀髮長輩三個世代，自己推敲生活變化！',
    youth: '觀察校園區：看看教室裡小朋友的人數變化，想想這會為學校與社區帶來什麼改變？',
    adult: '觀察工作與家庭區：當長輩變多、小孩變少時，青壯年的工作與照顧責任會有什麼變化？',
    senior: '觀察公園與長輩區：看看社區裡越來越多長輩身影，想想哪些公共設施與服務最重要？',
  };

  return (
    <div
      data-testid="soc-u2-s3-visual"
      className="w-full h-full flex flex-col justify-between gap-2 min-h-0"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-black bg-amber-900 text-amber-100 px-2.5 py-1 rounded-lg">
          <Users className="w-3.5 h-3.5 text-amber-300" />
          <span>社區世代觀察站・{visual.stationLabel}</span>
        </span>
        <span className="text-xs font-bold text-slate-500">
          {stepSolved ? '趨勢判讀完成' : '點下方鈕聚焦各世代'}
        </span>
      </div>

      <div className="flex-1 min-h-0 flex items-center justify-center rounded-2xl bg-amber-50/70 border-2 border-amber-200 p-1.5 overflow-hidden">
        <svg
          viewBox="0 0 460 236"
          className="w-full h-full max-h-[236px] xl:max-h-[300px]"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={bgId} x1="0" y1="0" x2="460" y2="236" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#fffbeb" />
              <stop offset="100%" stopColor="#fff1f2" />
            </linearGradient>
          </defs>

          <rect width="460" height="236" rx="14" fill={`url(#${bgId})`} />

          {/* 卡 1：幼年族群與校園 */}
          <g opacity={tab !== 'overview' && tab !== 'youth' ? 0.35 : 1}>
            <rect
              x="16"
              y="22"
              width="134"
              height="192"
              rx="14"
              fill="#ffffff"
              stroke={tab === 'youth' ? '#0284c7' : '#7dd3fc'}
              strokeWidth={tab === 'youth' ? '3.5' : '2.2'}
            />
            <rect x="28" y="34" width="110" height="24" rx="8" fill="#0369a1" />
            <text x="83" y="50" textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="900">
              幼年族群・校園
            </text>
            {/* 校園剪影與小朋友圖示 */}
            <rect x="44" y="76" width="78" height="44" rx="6" fill="#e0f2fe" stroke="#0284c7" strokeWidth="1.8" />
            <path d="M40 78 L83 62 L126 78 Z" fill="#0284c7" />
            <circle cx="70" cy="100" r="6" fill="#0369a1" />
            <circle cx="96" cy="100" r="6" fill="#0369a1" />
            {/* 觀察卡（答對前保持中性提問線索，答對後顯示趨勢摘要） */}
            <rect x="30" y="136" width="106" height="62" rx="10" fill="#f0f9ff" stroke="#bae6fd" strokeWidth="1.6" />
            <text x="83" y="158" textAnchor="middle" fill="#0369a1" fontSize="12.5" fontWeight="900">
              {stepSolved ? '少子化趨勢' : '校園觀察窗'}
            </text>
            <text x="83" y="176" textAnchor="middle" fill="#475569" fontSize="10.5" fontWeight="800">
              {stepSolved ? '幼年人數減少' : '觀察班級變化'}
            </text>
            <text x="83" y="191" textAnchor="middle" fill="#475569" fontSize="10.5" fontWeight="800">
              {stepSolved ? '偏鄉班級縮減' : '思考空間運用'}
            </text>
          </g>

          {/* 卡 2：青壯年族群與工作照顧 */}
          <g opacity={tab !== 'overview' && tab !== 'adult' ? 0.35 : 1}>
            <rect
              x="163"
              y="22"
              width="134"
              height="192"
              rx="14"
              fill="#ffffff"
              stroke={tab === 'adult' ? '#be123c' : '#fda4af'}
              strokeWidth={tab === 'adult' ? '3.5' : '2.2'}
            />
            <rect x="175" y="34" width="110" height="24" rx="8" fill="#be123c" />
            <text x="230" y="50" textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="900">
              青壯年・支柱
            </text>
            {/* 工作與家庭支柱剪影 */}
            <circle cx="212" cy="88" r="8" fill="#9f1239" />
            <path d="M200 118 C200 102 224 102 224 118 Z" fill="#e11d48" />
            <circle cx="248" cy="88" r="8" fill="#9f1239" />
            <path d="M236 118 C236 102 260 102 260 118 Z" fill="#e11d48" />

            <rect x="177" y="136" width="106" height="62" rx="10" fill="#fff1f2" stroke="#fecdd3" strokeWidth="1.6" />
            <text x="230" y="158" textAnchor="middle" fill="#9f1239" fontSize="12.5" fontWeight="900">
              {stepSolved ? '工作與照顧' : '家庭支柱窗'}
            </text>
            <text x="230" y="176" textAnchor="middle" fill="#475569" fontSize="10.5" fontWeight="800">
              {stepSolved ? '家庭工作主力' : '觀察人手增減'}
            </text>
            <text x="230" y="191" textAnchor="middle" fill="#475569" fontSize="10.5" fontWeight="800">
              {stepSolved ? '照顧負擔加重' : '思考照顧壓力'}
            </text>
          </g>

          {/* 卡 3：銀髮長輩與社區長照 */}
          <g opacity={tab !== 'overview' && tab !== 'senior' ? 0.35 : 1}>
            <rect
              x="310"
              y="22"
              width="134"
              height="192"
              rx="14"
              fill="#ffffff"
              stroke={tab === 'senior' ? '#d97706' : '#fcd34d'}
              strokeWidth={tab === 'senior' ? '3.5' : '2.2'}
            />
            <rect x="322" y="34" width="110" height="24" rx="8" fill="#b45309" />
            <text x="377" y="50" textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="900">
              老年族群・長輩
            </text>
            {/* 多位銀髮長輩剪影 */}
            {[347, 377, 407].map((cx) => (
              <g key={cx}>
                <circle cx={cx} cy="86" r="7.5" fill="#e2e8f0" stroke="#92400e" strokeWidth="1.8" />
                <path
                  d={`M${cx - 10} 118 C${cx - 10} 102 ${cx + 10} 102 ${cx + 10} 118 Z`}
                  fill="#f59e0b"
                />
              </g>
            ))}

            <rect x="324" y="136" width="106" height="62" rx="10" fill="#fffbeb" stroke="#fde68a" strokeWidth="1.6" />
            <text x="377" y="158" textAnchor="middle" fill="#92400e" fontSize="12.5" fontWeight="900">
              {stepSolved ? '高齡化趨勢' : '社區公園窗'}
            </text>
            <text x="377" y="176" textAnchor="middle" fill="#475569" fontSize="10.5" fontWeight="800">
              {stepSolved ? '老年人口增加' : '觀察長輩身影'}
            </text>
            <text x="377" y="191" textAnchor="middle" fill="#475569" fontSize="10.5" fontWeight="800">
              {stepSolved ? '長照需求提高' : '思考社區服務'}
            </text>
          </g>
        </svg>
      </div>

      <div className="grid grid-cols-4 gap-1.5">
        {(
          [
            { id: 'overview', label: '社區全景' },
            { id: 'youth', label: '幼年族群' },
            { id: 'adult', label: '青壯年族群' },
            { id: 'senior', label: '銀髮長輩' },
          ] as const
        ).map((item) => {
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              data-testid={`soc-u2-s3-tab-${item.id}`}
              aria-pressed={active}
              onClick={() => setTab(item.id)}
              className={`touch-target min-h-[48px] px-2 py-1.5 rounded-xl border-2 text-xs xl:text-sm font-black cursor-pointer transition-colors ${
                active
                  ? 'bg-amber-700 text-white border-amber-800'
                  : 'bg-white hover:bg-amber-50 text-slate-800 border-slate-300'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      <div className="rounded-xl bg-slate-50 border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-600">
        {captionByTab[tab]}
      </div>
    </div>
  );
};

/* ============================================================================
 * 5. 關卡 4 互動 SVG 友善共融家鄉藍圖（樂齡無障礙、育兒創生、多元共融，作答前零破梗）
 * ========================================================================== */

type BlueprintTab = 'blueprint' | 'elderly' | 'family' | 'multicultural';

export interface Stage4InclusiveTownBlueprintProps {
  visual: Stage4VisualSpec;
  stepSolved: boolean;
  resetKey: string;
}

export const Stage4InclusiveTownBlueprintSvg: React.FC<Stage4InclusiveTownBlueprintProps> = ({
  visual,
  stepSolved,
  resetKey,
}) => {
  const uid = useId().replace(/:/g, '');
  const bgId = `soc-u2-s4-bg-${uid}`;

  const [tab, setTab] = useState<BlueprintTab>('blueprint');

  useEffect(() => {
    setTab('blueprint');
  }, [resetKey]);

  const captionByTab: Record<BlueprintTab, string> = {
    blueprint: '點選下方按鈕巡覽家鄉四大生活據點，想想面對人口變化該怎麼行動最貼心！',
    elderly: '巡覽街道與社區據點：想想長輩出門散步、用餐與就醫時最需要什麼友善設計？',
    family: '巡覽托育公園與地方市集：想想什麼樣的設施與工作機會能支持年輕家庭留在家鄉？',
    multicultural: '巡覽多元文化廣場：想想面對來自不同縣市與國家的新鄰居，怎麼相處最溫暖？',
  };

  return (
    <div
      data-testid="soc-u2-s4-visual"
      className="w-full h-full flex flex-col justify-between gap-2 min-h-0"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-black bg-teal-900 text-teal-100 px-2.5 py-1 rounded-lg">
          <HeartHandshake className="w-3.5 h-3.5 text-amber-300" />
          <span>友善共融家鄉藍圖・{visual.stationLabel}</span>
        </span>
        <span className="text-xs font-bold text-slate-500">
          {stepSolved ? '行動規劃達成' : '切換藍圖巡覽社區'}
        </span>
      </div>

      <div className="flex-1 min-h-0 flex items-center justify-center rounded-2xl bg-teal-50/70 border-2 border-teal-200 p-1.5 overflow-hidden">
        <svg
          viewBox="0 0 460 236"
          className="w-full h-full max-h-[236px] xl:max-h-[300px]"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={bgId} x1="0" y1="0" x2="460" y2="236" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#f0fdfa" />
              <stop offset="100%" stopColor="#fff1f2" />
            </linearGradient>
          </defs>

          <rect width="460" height="236" rx="14" fill={`url(#${bgId})`} />

          {/* 連接四大據點的友善步行綠道 */}
          <path d="M124 72 H336 M124 168 H336 M124 72 V168 M336 72 V168" stroke="#14b8a6" strokeWidth="3" strokeDasharray="6 4" opacity="0.7" />
          <circle cx="230" cy="120" r="24" fill="#be123c" stroke="#fff1f2" strokeWidth="3" />
          <text x="230" y="117" textAnchor="middle" fill="#ffffff" fontSize="10.5" fontWeight="900">
            友善
          </text>
          <text x="230" y="130" textAnchor="middle" fill="#fef08a" fontSize="10.5" fontWeight="900">
            家鄉網
          </text>

          {/* 左上：街道與長輩據點 */}
          <g opacity={tab !== 'blueprint' && tab !== 'elderly' ? 0.32 : 1}>
            <rect
              x="20"
              y="18"
              width="178"
              height="84"
              rx="14"
              fill="#ffffff"
              stroke={tab === 'elderly' ? '#0f766e' : '#5eead4'}
              strokeWidth={tab === 'elderly' ? '3.5' : '2.2'}
            />
            <rect x="32" y="28" width="154" height="22" rx="7" fill="#0f766e" />
            <text x="109" y="43" textAnchor="middle" fill="#ffffff" fontSize="11.5" fontWeight="900">
              社區步道與長輩據點
            </text>
            <path d="M40 84 L74 68 H100" stroke="#0d9488" strokeWidth="3.5" strokeLinecap="round" fill="none" />
            <text x="136" y="72" textAnchor="middle" fill="#0f172a" fontSize="11" fontWeight="800">
              {stepSolved ? '平坦無障礙' : '街道通行區'}
            </text>
            <text x="136" y="88" textAnchor="middle" fill="#0f766e" fontSize="10.5" fontWeight="800">
              {stepSolved ? '銀髮共餐長照' : '關懷活動站'}
            </text>
          </g>

          {/* 右上：托育與親子公園 */}
          <g opacity={tab !== 'blueprint' && tab !== 'family' ? 0.32 : 1}>
            <rect
              x="262"
              y="18"
              width="178"
              height="84"
              rx="14"
              fill="#ffffff"
              stroke={tab === 'family' ? '#d97706' : '#fcd34d'}
              strokeWidth={tab === 'family' ? '3.5' : '2.2'}
            />
            <rect x="274" y="28" width="154" height="22" rx="7" fill="#d97706" />
            <text x="351" y="43" textAnchor="middle" fill="#ffffff" fontSize="11.5" fontWeight="900">
              社區托育與親子公園
            </text>
            <circle cx="298" cy="76" r="10" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
            <circle cx="298" cy="76" r="4" fill="#f59e0b" />
            <text x="364" y="72" textAnchor="middle" fill="#0f172a" fontSize="11" fontWeight="800">
              {stepSolved ? '平價托育支持' : '親子生活圈'}
            </text>
            <text x="364" y="88" textAnchor="middle" fill="#b45309" fontSize="10.5" fontWeight="800">
              {stepSolved ? '減輕育兒壓力' : '年輕家庭需求'}
            </text>
          </g>

          {/* 左下：地方產業與老街 */}
          <g opacity={tab !== 'blueprint' && tab !== 'family' ? 0.32 : 1}>
            <rect
              x="20"
              y="134"
              width="178"
              height="84"
              rx="14"
              fill="#ffffff"
              stroke={tab === 'family' ? '#be123c' : '#fda4af'}
              strokeWidth={tab === 'family' ? '3.5' : '2.2'}
            />
            <rect x="32" y="144" width="154" height="22" rx="7" fill="#be123c" />
            <text x="109" y="159" textAnchor="middle" fill="#ffffff" fontSize="11.5" fontWeight="900">
              老街工坊與特色農產
            </text>
            <path d="M40 202 L56 184 L72 202 Z" fill="#fda4af" stroke="#be123c" strokeWidth="1.8" />
            <text x="132" y="188" textAnchor="middle" fill="#0f172a" fontSize="11" fontWeight="800">
              {stepSolved ? '地方創生活化' : '家鄉特色站'}
            </text>
            <text x="132" y="204" textAnchor="middle" fill="#be123c" fontSize="10.5" fontWeight="800">
              {stepSolved ? '吸引青年返鄉' : '在地工作舞台'}
            </text>
          </g>

          {/* 右下：多元文化交流廣場 */}
          <g opacity={tab !== 'blueprint' && tab !== 'multicultural' ? 0.32 : 1}>
            <rect
              x="262"
              y="134"
              width="178"
              height="84"
              rx="14"
              fill="#ffffff"
              stroke={tab === 'multicultural' ? '#4f46e5' : '#a5b4fc'}
              strokeWidth={tab === 'multicultural' ? '3.5' : '2.2'}
            />
            <rect x="274" y="144" width="154" height="22" rx="7" fill="#4338ca" />
            <text x="351" y="159" textAnchor="middle" fill="#ffffff" fontSize="11.5" fontWeight="900">
              多元文化交流廣場
            </text>
            {/* 多彩小彩旗與友善鄰居圓點 */}
            <circle cx="290" cy="192" r="6" fill="#ec4899" />
            <circle cx="304" cy="192" r="6" fill="#14b8a6" />
            <circle cx="318" cy="192" r="6" fill="#f59e0b" />
            <text x="374" y="188" textAnchor="middle" fill="#0f172a" fontSize="11" fontWeight="800">
              {stepSolved ? '尊重各地新住民' : '各地鄰居相聚'}
            </text>
            <text x="374" y="204" textAnchor="middle" fill="#4338ca" fontSize="10.5" fontWeight="800">
              {stepSolved ? '美食語言共融' : '文化互動市集'}
            </text>
          </g>
        </svg>
      </div>

      <div className="grid grid-cols-4 gap-1.5">
        {(
          [
            { id: 'blueprint', label: '共融全圖' },
            { id: 'elderly', label: '樂齡長照' },
            { id: 'family', label: '育兒創生' },
            { id: 'multicultural', label: '多元共融' },
          ] as const
        ).map((item) => {
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              data-testid={`soc-u2-s4-tab-${item.id}`}
              aria-pressed={active}
              onClick={() => setTab(item.id)}
              className={`touch-target min-h-[48px] px-2 py-1.5 rounded-xl border-2 text-xs xl:text-sm font-black cursor-pointer transition-colors ${
                active
                  ? 'bg-teal-700 text-white border-teal-800'
                  : 'bg-white hover:bg-teal-50 text-slate-800 border-slate-300'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      <div className="rounded-xl bg-slate-50 border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-600">
        {captionByTab[tab]}
      </div>
    </div>
  );
};
