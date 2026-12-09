import React from 'react';
import { Check, Moon, Sun, Undo2 } from 'lucide-react';
import type {
  AtlasNodeSpec,
  AtlasSlotMap,
  VisualAtlasId,
  VisualAtlasSpec,
  VisualAtlasTheme,
} from './visualAtlasEngine';

export interface AtlasMapSvgProps {
  atlas: VisualAtlasSpec;
  mode: 'study' | 'quiz';
  /** 看圖模式：目前選中檢視的熱點 ID */
  selectedNodeId: string;
  /** 看圖模式：已檢視過的熱點集合 */
  inspectedNodeIds: ReadonlySet<string>;
  /** 拼圖模式：各槽位目前放入的卡片 ID */
  slots: AtlasSlotMap;
  /** 拼圖模式：目前瞄準準備放入的空槽位 ID（可為 null） */
  activeSlotId: string | null;
  /** 拼圖模式：僅於按下「檢查拼圖！」答錯後標示之最早錯位槽位 ID */
  flaggedSlotId: string | null;
  /** 拼圖模式：是否已全對完成 */
  solved: boolean;
  onSelectStudyNode: (nodeId: string) => void;
  onClickQuizSlot: (slotId: string) => void;
}

const THEME_SLOT_STYLE: Record<
  VisualAtlasTheme,
  {
    pin: string;
    studyActive: string;
    studyBadge: string;
    quizTarget: string;
    quizFilled: string;
    quizBadge: string;
    bg: string;
  }
> = {
  amber: {
    pin: '#b45309',
    studyActive: 'bg-amber-600 text-white border-amber-950 ring-2 ring-amber-300 shadow-md',
    studyBadge: 'bg-amber-700 text-white',
    quizTarget: 'bg-amber-50 border-amber-600 ring-2 ring-amber-300 text-amber-950',
    quizFilled: 'bg-amber-50 border-amber-700 text-slate-950 shadow-[0_2px_0_#92400e]',
    quizBadge: 'bg-amber-800 text-white',
    bg: 'bg-amber-50/40',
  },
  rose: {
    pin: '#9f1239',
    studyActive: 'bg-rose-700 text-white border-rose-950 ring-2 ring-rose-300 shadow-md',
    studyBadge: 'bg-rose-800 text-white',
    quizTarget: 'bg-rose-50 border-rose-600 ring-2 ring-rose-300 text-rose-950',
    quizFilled: 'bg-rose-50 border-rose-700 text-slate-950 shadow-[0_2px_0_#881337]',
    quizBadge: 'bg-rose-800 text-white',
    bg: 'bg-rose-50/35',
  },
  teal: {
    pin: '#0f766e',
    studyActive: 'bg-teal-700 text-white border-teal-950 ring-2 ring-teal-300 shadow-md',
    studyBadge: 'bg-teal-700 text-white',
    quizTarget: 'bg-teal-50 border-teal-600 ring-2 ring-teal-300 text-teal-950',
    quizFilled: 'bg-teal-50 border-teal-700 text-slate-950 shadow-[0_2px_0_#115e59]',
    quizBadge: 'bg-teal-700 text-white',
    bg: 'bg-teal-50/35',
  },
  sky: {
    pin: '#0369a1',
    studyActive: 'bg-sky-700 text-white border-sky-950 ring-2 ring-sky-300 shadow-md',
    studyBadge: 'bg-sky-700 text-white',
    quizTarget: 'bg-sky-50 border-sky-600 ring-2 ring-sky-300 text-sky-950',
    quizFilled: 'bg-sky-50 border-sky-700 text-slate-950 shadow-[0_2px_0_#075985]',
    quizBadge: 'bg-sky-700 text-white',
    bg: 'bg-sky-50/35',
  },
  indigo: {
    pin: '#4338ca',
    studyActive: 'bg-indigo-700 text-white border-indigo-950 ring-2 ring-indigo-300 shadow-md',
    studyBadge: 'bg-indigo-700 text-white',
    quizTarget: 'bg-indigo-50 border-indigo-600 ring-2 ring-indigo-300 text-indigo-950',
    quizFilled: 'bg-indigo-50 border-indigo-700 text-slate-950 shadow-[0_2px_0_#3730a3]',
    quizBadge: 'bg-indigo-700 text-white',
    bg: 'bg-indigo-50/35',
  },
  cyan: {
    pin: '#0e7490',
    studyActive: 'bg-cyan-700 text-white border-cyan-950 ring-2 ring-cyan-300 shadow-md',
    studyBadge: 'bg-cyan-700 text-white',
    quizTarget: 'bg-cyan-50 border-cyan-600 ring-2 ring-cyan-300 text-cyan-950',
    quizFilled: 'bg-cyan-50 border-cyan-700 text-slate-950 shadow-[0_2px_0_#155e75]',
    quizBadge: 'bg-cyan-700 text-white',
    bg: 'bg-cyan-50/35',
  },
};

