import React, { useEffect, useId, useState } from 'react';
import { Compass, Eye, Leaf, Lock, RefreshCw, Search, ShieldCheck } from 'lucide-react';
import type { StageMeta } from '../../types/unit';
import type {
  Stage1VisualSpec,
  Stage2VisualSpec,
  Stage3VisualSpec,
  Stage4VisualSpec,
} from './science4bU2Engine';

/* ============================================================================
 * 1. 單元主標章（供 HomePage 大卡右上角使用）＆ 5 枚原創 SVG 榮譽徽章展示櫃
 *    所有 <defs> 一律使用 useId()（去除冒號），嚴格零 <title>、零 title=、零 data-tooltip
 * ========================================================================== */

export const Science4bU2EmblemSvg: React.FC<{ className?: string }> = ({
  className = 'w-12 h-12',
}) => {
  const uid = useId().replace(/:/g, '');
  const bgGradId = `sci4b-u2-emb-bg-${uid}`;
  const goldGradId = `sci4b-u2-emb-gold-${uid}`;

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
          <stop offset="0%" stopColor="#064e3b" />
          <stop offset="100%" stopColor="#059669" />
        </linearGradient>
        <linearGradient id={goldGradId} x1="16" y1="14" x2="48" y2="50" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fde047" />
          <stop offset="100%" stopColor="#f59e0b" />
        </linearGradient>
      </defs>
      <rect
        x="4"
        y="4"
        width="56"
        height="56"
        rx="15"
        fill={`url(#${bgGradId})`}
        stroke="#6ee7b7"
        strokeWidth="2.8"
      />
      {/* 淺山雙峰剪影 */}
      <path d="M8 46 Q20 34 32 42 T56 41 V52 H8 Z" fill="#047857" opacity="0.7" />
      {/* 放大鏡外框與手把 */}
      <circle cx="29" cy="29" r="14" fill="#ecfdf5" stroke={`url(#${goldGradId})`} strokeWidth="3.2" />
      <path d="M39.5 39.5 L50 50" stroke={`url(#${goldGradId})`} strokeWidth="4.5" strokeLinecap="round" />
      {/* 鏡內六足昆蟲（頭、胸、腹與三對足） */}
      <circle cx="29" cy="21" r="3" fill="#065f46" />
      <path d="M27 18.5 Q24 15 22 15.5 M31 18.5 Q34 15 36 15.5" stroke="#065f46" strokeWidth="1.5" strokeLinecap="round" />
      <ellipse cx="29" cy="27.5" rx="4.2" ry="3.6" fill="#059669" />
      <ellipse cx="29" cy="34.5" rx="4.6" ry="5.2" fill="#10b981" stroke="#065f46" strokeWidth="1.2" />
      <path
        d="M25 25.5 L20 23 M25 27.5 L19.5 28 M25.5 29.5 L20.5 33 M33 25.5 L38 23 M33 27.5 L38.5 28 M32.5 29.5 L37.5 33"
        stroke="#064e3b"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
};

