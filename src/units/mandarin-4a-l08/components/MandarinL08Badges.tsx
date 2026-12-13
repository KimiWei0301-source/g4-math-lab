import React from 'react';
import { Lock, Umbrella } from 'lucide-react';
import type { StageMeta } from '../../../types/unit';

/**
 * 翰林四上國語第 8 課《平凡的大俠》原創 SVG 主標章（騎樓暖燈光環＋紅色折疊傘＋微雨滴，零 <title> tooltip）
 */
export const HeroUmbrellaEmblemGraphic: React.FC<{ className?: string }> = ({
  className = 'w-12 h-12',
}) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <rect x="4" y="4" width="56" height="56" rx="15" fill="#1E293B" stroke="#F43F5E" strokeWidth="3" />
    {/* 雨天騎樓微雨滴 */}
    <path d="M16 14 L14 19" stroke="#7DD3FC" strokeWidth="2.2" strokeLinecap="round" />
    <path d="M25 11 L23 16" stroke="#BAE6FD" strokeWidth="2.2" strokeLinecap="round" />
    <path d="M46 12 L44 17" stroke="#7DD3FC" strokeWidth="2.2" strokeLinecap="round" />
    <path d="M52 19 L50 24" stroke="#BAE6FD" strokeWidth="2" strokeLinecap="round" />
    {/* 紅色折疊傘傘面 */}
    <path
      d="M12 36 C13 23 22 17 32 17 C42 17 51 23 52 36 C47 33 43 33 39 36 C36 33 28 33 25 36 C21 33 17 33 12 36 Z"
      fill="#DC2626"
      stroke="#FECDD3"
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
    {/* 傘骨高光 */}
    <path d="M32 17 C28 24 26 29 25 36" stroke="#FCA5A5" strokeWidth="1.8" strokeLinecap="round" />
    <path d="M32 17 C36 24 38 29 39 36" stroke="#FCA5A5" strokeWidth="1.8" strokeLinecap="round" />
    {/* 傘頂尖與傘柄 */}
    <line x1="32" y1="13" x2="32" y2="17" stroke="#FDE68A" strokeWidth="2.6" strokeLinecap="round" />
    <path
      d="M32 35 V47 C32 51 26 51 26 47.5"
      stroke="#FDE68A"
      strokeWidth="3"
      strokeLinecap="round"
      fill="none"
    />
  </svg>
);

