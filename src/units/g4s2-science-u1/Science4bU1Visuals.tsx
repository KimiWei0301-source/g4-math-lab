import React, { useId, useState } from 'react';
import { Anchor, Compass, Eye, FlaskConical, Gauge, Lock, Waves } from 'lucide-react';
import type { StageMeta } from '../../types/unit';
import type {
  Science4bU1Stage1Question,
  Science4bU1Stage2Question,
  Science4bU1Stage3Question,
  Science4bU1Stage4Question,
  Stage1VisualScene,
} from './science4bU1Engine';

/* ============================================================================
 * 1. 單元原創 SVG 標章（HomePage 雙欄大卡右上角）與 5 枚榮譽徽章櫃
 *    嚴格規範：所有 defs id 使用 useId()（去除冒號），零 <title>、零 title=、零 data-tooltip
 * ========================================================================== */

export const Science4bU1EmblemSvg: React.FC<{ className?: string }> = ({
  className = 'w-12 h-12',
}) => {
  const uid = useId().replace(/:/g, '');
  const bgId = `sci4b-u1-emb-bg-${uid}`;
  const subId = `sci4b-u1-emb-sub-${uid}`;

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
          <stop offset="0%" stopColor="#0C4A6E" />
          <stop offset="55%" stopColor="#0284C7" />
          <stop offset="100%" stopColor="#0891B2" />
        </linearGradient>
        <linearGradient id={subId} x1="22" y1="36" x2="54" y2="52" gradientUnits="userSpaceOnUse">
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
        stroke="#7DD3FC"
        strokeWidth="2.5"
      />
      {/* 機甲測力彈簧與方向箭頭 */}
      <rect x="11" y="13" width="12" height="10" rx="3" fill="#E0F2FE" stroke="#0369A1" strokeWidth="1.8" />
      <path
        d="M23 18 L27 14 L31 22 L35 14 L39 22 L43 18"
        stroke="#FDE047"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M44 18 H53 M49 14 L53 18 L49 22"
        stroke="#38BDF8"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* 深海浮力水波 */}
      <path
        d="M8 42 Q18 37 28 42 T48 42 T56 41"
        stroke="#BAE6FD"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      {/* 黃色海研迷你潛艇 */}
      <ellipse cx="34" cy="46" rx="14" ry="7.5" fill={`url(#${subId})`} stroke="#78350F" strokeWidth="1.8" />
      <rect x="29" y="34" width="9" height="6" rx="2.5" fill="#FACC15" stroke="#78350F" strokeWidth="1.6" />
      <circle cx="30" cy="46" r="3" fill="#E0F2FE" stroke="#0369A1" strokeWidth="1.5" />
      <circle cx="39" cy="46" r="2.2" fill="#E0F2FE" stroke="#0369A1" strokeWidth="1.3" />
      <path d="M18 43 L14 46 L18 49 Z" fill="#F59E0B" stroke="#78350F" strokeWidth="1.4" />
    </svg>
  );
};