const Science4bU2BadgeIconSvg: React.FC<{ stageNumber: number; accentColor: string }> = ({
  stageNumber,
  accentColor,
}) => {
  const uid = useId().replace(/:/g, '');
  const cupGradId = `sci4b-u2-badge-cup-${uid}`;
  const leafGradId = `sci4b-u2-badge-leaf-${uid}`;

  if (stageNumber === 5) {
    return (
      <svg viewBox="0 0 48 48" className="w-10 h-10 shrink-0" aria-hidden="true">
        <defs>
          <linearGradient id={cupGradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fde047" />
            <stop offset="100%" stopColor="#d97706" />
          </linearGradient>
        </defs>
        <circle cx="24" cy="24" r="21" fill="#fef3c7" stroke="#059669" strokeWidth="2.5" />
        <path
          d="M16 14 H32 V22.5 C32 27.2 28.5 30.5 24 30.5 C19.5 30.5 16 27.2 16 22.5 V14 Z"
          fill={`url(#${cupGradId})`}
          stroke="#065f46"
          strokeWidth="2"
        />
        <path d="M16 16 H12 C12 20 13.5 22 16 22.5" stroke="#065f46" strokeWidth="2" fill="none" />
        <path d="M32 16 H36 C36 20 34.5 22 32 22.5" stroke="#065f46" strokeWidth="2" fill="none" />
        <path d="M24 30.5 V35.5 M17 35.5 H31" stroke="#065f46" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="24" cy="22" r="3" fill="#065f46" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 48 48" className="w-10 h-10 shrink-0" aria-hidden="true">
      <defs>
        <linearGradient id={leafGradId} x1="8" y1="8" x2="40" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#065f46" />
          <stop offset="100%" stopColor="#047857" />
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
      <rect x="9" y="9" width="30" height="30" rx="8" fill={`url(#${leafGradId})`} stroke={accentColor} strokeWidth="1.8" />
      {stageNumber === 1 && (
        <>
          {/* 放大鏡六足構造章 */}
          <circle cx="24" cy="17.5" r="2.6" fill="#fde047" />
          <ellipse cx="24" cy="23.5" rx="3.8" ry="3.2" fill="#34d399" />
          <ellipse cx="24" cy="30.5" rx="4.2" ry="4.5" fill="#6ee7b7" />
          <path
            d="M20.5 21.5 L15.5 19.5 M20.5 23.5 L15 24 M20.5 25.5 L16 28.5 M27.5 21.5 L32.5 19.5 M27.5 23.5 L33 24 M27.5 25.5 L32 28.5"
            stroke="#fde047"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </>
      )}
      {stageNumber === 2 && (
        <>
          {/* 變態輪盤探索章 */}
          <circle cx="24" cy="24" r="9.5" fill="none" stroke="#5eead4" strokeWidth="2.2" strokeDasharray="5 3" />
          <circle cx="24" cy="14.5" r="2.5" fill="#fef08a" />
          <circle cx="33.5" cy="24" r="2.5" fill="#a7f3d0" />
          <circle cx="24" cy="33.5" r="2.5" fill="#fde047" />
          <circle cx="14.5" cy="24" r="2.5" fill="#6ee7b7" />
          <path d="M21 24 Q24 19 27 24 Q24 29 21 24 Z" fill="#fef08a" />
        </>
      )}
      {stageNumber === 3 && (
        <>
          {/* 淺山偽裝追蹤章 */}
          <path d="M15 31 Q17 16 33 15 Q32 30 15 31 Z" fill="#84cc16" stroke="#ecfccb" strokeWidth="1.6" />
          <path d="M16 30 L31 16" stroke="#14532d" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="26" cy="22" r="2" fill="#fef08a" />
        </>
      )}
      {stageNumber === 4 && (
        <>
          {/* 友善生態守護章 */}
          <path d="M24 13 L33 17 V24 C33 29.5 29 33.5 24 35 C19 33.5 15 29.5 15 24 V17 L24 13 Z" fill="#22c55e" stroke="#dcfce7" strokeWidth="1.8" />
          <path d="M20 24 L23 27 L29 21" stroke="#fefce8" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
    </svg>
  );
};

export interface Science4bU2BadgesProps {
  stages: StageMeta[];
  unlockedMap: Record<string, boolean>;
}

export const Science4bU2Badges: React.FC<Science4bU2BadgesProps> = ({ stages, unlockedMap }) => {
  const unlockedCount = stages.filter((s) => unlockedMap[s.id]).length;

  return (
    <section
      aria-label="恐龍化石生態營榮譽徽章櫃"
      className="bg-white rounded-2xl border-2 border-emerald-200 px-4 py-2.5 space-y-2"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Leaf className="w-5 h-5 text-emerald-700" />
          <h3 className="text-sm font-black text-slate-900">昆蟲探險榮譽徽章櫃</h3>
        </div>
        <span className="text-xs font-black bg-slate-900 text-emerald-300 px-3 py-0.5 rounded-full tabular-nums-mono">
          已解鎖 {unlockedCount} ∕ {stages.length}
        </span>
      </div>

      <div className="grid grid-cols-5 gap-2">
        {stages.map((stage) => {
          const unlocked = Boolean(unlockedMap[stage.id]);
          return (
            <div
              key={stage.badge.id}
              data-testid={`g4s2-sci-u2-badge-slot-${stage.id}`}
              data-unlocked={unlocked ? 'true' : 'false'}
              className={`rounded-xl border-2 px-2.5 py-2 flex items-center gap-2 transition-all ${
                unlocked
                  ? 'bg-emerald-50/85 border-emerald-400 shadow-xs'
                  : 'bg-slate-50 border-slate-200 opacity-75'
              }`}
            >
              {unlocked ? (
                <Science4bU2BadgeIconSvg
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
 * 2. 關卡 1 互動昆蟲解剖台 SVG（頭／胸／腹構造 ＋ 非昆蟲剪影比對，絕不破梗）
 * ========================================================================== */

type AnatomyFocus = 'overview' | 'head' | 'thorax' | 'abdomen' | 'compare';

export interface Stage1AnatomyBenchProps {
  visual: Stage1VisualSpec;
  stepSolved: boolean;
  resetKey: string;
}

export const Stage1AnatomyBenchSvg: React.FC<Stage1AnatomyBenchProps> = ({
  visual,
  stepSolved,
  resetKey,
}) => {
  const uid = useId().replace(/:/g, '');
  const bgId = `u2-s1-bg-${uid}`;
  const lensId = `u2-s1-lens-${uid}`;
  const wingId = `u2-s1-wing-${uid}`;

  const [focus, setFocus] = useState<AnatomyFocus>('overview');

  useEffect(() => {
    setFocus('overview');
  }, [resetKey]);

  const lensPos: Record<Exclude<AnatomyFocus, 'compare'>, { cx: number; cy: number; r: number }> = {
    overview: { cx: 230, cy: 126, r: 94 },
    head: { cx: 112, cy: 126, r: 54 },
    thorax: { cx: 205, cy: 126, r: 64 },
    abdomen: { cx: 324, cy: 126, r: 68 },
  };

  const focusHintText: Record<AnatomyFocus, string> = {
    overview: '點下方放大鏡部位鈕，自己檢查看看昆蟲身體分區、足與翅的位置！',
    head: '放大鏡對準最前端區域：數一數觸角、複眼與口器等感官構造。',
    thorax: '放大鏡對準中段區域：仔細數數看左右兩側共連著幾對足與翅膀。',
    abdomen: '放大鏡對準後段區域：觀察兩側細小氣孔，並確認這區有沒有長腳。',
    compare: '比對四種常見剪影的身體分區與腳數，自己判斷誰才符合昆蟲特徵！',
  };

  return (
    <div
      data-testid="sci-u2-s1-visual"
      className="w-full h-full flex flex-col justify-between gap-2 min-h-0"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-black bg-emerald-900 text-emerald-100 px-2.5 py-1 rounded-lg">
          <Search className="w-3.5 h-3.5 text-amber-300" />
          <span>放大鏡昆蟲解剖台・{visual.specimenLabel}</span>
        </span>
        <span className="text-xs font-bold text-slate-500">
          {stepSolved ? '鑑定確認' : '自由切換放大鏡區域'}
        </span>
      </div>

      <div className="flex-1 min-h-0 flex items-center justify-center rounded-2xl bg-emerald-50/70 border-2 border-emerald-200 p-1.5 overflow-hidden">
        {focus === 'compare' ? (
          <svg
            viewBox="0 0 460 236"
            className="w-full h-full max-h-[236px] xl:max-h-[300px]"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id={bgId} x1="0" y1="0" x2="460" y2="236" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#ecfdf5" />
                <stop offset="100%" stopColor="#f0fdf4" />
              </linearGradient>
            </defs>
            <rect width="460" height="236" rx="14" fill={`url(#${bgId})`} />
            {/* 格 1：三區六足剪影 */}
            <rect x="14" y="16" width="100" height="204" rx="12" fill="#ffffff" stroke="#a7f3d0" strokeWidth="2" />
            <circle cx="64" cy="66" r="10" fill="#065f46" />
            <path d="M59 57 L52 44 M69 57 L76 44" stroke="#065f46" strokeWidth="2.4" strokeLinecap="round" />
            <ellipse cx="64" cy="96" rx="14" ry="16" fill="#059669" />
            <ellipse cx="64" cy="142" rx="16" ry="26" fill="#10b981" />
            <path
              d="M50 86 L30 74 M50 96 L28 96 M50 106 L30 120 M78 86 L98 74 M78 96 L100 96 M78 106 L98 120"
              stroke="#064e3b"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
            <text x="64" y="198" textAnchor="middle" fill="#065f46" fontSize="13" fontWeight="900">
              剪影甲
            </text>

            {/* 格 2：兩區八足剪影 */}
            <rect x="124" y="16" width="100" height="204" rx="12" fill="#ffffff" stroke="#cbd5e1" strokeWidth="2" />
            <circle cx="174" cy="84" r="15" fill="#475569" />
            <ellipse cx="174" cy="134" rx="22" ry="28" fill="#64748b" />
            <path
              d="M160 76 L136 58 M158 82 L134 78 M158 88 L134 98 M160 94 L138 118 M188 76 L212 58 M190 82 L214 78 M190 88 L214 98 M188 94 L210 118"
              stroke="#334155"
              strokeWidth="2.6"
              strokeLinecap="round"
            />
            <text x="174" y="198" textAnchor="middle" fill="#334155" fontSize="13" fontWeight="900">
              剪影乙
            </text>

            {/* 格 3：多節多足剪影 */}
            <rect x="234" y="16" width="100" height="204" rx="12" fill="#ffffff" stroke="#cbd5e1" strokeWidth="2" />
            {[56, 74, 92, 110, 128, 146, 164].map((cy) => (
              <g key={cy}>
                <rect x="272" y={cy - 7} width="24" height="14" rx="6" fill="#64748b" />
                <path
                  d={`M272 ${cy} L256 ${cy - 4} M272 ${cy + 3} L256 ${cy + 5} M296 ${cy} L312 ${cy - 4} M296 ${cy + 3} L312 ${cy + 5}`}
                  stroke="#334155"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </g>
            ))}
            <text x="284" y="198" textAnchor="middle" fill="#334155" fontSize="13" fontWeight="900">
              剪影丙
            </text>

            {/* 格 4：無足螺旋殼剪影 */}
            <rect x="344" y="16" width="102" height="204" rx="12" fill="#ffffff" stroke="#cbd5e1" strokeWidth="2" />
            <ellipse cx="395" cy="144" rx="34" ry="12" fill="#94a3b8" />
            <circle cx="398" cy="112" r="24" fill="#64748b" stroke="#334155" strokeWidth="2.5" />
            <path d="M398 112 m-12 0 a12 12 0 1 0 24 0 a8 8 0 1 0 -16 0" fill="none" stroke="#e2e8f0" strokeWidth="2.4" />
            <path d="M366 136 L356 120 M372 136 L368 122" stroke="#475569" strokeWidth="2.4" strokeLinecap="round" />
            <text x="395" y="198" textAnchor="middle" fill="#334155" fontSize="13" fontWeight="900">
              剪影丁
            </text>
          </svg>
        ) : (
          <svg
            viewBox="0 0 460 236"
            className="w-full h-full max-h-[236px] xl:max-h-[300px]"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id={bgId} x1="0" y1="0" x2="460" y2="236" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#ecfdf5" />
                <stop offset="100%" stopColor="#d1fae5" />
              </linearGradient>
              <radialGradient id={lensId} cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#fef08a" stopOpacity="0.34" />
                <stop offset="100%" stopColor="#f59e0b" stopOpacity="0.06" />
              </radialGradient>
              <linearGradient id={wingId} x1="175" y1="44" x2="340" y2="112" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#a7f3d0" stopOpacity="0.88" />
                <stop offset="100%" stopColor="#34d399" stopOpacity="0.45" />
              </linearGradient>
            </defs>

            <rect width="460" height="236" rx="14" fill={`url(#${bgId})`} />
            {/* 解剖台淡格線 */}
            <path
              d="M40 30 V206 M120 30 V206 M200 30 V206 M280 30 V206 M360 30 V206 M420 30 V206 M24 70 H436 M24 126 H436 M24 182 H436"
              stroke="#6ee7b7"
              strokeWidth="1"
              strokeDasharray="4 4"
              opacity="0.55"
            />

            {/* 三對足（全部連接在胸部中段） */}
            <g stroke={focus === 'thorax' ? '#047857' : '#065f46'} strokeWidth={focus === 'thorax' ? '4.2' : '3.2'} strokeLinecap="round" fill="none">
              {/* 上側三隻腳 */}
              <path d="M185 104 L162 66 L136 52" />
              <path d="M206 102 L208 56 L224 38" />
              <path d="M226 105 L254 62 L286 44" />
              {/* 下側三隻腳 */}
              <path d="M185 148 L162 186 L136 200" />
              <path d="M206 150 L208 196 L224 214" />
              <path d="M226 147 L254 190 L286 208" />
            </g>

            {/* 兩對翅（連接於胸部背面） */}
            <path
              d="M196 106 C230 42, 326 42, 354 88 C326 112, 248 118, 196 106 Z"
              fill={`url(#${wingId})`}
              stroke="#059669"
              strokeWidth="2"
              opacity={focus === 'thorax' || focus === 'overview' ? 0.92 : 0.45}
            />
            <path
              d="M196 146 C230 210, 326 210, 354 164 C326 140, 248 134, 196 146 Z"
              fill={`url(#${wingId})`}
              stroke="#059669"
              strokeWidth="2"
              opacity={focus === 'thorax' || focus === 'overview' ? 0.92 : 0.45}
            />

            {/* 腹部（後段，帶分節線與呼吸氣孔圓點） */}
            <ellipse
              cx="322"
              cy="126"
              rx="74"
              ry="34"
              fill={focus === 'abdomen' ? '#10b981' : '#34d399'}
              stroke="#065f46"
              strokeWidth="2.8"
            />
            <path
              d="M278 96 Q284 126 278 156 M308 93 Q314 126 308 159 M338 94 Q344 126 338 158 M366 101 Q370 126 366 151"
              stroke="#065f46"
              strokeWidth="1.8"
              fill="none"
              opacity="0.7"
            />
            {/* 腹部氣孔小點 */}
            {[292, 322, 350].map((sx) => (
              <g key={sx}>
                <circle cx={sx} cy="107" r="2.4" fill="#fef08a" stroke="#065f46" strokeWidth="1" />
                <circle cx={sx} cy="145" r="2.4" fill="#fef08a" stroke="#065f46" strokeWidth="1" />
              </g>
            ))}

            {/* 胸部（中段） */}
            <ellipse
              cx="206"
              cy="126"
              rx="42"
              ry="30"
              fill={focus === 'thorax' ? '#059669' : '#0d9488'}
              stroke="#064e3b"
              strokeWidth="3"
            />

            {/* 頭部（前段：複眼、觸角、口器） */}
            <circle
              cx="132"
              cy="126"
              r="28"
              fill={focus === 'head' ? '#047857' : '#065f46'}
              stroke="#022c22"
              strokeWidth="2.8"
            />
            {/* 複眼 */}
            <ellipse cx="122" cy="110" rx="8.5" ry="6.5" fill="#fde047" stroke="#022c22" strokeWidth="1.8" />
            <ellipse cx="122" cy="142" rx="8.5" ry="6.5" fill="#fde047" stroke="#022c22" strokeWidth="1.8" />
            {/* 口器 */}
            <path d="M104 120 L92 124 L92 128 L104 132" fill="#f59e0b" stroke="#022c22" strokeWidth="1.8" />
            {/* 一對觸角 */}
            <path
              d="M110 112 Q84 92 54 88 M110 140 Q84 160 54 164"
              stroke="#064e3b"
              strokeWidth="3"
              strokeLinecap="round"
              fill="none"
            />
            <circle cx="53" cy="88" r="3.5" fill="#f59e0b" />
            <circle cx="53" cy="164" r="3.5" fill="#f59e0b" />

            {/* 放大鏡聚焦光環（僅指示目前檢視區域，不破梗本題答案） */}
            <circle
              cx={lensPos[focus].cx}
              cy={lensPos[focus].cy}
              r={lensPos[focus].r}
              fill={`url(#${lensId})`}
              stroke="#d97706"
              strokeWidth="3"
              strokeDasharray={focus === 'overview' ? '8 5' : undefined}
            />

            {/* 區域指標膠囊（答對後才顯示「頭／胸／腹」完整標籤，作答前保持編號 1、2、3 絕不破梗） */}
            <g fontSize="12" fontWeight="900">
              <rect x="108" y="12" width="48" height="22" rx="11" fill="#064e3b" />
              <text x="132" y="27" textAnchor="middle" fill="#fef08a">
                {stepSolved ? '頭部' : '區 1'}
              </text>
              <rect x="182" y="12" width="48" height="22" rx="11" fill="#064e3b" />
              <text x="206" y="27" textAnchor="middle" fill="#fef08a">
                {stepSolved ? '胸部' : '區 2'}
              </text>
              <rect x="298" y="12" width="48" height="22" rx="11" fill="#064e3b" />
              <text x="322" y="27" textAnchor="middle" fill="#fef08a">
                {stepSolved ? '腹部' : '區 3'}
              </text>
            </g>
          </svg>
        )}
      </div>

      {/* 可點擊放大鏡部位切換列（每顆按鈕 touch-target >= 48px，零巢狀 button） */}
      <div className="grid grid-cols-5 gap-1.5">
        {(
          [
            { id: 'overview', label: '全圖' },
            { id: 'head', label: '區 1' },
            { id: 'thorax', label: '區 2' },
            { id: 'abdomen', label: '區 3' },
            { id: 'compare', label: '剪影比對' },
          ] as const
        ).map((tab) => {
          const active = focus === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              data-testid={`sci-u2-s1-lens-${tab.id}`}
              aria-pressed={active}
              onClick={() => setFocus(tab.id)}
              className={`touch-target min-h-[48px] px-2 py-1.5 rounded-xl border-2 text-xs xl:text-sm font-black cursor-pointer transition-colors ${
                active
                  ? 'bg-emerald-700 text-white border-emerald-800'
                  : 'bg-white hover:bg-emerald-50 text-slate-800 border-slate-300'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="rounded-xl bg-slate-50 border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-600">
        {focusHintText[focus]}
      </div>
    </div>
  );
};

/* ============================================================================
 * 3. 關卡 2 互動變態生命週期大轉盤 SVG（4 期 vs 3 期預覽，目標槽位遮蔽不破梗）
 * ========================================================================== */

type WheelPreviewMode = 'compare' | 'four_stage' | 'three_stage';

export interface Stage2MetamorphosisWheelProps {
  visual: Stage2VisualSpec;
  stepSolved: boolean;
  resetKey: string;
}

export const Stage2MetamorphosisWheelSvg: React.FC<Stage2MetamorphosisWheelProps> = ({
  visual,
  stepSolved,
  resetKey,
}) => {
  const uid = useId().replace(/:/g, '');
  const bgGradId = `u2-s2-bg-${uid}`;
  const arrowId = `u2-s2-arrow-${uid}`;

  const [mode, setMode] = useState<WheelPreviewMode>('compare');

  useEffect(() => {
    setMode('compare');
  }, [resetKey]);

  const effectiveMode: WheelPreviewMode = stepSolved
    ? visual.cycleType === 'complete'
      ? 'four_stage'
      : 'three_stage'
    : mode;

  const isMasked = (slotIdx: number) => !stepSolved && visual.maskedSlotIndices.includes(slotIdx);

  return (
    <div
      data-testid="sci-u2-s2-visual"
      className="w-full h-full flex flex-col justify-between gap-2 min-h-0"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-black bg-teal-900 text-teal-100 px-2.5 py-1 rounded-lg">
          <RefreshCw className="w-3.5 h-3.5 text-amber-300" />
          <span>變態生命週期大轉盤・{visual.insectName}</span>
        </span>
        <span className="text-xs font-bold text-slate-500">
          {stepSolved
            ? visual.cycleType === 'complete'
              ? '完全變態（4 期）'
              : '不完全變態（3 期・無蛹）'
            : '切換轉盤對照・問號槽位等你解密'}
        </span>
      </div>

      <div className="flex-1 min-h-0 flex items-center justify-center rounded-2xl bg-teal-50/70 border-2 border-teal-200 p-1.5 overflow-hidden">
        <svg
          viewBox="0 0 460 236"
          className="w-full h-full max-h-[236px] xl:max-h-[300px]"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={bgGradId} x1="0" y1="0" x2="460" y2="236" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#f0fdfa" />
              <stop offset="100%" stopColor="#ecfdf5" />
            </linearGradient>
            <marker
              id={arrowId}
              viewBox="0 0 10 10"
              refX="6"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#0f766e" />
            </marker>
          </defs>

          <rect width="460" height="236" rx="14" fill={`url(#${bgGradId})`} />

          {effectiveMode === 'compare' && (
            <>
              {/* 左環：四槽結構預覽 */}
              <g transform="translate(115, 122)">
                <circle cx="0" cy="0" r="70" fill="#ffffff" stroke="#0d9488" strokeWidth="3" strokeDasharray="7 4" />
                <text x="0" y="-82" textAnchor="middle" fill="#0f766e" fontSize="13" fontWeight="900">
                  四期輪盤結構
                </text>
                <text x="0" y="5" textAnchor="middle" fill="#134e4a" fontSize="13" fontWeight="900">
                  4 個階段
                </text>
                {[
                  { x: 0, y: -64, label: '卵', masked: isMasked(0) },
                  { x: 64, y: 0, label: '幼蟲', masked: isMasked(1) },
                  { x: 0, y: 64, label: '蛹', masked: isMasked(2) },
                  { x: -64, y: 0, label: '成蟲', masked: isMasked(3) },
                ].map((node, i) => (
                  <g key={i} transform={`translate(${node.x}, ${node.y})`}>
                    <circle
                      r="22"
                      fill={node.masked ? '#fef3c7' : '#ccfbf1'}
                      stroke={node.masked ? '#d97706' : '#0f766e'}
                      strokeWidth="2.4"
                    />
                    <text
                      x="0"
                      y="5"
                      textAnchor="middle"
                      fill={node.masked ? '#92400e' : '#134e4a'}
                      fontSize="13"
                      fontWeight="900"
                    >
                      {node.masked ? '?' : node.label}
                    </text>
                  </g>
                ))}
              </g>

              {/* 中央對照線 */}
              <line x1="230" y1="26" x2="230" y2="210" stroke="#99f6e4" strokeWidth="2" strokeDasharray="5 5" />

              {/* 右環：三槽結構預覽 */}
              <g transform="translate(345, 122)">
                <circle cx="0" cy="0" r="70" fill="#ffffff" stroke="#059669" strokeWidth="3" strokeDasharray="7 4" />
                <text x="0" y="-82" textAnchor="middle" fill="#065f46" fontSize="13" fontWeight="900">
                  三期輪盤結構
                </text>
                <text x="0" y="5" textAnchor="middle" fill="#064e3b" fontSize="13" fontWeight="900">
                  3 個階段
                </text>
                {[
                  { x: 0, y: -64, label: '卵', masked: isMasked(0) },
                  { x: 58, y: 34, label: '若蟲', masked: isMasked(1) },
                  { x: -58, y: 34, label: '成蟲', masked: isMasked(3) },
                ].map((node, i) => (
                  <g key={i} transform={`translate(${node.x}, ${node.y})`}>
                    <circle
                      r="22"
                      fill={node.masked ? '#fef3c7' : '#d1fae5'}
                      stroke={node.masked ? '#d97706' : '#059669'}
                      strokeWidth="2.4"
                    />
                    <text
                      x="0"
                      y="5"
                      textAnchor="middle"
                      fill={node.masked ? '#92400e' : '#065f46'}
                      fontSize="13"
                      fontWeight="900"
                    >
                      {node.masked ? '?' : node.label}
                    </text>
                  </g>
                ))}
              </g>
            </>
          )}

          {effectiveMode === 'four_stage' && (
            <g transform="translate(230, 120)">
              <circle
                cx="0"
                cy="0"
                r="76"
                fill="#ffffff"
                stroke={stepSolved ? '#059669' : '#0d9488'}
                strokeWidth="3.5"
              />
              {/* 順時針箭頭弧線 */}
              <path d="M 32 -68 A 76 76 0 0 1 68 -32" fill="none" stroke="#0f766e" strokeWidth="3" markerEnd={`url(#${arrowId})`} />
              <path d="M 68 32 A 76 76 0 0 1 32 68" fill="none" stroke="#0f766e" strokeWidth="3" markerEnd={`url(#${arrowId})`} />
              <path d="M -32 68 A 76 76 0 0 1 -68 32" fill="none" stroke="#0f766e" strokeWidth="3" markerEnd={`url(#${arrowId})`} />
              <path d="M -68 -32 A 76 76 0 0 1 -32 -68" fill="none" stroke="#0f766e" strokeWidth="3" markerEnd={`url(#${arrowId})`} />

              <text x="0" y="-4" textAnchor="middle" fill="#0f766e" fontSize="14" fontWeight="900">
                {stepSolved ? '完全變態' : '四期輪盤'}
              </text>
              <text x="0" y="16" textAnchor="middle" fill="#475569" fontSize="11" fontWeight="800">
                {stepSolved ? '四階段含蛹期' : '順時針觀察順序'}
              </text>

              {[
                { x: 0, y: -76, label: '卵', sub: '起點', masked: isMasked(0) },
                { x: 112, y: 0, label: '幼蟲', sub: '啃食蛻皮', masked: isMasked(1) },
                { x: 0, y: 76, label: '蛹', sub: '靜止變身', masked: isMasked(2) },
                { x: -112, y: 0, label: '成蟲', sub: '展翅繁殖', masked: isMasked(3) },
              ].map((node, i) => (
                <g key={i} transform={`translate(${node.x}, ${node.y})`}>
                  <rect
                    x="-46"
                    y="-22"
                    width="92"
                    height="44"
                    rx="14"
                    fill={node.masked ? '#fef3c7' : stepSolved ? '#d1fae5' : '#ccfbf1'}
                    stroke={node.masked ? '#d97706' : '#059669'}
                    strokeWidth="2.5"
                  />
                  <text
                    x="0"
                    y={node.masked ? '6' : '-1'}
                    textAnchor="middle"
                    fill={node.masked ? '#92400e' : '#064e3b'}
                    fontSize={node.masked ? '18' : '14'}
                    fontWeight="900"
                  >
                    {node.masked ? '？' : node.label}
                  </text>
                  {!node.masked && (
                    <text x="0" y="14" textAnchor="middle" fill="#0f766e" fontSize="10" fontWeight="800">
                      {node.sub}
                    </text>
                  )}
                </g>
              ))}
            </g>
          )}

          {effectiveMode === 'three_stage' && (
            <g transform="translate(230, 122)">
              <circle
                cx="0"
                cy="0"
                r="76"
                fill="#ffffff"
                stroke={stepSolved ? '#059669' : '#10b981'}
                strokeWidth="3.5"
              />
              <path d="M 38 -64 A 76 76 0 0 1 74 12" fill="none" stroke="#059669" strokeWidth="3" markerEnd={`url(#${arrowId})`} />
              <path d="M 40 65 A 76 76 0 0 1 -40 65" fill="none" stroke="#059669" strokeWidth="3" markerEnd={`url(#${arrowId})`} />
              <path d="M -74 12 A 76 76 0 0 1 -38 -64" fill="none" stroke="#059669" strokeWidth="3" markerEnd={`url(#${arrowId})`} />

              <text x="0" y="-4" textAnchor="middle" fill="#065f46" fontSize="14" fontWeight="900">
                {stepSolved ? '不完全變態' : '三期輪盤'}
              </text>
              <text x="0" y="16" textAnchor="middle" fill="#475569" fontSize="11" fontWeight="800">
                {stepSolved ? '沒有蛹期・直接蛻皮' : '少了哪一個階段？'}
              </text>

              {[
                { x: 0, y: -76, label: '卵', sub: '起點', masked: isMasked(0) },
                { x: 102, y: 46, label: '若蟲／稚蟲', sub: '多次蛻皮', masked: isMasked(1) },
                { x: -102, y: 46, label: '成蟲', sub: '成熟繁殖', masked: isMasked(3) },
              ].map((node, i) => (
                <g key={i} transform={`translate(${node.x}, ${node.y})`}>
                  <rect
                    x="-50"
                    y="-22"
                    width="100"
                    height="44"
                    rx="14"
                    fill={node.masked ? '#fef3c7' : stepSolved ? '#d1fae5' : '#ecfdf5'}
                    stroke={node.masked ? '#d97706' : '#059669'}
                    strokeWidth="2.5"
                  />
                  <text
                    x="0"
                    y={node.masked ? '6' : '-1'}
                    textAnchor="middle"
                    fill={node.masked ? '#92400e' : '#064e3b'}
                    fontSize={node.masked ? '18' : '13'}
                    fontWeight="900"
                  >
                    {node.masked ? '？' : node.label}
                  </text>
                  {!node.masked && (
                    <text x="0" y="14" textAnchor="middle" fill="#047857" fontSize="10" fontWeight="800">
                      {node.sub}
                    </text>
                  )}
                </g>
              ))}
            </g>
          )}
        </svg>
      </div>

      {/* 輪盤結構預覽切換列（零破梗，答題前可自由切換） */}
      <div className="grid grid-cols-3 gap-2">
        {(
          [
            { id: 'compare', label: '雙環對照' },
            { id: 'four_stage', label: '4 期輪盤' },
            { id: 'three_stage', label: '3 期輪盤' },
          ] as const
        ).map((tab) => {
          const active = effectiveMode === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              data-testid={`sci-u2-s2-wheel-${tab.id}`}
              disabled={stepSolved}
              aria-pressed={active}
              onClick={() => setMode(tab.id)}
              className={`touch-target min-h-[48px] px-2.5 py-1.5 rounded-xl border-2 text-xs xl:text-sm font-black cursor-pointer disabled:cursor-default transition-colors ${
                active
                  ? 'bg-teal-700 text-white border-teal-800'
                  : 'bg-white hover:bg-teal-50 text-slate-800 border-slate-300'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="rounded-xl bg-slate-50 border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-600">
        {stepSolved
          ? '轉盤已解鎖！記住：有沒有「蛹期」就是區分兩大變態的關鍵！'
          : '先切換看看 4 期與 3 期輪盤差異，再依題目主角的成長特徵作答！'}
      </div>
    </div>
  );
};

/* ============================================================================
 * 4. 關卡 3 淺山偽裝與食性偵查場景 SVG（絕不破梗）
 * ========================================================================== */

type ScoutLensMode = 'panorama' | 'habitat' | 'motion' | 'pattern';

export interface Stage3MountainScoutProps {
  visual: Stage3VisualSpec;
  stepSolved: boolean;
  resetKey: string;
}

export const Stage3MountainScoutSvg: React.FC<Stage3MountainScoutProps> = ({
  visual,
  stepSolved,
  resetKey,
}) => {
  const uid = useId().replace(/:/g, '');
  const skyGradId = `u2-s3-sky-${uid}`;
  const hillGradId = `u2-s3-hill-${uid}`;
  const streamGradId = `u2-s3-stream-${uid}`;

  const [lens, setLens] = useState<ScoutLensMode>('panorama');

  useEffect(() => {
    setLens('panorama');
  }, [resetKey]);

  const lensNotes: Record<ScoutLensMode, string> = {
    panorama: '台灣淺山從樹冠、枝條、花草到溪畔，每種昆蟲都有專屬的運動、食性與保命招！',
    habitat: '觀察棲地背景：綠葉、枯枝、花叢與溪池各自適合哪一種藏身或活動方式？',
    motion: '觀察身體構造：粗壯後足、船槳毛足、彎鉤爪、鐮刀前足與吸管口器各有用途！',
    pattern: '觀察色彩與姿態：融入背景、模仿樹枝、還是高調鮮豔花紋警告天敵？',
  };

  return (
    <div
      data-testid="sci-u2-s3-visual"
      className="w-full h-full flex flex-col justify-between gap-2 min-h-0"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-black bg-lime-900 text-lime-100 px-2.5 py-1 rounded-lg">
          <Eye className="w-3.5 h-3.5 text-amber-300" />
          <span>淺山生態偵查站・{visual.subjectLabel}</span>
        </span>
        <span className="text-xs font-bold text-slate-500">
          {stepSolved ? '偵查紀錄完成' : '切換偵查鏡檢視線索'}
        </span>
      </div>

      <div className="flex-1 min-h-0 flex items-center justify-center rounded-2xl bg-lime-50/70 border-2 border-lime-200 p-1.5 overflow-hidden">
        <svg
          viewBox="0 0 460 236"
          className="w-full h-full max-h-[236px] xl:max-h-[300px]"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={skyGradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#e0f2fe" />
              <stop offset="100%" stopColor="#ecfccb" />
            </linearGradient>
            <linearGradient id={hillGradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#65a30d" />
              <stop offset="100%" stopColor="#15803d" />
            </linearGradient>
            <linearGradient id={streamGradId} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#38bdf8" />
              <stop offset="100%" stopColor="#0ea5e9" />
            </linearGradient>
          </defs>

          <rect width="460" height="236" rx="14" fill={`url(#${skyGradId})`} />
          {/* 太陽與淺山遠景 */}
          <circle cx="395" cy="40" r="20" fill="#fef08a" opacity="0.9" />
          <path d="M0 154 Q90 88 188 134 T366 112 L460 144 V236 H0 Z" fill="#86efac" opacity="0.65" />
          <path d="M0 176 Q126 126 248 164 T460 152 V236 H0 Z" fill={`url(#${hillGradId})`} opacity="0.85" />

          {/* 左側樹幹與枝條（擬態與攀爬區） */}
          <path d="M32 236 L44 58 L72 58 L84 236 Z" fill="#78350f" />
          <path d="M62 106 Q116 92 162 72" stroke="#78350f" strokeWidth="9" strokeLinecap="round" fill="none" />
          {/* 樹冠綠葉（保護色區） */}
          <circle cx="64" cy="54" r="36" fill="#22c55e" />
          <circle cx="108" cy="48" r="28" fill="#16a34a" />
          <circle cx="152" cy="64" r="24" fill="#4ade80" />
          {/* 枝條上擬態小輪廓 */}
          <path
            d="M114 88 L138 78 M124 84 L120 72 M130 81 L134 92"
            stroke={lens === 'pattern' ? '#fde047' : '#a16207'}
            strokeWidth="2.8"
            strokeLinecap="round"
          />

          {/* 中央花草地（食性與跳躍區） */}
          <g transform="translate(212, 168)">
            <path d="M0 24 Q-8 4 -16 -8 M0 24 Q2 0 4 -14 M0 24 Q12 6 20 -6" stroke="#14532d" strokeWidth="3" strokeLinecap="round" fill="none" />
            <circle cx="-16" cy="-10" r="7" fill="#f97316" />
            <circle cx="-16" cy="-10" r="3" fill="#fef08a" />
            <circle cx="4" cy="-16" r="8" fill="#ec4899" />
            <circle cx="4" cy="-16" r="3.2" fill="#fef08a" />
            <circle cx="20" cy="-8" r="6.5" fill="#facc15" />
            {/* 鮮明花紋小昆蟲圖示（紅黑／黃黑視覺提示） */}
            <circle cx="28" cy="-24" r="7.5" fill="#ef4444" stroke="#0f172a" strokeWidth="1.6" />
            <circle cx="25" cy="-25" r="1.4" fill="#0f172a" />
            <circle cx="31" cy="-25" r="1.4" fill="#0f172a" />
            <circle cx="28" cy="-21" r="1.4" fill="#0f172a" />
          </g>

          {/* 右下清澈溪池（水棲游泳與空中飛翔區） */}
          <ellipse cx="366" cy="202" rx="82" ry="24" fill={`url(#${streamGradId})`} stroke="#bae6fd" strokeWidth="2.5" />
          <path d="M324 198 Q346 193 368 198 T412 198" stroke="#e0f2fe" strokeWidth="2" fill="none" />
          {/* 空中雙翅剪影 */}
          <g transform="translate(336, 102)">
            <ellipse cx="0" cy="0" rx="20" ry="4" fill="#0284c7" />
            <ellipse cx="-6" cy="-9" rx="14" ry="4.5" transform="rotate(-18 -6 -9)" fill="#e0f2fe" stroke="#0369a1" strokeWidth="1.4" />
            <ellipse cx="6" cy="-9" rx="14" ry="4.5" transform="rotate(18 6 -9)" fill="#e0f2fe" stroke="#0369a1" strokeWidth="1.4" />
          </g>

          {/* 偵查鏡取景框（隨按鈕高亮不同觀察面向，不依題目答案變化） */}
          {lens === 'habitat' && (
            <rect x="20" y="18" width="166" height="122" rx="14" fill="none" stroke="#f59e0b" strokeWidth="3.5" strokeDasharray="8 4" />
          )}
          {lens === 'motion' && (
            <rect x="276" y="76" width="166" height="148" rx="14" fill="none" stroke="#0284c7" strokeWidth="3.5" strokeDasharray="8 4" />
          )}
          {lens === 'pattern' && (
            <rect x="148" y="114" width="144" height="106" rx="14" fill="none" stroke="#dc2626" strokeWidth="3.5" strokeDasharray="8 4" />
          )}

          {/* 右上營地方向標 */}
          <rect x="14" y="14" width="114" height="24" rx="12" fill="#14532d" opacity="0.9" />
          <text x="71" y="30" textAnchor="middle" fill="#fef08a" fontSize="11.5" fontWeight="900">
            台灣淺山棲地剖面
          </text>
        </svg>
      </div>

      <div className="grid grid-cols-4 gap-1.5">
        {(
          [
            { id: 'panorama', label: '全景偵查' },
            { id: 'habitat', label: '樹冠枝條' },
            { id: 'motion', label: '飛翔與水池' },
            { id: 'pattern', label: '花草色紋' },
          ] as const
        ).map((tab) => {
          const active = lens === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              data-testid={`sci-u2-s3-lens-${tab.id}`}
              aria-pressed={active}
              onClick={() => setLens(tab.id)}
              className={`touch-target min-h-[48px] px-2 py-1.5 rounded-xl border-2 text-xs xl:text-sm font-black cursor-pointer transition-colors ${
                active
                  ? 'bg-lime-700 text-white border-lime-800'
                  : 'bg-white hover:bg-lime-50 text-slate-800 border-slate-300'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="rounded-xl bg-slate-50 border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-600">
        {lensNotes[lens]}
      </div>
    </div>
  );
};

/* ============================================================================
 * 5. 關卡 4 友善飼養觀察箱與淺山生態保育看板 SVG（絕不破梗）
 * ========================================================================== */

type GuardianBoardMode = 'both' | 'terrarium' | 'ecosystem';

export interface Stage4EcoGuardianProps {
  visual: Stage4VisualSpec;
  stepSolved: boolean;
  resetKey: string;
}

export const Stage4EcoGuardianSvg: React.FC<Stage4EcoGuardianProps> = ({
  visual,
  stepSolved,
  resetKey,
}) => {
  const uid = useId().replace(/:/g, '');
  const bgId = `u2-s4-bg-${uid}`;
  const glassId = `u2-s4-glass-${uid}`;

  const [viewMode, setViewMode] = useState<GuardianBoardMode>('both');

  useEffect(() => {
    setViewMode('both');
  }, [resetKey]);

  const modeHint: Record<GuardianBoardMode, string> = {
    both: '同時檢視「觀察箱模型」與「淺山生態看板」，想想怎麼做最友善自然！',
    terrarium: '觀察透明箱的箱蓋設計、擺放光線、枝葉與土壤層，再回答右方的問題！',
    ecosystem: '觀察淺山林地裡的花朵、枯木與各種小動物，想想彼此之間有什麼關聯！',
  };

  return (
    <div
      data-testid="sci-u2-s4-visual"
      className="w-full h-full flex flex-col justify-between gap-2 min-h-0"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-black bg-emerald-900 text-emerald-100 px-2.5 py-1 rounded-lg">
          <ShieldCheck className="w-3.5 h-3.5 text-amber-300" />
          <span>生態守護與飼養室・{visual.topicLabel}</span>
        </span>
        <span className="text-xs font-bold text-slate-500">
          {stepSolved ? '守護行動達成' : '切換看板檢視重點'}
        </span>
      </div>

      <div className="flex-1 min-h-0 flex items-center justify-center rounded-2xl bg-emerald-50/70 border-2 border-emerald-200 p-1.5 overflow-hidden">
        <svg
          viewBox="0 0 460 236"
          className="w-full h-full max-h-[236px] xl:max-h-[300px]"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={bgId} x1="0" y1="0" x2="460" y2="236" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#ecfdf5" />
              <stop offset="100%" stopColor="#f0fdf4" />
            </linearGradient>
            <linearGradient id={glassId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#e0f2fe" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#f0f9ff" stopOpacity="0.5" />
            </linearGradient>
          </defs>

          <rect width="460" height="236" rx="14" fill={`url(#${bgId})`} />

          {/* 左側：友善飼養觀察箱 */}
          <g
            opacity={viewMode === 'ecosystem' ? 0.35 : 1}
            transform={viewMode === 'terrarium' ? 'translate(104, 0)' : 'translate(0, 0)'}
          >
            <rect
              x="24"
              y="52"
              width="196"
              height="156"
              rx="14"
              fill={`url(#${glassId})`}
              stroke="#059669"
              strokeWidth="3"
            />
            {/* 透氣孔蓋與氣流線 */}
            <rect x="20" y="38" width="204" height="18" rx="7" fill="#065f46" />
            {[42, 66, 90, 114, 138, 162, 186].map((vx) => (
              <rect key={vx} x={vx} y="43" width="12" height="8" rx="3" fill="#a7f3d0" />
            ))}
            <path d="M68 20 Q74 28 68 34 M122 20 Q128 28 122 34 M176 20 Q182 28 176 34" stroke="#0284c7" strokeWidth="2.4" strokeLinecap="round" fill="none" />
            {/* 土壤層 */}
            <path d="M26 172 Q76 164 124 172 T218 169 V206 H26 Z" fill="#78350f" />
            <circle cx="56" cy="186" r="2.5" fill="#92400e" />
            <circle cx="144" cy="190" r="3" fill="#92400e" />
            <circle cx="184" cy="184" r="2.5" fill="#92400e" />
            {/* 斜放枝條與葉片 */}
            <path d="M46 172 L182 78" stroke="#92400e" strokeWidth="7" strokeLinecap="round" />
            <ellipse cx="148" cy="100" rx="18" ry="9" transform="rotate(-28 148 100)" fill="#22c55e" stroke="#14532d" strokeWidth="1.6" />
            <ellipse cx="114" cy="128" rx="20" ry="10" transform="rotate(18 114 128)" fill="#16a34a" stroke="#14532d" strokeWidth="1.6" />
            <ellipse cx="176" cy="118" rx="14" ry="8" transform="rotate(24 176 118)" fill="#4ade80" stroke="#14532d" strokeWidth="1.4" />
            <rect x="44" y="213" width="156" height="18" rx="9" fill="#065f46" />
            <text x="122" y="226" textAnchor="middle" fill="#fef08a" fontSize="11" fontWeight="900">
              友善飼養觀察箱
            </text>
          </g>

          {/* 右側：淺山生態保育看板 */}
          <g
            opacity={viewMode === 'terrarium' ? 0.35 : 1}
            transform={viewMode === 'ecosystem' ? 'translate(-112, 0)' : 'translate(0, 0)'}
          >
            <rect
              x="244"
              y="26"
              width="196"
              height="182"
              rx="14"
              fill="#ffffff"
              stroke="#16a34a"
              strokeWidth="3"
            />
            <rect x="256" y="36" width="172" height="24" rx="8" fill="#15803d" />
            <text x="342" y="52" textAnchor="middle" fill="#fefce8" fontSize="12" fontWeight="900">
              淺山生態環境看板
            </text>

            {/* 三大生態節點（答對前保持中性景觀名稱，絕不破梗） */}
            <g transform="translate(290, 96)">
              <circle r="24" fill="#fef9c3" stroke="#eab308" strokeWidth="2.2" />
              <circle cx="0" cy="-6" r="7" fill="#f97316" />
              <circle cx="0" cy="-6" r="3" fill="#fef08a" />
              <text x="0" y="15" textAnchor="middle" fill="#854d0e" fontSize="10.5" fontWeight="900">
                {stepSolved ? '授粉幫手' : '果園花朵'}
              </text>
            </g>

            <g transform="translate(394, 96)">
              <circle r="24" fill="#dcfce7" stroke="#16a34a" strokeWidth="2.2" />
              <rect x="-12" y="-12" width="24" height="10" rx="5" fill="#78350f" />
              <text x="0" y="15" textAnchor="middle" fill="#14532d" fontSize="10.5" fontWeight="900">
                {stepSolved ? '分解腐土' : '落葉倒木'}
              </text>
            </g>

            <g transform="translate(342, 162)">
              <rect x="-74" y="-22" width="148" height="44" rx="12" fill="#ecfdf5" stroke="#059669" strokeWidth="2" />
              <text x="0" y="-3" textAnchor="middle" fill="#065f46" fontSize="11.5" fontWeight="900">
                {stepSolved ? '食物網平衡・原棲地保育' : '淺山林地・多樣生物'}
              </text>
              <text x="0" y="13" textAnchor="middle" fill="#047857" fontSize="10.5" fontWeight="800">
                {stepSolved ? '只拍不抓・不野放外來種' : '觀察互動・用心守護'}
              </text>
            </g>

            {/* 生態連結線 */}
            <path d="M316 96 H368 M302 118 L322 138 M382 118 L362 138" stroke="#10b981" strokeWidth="2.2" strokeDasharray="4 3" />

            <rect x="264" y="213" width="156" height="18" rx="9" fill="#15803d" />
            <text x="342" y="226" textAnchor="middle" fill="#fef08a" fontSize="11" fontWeight="900">
              淺山生態保育看板
            </text>
          </g>
        </svg>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {(
          [
            { id: 'both', label: '雙圖總覽' },
            { id: 'terrarium', label: '友善飼養箱' },
            { id: 'ecosystem', label: '生態保育板' },
          ] as const
        ).map((tab) => {
          const active = viewMode === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              data-testid={`sci-u2-s4-view-${tab.id}`}
              aria-pressed={active}
              onClick={() => setViewMode(tab.id)}
              className={`touch-target min-h-[48px] px-2.5 py-1.5 rounded-xl border-2 text-xs xl:text-sm font-black cursor-pointer transition-colors ${
                active
                  ? 'bg-emerald-700 text-white border-emerald-800'
                  : 'bg-white hover:bg-emerald-50 text-slate-800 border-slate-300'
              }`}
            >
              <span className="inline-flex items-center gap-1">
                {tab.id === 'both' && <Compass className="w-3.5 h-3.5" />}
                <span>{tab.label}</span>
              </span>
            </button>
          );
        })}
      </div>

      <div className="rounded-xl bg-slate-50 border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-600">
        {modeHint[viewMode]}
      </div>
    </div>
  );
};