const MandarinL08BadgeGraphic: React.FC<{ stageNumber: number; accentColor: string }> = ({
  stageNumber,
  accentColor,
}) => {
  if (stageNumber === 5) {
    // 第 5 關：平凡大俠紅傘金盃
    return (
      <svg viewBox="0 0 48 48" className="w-10 h-10 shrink-0" aria-hidden="true">
        <circle cx="24" cy="24" r="21" fill="#FFE4E6" stroke="#B91C1C" strokeWidth="2.5" />
        <path
          d="M16 14H32V23C32 27.6 28.5 30.8 24 30.8C19.5 30.8 16 27.6 16 23V14Z"
          fill="#F59E0B"
          stroke="#7F1D1D"
          strokeWidth="2"
        />
        <path d="M16 16H12C12 20 13.5 22.5 16 23" stroke="#7F1D1D" strokeWidth="2" fill="none" />
        <path d="M32 16H36C36 20 34.5 22.5 32 23" stroke="#7F1D1D" strokeWidth="2" fill="none" />
        <path d="M24 30.8V35.5M17 35.5H31" stroke="#7F1D1D" strokeWidth="2.5" strokeLinecap="round" />
        {/* 盃身小紅傘印記 */}
        <path d="M19 22 C19.5 18.2 28.5 18.2 29 22 Z" fill="#DC2626" />
        <path d="M24 22 V26" stroke="#7F1D1D" strokeWidth="1.6" strokeLinecap="round" />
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
      <rect x="10" y="10" width="28" height="28" rx="6" fill="#0F172A" stroke={accentColor} strokeWidth="2" />
      {stageNumber === 1 && (
        <>
          {/* 屯字筆畫放大鏡 */}
          <circle cx="22" cy="22" r="7" fill="#FEF2F2" stroke="#F43F5E" strokeWidth="2" />
          <line x1="27.2" y1="27.2" x2="33" y2="33" stroke="#FBBF24" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M19 22 H25 M22 18 V26" stroke="#B91C1C" strokeWidth="1.8" strokeLinecap="round" />
        </>
      )}
      {stageNumber === 2 && (
        <>
          {/* 相似詞雙向替換雨滴 */}
          <path d="M16 20 H30 L27 16.5" stroke="#38BDF8" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M32 28 H18 L21 31.5" stroke="#FDE047" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <circle cx="24" cy="24" r="2.2" fill="#BAE6FD" />
        </>
      )}
      {stageNumber === 3 && (
        <>
          {/* 慢動作導演場記板 */}
          <rect x="14" y="20" width="20" height="13" rx="2" fill="#FFF1F2" stroke="#F43F5E" strokeWidth="1.8" />
          <path d="M14 20 L34 20 L33 15 L15 15 Z" fill="#FB7185" />
          <line x1="18" y1="15" x2="21" y2="20" stroke="#0F172A" strokeWidth="1.8" />
          <line x1="25" y1="15" x2="28" y2="20" stroke="#0F172A" strokeWidth="1.8" />
          <polygon points="22,23 22,30 28,26.5" fill="#BE123C" />
        </>
      )}
      {stageNumber === 4 && (
        <>
          {/* 倒敘法雙軌時光羅盤 */}
          <circle cx="24" cy="24" r="9.5" fill="#EEF2FF" stroke="#818CF8" strokeWidth="2" />
          <path d="M24 18 V24 L29 26" stroke="#312E81" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M15 21 C16.5 15.5 23 13 28.5 15" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round" fill="none" />
          <polygon points="14,22.5 13.5,18.2 17.5,20" fill="#F59E0B" />
        </>
      )}
    </svg>
  );
};

export interface MandarinL08BadgesProps {
  stages: StageMeta[];
  unlockedMap: Record<string, boolean>;
}

/**
 * 翰林四上國語 L8 5 枚原創 SVG 俠義榮譽徽章展示櫃（單列五格，適合 1024×768 單屏顯示）
 */
export const MandarinL08Badges: React.FC<MandarinL08BadgesProps> = ({ stages, unlockedMap }) => {
  const unlockedCount = stages.filter((s) => unlockedMap[s.id]).length;

  return (
    <section
      aria-label="雨天騎樓俠義館榮譽徽章櫃"
      className="bg-white rounded-2xl border-2 border-rose-200 px-4 py-2.5 space-y-2"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Umbrella className="w-5 h-5 text-rose-700" />
          <h3 className="text-sm font-black text-slate-900">雨天騎樓俠義館榮譽徽章櫃</h3>
        </div>
        <span className="text-xs font-black bg-slate-900 text-rose-300 px-3 py-0.5 rounded-full tabular-nums-mono">
          已解鎖 {unlockedCount} ∕ {stages.length}
        </span>
      </div>

      <div className="grid grid-cols-5 gap-2">
        {stages.map((stage) => {
          const unlocked = Boolean(unlockedMap[stage.id]);
          return (
            <div
              key={stage.badge.id}
              data-testid={`md-l08-badge-slot-${stage.id}`}
              data-unlocked={unlocked ? 'true' : 'false'}
              className={`rounded-xl border-2 px-2.5 py-2 flex items-center gap-2 transition-all ${
                unlocked
                  ? 'bg-rose-50/85 border-rose-400 shadow-xs'
                  : 'bg-slate-50 border-slate-200 opacity-75'
              }`}
            >
              {unlocked ? (
                <MandarinL08BadgeGraphic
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