const Science4bU1BadgeGraphic: React.FC<{ stageNumber: number; accentColor: string }> = ({
  stageNumber,
  accentColor,
}) => {
  const uid = useId().replace(/:/g, '');
  const cupId = `sci4b-u1-cup-${uid}`;
  const cardBgId = `sci4b-u1-badge-bg-${uid}`;

  if (stageNumber === 5) {
    return (
      <svg viewBox="0 0 48 48" className="w-10 h-10 shrink-0" aria-hidden="true">
        <defs>
          <linearGradient id={cupId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FDE047" />
            <stop offset="100%" stopColor="#D97706" />
          </linearGradient>
        </defs>
        <circle cx="24" cy="24" r="21" fill="#FEF9C3" stroke="#0284C7" strokeWidth="2.5" />
        <path
          d="M15 13H33V22.5C33 27.2 29 30.5 24 30.5C19 30.5 15 27.2 15 22.5V13Z"
          fill={`url(#${cupId})`}
          stroke="#0C4A6E"
          strokeWidth="2"
        />
        <path d="M15 16H11C11 20 12.6 22.5 15 23" stroke="#0C4A6E" strokeWidth="2" fill="none" />
        <path d="M33 16H37C37 20 35.4 22.5 33 23" stroke="#0C4A6E" strokeWidth="2" fill="none" />
        <path d="M24 30.5V35.5M17 35.5H31" stroke="#0C4A6E" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M19 21 L24 17 L29 21" stroke="#0C4A6E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="24" cy="24.5" r="2" fill="#E0F2FE" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 48 48" className="w-10 h-10 shrink-0" aria-hidden="true">
      <defs>
        <linearGradient id={cardBgId} x1="8" y1="8" x2="40" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0F172A" />
          <stop offset="100%" stopColor="#0C4A6E" />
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
          {/* 磁鐵與超距力波紋 */}
          <path d="M16 17 V26 C16 30 32 30 32 26 V17" stroke="#F87171" strokeWidth="3.2" fill="none" strokeLinecap="round" />
          <rect x="14.5" y="14" width="3.6" height="4" rx="1" fill="#E2E8F0" />
          <rect x="29.9" y="14" width="3.6" height="4" rx="1" fill="#38BDF8" />
          <path d="M20 20 Q24 17 28 20" stroke="#FDE047" strokeWidth="1.8" fill="none" strokeLinecap="round" />
        </>
      )}
      {stageNumber === 2 && (
        <>
          {/* 測力彈簧與方向箭頭 */}
          <path d="M13 24 L16.5 19 L20 29 L23.5 19 L27 29 L30 24" stroke="#FDE047" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M30 24 H36 M33 20.5 L36.5 24 L33 27.5" stroke="#38BDF8" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
      {stageNumber === 3 && (
        <>
          {/* 海研迷你潛艇與向上浮力波 */}
          <ellipse cx="24" cy="24" rx="9" ry="5" fill="#FACC15" stroke="#FEF08A" strokeWidth="1.4" />
          <circle cx="22" cy="24" r="2" fill="#0369A1" />
          <path d="M13 32 Q18.5 29 24 32 T35 32" stroke="#7DD3FC" strokeWidth="2" fill="none" strokeLinecap="round" />
          <path d="M24 17 V13 M21.5 15 L24 12.5 L26.5 15" stroke="#34D399" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
      {stageNumber === 4 && (
        <>
          {/* 單一變因公平實驗天平 */}
          <line x1="14" y1="22" x2="34" y2="22" stroke="#5EEAD4" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="24" y1="15" x2="24" y2="33" stroke="#E2E8F0" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="16.5" cy="27" r="3" fill="#38BDF8" />
          <rect x="28.5" y="24" width="6" height="6" rx="1.5" fill="#FBBF24" />
        </>
      )}
    </svg>
  );
};

export interface Science4bU1BadgesProps {
  stages: StageMeta[];
  unlockedMap: Record<string, boolean>;
}

/**
 * 南一四下自然 U1 5 枚原創 SVG 榮譽徽章櫃（單列五格，適合 1024×768 單屏鎖高）
 */
export const Science4bU1Badges: React.FC<Science4bU1BadgesProps> = ({ stages, unlockedMap }) => {
  const unlockedCount = stages.filter((s) => unlockedMap[s.id]).length;

  return (
    <section
      aria-label="星際機甲整備塢榮譽徽章櫃"
      className="bg-white rounded-2xl border-2 border-sky-200 px-4 py-2.5 space-y-2"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Compass className="w-5 h-5 text-sky-700" />
          <h3 className="text-sm font-black text-slate-900">星際機甲 × 海研號榮譽徽章櫃</h3>
        </div>
        <span className="text-xs font-black bg-slate-900 text-sky-300 px-3 py-0.5 rounded-full tabular-nums-mono">
          已解鎖 {unlockedCount} ∕ {stages.length}
        </span>
      </div>

      <div className="grid grid-cols-5 gap-2">
        {stages.map((stage) => {
          const unlocked = Boolean(unlockedMap[stage.id]);
          return (
            <div
              key={stage.badge.id}
              data-testid={`g4s2-sci-u1-badge-slot-${stage.id}`}
              data-unlocked={unlocked ? 'true' : 'false'}
              className={`rounded-xl border-2 px-2.5 py-2 flex items-center gap-2 transition-all ${
                unlocked
                  ? 'bg-sky-50/85 border-sky-400 shadow-xs'
                  : 'bg-slate-50 border-slate-200 opacity-75'
              }`}
            >
              {unlocked ? (
                <Science4bU1BadgeGraphic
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
 * 2. 關卡 1 互動場景 SVG：機甲力場實驗台（14 種物理情境＋非破梗動作觀察切換）
 * ========================================================================== */

export interface ForceFieldLabSvgProps {
  question: Science4bU1Stage1Question;
}

const STAGE1_SCENE_META: Record<Stage1VisualScene, { beforeLabel: string; afterLabel: string }> = {
  magnet_paper: { beforeLabel: '隔板就位', afterLabel: '靠近觀察' },
  gravity_drop: { beforeLabel: '抓爪夾緊', afterLabel: '鬆開抓爪' },
  push_crate: { beforeLabel: '準備就位', afterLabel: '貼箱施力' },
  pull_rope: { beforeLabel: '繩索鬆弛', afterLabel: '拉緊繩索' },
  spring_launch: { beforeLabel: '壓縮彈簧', afterLabel: '鬆開扣鎖' },
  brake_stop: { beforeLabel: '滾動中', afterLabel: '貼緊煞車' },
  magnet_repel: { beforeLabel: '相距較遠', afterLabel: '同極靠近' },
  sponge_press: { beforeLabel: '壓下夾爪', afterLabel: '移開夾爪' },
  clay_mold: { beforeLabel: '捏扁塑形', afterLabel: '移開雙手' },
  rubber_vs_paper: { beforeLabel: '施力變形', afterLabel: '放手觀察' },
  ball_stop: { beforeLabel: '球正滾來', afterLabel: '護板迎面擋' },
  ball_turn: { beforeLabel: '直線飛來', afterLabel: '球拍撥動' },
  wind_pinwheel: { beforeLabel: '風扇關閉', afterLabel: '開啟通風' },
  distance_pair: { beforeLabel: '左側隔空吸', afterLabel: '右側鬆手落' },
};

export const ForceFieldLabSvg: React.FC<ForceFieldLabSvgProps> = ({ question }) => {
  const uid = useId().replace(/:/g, '');
  const bgId = `sci4b-u1-s1-bg-${uid}`;
  const [phase, setPhase] = useState<'before' | 'after'>('after');
  const [prevQId, setPrevQId] = useState(question.id);
  if (prevQId !== question.id) {
    setPrevQId(question.id);
    setPhase('after');
  }

  const scene = question.visualScene;
  const labels = STAGE1_SCENE_META[scene];
  const isAfter = phase === 'after';

  return (
    <div
      data-testid="g4s2-sci-u1-s1-visual"
      className="w-full h-full bg-white rounded-3xl border-2 border-sky-300 p-3 flex flex-col justify-between gap-2 shadow-xs"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-black bg-sky-900 text-sky-100 px-2.5 py-1 rounded-xl">
          <Eye className="w-3.5 h-3.5 text-sky-300" />
          <span>機甲力場觀察窗</span>
        </span>
        <span className="text-xs font-bold text-slate-600 truncate">{question.sceneCaption}</span>
      </div>

      <svg
        viewBox="0 0 360 210"
        className="w-full flex-1 min-h-0 max-h-[240px] rounded-2xl border border-slate-200"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={bgId} x1="0" y1="0" x2="360" y2="210" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0F172A" />
            <stop offset="100%" stopColor="#1E3A5F" />
          </linearGradient>
        </defs>
        <rect width="360" height="210" rx="14" fill={`url(#${bgId})`} />
        {/* 整備台格線與底座 */}
        <line x1="20" y1="176" x2="340" y2="176" stroke="#38BDF8" strokeWidth="2" strokeOpacity="0.45" />
        <rect x="20" y="176" width="320" height="18" rx="6" fill="#0F172A" stroke="#334155" strokeWidth="1.5" />

        {scene === 'magnet_paper' && (
          <>
            {/* 透明隔板 */}
            <rect x="65" y="102" width="230" height="10" rx="4" fill="#BAE6FD" fillOpacity="0.5" stroke="#7DD3FC" strokeWidth="2" />
            {/* U 形磁鐵 */}
            <path d="M150 38 V72 C150 92 210 92 210 72 V38" stroke="#EF4444" strokeWidth="14" fill="none" strokeLinecap="round" />
            <rect x="143" y="34" width="14" height="14" rx="2" fill="#E2E8F0" />
            <rect x="203" y="34" width="14" height="14" rx="2" fill="#38BDF8" />
            {/* 隔空波紋 */}
            <path d="M162 94 Q180 100 198 94" stroke="#FDE047" strokeWidth="2.5" strokeDasharray="4 4" fill="none" />
            {/* 下方鐵螺絲 */}
            <g transform={isAfter ? 'translate(0,-34)' : 'translate(0,0)'}>
              <rect x="164" y="152" width="32" height="12" rx="4" fill="#CBD5E1" stroke="#475569" strokeWidth="2" />
              <rect x="174" y="144" width="12" height="8" rx="2" fill="#94A3B8" />
            </g>
            <text x="180" y="190" textAnchor="middle" fill="#BAE6FD" fontSize="11" fontWeight="800">
              磁鐵與鐵螺絲中間隔著透明隔板（未直接碰觸）
            </text>
          </>
        )}

        {scene === 'gravity_drop' && (
          <>
            {/* 上方機甲抓爪 */}
            <rect x="168" y="12" width="24" height="24" rx="4" fill="#64748B" stroke="#CBD5E1" strokeWidth="2" />
            <path
              d={isAfter ? 'M168 36 L146 58 M192 36 L214 58' : 'M168 36 L158 58 M192 36 L202 58'}
              stroke="#E2E8F0"
              strokeWidth="4"
              strokeLinecap="round"
            />
            {/* 掉落零件盒 */}
            <g transform={isAfter ? 'translate(0,72)' : 'translate(0,0)'}>
              <rect x="155" y="54" width="50" height="42" rx="8" fill="#F59E0B" stroke="#FEF3C7" strokeWidth="2.5" />
              <line x1="155" y1="75" x2="205" y2="75" stroke="#78350F" strokeWidth="2.5" />
            </g>
            {isAfter && (
              <path d="M180 68 V112 M173 104 L180 114 L187 104" stroke="#38BDF8" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            )}
            <text x="180" y="190" textAnchor="middle" fill="#BAE6FD" fontSize="11" fontWeight="800">
              無繩子拉扯，放手後零件盒垂直落向地面
            </text>
          </>
        )}

        {scene === 'push_crate' && (
          <>
            {/* 機甲推手與補給箱 */}
            <g transform={isAfter ? 'translate(42,0)' : 'translate(0,0)'}>
              <rect x="74" y="114" width="44" height="26" rx="8" fill="#38BDF8" stroke="#E0F2FE" strokeWidth="2" />
              <rect x="118" y="118" width="16" height="18" rx="4" fill="#FDE047" />
              <rect x="134" y="96" width="76" height="78" rx="10" fill="#FB923C" stroke="#FFEDD5" strokeWidth="2.5" />
              <line x1="146" y1="135" x2="198" y2="135" stroke="#7C2D12" strokeWidth="3" strokeLinecap="round" />
            </g>
            {isAfter && (
              <path d="M72 84 H158 M148 76 L160 84 L148 92" stroke="#FDE047" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
            )}
            <text x="180" y="190" textAnchor="middle" fill="#BAE6FD" fontSize="11" fontWeight="800">
              機甲雙手緊貼箱壁向前滑移
            </text>
          </>
        )}

        {scene === 'pull_rope' && (
          <>
            {/* 牽引繩與浮標 */}
            <rect x="34" y="112" width="46" height="58" rx="8" fill="#38BDF8" stroke="#E0F2FE" strokeWidth="2" />
            <line
              x1="80"
              y1="136"
              x2={isAfter ? 196 : 244}
              y2="136"
              stroke="#FDE047"
              strokeWidth="4"
              strokeDasharray={isAfter ? undefined : '8 6'}
            />
            <g transform={isAfter ? 'translate(-48,0)' : 'translate(0,0)'}>
              <circle cx="268" cy="136" r="24" fill="#F59E0B" stroke="#FEF08A" strokeWidth="2.5" />
              <rect x="264" y="96" width="8" height="18" rx="2" fill="#E0F2FE" />
            </g>
            {isAfter && (
              <path d="M180 86 H112 M122 78 L110 86 L122 94" stroke="#FDE047" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
            )}
            <text x="180" y="190" textAnchor="middle" fill="#BAE6FD" fontSize="11" fontWeight="800">
              透過緊繃牽引繩將浮標拉向甲板
            </text>
          </>
        )}

        {scene === 'spring_launch' && (
          <>
            {/* 固定擋板 */}
            <rect x="40" y="98" width="16" height="76" rx="4" fill="#94A3B8" />
            {/* 彈簧線圈 */}
            <path
              d={
                isAfter
                  ? 'M56 136 L76 116 L96 156 L116 116 L136 156 L156 116 L176 136'
                  : 'M56 136 L66 116 L76 156 L86 116 L96 156 L106 116 L116 136'
              }
              stroke="#FDE047"
              strokeWidth="3.5"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* 海綿積木 */}
            <rect
              x={isAfter ? 222 : 120}
              y="110"
              width="52"
              height="52"
              rx="8"
              fill="#34D399"
              stroke="#D1FAE5"
              strokeWidth="2.5"
            />
            {isAfter && (
              <path d="M174 88 H234 M224 80 L236 88 L224 96" stroke="#38BDF8" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
            )}
            <text x="180" y="190" textAnchor="middle" fill="#BAE6FD" fontSize="11" fontWeight="800">
              彈簧伸展直接頂推海綿積木
            </text>
          </>
        )}

        {scene === 'brake_stop' && (
          <>
            {/* 滑車與煞車片 */}
            <rect x="96" y="88" width="164" height="44" rx="10" fill="#0284C7" stroke="#BAE6FD" strokeWidth="2.5" />
            <circle cx="136" cy="148" r="24" fill="#1E293B" stroke="#E2E8F0" strokeWidth="4" />
            <circle cx="224" cy="148" r="24" fill="#1E293B" stroke="#E2E8F0" strokeWidth="4" />
            <circle cx="136" cy="148" r="7" fill="#FDE047" />
            <circle cx="224" cy="148" r="7" fill="#FDE047" />
            {/* 橡膠煞車片 */}
            <rect
              x={isAfter ? 158 : 168}
              y="136"
              width="14"
              height="24"
              rx="3"
              fill="#F97316"
              stroke="#FFEDD5"
              strokeWidth="2"
            />
            {isAfter && (
              <path d="M162 128 L174 120 M162 164 L174 170" stroke="#FDE047" strokeWidth="2.5" strokeLinecap="round" />
            )}
            <text x="180" y="190" textAnchor="middle" fill="#BAE6FD" fontSize="11" fontWeight="800">
              橡膠煞車片緊貼轉動車輪使其變慢停下
            </text>
          </>
        )}

        {scene === 'magnet_repel' && (
          <>
            <rect x="70" y="114" width="84" height="36" rx="6" fill="#EF4444" stroke="#FECACA" strokeWidth="2" />
            <rect x="112" y="114" width="42" height="36" rx="6" fill="#3B82F6" stroke="#BFDBFE" strokeWidth="2" />
            <g transform={isAfter ? 'translate(42,0)' : 'translate(0,0)'}>
              <rect x="184" y="114" width="42" height="36" rx="6" fill="#3B82F6" stroke="#BFDBFE" strokeWidth="2" />
              <rect x="226" y="114" width="42" height="36" rx="6" fill="#EF4444" stroke="#FECACA" strokeWidth="2" />
            </g>
            <path d="M166 106 V158" stroke="#FDE047" strokeWidth="2.5" strokeDasharray="5 5" />
            {isAfter && (
              <path d="M188 86 H252 M242 78 L254 86 L242 94" stroke="#38BDF8" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
            )}
            <text x="180" y="190" textAnchor="middle" fill="#BAE6FD" fontSize="11" fontWeight="800">
              兩塊磁鐵同極相向，隔空彼此推開
            </text>
          </>
        )}

        {scene === 'sponge_press' && (
          <>
            {/* 夾爪 */}
            <rect x="148" y={isAfter ? 30 : 74} width="64" height="22" rx="6" fill="#94A3B8" stroke="#E2E8F0" strokeWidth="2" />
            {/* 緩衝海綿 */}
            <rect
              x="120"
              y={isAfter ? 114 : 136}
              width="120"
              height={isAfter ? 60 : 38}
              rx="10"
              fill="#FDE047"
              stroke="#CA8A04"
              strokeWidth="2.5"
            />
            <circle cx="146" cy={isAfter ? 136 : 152} r="4" fill="#CA8A04" fillOpacity="0.45" />
            <circle cx="182" cy={isAfter ? 150 : 158} r="5" fill="#CA8A04" fillOpacity="0.45" />
            <circle cx="214" cy={isAfter ? 134 : 150} r="4" fill="#CA8A04" fillOpacity="0.45" />
            <text x="180" y="190" textAnchor="middle" fill="#BAE6FD" fontSize="11" fontWeight="800">
              {isAfter ? '移開夾爪後：觀察海綿外觀變化' : '壓下夾爪時：海綿凹陷變扁'}
            </text>
          </>
        )}

        {scene === 'clay_mold' && (
          <>
            <rect x="148" y={isAfter ? 28 : 88} width="64" height="20" rx="6" fill="#94A3B8" stroke="#E2E8F0" strokeWidth="2" />
            {/* 油土：壓扁後保持扁平船底狀 */}
            <path
              d="M116 138 Q180 156 244 138 L236 172 H124 Z"
              fill="#FB923C"
              stroke="#FED7AA"
              strokeWidth="2.5"
            />
            <text x="180" y="190" textAnchor="middle" fill="#BAE6FD" fontSize="11" fontWeight="800">
              {isAfter ? '移開雙手後：油土維持壓平後的形狀' : '雙手下壓時：油土被壓平塑形'}
            </text>
          </>
        )}

        {scene === 'rubber_vs_paper' && (
          <>
            {/* 左：橡皮筋 */}
            <rect x="34" y="42" width="136" height="122" rx="12" fill="#0F172A" stroke="#38BDF8" strokeWidth="1.8" />
            <ellipse
              cx="102"
              cy="104"
              rx={isAfter ? 28 : 48}
              ry={isAfter ? 24 : 13}
              fill="none"
              stroke="#FDE047"
              strokeWidth="5"
            />
            <text x="102" y="152" textAnchor="middle" fill="#E0F2FE" fontSize="12" fontWeight="800">
              橡皮筋
            </text>
            {/* 右：色紙 */}
            <rect x="190" y="42" width="136" height="122" rx="12" fill="#0F172A" stroke="#38BDF8" strokeWidth="1.8" />
            <polygon
              points={isAfter ? '220,126 258,80 296,126' : '220,126 258,92 296,126'}
              fill="#F472B6"
              fillOpacity="0.8"
              stroke="#FBCFE8"
              strokeWidth="2.5"
            />
            <line x1="258" y1="80" x2="258" y2="126" stroke="#FFFFFF" strokeWidth="2" strokeDasharray="3 3" />
            <text x="258" y="152" textAnchor="middle" fill="#E0F2FE" fontSize="12" fontWeight="800">
              對折色紙
            </text>
            <text x="180" y="190" textAnchor="middle" fill="#BAE6FD" fontSize="11" fontWeight="800">
              {isAfter ? '放手後兩者對照觀察' : '同時對橡皮筋與色紙施力'}
            </text>
          </>
        )}

        {scene === 'ball_stop' && (
          <>
            {/* 護板 */}
            <rect x="252" y="88" width="18" height="86" rx="5" fill="#38BDF8" stroke="#E0F2FE" strokeWidth="2" />
            {/* 檢測球 */}
            <circle cx={isAfter ? 230 : 106} cy="152" r="21" fill="#FDE047" stroke="#FEF9C3" strokeWidth="2.5" />
            {!isAfter && (
              <path d="M138 152 H204 M194 144 L206 152 L194 160" stroke="#38BDF8" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
            )}
            <text x="180" y="190" textAnchor="middle" fill="#BAE6FD" fontSize="11" fontWeight="800">
              {isAfter ? '碰到護板後停在定位格' : '檢測球原本向右持續滾動'}
            </text>
          </>
        )}

        {scene === 'ball_turn' && (
          <>
            {/* 球拍 */}
            <ellipse cx="180" cy="128" rx="14" ry="30" transform="rotate(-24 180 128)" fill="#0EA5E9" stroke="#E0F2FE" strokeWidth="2.5" />
            <line x1="194" y1="152" x2="210" y2="174" stroke="#E2E8F0" strokeWidth="5" strokeLinecap="round" />
            {/* 來球與轉向軌跡 */}
            <path d="M56 128 H158" stroke="#94A3B8" strokeWidth="2.5" strokeDasharray="6 5" />
            {isAfter && (
              <path d="M188 122 L288 64 M276 62 L290 63 L284 76" stroke="#FDE047" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
            )}
            <circle cx={isAfter ? 268 : 96} cy={isAfter ? 76 : 128} r="15" fill="#34D399" stroke="#D1FAE5" strokeWidth="2.5" />
            <text x="180" y="190" textAnchor="middle" fill="#BAE6FD" fontSize="11" fontWeight="800">
              直線飛來的軟球碰拍後改往右上方飛去
            </text>
          </>
        )}

        {scene === 'wind_pinwheel' && (
          <>
            {/* 通風扇 */}
            <rect x="40" y="88" width="46" height="82" rx="10" fill="#475569" stroke="#CBD5E1" strokeWidth="2" />
            <circle cx="63" cy="122" r="14" fill="#38BDF8" />
            {/* 氣流線 */}
            {isAfter && (
              <>
                <path d="M98 106 Q142 98 184 106" stroke="#7DD3FC" strokeWidth="2.5" strokeLinecap="round" fill="none" />
                <path d="M98 124 Q142 118 184 124" stroke="#BAE6FD" strokeWidth="2.5" strokeLinecap="round" fill="none" />
                <path d="M98 142 Q142 136 184 142" stroke="#7DD3FC" strokeWidth="2.5" strokeLinecap="round" fill="none" />
              </>
            )}
            {/* 紙風車 */}
            <line x1="254" y1="116" x2="254" y2="174" stroke="#CBD5E1" strokeWidth="5" strokeLinecap="round" />
            <g transform={isAfter ? 'rotate(28 254 112)' : 'rotate(0 254 112)'}>
              <polygon points="254,112 254,70 282,92" fill="#FDE047" />
              <polygon points="254,112 296,112 274,140" fill="#FB923C" />
              <polygon points="254,112 254,154 226,132" fill="#34D399" />
              <polygon points="254,112 212,112 234,84" fill="#38BDF8" />
              <circle cx="254" cy="112" r="6" fill="#0F172A" />
            </g>
            <text x="180" y="190" textAnchor="middle" fill="#BAE6FD" fontSize="11" fontWeight="800">
              {isAfter ? '流動空氣接觸葉片，紙風車旋轉起來' : '關閉風扇時，紙風車保持靜止'}
            </text>
          </>
        )}

        {scene === 'distance_pair' && (
          <>
            {/* 左：磁鐵吸迴紋針 */}
            <rect x="28" y="34" width="144" height="132" rx="12" fill="#0F172A" stroke="#38BDF8" strokeWidth="1.8" />
            <path d="M78 54 V78 C78 94 122 94 122 78 V54" stroke="#EF4444" strokeWidth="10" fill="none" strokeLinecap="round" />
            <rect x="86" y={isAfter ? 112 : 136} width="28" height="10" rx="5" fill="#CBD5E1" />
            <text x="100" y="156" textAnchor="middle" fill="#E0F2FE" fontSize="11" fontWeight="800">
              隔空吸引範例 A
            </text>
            {/* 右：鬆手落下 */}
            <rect x="188" y="34" width="144" height="132" rx="12" fill="#0F172A" stroke="#38BDF8" strokeWidth="1.8" />
            <circle cx="260" cy={isAfter ? 124 : 72} r="16" fill="#F59E0B" stroke="#FEF08A" strokeWidth="2" />
            <path d="M260 88 V104" stroke="#38BDF8" strokeWidth="2.5" strokeDasharray="3 3" />
            <text x="260" y="156" textAnchor="middle" fill="#E0F2FE" fontSize="11" fontWeight="800">
              隔空下落範例 B
            </text>
            <text x="180" y="190" textAnchor="middle" fill="#BAE6FD" fontSize="11" fontWeight="800">
              觀察哪些力不需要直接接觸就能作用
            </text>
          </>
        )}
      </svg>

      {/* 非破梗互動觀察切換鈕（touch-target >= 48px，零巢狀 button） */}
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          data-testid="g4s2-sci-u1-s1-phase-before"
          aria-pressed={phase === 'before'}
          onClick={() => setPhase('before')}
          className={`touch-target rounded-xl border-2 px-3 py-1.5 text-xs xl:text-sm font-black cursor-pointer transition-colors ${
            phase === 'before'
              ? 'bg-sky-700 text-white border-sky-800'
              : 'bg-slate-50 text-slate-700 border-slate-300 hover:bg-sky-50'
          }`}
        >
          觀察：{labels.beforeLabel}
        </button>
        <button
          type="button"
          data-testid="g4s2-sci-u1-s1-phase-after"
          aria-pressed={phase === 'after'}
          onClick={() => setPhase('after')}
          className={`touch-target rounded-xl border-2 px-3 py-1.5 text-xs xl:text-sm font-black cursor-pointer transition-colors ${
            phase === 'after'
              ? 'bg-sky-700 text-white border-sky-800'
              : 'bg-slate-50 text-slate-700 border-slate-300 hover:bg-sky-50'
          }`}
        >
          觀察：{labels.afterLabel}
        </button>
      </div>
    </div>
  );
};

/* ============================================================================
 * 3. 關卡 2 互動彈簧測力台 SVG（力的三要素：大小、方向、作用點，附自由試測不破梗）
 * ========================================================================== */

export interface SpringForceBenchSvgProps {
  question: Science4bU1Stage2Question;
}

function buildSpringPath(x1: number, x2: number, y: number, coils: number): string {
  const seg = (x2 - x1) / (coils * 2);
  let d = `M ${x1} ${y}`;
  for (let i = 0; i < coils * 2; i += 1) {
    const nx = x1 + seg * (i + 1);
    const ny = i % 2 === 0 ? y - 10 : y + 10;
    d += ` L ${nx.toFixed(1)} ${ny}`;
  }
  d += ` L ${x2} ${y}`;
  return d;
}

export const SpringForceBenchSvg: React.FC<SpringForceBenchSvgProps> = ({ question }) => {
  const uid = useId().replace(/:/g, '');
  const bgId = `sci4b-u1-s2-bg-${uid}`;
  // 自由探索模式：null 表示顯示原題情境；數字表示互動試拉格數（1, 3, 5，絕不破梗原題解答）
  const [sandboxTicks, setSandboxTicks] = useState<number | null>(null);
  const [doorPreview, setDoorPreview] = useState<'both' | 'near' | 'far'>('both');
  const [prevQId, setPrevQId] = useState(question.id);
  if (prevQId !== question.id) {
    setPrevQId(question.id);
    setSandboxTicks(null);
    setDoorPreview('both');
  }

  const mode = question.visualMode;
  const cfg = question.visualConfig;
  const activeTicks = sandboxTicks ?? cfg.springTicks ?? 4;
  const springEndX = 112 + activeTicks * 20;

  return (
    <div
      data-testid="g4s2-sci-u1-s2-visual"
      className="w-full h-full bg-white rounded-3xl border-2 border-sky-300 p-3 flex flex-col justify-between gap-2 shadow-xs"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-black bg-sky-900 text-sky-100 px-2.5 py-1 rounded-xl">
          <Gauge className="w-3.5 h-3.5 text-amber-300" />
          <span>機甲手臂彈簧測力台</span>
        </span>
        <span className="text-xs font-bold text-slate-600 truncate">
          {sandboxTicks !== null ? `互動試拉測試：伸長 ${sandboxTicks} 格` : cfg.caption}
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
            <stop offset="100%" stopColor="#0C4A6E" />
          </linearGradient>
        </defs>
        <rect width="360" height="210" rx="14" fill={`url(#${bgId})`} />

        {(mode === 'spring_stretch' || mode === 'arrow_anatomy' || sandboxTicks !== null) && (
          <>
            {/* 刻度尺背景 */}
            <rect x="64" y="138" width="256" height="28" rx="6" fill="#0F172A" stroke="#38BDF8" strokeWidth="1.5" />
            {Array.from({ length: 11 }).map((_, tick) => {
              const x = 92 + tick * 20;
              return (
                <g key={tick}>
                  <line x1={x} y1="138" x2={x} y2={tick % 2 === 0 ? 151 : 146} stroke="#7DD3FC" strokeWidth="1.8" />
                  {tick % 2 === 0 && (
                    <text x={x} y="162" textAnchor="middle" fill="#BAE6FD" fontSize="10" fontWeight="800">
                      {tick}
                    </text>
                  )}
                </g>
              );
            })}

            {/* 左側固定座 */}
            <rect x="44" y="54" width="22" height="72" rx="6" fill="#64748B" stroke="#E2E8F0" strokeWidth="2" />
            {/* 彈簧線圈 */}
            <path
              d={buildSpringPath(66, springEndX, 90, 6)}
              stroke="#FDE047"
              strokeWidth="3.2"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* 作用點圓點（箭頭起點） */}
            <circle cx={springEndX} cy="90" r="6.5" fill="#F97316" stroke="#FFF7ED" strokeWidth="2" />
            {/* 機甲施力箭頭（長度反映大小、尖端反映方向） */}
            <line
              x1={springEndX + 8}
              y1="90"
              x2={Math.min(340, springEndX + 22 + activeTicks * 9)}
              y2="90"
              stroke="#38BDF8"
              strokeWidth="4.5"
              strokeLinecap="round"
            />
            <polygon
              points={`${Math.min(346, springEndX + 28 + activeTicks * 9)},90 ${Math.min(334, springEndX + 16 + activeTicks * 9)},82 ${Math.min(334, springEndX + 16 + activeTicks * 9)},98`}
              fill="#38BDF8"
            />

            {/* 反方向對照箭頭（僅在同大小反方向題顯示） */}
            {cfg.showOppositeArrows && sandboxTicks === null && (
              <>
                <line x1="252" y1="42" x2="178" y2="42" stroke="#FB923C" strokeWidth="4" strokeLinecap="round" />
                <polygon points="170,42 182,35 182,49" fill="#FB923C" />
                <circle cx="252" cy="42" r="5" fill="#FEF08A" />
                <text x="215" y="30" textAnchor="middle" fill="#FED7AA" fontSize="11" fontWeight="800">
                  乙往左拉 4 格
                </text>
              </>
            )}

            {/* 圖例標註（中性元件說明，絕不洩答） */}
            <text x="180" y="188" textAnchor="middle" fill="#E0F2FE" fontSize="11" fontWeight="800">
              橘圓點：箭頭起點｜藍線段長短：伸縮程度｜尖端：指向（伸長 {activeTicks} 格）
            </text>
          </>
        )}

        {mode === 'spring_compare' && sandboxTicks === null && (
          <>
            {[
              { label: '甲彈簧', ticks: cfg.compareTicksA ?? 3, y: 54, color: '#38BDF8' },
              { label: '乙彈簧', ticks: cfg.compareTicksB ?? 7, y: 106, color: '#FACC15' },
              ...(cfg.compareTicksC !== undefined
                ? [{ label: '丙彈簧', ticks: cfg.compareTicksC, y: 158, color: '#34D399' }]
                : []),
            ].map((row) => {
              const endX = 114 + row.ticks * 22;
              return (
                <g key={row.label}>
                  <text x="34" y={row.y + 4} fill="#E0F2FE" fontSize="12" fontWeight="900">
                    {row.label}
                  </text>
                  <rect x="86" y={row.y - 12} width="10" height="24" rx="2" fill="#94A3B8" />
                  <path
                    d={buildSpringPath(96, endX, row.y, 5)}
                    stroke={row.color}
                    strokeWidth="3"
                    fill="none"
                    strokeLinecap="round"
                  />
                  <rect x={endX} y={row.y - 10} width="24" height="20" rx="4" fill={row.color} />
                  <text x={endX + 34} y={row.y + 4} fill="#F8FAFC" fontSize="12" fontWeight="900">
                    {row.ticks} 格
                  </text>
                </g>
              );
            })}
            <text x="180" y="196" textAnchor="middle" fill="#BAE6FD" fontSize="11" fontWeight="800">
              三組使用相同規格彈簧（皆在彈性限度內）
            </text>
          </>
        )}

        {mode === 'door_hinge' && sandboxTicks === null && (
          <>
            {/* 俯視圖：左側門軸與寬門片 */}
            <rect x="52" y="34" width="22" height="142" rx="6" fill="#475569" stroke="#CBD5E1" strokeWidth="2" />
            <circle cx="78" cy="105" r="10" fill="#FDE047" stroke="#78350F" strokeWidth="2.5" />
            <text x="42" y="110" textAnchor="middle" fill="#FEF08A" fontSize="11" fontWeight="900">
              門軸
            </text>
            {/* 艙門門片 */}
            <rect x="84" y="95" width="222" height="20" rx="6" fill="#0EA5E9" stroke="#E0F2FE" strokeWidth="2.5" />
            <rect x="282" y="88" width="16" height="34" rx="4" fill="#F59E0B" stroke="#FEF3C7" strokeWidth="2" />

            {/* 位置 A：靠近門軸 */}
            {(doorPreview === 'both' || doorPreview === 'near') && (
              <g>
                <circle cx="120" cy="116" r="6" fill="#FB923C" stroke="#FFF7ED" strokeWidth="2" />
                <line x1="120" y1="162" x2="120" y2="126" stroke="#FB923C" strokeWidth="4" strokeLinecap="round" />
                <polygon points="120,120 113,132 127,132" fill="#FB923C" />
                <text x="120" y="178" textAnchor="middle" fill="#FED7AA" fontSize="11" fontWeight="800">
                  靠近門軸處
                </text>
              </g>
            )}

            {/* 位置 B：遠離門軸門把 */}
            {(doorPreview === 'both' || doorPreview === 'far') && (
              <g>
                <circle cx="288" cy="116" r="6" fill="#34D399" stroke="#ECFDF5" strokeWidth="2" />
                <line x1="288" y1="162" x2="288" y2="126" stroke="#34D399" strokeWidth="4" strokeLinecap="round" />
                <polygon points="288,120 281,132 295,132" fill="#34D399" />
                <text x="288" y="178" textAnchor="middle" fill="#A7F3D0" fontSize="11" fontWeight="800">
                  遠離門軸門把處
                </text>
              </g>
            )}

            <text x="195" y="54" textAnchor="middle" fill="#BAE6FD" fontSize="12" fontWeight="800">
              整備塢艙門俯視圖（向上旋轉開啟）
            </text>
          </>
        )}

        {mode === 'cart_direction' && sandboxTicks === null && (
          <>
            <line x1="26" y1="158" x2="334" y2="158" stroke="#64748B" strokeWidth="4" strokeLinecap="round" />
            {/* 滑車／重箱 */}
            <rect x="132" y="84" width="96" height="54" rx="10" fill="#F59E0B" stroke="#FEF3C7" strokeWidth="2.5" />
            <circle cx="154" cy="146" r="12" fill="#1E293B" stroke="#E2E8F0" strokeWidth="3" />
            <circle cx="206" cy="146" r="12" fill="#1E293B" stroke="#E2E8F0" strokeWidth="3" />
            {cfg.cartMotion === 'both_right' ? (
              <>
                <line x1="48" y1="98" x2="118" y2="98" stroke="#38BDF8" strokeWidth="4.5" strokeLinecap="round" />
                <polygon points="126,98 114,91 114,105" fill="#38BDF8" />
                <line x1="48" y1="124" x2="118" y2="124" stroke="#34D399" strokeWidth="4.5" strokeLinecap="round" />
                <polygon points="126,124 114,117 114,131" fill="#34D399" />
                <text x="180" y="186" textAnchor="middle" fill="#BAE6FD" fontSize="11" fontWeight="800">
                  兩台機甲朝同方向同時推重箱
                </text>
              </>
            ) : (
              <>
                <line x1="146" y1="54" x2="236" y2="54" stroke="#FDE047" strokeWidth="4" strokeLinecap="round" />
                <polygon points="246,54 234,47 234,61" fill="#FDE047" />
                <text x="190" y="42" textAnchor="middle" fill="#FEF08A" fontSize="11" fontWeight="800">
                  滑車目前向右前進中
                </text>
                <text x="180" y="186" textAnchor="middle" fill="#BAE6FD" fontSize="11" fontWeight="800">
                  判斷該朝哪個方向施力才能讓滑車減速停下
                </text>
              </>
            )}
          </>
        )}

        {mode === 'block_point' && sandboxTicks === null && (
          <>
            <line x1="42" y1="168" x2="318" y2="168" stroke="#64748B" strokeWidth="4" strokeLinecap="round" />
            {/* 直立細長積木柱 */}
            <rect x="164" y="46" width="44" height="120" rx="8" fill="#0EA5E9" stroke="#E0F2FE" strokeWidth="2.5" />
            {/* 上方作用點箭頭 */}
            <line x1="88" y1="66" x2="152" y2="66" stroke="#FB923C" strokeWidth="4" strokeLinecap="round" />
            <polygon points="160,66 148,59 148,73" fill="#FB923C" />
            <circle cx="164" cy="66" r="5" fill="#FED7AA" />
            <text x="116" y="54" textAnchor="middle" fill="#FED7AA" fontSize="11" fontWeight="800">
              推頂部
            </text>
            {/* 下方作用點箭頭 */}
            <line x1="88" y1="148" x2="152" y2="148" stroke="#34D399" strokeWidth="4" strokeLinecap="round" />
            <polygon points="160,148 148,141 148,155" fill="#34D399" />
            <circle cx="164" cy="148" r="5" fill="#A7F3D0" />
            <text x="116" y="138" textAnchor="middle" fill="#A7F3D0" fontSize="11" fontWeight="800">
              推底部
            </text>
            <text x="180" y="192" textAnchor="middle" fill="#BAE6FD" fontSize="11" fontWeight="800">
              同樣向右輕推，推在不同高度效果不同
            </text>
          </>
        )}
      </svg>

      {/* 互動試測控制列（不影響作答且絕不破梗） */}
      {mode === 'door_hinge' ? (
        <div className="grid grid-cols-3 gap-1.5">
          {(
            [
              { id: 'both', label: '兩點對照' },
              { id: 'near', label: '看門軸旁' },
              { id: 'far', label: '看門把處' },
            ] as const
          ).map((btn) => (
            <button
              key={btn.id}
              type="button"
              data-testid={`g4s2-sci-u1-s2-door-${btn.id}`}
              aria-pressed={doorPreview === btn.id}
              onClick={() => setDoorPreview(btn.id)}
              className={`touch-target rounded-xl border-2 px-2 py-1 text-xs font-black cursor-pointer transition-colors ${
                doorPreview === btn.id
                  ? 'bg-sky-700 text-white border-sky-800'
                  : 'bg-slate-50 text-slate-700 border-slate-300 hover:bg-sky-50'
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-4 gap-1.5">
          <button
            type="button"
            data-testid="g4s2-sci-u1-s2-sandbox-reset"
            aria-pressed={sandboxTicks === null}
            onClick={() => setSandboxTicks(null)}
            className={`touch-target rounded-xl border-2 px-2 py-1 text-xs font-black cursor-pointer transition-colors ${
              sandboxTicks === null
                ? 'bg-sky-700 text-white border-sky-800'
                : 'bg-slate-50 text-slate-700 border-slate-300 hover:bg-sky-50'
            }`}
          >
            本題圖示
          </button>
          {[1, 3, 5].map((t) => (
            <button
              key={t}
              type="button"
              data-testid={`g4s2-sci-u1-s2-sandbox-${t}`}
              aria-pressed={sandboxTicks === t}
              onClick={() => setSandboxTicks(t)}
              className={`touch-target rounded-xl border-2 px-2 py-1 text-xs font-black cursor-pointer transition-colors ${
                sandboxTicks === t
                  ? 'bg-amber-500 text-slate-950 border-amber-700'
                  : 'bg-slate-50 text-slate-700 border-slate-300 hover:bg-amber-50'
              }`}
            >
              試拉 {t} 格
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

/* ============================================================================
 * 4. 關卡 3 互動海研號深海浮力水槽 SVG（實心球 vs 空心船、空氣 vs 水中彈簧對照）
 * ========================================================================== */

export interface BuoyancyTankSvgProps {
  question: Science4bU1Stage3Question;
  stepSolved: boolean;
}

export const BuoyancyTankSvg: React.FC<BuoyancyTankSvgProps> = ({ question, stepSolved }) => {
  const uid = useId().replace(/:/g, '');
  const waterId = `sci4b-u1-s3-water-${uid}`;
  const subGradId = `sci4b-u1-s3-sub-${uid}`;

  const [clayView, setClayView] = useState<'ball' | 'boat'>(
    question.visualConfig.clayDefaultView ?? 'ball'
  );
  const [mediumView, setMediumView] = useState<'air' | 'water'>('water');
  const [prevQId, setPrevQId] = useState(question.id);
  if (prevQId !== question.id) {
    setPrevQId(question.id);
    setClayView(question.visualConfig.clayDefaultView ?? 'ball');
    setMediumView('water');
  }

  const mode = question.visualMode;
  const cfg = question.visualConfig;

  // 防破梗判斷：若該題正在考「實心球捏成船會浮或沉」（u1-s3-01 / u1-s3-09），答對前切換僅展示剖面構造，不先爆雷浮沉結果
  const maskClayOutcome = !stepSolved && (question.id === 'u1-s3-01' || question.id === 'u1-s3-09');
  const airTicks = cfg.airTicks ?? 6;
  const waterTicks = cfg.waterTicks;
  const shownWaterTicks = stepSolved && waterTicks === null ? 3 : waterTicks;

  return (
    <div
      data-testid="g4s2-sci-u1-s3-visual"
      className="w-full h-full bg-white rounded-3xl border-2 border-cyan-300 p-3 flex flex-col justify-between gap-2 shadow-xs"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-black bg-cyan-900 text-cyan-100 px-2.5 py-1 rounded-xl">
          <Waves className="w-3.5 h-3.5 text-cyan-300" />
          <span>海研號深海浮力實驗艙</span>
        </span>
        <span className="text-xs font-bold text-slate-600 truncate">{cfg.caption}</span>
      </div>

      <svg
        viewBox="0 0 360 210"
        className="w-full flex-1 min-h-0 max-h-[240px] rounded-2xl border border-slate-200"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={waterId} x1="0" y1="88" x2="0" y2="200" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#0369A1" stopOpacity="0.88" />
          </linearGradient>
          <linearGradient id={subGradId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FDE047" />
            <stop offset="100%" stopColor="#F59E0B" />
          </linearGradient>
        </defs>

        {/* 艙體背景與透明玻璃水槽 */}
        <rect width="360" height="210" rx="14" fill="#0F172A" />
        <rect x="30" y="24" width="300" height="162" rx="12" fill="#1E293B" stroke="#7DD3FC" strokeWidth="2.2" />
        {/* 水體 */}
        <rect x="32" y="92" width="296" height="92" rx="10" fill={`url(#${waterId})`} />
        <path d="M32 94 Q78 86 124 94 T216 94 T328 94" stroke="#BAE6FD" strokeWidth="2.5" fill="none" />

        {mode === 'clay_boat' && (
          <>
            {maskClayOutcome ? (
              <>
                {/* 構造剖面檢視台（位於水面上方，不提前洩漏浮或沉結果） */}
                <rect x="92" y="34" width="176" height="50" rx="10" fill="#0F172A" stroke="#FDE047" strokeWidth="1.8" />
                {clayView === 'ball' ? (
                  <>
                    <circle cx="142" cy="59" r="16" fill="#FB923C" stroke="#FED7AA" strokeWidth="2" />
                    <text x="210" y="56" textAnchor="middle" fill="#FEF08A" fontSize="11" fontWeight="900">
                      實心球剖面
                    </text>
                    <text x="210" y="71" textAnchor="middle" fill="#CBD5E1" fontSize="10" fontWeight="700">
                      密實無空心空間
                    </text>
                  </>
                ) : (
                  <>
                    <path d="M116 52 H168 L160 72 H124 Z" fill="#FB923C" stroke="#FED7AA" strokeWidth="2" />
                    <path d="M124 52 H160 L155 66 H129 Z" fill="#0F172A" />
                    <text x="216" y="56" textAnchor="middle" fill="#FEF08A" fontSize="11" fontWeight="900">
                      空心碗船剖面
                    </text>
                    <text x="216" y="71" textAnchor="middle" fill="#CBD5E1" fontSize="10" fontWeight="700">
                      內部空心・高船舷
                    </text>
                  </>
                )}
                <text x="180" y="144" textAnchor="middle" fill="#E0F2FE" fontSize="12" fontWeight="900">
                  放進水槽會浮還是沉？先推理再作答！
                </text>
              </>
            ) : clayView === 'ball' ? (
              <>
                {/* 實心球沉入水底 */}
                <circle cx="180" cy="162" r="18" fill="#FB923C" stroke="#FED7AA" strokeWidth="2.5" />
                <text x="180" y="64" textAnchor="middle" fill="#FED7AA" fontSize="12" fontWeight="900">
                  同一塊油土：實心圓球（沉在水底）
                </text>
              </>
            ) : (
              <>
                {/* 空心小船浮在水面 */}
                <path d="M132 82 H228 L216 112 H144 Z" fill="#FB923C" stroke="#FED7AA" strokeWidth="2.5" />
                <path d="M144 82 H216 L208 102 H152 Z" fill="#0F172A" fillOpacity="0.65" />
                <path d="M180 144 V120 M172 128 L180 118 L188 128" stroke="#34D399" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                <text x="180" y="60" textAnchor="middle" fill="#A7F3D0" fontSize="12" fontWeight="900">
                  同一塊油土：空心小船（排開更多水・浮於水面）
                </text>
              </>
            )}
          </>
        )}

        {(mode === 'sub_spring_compare' || mode === 'sub_mystery_gauge') && (
          <>
            {/* 頂部掛鉤與垂直彈簧 */}
            <rect x="160" y="26" width="40" height="10" rx="3" fill="#94A3B8" />
            {(() => {
              const isAir = mediumView === 'air';
              const springLen = isAir ? 48 : 34;
              const topY = 36;
              const botY = topY + springLen;
              const subY = isAir ? botY + 14 : 138;
              return (
                <>
                  {/* 垂直彈簧線圈 */}
                  <path
                    d={`M180 ${topY} L172 ${topY + springLen * 0.2} L188 ${topY + springLen * 0.4} L172 ${topY + springLen * 0.6} L188 ${topY + springLen * 0.8} L180 ${botY}`}
                    stroke="#FDE047"
                    strokeWidth="3"
                    fill="none"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  {/* 連接細線 */}
                  <line x1="180" y1={botY} x2="180" y2={subY - 12} stroke="#E2E8F0" strokeWidth="2" />
                  {/* 黃色潛艇砝碼 */}
                  <ellipse cx="180" cy={subY} rx="24" ry="13" fill={`url(#${subGradId})`} stroke="#78350F" strokeWidth="2" />
                  <circle cx="174" cy={subY} r="4.5" fill="#E0F2FE" stroke="#0369A1" strokeWidth="1.5" />
                  <circle cx="188" cy={subY} r="3.2" fill="#E0F2FE" stroke="#0369A1" strokeWidth="1.4" />
                  {/* 讀數面板 */}
                  <rect x="228" y="40" width="90" height="42" rx="8" fill="#0F172A" stroke="#38BDF8" strokeWidth="1.8" />
                  <text x="273" y="57" textAnchor="middle" fill="#BAE6FD" fontSize="10" fontWeight="800">
                    {isAir ? '空氣中伸長' : '浸入水中伸長'}
                  </text>
                  <text x="273" y="75" textAnchor="middle" fill="#FDE047" fontSize="14" fontWeight="900">
                    {isAir
                      ? `${airTicks} 格`
                      : shownWaterTicks !== null && shownWaterTicks !== undefined
                        ? `${shownWaterTicks} 格`
                        : '？格'}
                  </text>
                </>
              );
            })()}
          </>
        )}

        {mode === 'cargo_boat' && (
          <>
            {/* 載重黏土船與小積木 */}
            <path d="M116 82 H244 L230 120 H130 Z" fill="#FB923C" stroke="#FED7AA" strokeWidth="2.5" />
            {Array.from({ length: Math.min(4, cfg.cargoCount ?? 2) }).map((_, i) => (
              <rect
                key={i}
                x={140 + i * 21}
                y="68"
                width="17"
                height="17"
                rx="3"
                fill={i % 2 === 0 ? '#FDE047' : '#34D399'}
                stroke="#0F172A"
                strokeWidth="1.6"
              />
            ))}
            <text x="180" y="156" textAnchor="middle" fill="#E0F2FE" fontSize="12" fontWeight="900">
              觀察船身吃水線與空心船舷高度
            </text>
          </>
        )}

        {mode === 'life_buoy' && (
          <>
            {/* 黃色海研艇與橘色救生圈 */}
            <ellipse cx="144" cy="96" rx="44" ry="18" fill={`url(#${subGradId})`} stroke="#78350F" strokeWidth="2.2" />
            <rect x="132" y="68" width="24" height="14" rx="5" fill="#FACC15" stroke="#78350F" strokeWidth="2" />
            <circle cx="136" cy="96" r="5" fill="#E0F2FE" stroke="#0369A1" strokeWidth="1.6" />
            <circle cx="154" cy="96" r="5" fill="#E0F2FE" stroke="#0369A1" strokeWidth="1.6" />
            {/* 救生圈 */}
            <circle cx="254" cy="96" r="20" fill="none" stroke="#F97316" strokeWidth="10" />
            <circle cx="254" cy="96" r="20" fill="none" stroke="#FFFFFF" strokeWidth="10" strokeDasharray="12 20" />
            <text x="180" y="156" textAnchor="middle" fill="#E0F2FE" fontSize="12" fontWeight="900">
              海研號浮力裝備水面觀測區
            </text>
          </>
        )}

        <text x="180" y="201" textAnchor="middle" fill="#7DD3FC" fontSize="11" fontWeight="800">
          海研號透明浮力艙（常溫清水）
        </text>
      </svg>

      {/* 互動觀察切換鈕（touch-target >= 48px，嚴格不破梗） */}
      {mode === 'clay_boat' ? (
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            data-testid="g4s2-sci-u1-s3-clay-ball"
            aria-pressed={clayView === 'ball'}
            onClick={() => setClayView('ball')}
            className={`touch-target rounded-xl border-2 px-3 py-1.5 text-xs xl:text-sm font-black cursor-pointer transition-colors ${
              clayView === 'ball'
                ? 'bg-cyan-700 text-white border-cyan-800'
                : 'bg-slate-50 text-slate-700 border-slate-300 hover:bg-cyan-50'
            }`}
          >
            觀察：實心圓球
          </button>
          <button
            type="button"
            data-testid="g4s2-sci-u1-s3-clay-boat"
            aria-pressed={clayView === 'boat'}
            onClick={() => setClayView('boat')}
            className={`touch-target rounded-xl border-2 px-3 py-1.5 text-xs xl:text-sm font-black cursor-pointer transition-colors ${
              clayView === 'boat'
                ? 'bg-cyan-700 text-white border-cyan-800'
                : 'bg-slate-50 text-slate-700 border-slate-300 hover:bg-cyan-50'
            }`}
          >
            觀察：空心小船
          </button>
        </div>
      ) : mode === 'sub_spring_compare' || mode === 'sub_mystery_gauge' ? (
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            data-testid="g4s2-sci-u1-s3-medium-air"
            aria-pressed={mediumView === 'air'}
            onClick={() => setMediumView('air')}
            className={`touch-target rounded-xl border-2 px-3 py-1.5 text-xs xl:text-sm font-black cursor-pointer transition-colors ${
              mediumView === 'air'
                ? 'bg-cyan-700 text-white border-cyan-800'
                : 'bg-slate-50 text-slate-700 border-slate-300 hover:bg-cyan-50'
            }`}
          >
            切換：空氣中量測
          </button>
          <button
            type="button"
            data-testid="g4s2-sci-u1-s3-medium-water"
            aria-pressed={mediumView === 'water'}
            onClick={() => setMediumView('water')}
            className={`touch-target rounded-xl border-2 px-3 py-1.5 text-xs xl:text-sm font-black cursor-pointer transition-colors ${
              mediumView === 'water'
                ? 'bg-cyan-700 text-white border-cyan-800'
                : 'bg-slate-50 text-slate-700 border-slate-300 hover:bg-cyan-50'
            }`}
          >
            切換：浸入水中
          </button>
        </div>
      ) : (
        <div className="rounded-xl bg-cyan-50 border border-cyan-200 px-3 py-2 text-xs font-extrabold text-cyan-900 flex items-center gap-2">
          <Anchor className="w-4 h-4 text-cyan-700 shrink-0" />
          <span>仔細觀察水槽裡船身、吃水線與浮力方向的關係再選出答案！</span>
        </div>
      )}
    </div>
  );
};

/* ============================================================================
 * 5. 關卡 4 兩組對照實驗比較台 SVG（pe-Ⅱ-1 單一變因，中性呈現絕不破梗）
 * ========================================================================== */

export interface FairTestCompareSvgProps {
  question: Science4bU1Stage4Question;
}

export const FairTestCompareSvg: React.FC<FairTestCompareSvgProps> = ({ question }) => {
  const uid = useId().replace(/:/g, '');
  const headerGradId = `sci4b-u1-s4-hdr-${uid}`;

  return (
    <div
      data-testid="g4s2-sci-u1-s4-visual"
      className="w-full h-full bg-white rounded-3xl border-2 border-teal-300 p-3 flex flex-col justify-between gap-2 shadow-xs"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-black bg-teal-900 text-teal-100 px-2.5 py-1 rounded-xl">
          <FlaskConical className="w-3.5 h-3.5 text-teal-300" />
          <span>整備塢對照實驗檢核台</span>
        </span>
        <span className="text-xs font-black text-teal-800 bg-teal-50 px-2 py-0.5 rounded-lg border border-teal-200">
          甲組 vs 乙組
        </span>
      </div>

      {/* 實驗目標橫條 */}
      <div className="rounded-xl bg-slate-900 text-amber-200 px-3 py-2 text-xs xl:text-sm font-black leading-snug">
        {question.experimentGoal}
      </div>

      {/* 原創 SVG 兩組對照檢核儀表板 */}
      <svg
        viewBox="0 0 436 186"
        className="w-full flex-1 min-h-0 max-h-[220px] rounded-2xl border border-slate-200"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={headerGradId} x1="0" y1="0" x2="436" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0F172A" />
            <stop offset="100%" stopColor="#134E4A" />
          </linearGradient>
        </defs>
        <rect width="436" height="186" rx="12" fill="#F8FAFC" />
        {/* 表頭 */}
        <rect x="6" y="6" width="424" height="30" rx="8" fill={`url(#${headerGradId})`} />
        <text x="58" y="25" textAnchor="middle" fill="#99F6E4" fontSize="12" fontWeight="900">
          實驗條件
        </text>
        <text x="194" y="25" textAnchor="middle" fill="#7DD3FC" fontSize="12" fontWeight="900">
          甲組設定
        </text>
        <text x="352" y="25" textAnchor="middle" fill="#FDE047" fontSize="12" fontWeight="900">
          乙組設定
        </text>

        {/* 三列條件（完全中性外觀，由孩子自行比對相同或不同） */}
        {question.rows.map((row, idx) => {
          const y = 44 + idx * 46;
          const fontA = row.groupA.length > 10 ? 10 : 11.5;
          const fontB = row.groupB.length > 10 ? 10 : 11.5;
          const fontF = row.factorLabel.length > 7 ? 10.5 : 11.5;
          return (
            <g key={row.factorLabel}>
              <rect x="6" y={y} width="104" height="38" rx="8" fill="#E2E8F0" stroke="#CBD5E1" strokeWidth="1.5" />
              <text x="58" y={y + 23} textAnchor="middle" fill="#0F172A" fontSize={fontF} fontWeight="900">
                {row.factorLabel}
              </text>

              <rect x="116" y={y} width="154" height="38" rx="8" fill="#E0F2FE" stroke="#7DD3FC" strokeWidth="1.5" />
              <text x="193" y={y + 23} textAnchor="middle" fill="#0C4A6E" fontSize={fontA} fontWeight="800">
                {row.groupA}
              </text>

              <rect x="276" y={y} width="154" height="38" rx="8" fill="#FEF9C3" stroke="#FCD34D" strokeWidth="1.5" />
              <text x="353" y={y + 23} textAnchor="middle" fill="#78350F" fontSize={fontB} fontWeight="800">
                {row.groupB}
              </text>
            </g>
          );
        })}
      </svg>

      <div className="rounded-xl bg-teal-50 border border-teal-200 px-3 py-1.5 text-xs font-extrabold text-teal-900">
        逐列比對甲組和乙組：數一數哪幾列相同、哪幾列不同！
      </div>
    </div>
  );
};
