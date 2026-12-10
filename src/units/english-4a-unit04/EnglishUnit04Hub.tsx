import React from 'react';
import { CheckCircle2, ChevronRight, Volume2 } from 'lucide-react';
import { useProgress } from '../../storage/ProgressContext';
import type { UnitManifest } from '../../types/unit';
import { EnglishSpeechSpeedToggle } from '../english-shared/EnglishSpeechSpeedToggle';
import { EnglishStorybookFrame } from '../english-shared/EnglishStorybookFrame';
import { EnglishUnit04Badges } from './components/EnglishUnit04Badges';

export interface EnglishUnit04HubProps {
  unit: UnitManifest;
  onSelectStage: (stageId: string) => void;
}

/**
 * 康軒四上英語《Wonder World 3》Unit 4: Earthquake Drill 選關大廳（教室尋寶＆防災指揮官）
 */
export const EnglishUnit04Hub: React.FC<EnglishUnit04HubProps> = ({ unit, onSelectStage }) => {
  const { getStage } = useProgress();

  const unlockedMap: Record<string, boolean> = {};
  for (const stage of unit.stages) {
    unlockedMap[stage.id] = getStage(unit.id, stage.id).badgeUnlocked;
  }

  return (
    <div
      data-testid="eng-unit04-hub-root"
      className="w-full max-w-[1440px] mx-auto flex flex-col justify-between gap-2.5 h-full"
    >
      {/* 防災青藍指揮中心橫幅 */}
      <section className="bg-gradient-to-r from-cyan-950 via-slate-900 to-cyan-900 text-white rounded-3xl px-6 py-3 border-2 border-cyan-400 flex items-center justify-between gap-4 shadow-sm">
        <div className="space-y-0.5 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-black bg-cyan-400 text-slate-950 px-2.5 py-0.5 rounded-md">
              {unit.gradeLabel}・Wonder World 3・{unit.unitCode}: {unit.title}
            </span>
            <span className="text-xs font-bold text-amber-300 flex items-center gap-1">
              <Volume2 className="w-3.5 h-3.5" />
              手動英文小喇叭（不自動播放・中文維持自主閱讀）
            </span>
          </div>
          <h2 className="text-2xl lg:text-3xl font-black tracking-tight text-cyan-100">
            {unit.themeTitle}
          </h2>
          <p className="text-sm xl:text-base text-cyan-100/90 font-medium truncate">
            {unit.description}
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <EnglishSpeechSpeedToggle variant="segmented" tone="cyan" />
          <div className="hidden md:flex items-center shrink-0">
            <EnglishStorybookFrame
              testId="eng4-hub-hero-art"
              assetKey="u4EarthquakeDrill"
              alt="教室地震防災演練與老師冷靜引導的水彩繪本插畫"
              className="w-[136px] xl:w-[168px] aspect-video rounded-2xl border-2 border-cyan-300/80 shadow-md"
            />
          </div>
        </div>
      </section>

      {/* 五大關卡卡片（前 4 關 2×2 ＋ 第 5 關滿版邏輯挑戰室） */}
      <section aria-label="英語 Unit 4 五大關卡" className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
        {unit.stages.map((stage) => {
          const rec = getStage(unit.id, stage.id);
          const isDone = rec.status === 'completed';
          const isDoing = rec.status === 'in_progress';
          const isBoss = stage.stageNumber === 5;

          return (
            <button
              key={stage.id}
              id={`btn-eng4-enter-${stage.id}`}
              type="button"
              onClick={() => onSelectStage(stage.id)}
              className={`pit-btn text-left rounded-2xl border-2 px-5 py-2.5 flex items-center justify-between gap-4 cursor-pointer group ${
                isBoss
                  ? 'md:col-span-2 bg-gradient-to-r from-cyan-50 via-sky-50 to-amber-50 hover:from-cyan-100 hover:to-amber-100 border-cyan-500 hover:border-cyan-900 shadow-[0_4px_0_#0e7490]'
                  : 'bg-white hover:bg-cyan-50/70 border-cyan-200 hover:border-cyan-700 shadow-[0_4px_0_#cbd5e1]'
              }`}
            >
              <div className="space-y-0.5 min-w-0">
                <div className="flex items-center gap-2">
                  <span
                    className="text-xs font-black text-white px-2.5 py-0.5 rounded-lg"
                    style={{ backgroundColor: stage.badge.accentColor }}
                  >
                    關卡 {stage.stageNumber}（{stage.sectionCode}）
                  </span>
                  {isDone && (
                    <span className="inline-flex items-center gap-1 text-xs font-extrabold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      已過關
                    </span>
                  )}
                  {isDoing && !isDone && (
                    <span className="text-xs font-extrabold text-sky-800 bg-sky-100 px-2 py-0.5 rounded-full">
                      練習中
                    </span>
                  )}
                </div>

                <h3 className="text-lg lg:text-xl xl:text-2xl font-black text-slate-900 group-hover:text-cyan-800 transition-colors">
                  {stage.title}
                </h3>
                <p className="text-sm xl:text-base font-bold text-slate-600 truncate">{stage.subtitle}</p>
              </div>

              <div
                className={`w-12 h-12 rounded-2xl text-white flex items-center justify-center shrink-0 transition-colors ${
                  isBoss
                    ? 'bg-cyan-700 group-hover:bg-slate-900'
                    : 'bg-slate-900 group-hover:bg-cyan-700'
                }`}
              >
                <ChevronRight className="w-6 h-6" />
              </div>
            </button>
          );
        })}
      </section>

      {/* 5 枚原創 SVG 榮譽徽章櫃 */}
      <EnglishUnit04Badges stages={unit.stages} unlockedMap={unlockedMap} />
    </div>
  );
};
