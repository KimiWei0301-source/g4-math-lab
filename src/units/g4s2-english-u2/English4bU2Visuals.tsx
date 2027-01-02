import React, { useId } from 'react';
import { Lock, Video } from 'lucide-react';
import type { StageMeta } from '../../types/unit';
import type {
  ActionVerbId,
  CharacterAvatarKind,
  JerseyNumber,
  PhonicsEndingKind,
  VingSpellingRule,
} from './english4bU2Engine';

/* ============================================================================
 * 1. 單元主標章（供首頁大卡與大廳使用）＆ 5 枚原創 SVG 榮譽徽章展示櫃
 *    所有 <defs> ID 一律使用 useId()（去除冒號），嚴格零 <title>、零 tooltip
 * ========================================================================== */

export const English4bU2EmblemSvg: React.FC<{ className?: string }> = ({
  className = 'w-12 h-12',
}) => {
  const uid = useId().replace(/:/g, '');
  const bgId = `eng4b-u2-emb-bg-${uid}`;
  const ballId = `eng4b-u2-emb-ball-${uid}`;
  const screenId = `eng4b-u2-emb-scr-${uid}`;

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
          <stop offset="0%" stopColor="#0c4a6e" />
          <stop offset="100%" stopColor="#0284c7" />
        </linearGradient>
        <linearGradient id={screenId} x1="12" y1="14" x2="52" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#e0f2fe" />
          <stop offset="100%" stopColor="#bae6fd" />
        </linearGradient>
        <linearGradient id={ballId} x1="22" y1="22" x2="42" y2="42" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fbbf24" />
          <stop offset="100%" stopColor="#ea580c" />
        </linearGradient>
      </defs>
      <rect
        x="4"
        y="4"
        width="56"
        height="56"
        rx="15"
        fill={`url(#${bgId})`}
        stroke="#7dd3fc"
        strokeWidth="2.8"
      />
      {/* 視訊通話框 */}
      <rect
        x="11"
        y="13"
        width="42"
        height="31"
        rx="7"
        fill={`url(#${screenId})`}
        stroke="#0369a1"
        strokeWidth="2.2"
      />
      <circle cx="17" cy="19" r="2.2" fill="#ef4444" />
      <rect x="22" y="17.5" width="11" height="3" rx="1.5" fill="#0369a1" />
      {/* 籃球圖騰 */}
      <circle cx="32" cy="31" r="9.5" fill={`url(#${ballId})`} stroke="#7c2d12" strokeWidth="2" />
      <path d="M23 31 H41 M32 21.5 V40.5" stroke="#7c2d12" strokeWidth="1.6" />
      <path d="M26 24 C28.5 27.5 28.5 34.5 26 38" stroke="#7c2d12" strokeWidth="1.5" fill="none" />
      <path d="M38 24 C35.5 27.5 35.5 34.5 38 38" stroke="#7c2d12" strokeWidth="1.5" fill="none" />
      {/* 視訊機座與訊號弧 */}
      <rect x="23" y="47" width="18" height="4.5" rx="2.2" fill="#fde047" />
      <path d="M16 51.5 H48" stroke="#bae6fd" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
};