function renderBackdropArtwork(atlasId: VisualAtlasId, isStudy: boolean): React.ReactNode {
  switch (atlasId) {
    case 'social-u3-oldstreet':
      return (
        <g>
          {/* 天空與地面帶（中央 y=112..368 視覺全景，避開上下槽位列） */}
          <rect x="20" y="112" width="760" height="176" rx="18" fill="#fef3c7" stroke="#f59e0b" strokeWidth="2" />
          <rect x="20" y="274" width="760" height="94" rx="14" fill="#e7e5e4" stroke="#a8a29e" strokeWidth="2" />
          {/* 1. 河港渡口與小船 */}
          <path d="M22 276 Q115 264 195 278 L195 366 L34 366 Q22 366 22 354 Z" fill="#38bdf8" />
          <path d="M42 308 Q75 300 108 308 T174 308" fill="none" stroke="#e0f2fe" strokeWidth="3" strokeLinecap="round" />
          <path d="M48 336 Q84 328 120 336 T178 336" fill="none" stroke="#bae6fd" strokeWidth="2.5" strokeLinecap="round" />
          {/* 木船 */}
          <path d="M58 286 L142 286 L128 304 L72 304 Z" fill="#78350f" />
          <line x1="100" y1="246" x2="100" y2="286" stroke="#451a03" strokeWidth="3.5" />
          <path d="M102 248 L134 274 L102 278 Z" fill="#fffbeb" stroke="#d97706" strokeWidth="1.5" />
          {/* 碼頭木棧板 */}
          <rect x="164" y="268" width="52" height="12" rx="3" fill="#92400e" />
          <rect x="172" y="280" width="6" height="28" fill="#78350f" />
          <rect x="202" y="280" width="6" height="28" fill="#78350f" />
          {/* 2. 傳統廟宇與廟口廣場 */}
          <rect x="220" y="286" width="234" height="72" rx="10" fill="#fde68a" stroke="#d97706" strokeWidth="1.5" strokeDasharray="5 4" />
          <rect x="248" y="218" width="168" height="92" rx="4" fill="#fff7ed" stroke="#9a3412" strokeWidth="2.5" />
          {/* 燕尾飛簷屋頂 */}
          <path d="M226 224 Q332 184 438 224 L416 200 Q332 166 248 200 Z" fill="#c2410c" stroke="#7c2d12" strokeWidth="2.5" />
          <path d="M262 198 Q332 162 402 198 Z" fill="#ea580c" stroke="#7c2d12" strokeWidth="2" />
          <rect x="304" y="206" width="56" height="16" rx="3" fill="#7c2d12" />
          {/* 紅柱與廟門 */}
          <rect x="262" y="226" width="10" height="84" fill="#b91c1c" />
          <rect x="392" y="226" width="10" height="84" fill="#b91c1c" />
          <rect x="312" y="250" width="40" height="60" rx="3" fill="#9a3412" />
          {/* 環保香爐＋米袋 */}
          <ellipse cx="295" cy="296" rx="13" ry="8" fill="#d97706" stroke="#78350f" strokeWidth="2" />
          <path d="M295 286 Q292 276 296 270" fill="none" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" />
          <rect x="356" y="288" width="22" height="20" rx="5" fill="#fef9c3" stroke="#16a34a" strokeWidth="2" />
          <text x="367" y="302" textAnchor="middle" fontSize="11" fontWeight="900" fill="#15803d">米</text>
          {/* 3. 老街街屋建築剖面 */}
          <rect x="498" y="182" width="256" height="164" fill="#ffedd5" stroke="#9a3412" strokeWidth="2.5" />
          {/* 百年雕飾牌樓立面 */}
          <path d="M494 184 L494 156 Q562 122 630 156 L630 184 Z" fill="#b45309" stroke="#78350f" strokeWidth="2.5" />
          <circle cx="562" cy="158" r="14" fill="#fef3c7" stroke="#78350f" strokeWidth="2" />
          <rect x="524" y="168" width="76" height="12" rx="3" fill="#78350f" />
          {/* 二樓窗戶 */}
          <rect x="518" y="204" width="32" height="36" rx="4" fill="#bae6fd" stroke="#78350f" strokeWidth="2" />
          <rect x="568" y="204" width="32" height="36" rx="4" fill="#bae6fd" stroke="#78350f" strokeWidth="2" />
          <rect x="642" y="204" width="40" height="36" rx="4" fill="#e0f2fe" stroke="#78350f" strokeWidth="2" />
          <rect x="698" y="204" width="40" height="36" rx="4" fill="#e0f2fe" stroke="#78350f" strokeWidth="2" />
          {/* 一樓騎樓走廊拱門 */}
          <rect x="498" y="264" width="84" height="82" fill="#fed7aa" stroke="#9a3412" strokeWidth="2" />
          <path d="M510 346 L510 296 Q540 270 570 296 L570 346 Z" fill="#fffbeb" stroke="#b45309" strokeWidth="2" />
          {/* 雨滴落於騎樓外，走廊乾爽 */}
          <line x1="472" y1="256" x2="466" y2="274" stroke="#0284c7" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="486" y1="268" x2="480" y2="286" stroke="#0284c7" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="476" y1="294" x2="470" y2="312" stroke="#0284c7" strokeWidth="2.5" strokeLinecap="round" />
          {/* 一樓前店後住剖面 */}
          <rect x="586" y="264" width="78" height="82" fill="#fef9c3" stroke="#9a3412" strokeWidth="2" />
          <rect x="598" y="314" width="54" height="18" rx="3" fill="#d97706" />
          <rect x="606" y="294" width="14" height="18" rx="2" fill="#f97316" />
          <rect x="628" y="290" width="16" height="22" rx="2" fill="#0d9488" />
          <rect x="668" y="264" width="82" height="82" fill="#f1f5f9" stroke="#64748b" strokeWidth="2" />
          {/* 後住床鋪與茶几 */}
          <rect x="684" y="314" width="52" height="18" rx="4" fill="#6366f1" />
          <rect x="688" y="304" width="16" height="10" rx="3" fill="#e0e7ff" />
          <text x="625" y="282" textAnchor="middle" fontSize="11" fontWeight="900" fill="#92400e">
            {isStudy ? '前店' : '商業'}
          </text>
          <text x="709" y="282" textAnchor="middle" fontSize="11" fontWeight="900" fill="#334155">
            {isStudy ? '後住' : '起居'}
          </text>
        </g>
      );

    case 'social-u4-indigenous-map':
      return (
        <g>
          {/* 台灣周邊海域底框 */}
          <rect x="236" y="24" width="332" height="432" rx="28" fill="#e0f2fe" stroke="#38bdf8" strokeWidth="2.5" />
          {/* 海域方向標示 */}
          <text x="272" y="56" fontSize="12" fontWeight="900" fill="#0369a1">台灣海峽</text>
          <text x="514" y="56" textAnchor="middle" fontSize="12" fontWeight="900" fill="#0369a1">太平洋</text>
          {/* 指北針 */}
          <circle cx="534" cy="96" r="16" fill="#ffffff" stroke="#0284c7" strokeWidth="2" />
          <path d="M534 83 L539 98 L534 95 L529 98 Z" fill="#be123c" />
          <text x="534" y="109" textAnchor="middle" fontSize="9" fontWeight="900" fill="#0f172a">北</text>
          {/* 黑潮暖流箭頭（東南外海往北流動） */}
          <path
            d="M526 426 Q552 380 544 328 Q536 276 544 218"
            fill="none"
            stroke="#0284c7"
            strokeWidth="4"
            strokeDasharray="8 6"
            strokeLinecap="round"
          />
          <polygon points="544,206 536,222 552,222" fill="#0284c7" />
          <text x="540" y="308" textAnchor="middle" fontSize="11" fontWeight="900" fill="#075985">黑潮</text>
          {/* 台灣本島簡明輪廓 */}
          <path
            d="M424 64 C448 70 468 96 472 132 C476 172 472 222 462 268 C450 320 430 374 406 416 C394 426 382 418 378 398 C372 368 352 338 336 300 C320 260 322 206 344 156 C364 112 394 68 424 64 Z"
            fill="#86efac"
            stroke="#15803d"
            strokeWidth="3"
          />
          {/* 中央山脈山形紋 */}
          <path d="M402 152 L422 200 L382 200 Z" fill="#4ade80" stroke="#166534" strokeWidth="1.5" />
          <path d="M398 198 L428 258 L368 258 Z" fill="#22c55e" stroke="#166534" strokeWidth="1.5" />
          <path d="M394 256 L422 316 L366 316 Z" fill="#4ade80" stroke="#166534" strokeWidth="1.5" />
          {/* 離島蘭嶼 */}
          <ellipse cx="492" cy="374" rx="18" ry="13" fill="#fde047" stroke="#a16207" strokeWidth="2.5" />
          <text x="492" y="402" textAnchor="middle" fontSize="11" fontWeight="900" fill="#854d0e">蘭嶼</text>
          {/* 區域提示小字（僅純地理，不洩漏族名／祭典名） */}
          <text x="360" y="136" textAnchor="end" fontSize="10" fontWeight="800" fill="#14532d">竹苗淺山</text>
          <text x="436" y="224" fontSize="10" fontWeight="800" fill="#14532d">花東</text>
          <text x="366" y="362" textAnchor="end" fontSize="10" fontWeight="800" fill="#14532d">南端山區</text>
          {isStudy && (
            <text x="402" y="446" textAnchor="middle" fontSize="11" fontWeight="900" fill="#0f172a">
              點選任意祭典熱點認識分布與文化意義
            </text>
          )}
        </g>
      );

    case 'social-u4-seasonal-wheel':
      return (
        <g>
          {/* 四季背景圓盤（中心 400, 246，半徑 136） */}
          <circle cx="400" cy="246" r="144" fill="#ffffff" stroke="#e2e8f0" strokeWidth="3" />
          {/* 春（右上，翠綠） */}
          <path d="M400 246 L400 110 A136 136 0 0 1 536 246 Z" fill="#dcfce7" stroke="#16a34a" strokeWidth="2" />
          {/* 夏（右下，天藍） */}
          <path d="M400 246 L536 246 A136 136 0 0 1 400 382 Z" fill="#e0f2fe" stroke="#0284c7" strokeWidth="2" />
          {/* 秋（左下，暖橘） */}
          <path d="M400 246 L400 382 A136 136 0 0 1 264 246 Z" fill="#ffedd5" stroke="#ea580c" strokeWidth="2" />
          {/* 冬轉春（左上，柔靛） */}
          <path d="M400 246 L264 246 A136 136 0 0 1 400 110 Z" fill="#ede9fe" stroke="#7c3aed" strokeWidth="2" />
          {/* 季節標籤 */}
          <text x="458" y="206" textAnchor="middle" fontSize="20" fontWeight="900" fill="#15803d">春</text>
          <text x="458" y="302" textAnchor="middle" fontSize="20" fontWeight="900" fill="#0369a1">夏</text>
          <text x="342" y="302" textAnchor="middle" fontSize="20" fontWeight="900" fill="#c2410c">秋</text>
          <text x="342" y="206" textAnchor="middle" fontSize="18" fontWeight="900" fill="#6d28d9">冬➔春</text>
          {/* 順時針外圈引導弧線 */}
          <path d="M350 100 A154 154 0 0 1 450 100" fill="none" stroke="#9f1239" strokeWidth="3" strokeDasharray="6 4" />
          <polygon points="458,104 445,94 444,107" fill="#9f1239" />
          {/* 中央核心徽章 */}
          <circle cx="400" cy="246" r="46" fill="#0f172a" stroke="#fbbf24" strokeWidth="3" />
          <text x="400" y="241" textAnchor="middle" fontSize="13" fontWeight="900" fill="#fef3c7">四季輪</text>
          <text x="400" y="259" textAnchor="middle" fontSize="10" fontWeight="800" fill="#cbd5e1">順時針看曆法</text>
          {/* 圖示線索：月（農曆）vs 太陽（國曆節氣） */}
          <g transform="translate(306,168)">
            <circle r="15" fill="#4f46e5" stroke="#ffffff" strokeWidth="2" />
            <text y="5" textAnchor="middle" fontSize="12" fontWeight="900" fill="#fef08a">月</text>
          </g>
          <g transform="translate(406,120)">
            <circle r="15" fill="#4f46e5" stroke="#ffffff" strokeWidth="2" />
            <text y="5" textAnchor="middle" fontSize="12" fontWeight="900" fill="#fef08a">月</text>
          </g>
          <g transform="translate(506,186)">
            <circle r="17" fill="#f59e0b" stroke="#78350f" strokeWidth="2.5" />
            <text y="5" textAnchor="middle" fontSize="12" fontWeight="900" fill="#451a03">日</text>
          </g>
          <g transform="translate(478,342)">
            <circle r="15" fill="#4f46e5" stroke="#ffffff" strokeWidth="2" />
            <text y="5" textAnchor="middle" fontSize="12" fontWeight="900" fill="#fef08a">月</text>
          </g>
          <g transform="translate(318,338)">
            <circle r="15" fill="#4f46e5" stroke="#ffffff" strokeWidth="2" />
            <text y="5" textAnchor="middle" fontSize="12" fontWeight="900" fill="#fef08a">月</text>
          </g>
          {/* 左下與右下曆法雙軌圖例（不洩漏節日名稱） */}
          <rect x="28" y="218" width="176" height="62" rx="14" fill="#ffffff" stroke="#cbd5e1" strokeWidth="2" />
          <circle cx="48" cy="238" r="8" fill="#4f46e5" />
          <text x="64" y="242" fontSize="11" fontWeight="900" fill="#312e81">月 ＝ 農曆（看月相）</text>
          <circle cx="48" cy="262" r="8" fill="#f59e0b" />
          <text x="64" y="266" fontSize="11" fontWeight="900" fill="#92400e">日 ＝ 國曆太陽節氣</text>
          {isStudy && (
            <rect x="596" y="226" width="178" height="44" rx="12" fill="#fffbeb" stroke="#f59e0b" strokeWidth="2" />
          )}
          {isStudy && (
            <text x="685" y="252" textAnchor="middle" fontSize="11" fontWeight="900" fill="#92400e">
              ★ 清明是國曆約 4 月 4 日
            </text>
          )}
        </g>
      );

    case 'science-u3-light-energy':
      return (
        <g>
          {/* 左半：光束路徑實驗室 */}
          <rect x="22" y="114" width="366" height="252" rx="20" fill="#0f172a" stroke="#0d9488" strokeWidth="2.5" />
          <text x="42" y="140" fontSize="12" fontWeight="900" fill="#5eead4">光束與影子區</text>
          {/* 手電筒 */}
          <rect x="44" y="220" width="44" height="26" rx="6" fill="#475569" stroke="#cbd5e1" strokeWidth="2" />
          <polygon points="88,220 104,212 104,254 88,246" fill="#f59e0b" />
          {/* 直線金色光束（上束射向平面鏡反射、下束被木塊遮擋） */}
          <line x1="104" y1="226" x2="322" y2="202" stroke="#fde047" strokeWidth="6" strokeLinecap="round" />
          <line x1="104" y1="242" x2="176" y2="294" stroke="#facc15" strokeWidth="5" strokeLinecap="round" />
          {/* 平面鏡 ／ */}
          <line x1="306" y1="228" x2="346" y2="178" stroke="#38bdf8" strokeWidth="8" strokeLinecap="round" />
          {/* 反射光束向下彈轉 */}
          <line x1="326" y1="204" x2="348" y2="330" stroke="#fde047" strokeWidth="6" strokeLinecap="round" />
          <polygon points="348,342 338,324 358,324" fill="#fde047" />
          {/* 不透光木塊與反方向暗影 */}
          <rect x="172" y="268" width="28" height="58" rx="4" fill="#b45309" stroke="#fef3c7" strokeWidth="2" />
          <polygon points="200,296 280,318 280,334 200,326" fill="#334155" stroke="#64748b" strokeWidth="1.5" />
          <line x1="42" y1="334" x2="300" y2="334" stroke="#475569" strokeWidth="3" />

          {/* 右半：小鎮能源分類區 */}
          <rect x="412" y="114" width="366" height="252" rx="20" fill="#ecfdf5" stroke="#10b981" strokeWidth="2.5" />
          <text x="432" y="140" fontSize="12" fontWeight="900" fill="#047857">小鎮能源區</text>
          {/* 太陽 */}
          <circle cx="468" cy="182" r="24" fill="#facc15" stroke="#d97706" strokeWidth="2.5" />
          <line x1="476" y1="210" x2="486" y2="254" stroke="#f59e0b" strokeWidth="3" strokeDasharray="5 4" />
          {/* 小屋與屋頂太陽能板 */}
          <rect x="444" y="286" width="84" height="54" rx="4" fill="#ffffff" stroke="#0f766e" strokeWidth="2" />
          <polygon points="434,288 486,250 538,288" fill="#0f766e" />
          <polygon points="452,282 486,258 518,282" fill="#1d4ed8" stroke="#93c5fd" strokeWidth="2" />
          {/* 風力發電＋水力（右上綠能盒） */}
          <rect x="580" y="150" width="176" height="84" rx="14" fill="#d1fae5" stroke="#059669" strokeWidth="2" />
          <line x1="630" y1="224" x2="630" y2="178" stroke="#0f172a" strokeWidth="4" />
          <line x1="630" y1="178" x2="612" y2="164" stroke="#047857" strokeWidth="4" strokeLinecap="round" />
          <line x1="630" y1="178" x2="650" y2="170" stroke="#047857" strokeWidth="4" strokeLinecap="round" />
          <line x1="630" y1="178" x2="628" y2="200" stroke="#047857" strokeWidth="4" strokeLinecap="round" />
          <path d="M674 218 Q704 198 738 218 L738 226 L674 226 Z" fill="#0284c7" />
          <rect x="674" y="182" width="22" height="44" rx="3" fill="#64748b" />
          {/* 火力燃料（右下灰橘盒） */}
          <rect x="580" y="262" width="176" height="84" rx="14" fill="#e2e8f0" stroke="#64748b" strokeWidth="2" />
          <rect x="626" y="302" width="76" height="34" rx="4" fill="#475569" />
          <rect x="642" y="278" width="14" height="24" fill="#334155" />
          <rect x="674" y="278" width="14" height="24" fill="#334155" />
          <circle cx="654" cy="270" r="7" fill="#94a3b8" />
          <circle cx="688" cy="268" r="8" fill="#94a3b8" />
          <text x="668" y="360" textAnchor="middle" fontSize="11" fontWeight="900" fill="#334155">
            {isStudy ? '煤・油・氣' : '燃料'}
          </text>
        </g>
      );

    case 'science-u4-circuit-compare':
      return (
        <g>
          {/* 三欄實驗台底框 */}
          <rect x="24" y="114" width="240" height="252" rx="18" fill="#f8fafc" stroke="#0284c7" strokeWidth="2" />
          <rect x="280" y="114" width="240" height="252" rx="18" fill="#f8fafc" stroke="#2563eb" strokeWidth="2" />
          <rect x="536" y="114" width="240" height="252" rx="18" fill="#f8fafc" stroke="#4f46e5" strokeWidth="2" />
          <line x1="40" y1="248" x2="248" y2="248" stroke="#cbd5e1" strokeWidth="2" strokeDasharray="5 4" />
          <line x1="296" y1="248" x2="504" y2="248" stroke="#cbd5e1" strokeWidth="2" strokeDasharray="5 4" />
          <line x1="552" y1="248" x2="760" y2="248" stroke="#cbd5e1" strokeWidth="2" strokeDasharray="5 4" />

          {/* 左上：完整通路亮燈 */}
          <rect x="66" y="160" width="156" height="68" rx="14" fill="none" stroke="#ef4444" strokeWidth="4" />
          <rect x="114" y="214" width="60" height="24" rx="5" fill="#1e293b" />
          <rect x="174" y="220" width="7" height="12" rx="2" fill="#f59e0b" />
          <text x="160" y="230" textAnchor="middle" fontSize="12" fontWeight="900" fill="#fde047">＋</text>
          <text x="128" y="230" textAnchor="middle" fontSize="12" fontWeight="900" fill="#93c5fd">－</text>
          <circle cx="144" cy="158" r="18" fill="#fde047" stroke="#d97706" strokeWidth="3" />

          {/* 左下：導體夾測試口（鉛筆芯＋迴紋針） */}
          <line x1="54" y1="312" x2="98" y2="312" stroke="#2563eb" strokeWidth="4" />
          <line x1="192" y1="312" x2="236" y2="312" stroke="#ef4444" strokeWidth="4" />
          <polygon points="94,302 114,312 94,322" fill="#64748b" />
          <polygon points="196,302 176,312 196,322" fill="#64748b" />
          <rect x="112" y="304" width="66" height="16" rx="4" fill="#334155" stroke="#0f172a" strokeWidth="2" />
          <text x="145" y="290" textAnchor="middle" fontSize="11" fontWeight="900" fill="#0f172a">
            {isStudy ? '銅片・迴紋針・鉛筆芯' : '夾口測試'}
          </text>

          {/* 中上：電池串聯（正接負一排） */}
          <rect x="314" y="182" width="76" height="32" rx="6" fill="#1e293b" />
          <rect x="390" y="190" width="8" height="16" rx="2" fill="#f59e0b" />
          <rect x="398" y="182" width="76" height="32" rx="6" fill="#1e293b" />
          <rect x="474" y="190" width="8" height="16" rx="2" fill="#f59e0b" />
          <text x="376" y="203" textAnchor="middle" fontSize="12" fontWeight="900" fill="#fde047">＋</text>
          <text x="414" y="203" textAnchor="middle" fontSize="12" fontWeight="900" fill="#93c5fd">－</text>
          <text x="460" y="203" textAnchor="middle" fontSize="12" fontWeight="900" fill="#fde047">＋</text>
          <circle cx="400" cy="148" r="18" fill="#facc15" stroke="#ea580c" strokeWidth="3.5" />
          {isStudy && (
            <text x="400" y="152" textAnchor="middle" fontSize="10" fontWeight="900" fill="#7c2d12">
              超亮
            </text>
          )}

          {/* 中下：電池並聯（上下並排） */}
          <line x1="326" y1="292" x2="326" y2="334" stroke="#2563eb" strokeWidth="4" />
          <line x1="472" y1="292" x2="472" y2="334" stroke="#ef4444" strokeWidth="4" />
          <rect x="348" y="276" width="96" height="24" rx="5" fill="#1e293b" />
          <rect x="444" y="282" width="8" height="12" rx="2" fill="#f59e0b" />
          <rect x="348" y="320" width="96" height="24" rx="5" fill="#1e293b" />
          <rect x="444" y="326" width="8" height="12" rx="2" fill="#f59e0b" />
          {isStudy && (
            <text x="400" y="358" textAnchor="middle" fontSize="10" fontWeight="900" fill="#0369a1">
              標準亮
            </text>
          )}

          {/* 右上：燈泡串聯（單一路徑，拔一全滅） */}
          <rect x="574" y="160" width="164" height="64" rx="14" fill="none" stroke="#64748b" strokeWidth="4" />
          <rect x="604" y="148" width="28" height="24" fill="#f8fafc" />
          <circle cx="618" cy="146" r="13" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="2" strokeDasharray="3 2" />
          <circle cx="696" cy="160" r="15" fill="#cbd5e1" stroke="#475569" strokeWidth="2.5" />
          {isStudy && (
            <text x="656" y="239" textAnchor="middle" fontSize="11" fontWeight="900" fill="#475569">
              單一圈・斷口全滅
            </text>
          )}

          {/* 右下：燈泡並聯（雙分支，拆一仍亮）＋LED 長短腳 */}
          <rect x="562" y="276" width="128" height="64" rx="10" fill="none" stroke="#16a34a" strokeWidth="3.5" />
          <line x1="562" y1="308" x2="690" y2="308" stroke="#16a34a" strokeWidth="3.5" />
          <circle cx="626" cy="276" r="12" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="2" strokeDasharray="3 2" />
          <circle cx="626" cy="308" r="14" fill="#fde047" stroke="#d97706" strokeWidth="3" />
          {/* LED 長短腳圖示 */}
          <path d="M722 296 A13 13 0 0 1 748 296 L748 310 L722 310 Z" fill="#f43f5e" stroke="#9f1239" strokeWidth="2" />
          <line x1="729" y1="310" x2="729" y2="346" stroke="#dc2626" strokeWidth="3.5" />
          <line x1="741" y1="310" x2="741" y2="332" stroke="#334155" strokeWidth="3.5" />
          <text x="729" y="358" textAnchor="middle" fontSize="10" fontWeight="900" fill="#dc2626">
            {isStudy ? '長＋' : '＋'}
          </text>
        </g>
      );

    case 'english-u3-lost-found':
      return (
        <g>
          {/* 左：失物招領桌（近拿藍筆 vs 遠指黃尺） */}
          <rect x="22" y="118" width="270" height="244" rx="20" fill="#eef2ff" stroke="#6366f1" strokeWidth="2.5" />
          <rect x="42" y="266" width="230" height="22" rx="6" fill="#b45309" />
          <rect x="58" y="288" width="14" height="54" fill="#78350f" />
          <rect x="242" y="288" width="14" height="54" fill="#78350f" />
          {/* 近處手拿藍筆 */}
          <circle cx="88" cy="212" r="26" fill="#c7d2fe" stroke="#4338ca" strokeWidth="2" />
          <rect x="78" y="198" width="54" height="12" rx="5" fill="#2563eb" transform="rotate(-18 105 204)" />
          <text x="88" y="254" textAnchor="middle" fontSize="11" fontWeight="900" fill="#312e81">近（手拿）</text>
          {/* 虛線指向遠處直尺 */}
          <line x1="118" y1="230" x2="212" y2="296" stroke="#4f46e5" strokeWidth="3" strokeDasharray="6 5" />
          <polygon points="220,302 206,299 214,288" fill="#4f46e5" />
          <rect x="206" y="302" width="58" height="16" rx="3" fill="#facc15" stroke="#a16207" strokeWidth="2" />
          <text x="235" y="336" textAnchor="middle" fontSize="11" fontWeight="900" fill="#312e81">遠（手指）</text>

          {/* 中：橡皮擦托盤 ＋ 點頭/搖手誠實對話氣泡 */}
          <rect x="308" y="118" width="256" height="244" rx="20" fill="#f8fafc" stroke="#64748b" strokeWidth="2" />
          <ellipse cx="372" cy="216" rx="46" ry="18" fill="#e2e8f0" stroke="#64748b" strokeWidth="2" />
          <rect x="346" y="190" width="52" height="26" rx="5" fill="#f472b6" stroke="#be185d" strokeWidth="2" />
          <rect x="346" y="190" width="18" height="26" rx="3" fill="#60a5fa" stroke="#1d4ed8" strokeWidth="2" />
          <text x="484" y="208" textAnchor="middle" fontSize="12" fontWeight="900" fill="#334155">
            {isStudy ? '母音 e 開頭' : 'a / an ?'}
          </text>
          {/* 綠色點頭氣泡（肯定） */}
          <rect x="330" y="274" width="102" height="62" rx="16" fill="#dcfce7" stroke="#16a34a" strokeWidth="2.5" />
          <text x="381" y="304" textAnchor="middle" fontSize="18" fontWeight="900" fill="#15803d">✓</text>
          <text x="381" y="324" textAnchor="middle" fontSize="10" fontWeight="900" fill="#166534">不可縮寫</text>
          {/* 琥珀色搖手氣泡（否定） */}
          <rect x="448" y="274" width="102" height="62" rx="16" fill="#fef3c7" stroke="#d97706" strokeWidth="2.5" />
          <text x="499" y="304" textAnchor="middle" fontSize="16" fontWeight="900" fill="#b45309">不是</text>
          <text x="499" y="324" textAnchor="middle" fontSize="10" fontWeight="900" fill="#92400e">誠實回答</text>

          {/* 右：魔法靜音 e 橋 */}
          <rect x="580" y="118" width="198" height="244" rx="20" fill="#faf5ff" stroke="#7c3aed" strokeWidth="2.5" />
          <path d="M602 252 Q679 180 756 252" fill="none" stroke="#8b5cf6" strokeWidth="10" strokeLinecap="round" />
          <circle cx="679" cy="192" r="20" fill="#facc15" stroke="#a16207" strokeWidth="2.5" />
          <text x="679" y="198" textAnchor="middle" fontSize="16" fontWeight="900" fill="#451a03">+e</text>
          {/* 工具箱（短母音） */}
          <rect x="598" y="256" width="52" height="36" rx="6" fill="#ef4444" stroke="#991b1b" strokeWidth="2" />
          <rect x="614" y="246" width="20" height="10" rx="2" fill="none" stroke="#991b1b" strokeWidth="3" />
          {/* 風箏（長母音） */}
          <polygon points="732,240 756,268 732,298 708,268" fill="#38bdf8" stroke="#0369a1" strokeWidth="2.5" />
          <path d="M732 298 Q742 316 726 332" fill="none" stroke="#f59e0b" strokeWidth="2.5" />
          <text x="679" y="344" textAnchor="middle" fontSize="11" fontWeight="900" fill="#5b21b6">
            {isStudy ? '短 i ➔ 長 i_e' : 'Magic e'}
          </text>
        </g>
      );

    case 'english-u4-classroom-map':
      return (
        <g>
          {/* 教室牆面與地板 */}
          <rect x="20" y="114" width="760" height="194" rx="18" fill="#ecfeff" stroke="#06b6d4" strokeWidth="2" />
          <rect x="20" y="294" width="760" height="72" rx="14" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
          {/* 地震防災三口訣牆報 */}
          <rect x="292" y="128" width="216" height="30" rx="10" fill="#0f172a" />
          <text x="400" y="148" textAnchor="middle" fontSize="11" fontWeight="900" fill="#fde047">
            Drop · Cover · Hold on!
          </text>

          {/* 左：置物箱（on_box 紅書 + in_box 水瓶） */}
          <rect x="92" y="224" width="120" height="84" rx="8" fill="#d97706" stroke="#78350f" strokeWidth="3" />
          {/* 打開的箱口內部 */}
          <rect x="108" y="246" width="88" height="48" rx="6" fill="#fef3c7" stroke="#92400e" strokeWidth="2" />
          {/* in_box 亮藍水壺 */}
          <rect x="138" y="256" width="28" height="34" rx="6" fill="#0284c7" stroke="#0c4a6e" strokeWidth="2" />
          <rect x="145" y="248" width="14" height="8" rx="2" fill="#38bdf8" />
          {/* on_box 紅書 */}
          <rect x="120" y="196" width="64" height="26" rx="5" fill="#ef4444" stroke="#991b1b" strokeWidth="2.5" />
          <line x1="128" y1="209" x2="176" y2="209" stroke="#fecaca" strokeWidth="3" />

          {/* 中：教室木椅（on_chair 藍手電筒 + under_chair 綠橡皮擦） */}
          <rect x="348" y="176" width="104" height="24" rx="6" fill="#b45309" stroke="#78350f" strokeWidth="2.5" />
          <rect x="356" y="200" width="12" height="44" fill="#92400e" />
          <rect x="432" y="200" width="12" height="44" fill="#92400e" />
          <rect x="342" y="242" width="116" height="18" rx="5" fill="#d97706" stroke="#78350f" strokeWidth="2.5" />
          <rect x="354" y="260" width="14" height="62" fill="#78350f" />
          <rect x="432" y="260" width="14" height="62" fill="#78350f" />
          {/* on_chair 藍色手電筒 */}
          <rect x="372" y="218" width="56" height="20" rx="6" fill="#2563eb" stroke="#1e3a8a" strokeWidth="2" />
          <rect x="422" y="215" width="10" height="26" rx="2" fill="#fde047" />
          {/* under_chair 綠色橡皮擦 */}
          <rect x="378" y="318" width="44" height="22" rx="5" fill="#10b981" stroke="#065f46" strokeWidth="2" />

          {/* 右：堅固課桌（on_desk 黃筆記本 + under_desk 防災安全頭盔） */}
          <rect x="568" y="224" width="160" height="22" rx="6" fill="#0f766e" stroke="#134e4a" strokeWidth="2.5" />
          <rect x="584" y="246" width="16" height="82" fill="#334155" />
          <rect x="696" y="246" width="16" height="82" fill="#334155" />
          {/* on_desk 黃書 */}
          <rect x="614" y="196" width="68" height="26" rx="5" fill="#facc15" stroke="#a16207" strokeWidth="2.5" />
          {/* under_desk 安全光圈與頭盔 */}
          <ellipse cx="648" cy="316" rx="44" ry="26" fill="#bbf7d0" stroke="#16a34a" strokeWidth="2.5" strokeDasharray="5 4" />
          <path d="M622 322 A26 24 0 0 1 674 322 Z" fill="#f59e0b" stroke="#92400e" strokeWidth="2.5" />
          <rect x="616" y="320" width="64" height="8" rx="4" fill="#d97706" />
          <text x="648" y="356" textAnchor="middle" fontSize="10" fontWeight="900" fill="#15803d">
            {isStudy ? '地震安全掩蔽' : 'SAFE'}
          </text>
        </g>
      );
  }
}

