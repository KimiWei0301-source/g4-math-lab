import React from 'react';
import { Lock, Waves } from 'lucide-react';
import type { StageMeta } from '../../../types/unit';

/**
 * 翰林四上國語第 10 課《海中的熱帶雨林》原創 SVG 主標章（蔚藍海域＋枝狀彩珊瑚＋金色熱帶魚＋氣泡，零 <title> tooltip）
 */
export const CoralReefEmblemGraphic: React.FC<{ className?: string }> = ({
  className = 'w-12 h-12',
}) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <rect x="4" y="4" width="56" height="56" rx="15" fill="#083344" stroke="#38BDF8" strokeWidth="3" />
    {/* 透光海波紋 */}
    <path
      d="M12 18 Q22 14 32 18 T52 18"
      stroke="#67E8F9"
      strokeWidth="2.2"
      strokeLinecap="round"
      opacity="0.75"
    />
    {/* 左側紅橘色分枝珊瑚 */}
    <path
      d="M22 50 V34 M22 42 L15 35 M22 38 L28 31 M22 34 L19 26"
      stroke="#FB7185"
      strokeWidth="3.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* 右側碧綠與琥珀色珊瑚 */}
    <path
      d="M42 50 V35 M42 43 L49 36 M42 39 L36 33"
      stroke="#34D399"
      strokeWidth="3.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* 悠游的黃金小熱帶魚 */}
    <ellipse cx="42" cy="24" rx="7" ry="4.5" fill="#FBBF24" stroke="#FEF3C7" strokeWidth="1.4" />
    <polygon points="48,24 54,20 54,28" fill="#F59E0B" />
    <circle cx="39" cy="23.2" r="1.3" fill="#0F172A" />
    {/* 氣泡 */}
    <circle cx="30" cy="23" r="2.2" fill="#BAE6FD" />
    <circle cx="33" cy="17" r="1.4" fill="#E0F2FE" />
  </svg>
);

const MandarinL10BadgeGraphic: React.FC<{ stageNumber: number; accentColor: string }> = ({
  stageNumber,
  accentColor,
}) => {
  if (stageNumber === 5) {
    // 第 5 關：海洋熱帶雨林金盃
    return (
      <svg viewBox="0 0 48 48" className="w-10 h-10 shrink-0" aria-hidden="true">
        <circle cx="24" cy="24" r="21" fill="#E0F2FE" stroke="#0369A1" strokeWidth="2.5" />
        <path
          d="M16 14H32V23C32 27.6 28.5 30.8 24 30.8C19.5 30.8 16 27.6 16 23V14Z"
          fill="#F59E0B"
          stroke="#0C4A6E"
          strokeWidth="2"
        />
        <path d="M16 16H12C12 20 13.5 22.5 16 23" stroke="#0C4A6E" strokeWidth="2" fill="none" />
        <path d="M32 16H36C36 20 34.5 22.5 32 23" stroke="#0C4A6E" strokeWidth="2" fill="none" />
        <path d="M24 30.8V35.5M17 35.5H31" stroke="#0C4A6E" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M19 22 Q24 18 29 22" stroke="#FEF08A" strokeWidth="2.2" strokeLinecap="round" fill="none" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 48 48" className="w-10 h-10 shrink-0" aria-hidden="true">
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
      <rect x="10" y="10" width="28" height="28" rx="6" fill="#083344" stroke={accentColor} strokeWidth="2" />
      {stageNumber === 1 && (
        <>
          {/* 潛水面鏡與海藻 */}
          <rect x="15" y="18" width="18" height="10" rx="4" fill="#E0F2FE" stroke="#38BDF8" strokeWidth="2" />
          <line x1="24" y1="18" x2="24" y2="28" stroke="#0284C7" strokeWidth="1.8" />
          <path d="M17 33 Q20 30 23 33 T29 33" stroke="#34D399" strokeWidth="2.2" strokeLinecap="round" fill="none" />
        </>
      )}
      {stageNumber === 2 && (
        <>
          {/* 珍珠貝殼 */}
          <path
            d="M15 28 C15 19 33 19 33 28 Z"
            fill="#CCFBF1"
            stroke="#14B8A6"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <circle cx="24" cy="25" r="3" fill="#FDE68A" stroke="#F59E0B" strokeWidth="1.4" />
          <line x1="17" y1="31" x2="31" y2="31" stroke="#5EEAD4" strokeWidth="2" strokeLinecap="round" />
        </>
      )}
      {stageNumber === 3 && (
        <>
          {/* 金剪縮句剪刀 */}
          <circle cx="19" cy="29" r="3.2" fill="none" stroke="#FBBF24" strokeWidth="2" />
          <circle cx="29" cy="29" r="3.2" fill="none" stroke="#FBBF24" strokeWidth="2" />
          <line x1="20.5" y1="26" x2="28" y2="16" stroke="#E0F2FE" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="27.5" y1="26" x2="20" y2="16" stroke="#E0F2FE" strokeWidth="2.2" strokeLinecap="round" />
        </>
      )}
      {stageNumber === 4 && (
        <>
          {/* 彩藻共生珊瑚枝 */}
          <path
            d="M24 33 V19 M24 27 L17 21 M24 24 L31 19"
            stroke="#FB7185"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <circle cx="17" cy="20" r="2.2" fill="#34D399" />
          <circle cx="24" cy="17" r="2.2" fill="#FBBF24" />
          <circle cx="31" cy="18" r="2.2" fill="#38BDF8" />
        </>
      )}
    </svg>
  );
};

export interface MandarinL10BadgesProps {
  stages: StageMeta[];
  unlockedMap: Record<string, boolean>;
}

/**
 * 翰林四上國語 L10 5 枚原創 SVG 海洋榮譽徽章展示櫃（單列五格，適合 1024×768 單屏顯示）
 */
export const MandarinL10Badges: React.FC<MandarinL10BadgesProps> = ({ stages, unlockedMap }) => {
  const unlockedCount = stages.filter((s) => unlockedMap[s.id]).length;

  return (
    <section
      aria-label="珊瑚礁海洋探索館榮譽徽章櫃"
      className="bg-white rounded-2xl border-2 border-cyan-200 px-4 py-2.5 space-y-2"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Waves className="w-5 h-5 text-cyan-700" />
          <h3 className="text-sm font-black text-slate-900">珊瑚礁海洋探索館榮譽徽章櫃</h3>
        </div>
        <span className="text-xs font-black bg-slate-900 text-cyan-300 px-3 py-0.5 rounded-full tabular-nums-mono">
          已解鎖 {unlockedCount} ∕ {stages.length}
        </span>
      </div>

      <div className="grid grid-cols-5 gap-2">
        {stages.map((stage) => {
          const unlocked = Boolean(unlockedMap[stage.id]);
          return (
            <div
              key={stage.badge.id}
              data-testid={`md-l10-badge-slot-${stage.id}`}
              data-unlocked={unlocked ? 'true' : 'false'}
              className={`rounded-xl border-2 px-2.5 py-2 flex items-center gap-2 transition-all ${
                unlocked
                  ? 'bg-cyan-50/85 border-cyan-400 shadow-xs'
                  : 'bg-slate-50 border-slate-200 opacity-75'
              }`}
            >
              {unlocked ? (
                <MandarinL10BadgeGraphic
                  stageNumber={stage.stageNumber}
                  accentColor={stage.badge.accentColor}
                />
              ) : (
                <div className="w-9 h-9 rounded-xl bg-slate-200/80 text-slate-500 flex items-center justify-center shrink-0">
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