const English4bU2BadgeIconSvg: React.FC<{ stageNumber: number; accentColor: string }> = ({
  stageNumber,
  accentColor,
}) => {
  const uid = useId().replace(/:/g, '');
  const cupGradId = `eng4b-u2-badge-cup-${uid}`;
  const tileGradId = `eng4b-u2-badge-tile-${uid}`;

  if (stageNumber === 5) {
    return (
      <svg viewBox="0 0 48 48" className="w-10 h-10 shrink-0" aria-hidden="true">
        <defs>
          <linearGradient id={cupGradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fde047" />
            <stop offset="100%" stopColor="#d97706" />
          </linearGradient>
        </defs>
        <circle cx="24" cy="24" r="21" fill="#ecfeff" stroke="#0284c7" strokeWidth="2.5" />
        <path
          d="M16 13 H32 V22 C32 26.8 28.5 30 24 30 C19.5 30 16 26.8 16 22 V13 Z"
          fill={`url(#${cupGradId})`}
          stroke="#78350f"
          strokeWidth="2"
        />
        <path d="M16 16 H12 C12 20 13.5 22 16 22.5" stroke="#78350f" strokeWidth="2" fill="none" />
        <path d="M32 16 H36 C36 20 34.5 22 32 22.5" stroke="#78350f" strokeWidth="2" fill="none" />
        <path d="M24 30 V35.5 M17 35.5 H31" stroke="#78350f" strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="24" cy="21" r="2.8" fill="#0c4a6e" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 48 48" className="w-10 h-10 shrink-0" aria-hidden="true">
      <defs>
        <linearGradient id={tileGradId} x1="8" y1="8" x2="40" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#082f49" />
          <stop offset="100%" stopColor="#0369a1" />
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
        strokeWidth="2.4"
      />
      <rect
        x="9"
        y="9"
        width="30"
        height="30"
        rx="8"
        fill={`url(#${tileGradId})`}
        stroke={accentColor}
        strokeWidth="1.8"
      />
      {stageNumber === 1 && (
        <>
          <rect x="13" y="15" width="16" height="14" rx="3" fill="#bae6fd" />
          <polygon points="29,19 35,16 35,28 29,25" fill="#fde047" />
          <circle cx="17" cy="19" r="1.8" fill="#ef4444" />
        </>
      )}
      {stageNumber === 2 && (
        <>
          <rect x="12" y="17" width="24" height="14" rx="4" fill="#fde047" />
          <text x="24" y="27.5" fill="#0c4a6e" fontSize="10.5" fontWeight="900" textAnchor="middle">
            -ing
          </text>
        </>
      )}
      {stageNumber === 3 && (
        <>
          <circle cx="24" cy="22" r="8" fill="#f97316" stroke="#fde68a" strokeWidth="1.8" />
          <path d="M17 22 H31 M24 14 V30" stroke="#7c2d12" strokeWidth="1.4" />
          <path d="M15 33 H33" stroke="#7dd3fc" strokeWidth="2.2" strokeLinecap="round" />
        </>
      )}
      {stageNumber === 4 && (
        <>
          <rect x="12" y="14" width="16" height="10" rx="3" fill="#5eead4" />
          <rect x="20" y="25" width="16" height="10" rx="3" fill="#fde047" />
        </>
      )}
    </svg>
  );
};

export interface English4bU2BadgesProps {
  stages: StageMeta[];
  unlockedMap: Record<string, boolean>;
}

export const English4bU2Badges: React.FC<English4bU2BadgesProps> = ({ stages, unlockedMap }) => {
  const unlockedCount = stages.filter((s) => unlockedMap[s.id]).length;

  return (
    <section
      aria-label="熱血球社視訊特訓榮譽徽章櫃"
      className="bg-white rounded-2xl border-2 border-sky-200 px-4 py-2 space-y-1.5 shadow-xs"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Video className="w-4 h-4 text-sky-700" />
          <h3 className="text-sm font-black text-slate-900">熱血球社榮譽徽章櫃</h3>
        </div>
        <span className="text-xs font-black bg-sky-950 text-amber-300 px-3 py-0.5 rounded-full tabular-nums-mono">
          已解鎖 {unlockedCount} ∕ {stages.length}
        </span>
      </div>

      <div className="grid grid-cols-5 gap-2">
        {stages.map((stage) => {
          const unlocked = Boolean(unlockedMap[stage.id]);
          return (
            <div
              key={stage.badge.id}
              data-testid={`g4s2-eng-u2-badge-slot-${stage.id}`}
              data-unlocked={unlocked ? 'true' : 'false'}
              className={`rounded-xl border-2 px-2 py-1.5 flex items-center gap-2 transition-all ${
                unlocked
                  ? 'bg-sky-50/85 border-sky-400 shadow-xs'
                  : 'bg-slate-50 border-slate-200 opacity-75'
              }`}
            >
              {unlocked ? (
                <English4bU2BadgeIconSvg
                  stageNumber={stage.stageNumber}
                  accentColor={stage.badge.accentColor}
                />
              ) : (
                <div className="w-10 h-10 rounded-xl bg-slate-200 flex items-center justify-center text-slate-500 shrink-0">
                  <Lock className="w-4 h-4" />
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
 * 2. 共用無字球社隊員動作插畫 SVG（供關卡 1 四格視訊與關卡 4 對話鏡頭共用）
 *    嚴格零英文動作字、零中文動作譯名（作答前零破梗！）
 * ========================================================================== */

interface ActionPropSvgProps {
  action: ActionVerbId;
}

const ActionPropSvg: React.FC<ActionPropSvgProps> = ({ action }) => {
  switch (action) {
    case 'cooking':
      return (
        <g>
          {/* 廚師帽與熱騰騰平底鍋 */}
          <path d="M126 88 H168 C168 98 158 104 147 104 C136 104 126 98 126 88 Z" fill="#334155" stroke="#0f172a" strokeWidth="2.4" />
          <line x1="168" y1="90" x2="188" y2="84" stroke="#0f172a" strokeWidth="4" strokeLinecap="round" />
          <circle cx="143" cy="85" r="5" fill="#f97316" />
          <circle cx="154" cy="84" r="4.5" fill="#22c55e" />
          <path d="M138 75 C135 67 142 63 140 56" stroke="#94a3b8" strokeWidth="2.4" strokeLinecap="round" fill="none" />
          <path d="M150 73 C147 65 154 61 152 54" stroke="#94a3b8" strokeWidth="2.4" strokeLinecap="round" fill="none" />
          <path d="M161 75 C159 68 165 64 163 58" stroke="#94a3b8" strokeWidth="2.4" strokeLinecap="round" fill="none" />
          {/* 鍋鏟 */}
          <line x1="117" y1="68" x2="133" y2="84" stroke="#92400e" strokeWidth="3.2" strokeLinecap="round" />
          <rect x="111" y="61" width="11" height="9" rx="2" fill="#cbd5e1" stroke="#475569" strokeWidth="1.6" />
        </g>
      );
    case 'eating':
      return (
        <g>
          {/* 餐點碗與湯匙、飯糰 */}
          <path d="M124 88 H172 C170 103 160 110 148 110 C136 110 126 103 124 88 Z" fill="#f59e0b" stroke="#92400e" strokeWidth="2.4" />
          <path d="M128 88 C132 76 164 76 168 88 Z" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.8" />
          <circle cx="143" cy="82" r="3.2" fill="#ef4444" />
          <circle cx="154" cy="83" r="3.2" fill="#22c55e" />
          {/* 叉子與湯匙 */}
          <line x1="176" y1="64" x2="168" y2="86" stroke="#475569" strokeWidth="3" strokeLinecap="round" />
          <ellipse cx="178" cy="61" rx="4.5" ry="6.5" fill="#e2e8f0" stroke="#475569" strokeWidth="1.8" />
          <path d="M135 66 C138 61 143 61 146 66" stroke="#f97316" strokeWidth="2.5" strokeLinecap="round" fill="none" />
        </g>
      );
    case 'reading':
      return (
        <g>
          {/* 打開的精裝書本 */}
          <path d="M120 68 L148 74 V108 L120 102 Z" fill="#ffffff" stroke="#0369a1" strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M176 68 L148 74 V108 L176 102 Z" fill="#f0f9ff" stroke="#0369a1" strokeWidth="2.4" strokeLinejoin="round" />
          <line x1="126" y1="79" x2="142" y2="82" stroke="#64748b" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="126" y1="88" x2="142" y2="91" stroke="#64748b" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="154" y1="82" x2="170" y2="79" stroke="#64748b" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="154" y1="91" x2="170" y2="88" stroke="#64748b" strokeWidth="2.2" strokeLinecap="round" />
          {/* 眼鏡亮光 */}
          <circle cx="141" cy="54" r="6" fill="#e0f2fe" stroke="#0284c7" strokeWidth="2" />
          <circle cx="157" cy="54" r="6" fill="#e0f2fe" stroke="#0284c7" strokeWidth="2" />
          <line x1="147" y1="54" x2="151" y2="54" stroke="#0284c7" strokeWidth="2" />
        </g>
      );
    case 'sleeping':
      return (
        <g>
          {/* 柔軟枕頭、彎月與 Zzz */}
          <rect x="122" y="88" width="54" height="22" rx="10" fill="#e0e7ff" stroke="#4f46e5" strokeWidth="2.2" />
          <path d="M168 42 C161 42 157 48 159 54 C161 59 167 61 172 58 C166 58 163 53 164 48 C165 45 167 43 168 42 Z" fill="#facc15" stroke="#ca8a04" strokeWidth="1.6" />
          <text x="128" y="72" fill="#4338ca" fontSize="15" fontWeight="900">Z</text>
          <text x="140" y="61" fill="#6366f1" fontSize="12" fontWeight="900">z</text>
          <text x="149" y="52" fill="#818cf8" fontSize="10" fontWeight="900">z</text>
        </g>
      );
    case 'writing':
      return (
        <g>
          {/* 筆記本與書寫中的黃色鉛筆 */}
          <rect x="122" y="66" width="44" height="44" rx="5" fill="#fffbeb" stroke="#d97706" strokeWidth="2.4" />
          <line x1="130" y1="78" x2="158" y2="78" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" />
          <line x1="130" y1="88" x2="154" y2="88" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" />
          <line x1="130" y1="98" x2="148" y2="98" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" />
          {/* 鉛筆 */}
          <g transform="translate(154, 52) rotate(32)">
            <rect x="0" y="0" width="9" height="30" rx="2" fill="#facc15" stroke="#854d0e" strokeWidth="2" />
            <rect x="0" y="0" width="9" height="6" rx="1.5" fill="#fb7185" stroke="#854d0e" strokeWidth="1.5" />
            <polygon points="0,30 9,30 4.5,38" fill="#fed7aa" stroke="#854d0e" strokeWidth="1.8" />
            <polygon points="3,35 6,35 4.5,38" fill="#0f172a" />
          </g>
        </g>
      );
    case 'running':
      return (
        <g>
          {/* 飛奔運動鞋與速度線 */}
          <line x1="114" y1="62" x2="132" y2="62" stroke="#0284c7" strokeWidth="3" strokeLinecap="round" />
          <line x1="110" y1="74" x2="128" y2="74" stroke="#38bdf8" strokeWidth="3" strokeLinecap="round" />
          <line x1="116" y1="86" x2="130" y2="86" stroke="#7dd3fc" strokeWidth="2.8" strokeLinecap="round" />
          <path
            d="M134 94 L144 76 L158 78 L166 90 L182 92 C185 93 186 100 181 102 H136 C132 102 132 97 134 94 Z"
            fill="#ef4444"
            stroke="#7f1d1d"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <rect x="135" y="100" width="47" height="5" rx="2.5" fill="#ffffff" stroke="#7f1d1d" strokeWidth="1.8" />
          <line x1="150" y1="84" x2="159" y2="85" stroke="#fef08a" strokeWidth="2.4" strokeLinecap="round" />
        </g>
      );
    case 'singing':
      return (
        <g>
          {/* 麥克風與飄揚音符 */}
          <circle cx="144" cy="70" r="10" fill="#475569" stroke="#0f172a" strokeWidth="2.2" />
          <line x1="138" y1="70" x2="150" y2="70" stroke="#cbd5e1" strokeWidth="2" />
          <path d="M141 80 L135 106 L142 108 L149 80 Z" fill="#0ea5e9" stroke="#0369a1" strokeWidth="2" />
          {/* 雙音符 */}
          <circle cx="166" cy="74" r="4.5" fill="#ec4899" />
          <line x1="170" y1="74" x2="170" y2="54" stroke="#ec4899" strokeWidth="2.6" />
          <circle cx="180" cy="68" r="4.5" fill="#8b5cf6" />
          <line x1="184" y1="68" x2="184" y2="48" stroke="#8b5cf6" strokeWidth="2.6" />
          <line x1="170" y1="54" x2="184" y2="48" stroke="#ec4899" strokeWidth="3.2" />
        </g>
      );
    case 'swimming':
      return (
        <g>
          {/* 泳鏡與清澈水波 */}
          <rect x="128" y="54" width="18" height="12" rx="6" fill="#38bdf8" stroke="#0c4a6e" strokeWidth="2.2" />
          <rect x="152" y="54" width="18" height="12" rx="6" fill="#38bdf8" stroke="#0c4a6e" strokeWidth="2.2" />
          <line x1="146" y1="60" x2="152" y2="60" stroke="#0c4a6e" strokeWidth="2.4" />
          <path d="M116 84 Q128 74 140 84 T164 84 T188 84" stroke="#0284c7" strokeWidth="3.6" fill="none" strokeLinecap="round" />
          <path d="M116 98 Q128 88 140 98 T164 98 T188 98" stroke="#38bdf8" strokeWidth="3.6" fill="none" strokeLinecap="round" />
          <circle cx="132" cy="73" r="3" fill="#bae6fd" />
          <circle cx="174" cy="72" r="3.5" fill="#bae6fd" />
        </g>
      );
    case 'drawing':
      return (
        <g>
          {/* 畫板調色盤與彩繪畫筆 */}
          <path
            d="M124 88 C120 72 134 58 152 60 C168 62 178 74 174 88 C171 98 160 100 154 94 C148 89 144 102 134 100 C128 98 125 93 124 88 Z"
            fill="#fef3c7"
            stroke="#b45309"
            strokeWidth="2.4"
          />
          <circle cx="138" cy="74" r="4" fill="#ef4444" />
          <circle cx="151" cy="70" r="4" fill="#3b82f6" />
          <circle cx="163" cy="76" r="4" fill="#22c55e" />
          <circle cx="137" cy="87" r="3.5" fill="#a855f7" />
          {/* 畫筆 */}
          <line x1="158" y1="106" x2="180" y2="66" stroke="#92400e" strokeWidth="4" strokeLinecap="round" />
          <path d="M178 68 L185 56 C188 61 186 67 181 70 Z" fill="#0ea5e9" stroke="#0369a1" strokeWidth="1.6" />
        </g>
      );
    case 'clapping':
      return (
        <g>
          {/* 擊掌雙手與閃耀星芒 */}
          <g transform="translate(128, 72) rotate(-20)">
            <rect x="0" y="10" width="18" height="22" rx="7" fill="#fed7aa" stroke="#9a3412" strokeWidth="2.2" />
            <line x1="6" y1="10" x2="6" y2="2" stroke="#9a3412" strokeWidth="3.2" strokeLinecap="round" />
            <line x1="12" y1="10" x2="12" y2="1" stroke="#9a3412" strokeWidth="3.2" strokeLinecap="round" />
          </g>
          <g transform="translate(154, 66) rotate(22)">
            <rect x="0" y="10" width="18" height="22" rx="7" fill="#fde68a" stroke="#92400e" strokeWidth="2.2" />
            <line x1="6" y1="10" x2="6" y2="1" stroke="#92400e" strokeWidth="3.2" strokeLinecap="round" />
            <line x1="12" y1="10" x2="12" y2="2" stroke="#92400e" strokeWidth="3.2" strokeLinecap="round" />
          </g>
          <path d="M148 58 L148 46 M136 62 L129 53 M160 62 L167 53" stroke="#f59e0b" strokeWidth="3" strokeLinecap="round" />
        </g>
      );
  }
};

export interface ActionSceneSvgProps {
  character: CharacterAvatarKind;
  action: ActionVerbId;
  jerseyNumber: JerseyNumber;
  selfBadge?: boolean;
  className?: string;
}

export const ActionSceneSvg: React.FC<ActionSceneSvgProps> = ({
  character,
  action,
  jerseyNumber,
  selfBadge = false,
  className = 'w-full h-full',
}) => {
  const uid = useId().replace(/:/g, '');
  const wallGradId = `eng4b-u2-scene-wall-${uid}`;
  const floorGradId = `eng4b-u2-scene-floor-${uid}`;

  return (
    <svg
      viewBox="0 0 210 124"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={wallGradId} x1="0" y1="0" x2="0" y2="92" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#f0f9ff" />
          <stop offset="100%" stopColor="#e0f2fe" />
        </linearGradient>
        <linearGradient id={floorGradId} x1="0" y1="92" x2="0" y2="124" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fde68a" />
          <stop offset="100%" stopColor="#fcd34d" />
        </linearGradient>
      </defs>

      {/* 木質體育館牆面與地板 */}
      <rect x="0" y="0" width="210" height="94" fill={`url(#${wallGradId})`} />
      <rect x="0" y="94" width="210" height="30" fill={`url(#${floorGradId})`} />
      <line x1="0" y1="94" x2="210" y2="94" stroke="#f59e0b" strokeWidth="2" />
      <line x1="20" y1="108" x2="190" y2="108" stroke="#f59e0b" strokeOpacity="0.45" strokeWidth="1.5" />

      {/* 球衣背號標牌（僅純數字，絕不寫英文數字字詞） */}
      <rect x="8" y="8" width="46" height="24" rx="8" fill="#0c4a6e" stroke="#38bdf8" strokeWidth="2" />
      <text
        x="31"
        y="24.5"
        fill="#fde047"
        fontSize="13.5"
        fontWeight="900"
        textAnchor="middle"
      >
        #{jerseyNumber}
      </text>

      {selfBadge && (
        <>
          <rect x="150" y="8" width="52" height="22" rx="8" fill="#0d9488" />
          <text x="176" y="23" fill="#ffffff" fontSize="11" fontWeight="900" textAnchor="middle">
            你本人
          </text>
        </>
      )}

      {/* 左側球社隊員頭像與球衣（boy / girl / pair） */}
      {character === 'boy' && (
        <g>
          {/* 球衣身體 */}
          <path d="M32 114 C32 88 44 76 62 76 C80 76 92 88 92 114 Z" fill="#0284c7" stroke="#0c4a6e" strokeWidth="2.4" />
          <text x="62" y="106" fill="#fef08a" fontSize="14" fontWeight="900" textAnchor="middle">
            {jerseyNumber}
          </text>
          {/* 頭與短髮 */}
          <circle cx="62" cy="54" r="20" fill="#fed7aa" stroke="#9a3412" strokeWidth="2.2" />
          <path d="M42 50 C43 34 55 30 66 32 C76 34 82 40 82 50 C76 44 68 43 60 44 C52 45 46 47 42 50 Z" fill="#1e293b" />
          {/* 眼睛與笑容 */}
          <circle cx="55" cy="55" r="2.4" fill="#0f172a" />
          <circle cx="69" cy="55" r="2.4" fill="#0f172a" />
          <path d="M56 63 Q62 68 68 63" stroke="#9a3412" strokeWidth="2.2" strokeLinecap="round" fill="none" />
        </g>
      )}

      {character === 'girl' && (
        <g>
          {/* 雙馬尾 */}
          <circle cx="38" cy="54" r="8.5" fill="#7c2d12" />
          <circle cx="86" cy="54" r="8.5" fill="#7c2d12" />
          <circle cx="43" cy="51" r="3" fill="#f43f5e" />
          <circle cx="81" cy="51" r="3" fill="#f43f5e" />
          {/* 球衣身體 */}
          <path d="M32 114 C32 88 44 76 62 76 C80 76 92 88 92 114 Z" fill="#0d9488" stroke="#115e59" strokeWidth="2.4" />
          <text x="62" y="106" fill="#fef08a" fontSize="14" fontWeight="900" textAnchor="middle">
            {jerseyNumber}
          </text>
          {/* 頭與瀏海 */}
          <circle cx="62" cy="54" r="20" fill="#ffedd5" stroke="#9a3412" strokeWidth="2.2" />
          <path d="M42 51 C43 34 55 30 64 31 C76 32 82 40 82 51 C74 44 68 44 62 46 C55 44 48 45 42 51 Z" fill="#7c2d12" />
          <circle cx="55" cy="56" r="2.4" fill="#0f172a" />
          <circle cx="69" cy="56" r="2.4" fill="#0f172a" />
          <circle cx="49" cy="60" r="2.5" fill="#fda4af" opacity="0.7" />
          <circle cx="75" cy="60" r="2.5" fill="#fda4af" opacity="0.7" />
          <path d="M56 63 Q62 68 68 63" stroke="#9a3412" strokeWidth="2.2" strokeLinecap="round" fill="none" />
        </g>
      )}

      {character === 'pair' && (
        <g>
          {/* 隊員一（左男） */}
          <path d="M18 114 C18 93 27 83 41 83 C55 83 64 93 64 114 Z" fill="#0284c7" stroke="#0c4a6e" strokeWidth="2" />
          <circle cx="41" cy="64" r="15" fill="#fed7aa" stroke="#9a3412" strokeWidth="2" />
          <path d="M26 61 C27 48 37 46 44 47 C51 48 56 54 56 61 C50 56 44 55 39 56 C34 56 29 58 26 61 Z" fill="#1e293b" />
          <circle cx="36" cy="65" r="2" fill="#0f172a" />
          <circle cx="46" cy="65" r="2" fill="#0f172a" />
          <path d="M37 71 Q41 75 45 71" stroke="#9a3412" strokeWidth="1.8" strokeLinecap="round" fill="none" />

          {/* 隊員二（右女） */}
          <circle cx="64" cy="62" r="6" fill="#7c2d12" />
          <circle cx="98" cy="62" r="6" fill="#7c2d12" />
          <path d="M58 114 C58 93 67 83 81 83 C95 83 104 93 104 114 Z" fill="#0d9488" stroke="#115e59" strokeWidth="2" />
          <circle cx="81" cy="64" r="15" fill="#ffedd5" stroke="#9a3412" strokeWidth="2" />
          <path d="M66 61 C67 48 77 46 84 47 C91 48 96 54 96 61 C90 56 84 56 80 57 C75 56 70 57 66 61 Z" fill="#7c2d12" />
          <circle cx="76" cy="65" r="2" fill="#0f172a" />
          <circle cx="86" cy="65" r="2" fill="#0f172a" />
          <path d="M77 71 Q81 75 85 71" stroke="#9a3412" strokeWidth="1.8" strokeLinecap="round" fill="none" />
          <text x="61" y="108" fill="#fef08a" fontSize="11.5" fontWeight="900" textAnchor="middle">
            {jerseyNumber}
          </text>
        </g>
      )}

      {/* 右側動作專屬道具圖示（純視覺、零英文動作字！） */}
      <ActionPropSvg action={action} />
    </svg>
  );
};

/* ============================================================================
 * 3. 關卡 2【V-ing 變身坊】互動積木拆解 SVG
 *    作答前僅顯示原形字母積木 ＋ -ing 與問號箱（零破梗！）
 *    答對後亮起對應變身動畫視覺（直接加、去不發音 e、重複字尾）
 * ========================================================================== */

export interface Stage2VingWorkbenchSvgProps {
  subjectLabel: 'I' | 'He' | 'She' | 'They';
  character: CharacterAvatarKind;
  jerseyNumber: JerseyNumber;
  baseVerb: string;
  transformedVerb: string;
  rule: VingSpellingRule;
  stepSolved: boolean;
}

export const Stage2VingWorkbenchSvg: React.FC<Stage2VingWorkbenchSvgProps> = ({
  subjectLabel,
  character,
  jerseyNumber,
  baseVerb,
  transformedVerb,
  rule,
  stepSolved,
}) => {
  const uid = useId().replace(/:/g, '');
  const boardGradId = `eng4b-u2-s2-board-${uid}`;
  const gearGradId = `eng4b-u2-s2-gear-${uid}`;

  const letters = baseVerb.split('');
  const tileW = 42;
  const tileGap = 7;
  const totalBaseW = letters.length * tileW + (letters.length - 1) * tileGap;
  const startX = Math.max(24, Math.round((270 - totalBaseW) / 2) + 12);

  const lastChar = letters[letters.length - 1] ?? '';

  return (
    <svg
      viewBox="0 0 460 255"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-auto max-h-[245px] xl:max-h-[295px]"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={boardGradId} x1="0" y1="0" x2="460" y2="255" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#082f49" />
          <stop offset="100%" stopColor="#0c4a6e" />
        </linearGradient>
        <linearGradient id={gearGradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fde047" />
          <stop offset="100%" stopColor="#f59e0b" />
        </linearGradient>
      </defs>

      {/* 工作台底板 */}
      <rect x="6" y="6" width="448" height="243" rx="22" fill={`url(#${boardGradId})`} stroke="#38bdf8" strokeWidth="3" />

      {/* 頂部狀態條：主詞徽章 ＋ 球衣背號 */}
      <rect x="20" y="18" width="150" height="36" rx="12" fill="#0369a1" stroke="#7dd3fc" strokeWidth="2" />
      <text x="36" y="41" fill="#bae6fd" fontSize="13" fontWeight="800">
        主詞：
      </text>
      <text x="108" y="42" fill="#fde047" fontSize="20" fontWeight="900" textAnchor="middle">
        {subjectLabel}
      </text>

      <rect x="182" y="18" width="118" height="36" rx="12" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.8" />
      <text x="241" y="41" fill="#e0f2fe" fontSize="13.5" fontWeight="900" textAnchor="middle">
        {character === 'pair' ? '雙人隊員' : character === 'girl' ? '女隊員' : '男隊員'} #{jerseyNumber}
      </text>

      <rect x="312" y="18" width="128" height="36" rx="12" fill="#1e293b" stroke="#fbbf24" strokeWidth="1.8" />
      <text x="376" y="41" fill="#fde68a" fontSize="13" fontWeight="900" textAnchor="middle">
        V-ing 變身工坊
      </text>

      {/* 中層：原形動詞積木 ＋ 魔法 -ing 積木 */}
      <rect x="20" y="68" width="420" height="78" rx="16" fill="#0f172a" fillOpacity="0.58" stroke="#38bdf8" strokeOpacity="0.45" strokeWidth="2" />

      {letters.map((ch, idx) => {
        const x = startX + idx * (tileW + tileGap);
        const isDroppedE = stepSolved && rule === 'drop_e' && idx === letters.length - 1;
        const isDoubleTarget = stepSolved && rule === 'double_end' && idx === letters.length - 1;

        return (
          <g key={`${ch}-${idx}`} opacity={isDroppedE ? 0.35 : 1}>
            <rect
              x={x}
              y={isDroppedE ? 76 : 84}
              width={tileW}
              height={46}
              rx="10"
              fill={isDoubleTarget ? '#fef08a' : isDroppedE ? '#334155' : '#f8fafc'}
              stroke={isDoubleTarget ? '#f59e0b' : isDroppedE ? '#94a3b8' : '#38bdf8'}
              strokeDasharray={isDroppedE ? '4 3' : undefined}
              strokeWidth="2.5"
            />
            <text
              x={x + tileW / 2}
              y={isDroppedE ? 106 : 114}
              fill={isDroppedE ? '#cbd5e1' : '#0f172a'}
              fontSize="24"
              fontWeight="900"
              textAnchor="middle"
            >
              {ch}
            </text>
          </g>
        );
      })}

      {/* 加號 */}
      <text x="312" y="116" fill="#fde047" fontSize="28" fontWeight="900" textAnchor="middle">
        +
      </text>

      {/* -ing 積木塊 */}
      <rect x="336" y="84" width="88" height="46" rx="12" fill={`url(#${gearGradId})`} stroke="#fef08a" strokeWidth="2.5" />
      <text x="380" y="114" fill="#0f172a" fontSize="22" fontWeight="900" textAnchor="middle">
        -ing
      </text>

      {/* 下層：變身結果槽（作答前顯示問號防破梗，答對後顯示拆解成果！） */}
      <rect
        x="20"
        y="160"
        width="420"
        height="74"
        rx="16"
        fill={stepSolved ? '#064e3b' : '#1e293b'}
        stroke={stepSolved ? '#34d399' : '#64748b'}
        strokeWidth="2.5"
      />

      {!stepSolved ? (
        <g>
          <rect x="36" y="176" width="48" height="42" rx="11" fill="#0f172a" stroke="#fbbf24" strokeWidth="2" />
          <text x="60" y="204" fill="#fde047" fontSize="22" fontWeight="900" textAnchor="middle">
            ?
          </text>
          <text x="262" y="194" fill="#e2e8f0" fontSize="15" fontWeight="900" textAnchor="middle">
            原形「{baseVerb}」要怎麼變身才正確？
          </text>
          <text x="262" y="216" fill="#7dd3fc" fontSize="12" fontWeight="700" textAnchor="middle">
            核對三大變身規則，別忘記搭配正確的 be 動詞！
          </text>
        </g>
      ) : (
        <g>
          <rect x="34" y="174" width="112" height="46" rx="12" fill="#10b981" />
          <text x="90" y="203" fill="#ffffff" fontSize="15" fontWeight="900" textAnchor="middle">
            {rule === 'direct'
              ? '直接加 -ing'
              : rule === 'drop_e'
                ? '去 e 加 -ing'
                : `重複 ${lastChar} 加 -ing`}
          </text>
          <text x="292" y="205" fill="#ecfdf5" fontSize="28" fontWeight="900" textAnchor="middle">
            {transformedVerb}
          </text>
        </g>
      )}
    </svg>
  );
};

/* ============================================================================
 * 4. 關卡 3【ng／nk 灌籃】雙籃框互動球場 SVG
 *    作答前嚴禁顯示本題目標單字或中文意思，維持 100% 純聽辨！
 * ========================================================================== */

export interface Stage3PhonicsCourtSvgProps {
  selectedHoop: PhonicsEndingKind | null;
  correctEnding: PhonicsEndingKind;
  stepSolved: boolean;
  hasWrongAttempt: boolean;
  ngCueExample: string;
  nkCueExample: string;
  revealedWord?: string;
  revealedZh?: string;
}

export const Stage3PhonicsCourtSvg: React.FC<Stage3PhonicsCourtSvgProps> = ({
  selectedHoop,
  correctEnding,
  stepSolved,
  hasWrongAttempt,
  ngCueExample,
  nkCueExample,
  revealedWord,
  revealedZh,
}) => {
  const uid = useId().replace(/:/g, '');
  const wallId = `eng4b-u2-s3-wall-${uid}`;
  const floorId = `eng4b-u2-s3-floor-${uid}`;
  const ballId = `eng4b-u2-s3-ball-${uid}`;

  const leftActive = selectedHoop === 'ng';
  const rightActive = selectedHoop === 'nk';
  const leftSolved = stepSolved && correctEnding === 'ng';
  const rightSolved = stepSolved && correctEnding === 'nk';

  const ballPos = stepSolved
    ? correctEnding === 'ng'
      ? { cx: 112, cy: 136 }
      : { cx: 408, cy: 136 }
    : leftActive
      ? { cx: 175, cy: 158 }
      : rightActive
        ? { cx: 345, cy: 158 }
        : { cx: 260, cy: 204 };

  return (
    <svg
      viewBox="0 0 520 264"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-auto max-h-[255px] xl:max-h-[310px]"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={wallId} x1="0" y1="0" x2="0" y2="188" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#082f49" />
          <stop offset="100%" stopColor="#0c4a6e" />
        </linearGradient>
        <linearGradient id={floorId} x1="0" y1="188" x2="0" y2="264" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fde68a" />
          <stop offset="100%" stopColor="#f59e0b" />
        </linearGradient>
        <radialGradient id={ballId} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#fde047" />
          <stop offset="55%" stopColor="#f97316" />
          <stop offset="100%" stopColor="#c2410c" />
        </radialGradient>
      </defs>

      {/* 體育館背景牆與木質球場 */}
      <rect x="4" y="4" width="512" height="256" rx="22" fill={`url(#${wallId})`} stroke="#38bdf8" strokeWidth="3" />
      <path d="M4 188 H516 V238 C516 250 506 260 494 260 H26 C14 260 4 250 4 238 V188 Z" fill={`url(#${floorId})`} />
      <line x1="4" y1="188" x2="516" y2="188" stroke="#fef3c7" strokeWidth="3" />
      {/* 球場中圈 */}
      <ellipse cx="260" cy="224" rx="56" ry="18" stroke="#ffffff" strokeOpacity="0.7" strokeWidth="2.4" fill="none" />

      {/* 左側籃框：-ng 雲朵鼻音 */}
      <g>
        <rect
          x="36"
          y="24"
          width="152"
          height="96"
          rx="14"
          fill={leftSolved ? '#d1fae5' : leftActive && hasWrongAttempt ? '#fef3c7' : leftActive ? '#e0f2fe' : '#f8fafc'}
          stroke={leftSolved ? '#059669' : leftActive && hasWrongAttempt ? '#d97706' : leftActive ? '#0284c7' : '#94a3b8'}
          strokeWidth={leftActive || leftSolved ? '4' : '2.8'}
        />
        {/* 雲朵意象 */}
        <path
          d="M54 54 C54 47 61 44 66 47 C69 41 79 42 81 49 C86 49 88 56 83 59 H57 C54 59 54 56 54 54 Z"
          fill="#bae6fd"
          stroke="#0284c7"
          strokeWidth="1.8"
        />
        <text x="128" y="64" fill="#0369a1" fontSize="30" fontWeight="900" textAnchor="middle">
          -ng
        </text>
        <text x="112" y="88" fill="#0f172a" fontSize="13.5" fontWeight="900" textAnchor="middle">
          雲朵柔和鼻音
        </text>
        <text x="112" y="108" fill="#475569" fontSize="12" fontWeight="800" textAnchor="middle">
          例字：{ngCueExample}
        </text>
        {/* 籃框與籃網 */}
        <line x1="78" y1="126" x2="146" y2="126" stroke="#ea580c" strokeWidth="6" strokeLinecap="round" />
        <path
          d="M84 128 L92 162 H132 L140 128 M96 128 L100 162 M112 128 V162 M128 128 L124 162 M87 144 H137"
          stroke="#e2e8f0"
          strokeWidth="2"
          fill="none"
        />
      </g>

      {/* 右側籃框：-nk 清脆尾音 */}
      <g>
        <rect
          x="332"
          y="24"
          width="152"
          height="96"
          rx="14"
          fill={rightSolved ? '#d1fae5' : rightActive && hasWrongAttempt ? '#fef3c7' : rightActive ? '#fef3c7' : '#f8fafc'}
          stroke={rightSolved ? '#059669' : rightActive && hasWrongAttempt ? '#d97706' : rightActive ? '#d97706' : '#94a3b8'}
          strokeWidth={rightActive || rightSolved ? '4' : '2.8'}
        />
        {/* 閃電星芒意象 */}
        <path
          d="M356 42 L360 50 L368 51 L361 56 L363 64 L356 59 L349 64 L351 56 L344 51 L352 50 Z"
          fill="#fde047"
          stroke="#b45309"
          strokeWidth="1.6"
        />
        <text x="424" y="64" fill="#b45309" fontSize="30" fontWeight="900" textAnchor="middle">
          -nk
        </text>
        <text x="408" y="88" fill="#0f172a" fontSize="13.5" fontWeight="900" textAnchor="middle">
          清脆輕音 k 收尾
        </text>
        <text x="408" y="108" fill="#475569" fontSize="12" fontWeight="800" textAnchor="middle">
          例字：{nkCueExample}
        </text>
        {/* 籃框與籃網 */}
        <line x1="374" y1="126" x2="442" y2="126" stroke="#ea580c" strokeWidth="6" strokeLinecap="round" />
        <path
          d="M380 128 L388 162 H428 L436 128 M392 128 L396 162 M408 128 V162 M424 128 L420 162 M383 144 H433"
          stroke="#e2e8f0"
          strokeWidth="2"
          fill="none"
        />
      </g>

      {/* 中央計分板（作答前顯示 ???，答對後亮出英文單字與中文） */}
      <rect x="200" y="34" width="120" height="58" rx="14" fill="#0f172a" stroke="#38bdf8" strokeWidth="2.4" />
      {stepSolved && revealedWord ? (
        <>
          <text x="260" y="61" fill="#34d399" fontSize="22" fontWeight="900" textAnchor="middle">
            {revealedWord}
          </text>
          <text x="260" y="81" fill="#fde68a" fontSize="12.5" fontWeight="800" textAnchor="middle">
            {revealedZh ?? ''}
          </text>
        </>
      ) : (
        <>
          <text x="260" y="62" fill="#fde047" fontSize="22" fontWeight="900" textAnchor="middle">
            ? ? ?
          </text>
          <text x="260" y="81" fill="#bae6fd" fontSize="11.5" fontWeight="800" textAnchor="middle">
            聽聲音辨尾音
          </text>
        </>
      )}

      {/* 投籃拋物線預覽 */}
      {leftActive && !stepSolved && (
        <path
          d="M254 198 Q185 110 122 124"
          stroke="#38bdf8"
          strokeWidth="3.5"
          strokeDasharray="7 6"
          fill="none"
        />
      )}
      {rightActive && !stepSolved && (
        <path
          d="M266 198 Q335 110 398 124"
          stroke="#fbbf24"
          strokeWidth="3.5"
          strokeDasharray="7 6"
          fill="none"
        />
      )}

      {/* 籃球 */}
      <g>
        <circle cx={ballPos.cx} cy={ballPos.cy} r="22" fill={`url(#${ballId})`} stroke="#7c2d12" strokeWidth="2.6" />
        <path
          d={`M${ballPos.cx - 21} ${ballPos.cy} H${ballPos.cx + 21} M${ballPos.cx} ${ballPos.cy - 21} V${ballPos.cy + 21}`}
          stroke="#7c2d12"
          strokeWidth="1.8"
        />
        <text x={ballPos.cx} y={ballPos.cy + 5} fill="#ffffff" fontSize="14" fontWeight="900" textAnchor="middle">
          {stepSolved ? `-${correctEnding}` : '?'}
        </text>
      </g>

      {/* 灌籃成功星芒 */}
      {stepSolved && (
        <g>
          <circle cx={ballPos.cx - 32} cy={ballPos.cy - 24} r="5" fill="#fde047" />
          <circle cx={ballPos.cx + 32} cy={ballPos.cy - 20} r="4.5" fill="#34d399" />
          <circle cx={ballPos.cx + 28} cy={ballPos.cy + 22} r="4" fill="#38bdf8" />
        </g>
      )}
    </svg>
  );
};