/**
 * 響應式空間記憶圖鑑底圖 ＋ 百分比精準對齊互動槽位覆蓋層：
 * - 以固定 aspect-[5/3] 容器確保 SVG viewBox (800×480) 引線與 HTML 熱點像素級對齊
 * - 所有互動槽位皆為獨立 <button>（>= 48×48px、零巢狀按鈕、零 SVG <title> Tooltip）
 */
export const AtlasMapSvg: React.FC<AtlasMapSvgProps> = ({
  atlas,
  mode,
  selectedNodeId,
  inspectedNodeIds,
  slots,
  activeSlotId,
  flaggedSlotId,
  solved,
  onSelectStudyNode,
  onClickQuizSlot,
}) => {
  const palette = THEME_SLOT_STYLE[atlas.theme];
  const nodeById = new Map<string, AtlasNodeSpec>(atlas.nodes.map((n) => [n.id, n]));
  const isStudy = mode === 'study';

  return (
    <div
      data-testid={`atlas-map-${atlas.id}`}
      className={`w-full h-full flex items-center justify-center p-1.5 rounded-2xl border-2 border-slate-200 ${palette.bg}`}
    >
      <div className="relative aspect-[5/3] w-full max-w-full max-h-full">
        {/* 底層純自繪向量圖與標示引線（嚴禁任何 <title>） */}
        <svg
          viewBox="0 0 800 480"
          role="img"
          aria-label={atlas.title}
          className="absolute inset-0 w-full h-full pointer-events-none"
        >
          {renderBackdropArtwork(atlas.id, isStudy)}

          {/* 引線與空間錨點圖釘 */}
          {atlas.nodes.map((node) => {
            const sx = (node.slotX / 100) * 800;
            const sy = (node.slotY / 100) * 480;
            const isHighlighted = isStudy
              ? node.id === selectedNodeId
              : node.id === flaggedSlotId || node.id === activeSlotId || solved;
            const strokeColor =
              !isStudy && solved
                ? '#059669'
                : !isStudy && node.id === flaggedSlotId
                  ? '#d97706'
                  : isHighlighted
                    ? palette.pin
                    : '#64748b';
            return (
              <g key={`pin-${node.id}`}>
                <line
                  x1={sx}
                  y1={sy}
                  x2={node.anchorX}
                  y2={node.anchorY}
                  stroke={strokeColor}
                  strokeWidth={isHighlighted ? 3.5 : 2.2}
                  strokeDasharray={isHighlighted ? undefined : '5 4'}
                />
                <circle
                  cx={node.anchorX}
                  cy={node.anchorY}
                  r={isHighlighted ? 12 : 10}
                  fill={strokeColor}
                  stroke="#ffffff"
                  strokeWidth="2.5"
                />
                <text
                  x={node.anchorX}
                  y={node.anchorY + 4}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="900"
                  fill="#ffffff"
                >
                  {node.order}
                </text>
              </g>
            );
          })}
        </svg>

        {/* 上層可點擊槽位按鈕（嚴格 >= 48×48px、互不重疊、零巢狀 button） */}
        {atlas.nodes.map((node) => {
          const isSelectedStudy = isStudy && selectedNodeId === node.id;
          const isInspected = isStudy && inspectedNodeIds.has(node.id);
          const placedCardId = slots[node.id] ?? null;
          const placedNode = placedCardId ? nodeById.get(placedCardId) : undefined;
          const isFlagged = !isStudy && !solved && flaggedSlotId === node.id;
          const isTarget = !isStudy && !solved && !placedNode && activeSlotId === node.id;

          const boxClass = isStudy
            ? isSelectedStudy
              ? palette.studyActive
              : isInspected
                ? 'bg-white border-emerald-500 text-slate-900 hover:bg-emerald-50 shadow-xs'
                : 'bg-white border-slate-400 text-slate-900 hover:border-slate-700 shadow-xs'
            : solved
              ? 'bg-emerald-50 border-emerald-600 ring-2 ring-emerald-200 text-emerald-950 shadow-[0_2px_0_#059669] cursor-default'
              : isFlagged
                ? 'bg-amber-100 border-amber-600 ring-2 ring-amber-300 text-amber-950 shadow-[0_2px_0_#b45309]'
                : placedNode
                  ? palette.quizFilled
                  : isTarget
                    ? `${palette.quizTarget} border-dashed`
                    : 'bg-white/95 border-dashed border-slate-400 text-slate-600 hover:border-slate-700';

          return (
            <button
              key={node.id}
              id={`btn-atlas-slot-${node.id}`}
              data-testid={`atlas-slot-${node.id}`}
              data-slot-order={node.order}
              data-placed-card={placedCardId ?? ''}
              data-flagged={isFlagged ? 'true' : 'false'}
              data-solved={!isStudy && solved ? 'true' : 'false'}
              data-selected={isSelectedStudy || isTarget ? 'true' : 'false'}
              type="button"
              disabled={!isStudy && solved}
              style={{
                left: `${node.slotX}%`,
                top: `${node.slotY}%`,
              }}
              aria-label={
                isStudy
                  ? `第 ${node.order} 個重點：${node.label}`
                  : placedNode
                    ? `槽位 ${node.order} 已放入「${placedNode.label}」，點一下退回重排`
                    : `槽位 ${node.order} 空位，點一下瞄準放入卡片`
              }
              onClick={() => (isStudy ? onSelectStudyNode(node.id) : onClickQuizSlot(node.id))}
              className={`touch-target absolute -translate-x-1/2 -translate-y-1/2 w-[31%] min-w-[120px] min-h-[48px] px-1.5 xl:px-2 py-1 rounded-xl border-2 text-left flex items-center gap-1 xl:gap-1.5 cursor-pointer transition-colors duration-100 ${boxClass}`}
            >
              <span
                className={`w-5 h-5 xl:w-6 xl:h-6 rounded-md xl:rounded-lg text-[10.5px] xl:text-[11px] font-black flex items-center justify-center shrink-0 tabular-nums-mono ${
                  isStudy
                    ? isSelectedStudy
                      ? 'bg-white text-slate-950'
                      : palette.studyBadge
                    : solved
                      ? 'bg-emerald-600 text-white'
                      : isFlagged
                        ? 'bg-amber-500 text-slate-950'
                        : placedNode
                          ? palette.quizBadge
                          : 'bg-slate-200 text-slate-700'
                }`}
              >
                {!isStudy && solved ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : node.order}
              </span>

              <div className="min-w-0 flex-1 leading-tight">
                {isStudy ? (
                  <>
                    <div className="text-[10.5px] xl:text-xs font-black tracking-tight truncate">
                      {node.label}
                    </div>
                    {node.calendarKind ? (
                      <span
                        className={`inline-flex items-center gap-0.5 text-[9.5px] font-black ${
                          isSelectedStudy
                            ? 'text-amber-200'
                            : node.calendarKind === 'solar_term'
                              ? 'text-amber-700'
                              : 'text-indigo-700'
                        }`}
                      >
                        {node.calendarKind === 'solar_term' ? (
                          <Sun className="w-2.5 h-2.5 shrink-0" aria-hidden="true" />
                        ) : (
                          <Moon className="w-2.5 h-2.5 shrink-0" aria-hidden="true" />
                        )}
                        <span className="truncate">
                          {node.calendarKind === 'solar_term' ? '國曆節氣' : '農曆'}
                        </span>
                      </span>
                    ) : node.sublabel ? (
                      <div
                        className={`text-[9.5px] font-bold truncate ${
                          isSelectedStudy ? 'text-white/85' : 'text-slate-500'
                        }`}
                      >
                        {node.sublabel}
                      </div>
                    ) : null}
                  </>
                ) : placedNode ? (
                  <div className="flex items-center justify-between gap-1 min-w-0">
                    <span className="text-[11px] xl:text-xs font-black truncate">
                      {placedNode.label}
                    </span>
                    {!solved && (
                      <Undo2 className="w-3 h-3 shrink-0 text-slate-500" aria-hidden="true" />
                    )}
                  </div>
                ) : (
                  <div className="text-[11px] font-extrabold text-slate-500 truncate">
                    {isTarget ? '請點右方卡片' : `空槽 #${node.order}`}
                  </div>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
