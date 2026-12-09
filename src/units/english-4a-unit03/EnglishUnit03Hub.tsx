import React from 'react';
import { CheckCircle2, ChevronRight, Volume2 } from 'lucide-react';
import { useProgress } from '../../storage/ProgressContext';
import type { UnitManifest } from '../../types/unit';
import { EnglishSpeechSpeedToggle } from '../english-shared/EnglishSpeechSpeedToggle';
import { EnglishStorybookFrame } from '../english-shared/EnglishStorybookFrame';
import { EnglishUnit03Badges } from './components/EnglishUnit03Badges';

export interface EnglishUnit03HubProps {
  unit: UnitManifest;
  onSelectStage: (stageId: string) => void;
}

/**
 * 康軒四上英語《Wonder World 3》Unit 3: Be Honest 選關大廳（失物招領英語偵探社）
 */
export const EnglishUnit03Hub: React.FC<EnglishUnit03HubProps> = ({ unit, onSelectStage }) => {
  const { getStage } = useProgress();

  const unlockedMap: Record<string, boolean> = {};
  for (const stage of unit.stages) {
    unlockedMap[stage.id] = getStage(unit.id, stage.id).badgeUnlocked;
  }

  return (
    <div
      data-testid="eng-unit03-hub-root"
      className="w-full max-w-[1440px] mx-auto flex flex-col justify-between gap-2.5 h-full"
    >
      {/* 靛藍英語偵探社橫幅 */}
      <section className="bg-gradient-to-r from-indigo-950 via-slate-900 to-indigo-900 text-white rounded-3xl px-6 py-3 border-2 border-indigo-400 flex items-center justify-between gap-4 shadow-sm">
        <div className="space-y-0.5 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-black bg-indigo-400 text-slate-950 px-2.5 py-0.5 rounded-md">
              {unit.gradeLabel}・Wonder World 3・{unit.unitCode}: {unit.title}
            </span>
            <span className="text-xs font-bold text-amber-300 flex items-center gap-1">
              <Volume2 className="w-3.5 h-3.5" />
              手動英文小喇叭（不自動播放・中文維持自主閱讀）
            </span>
          </div>
          <h2 className="text-2xl lg:text-3xl font-black tracking-tight text-indigo-100">
            {unit.themeTitle}
          </h2>
          <p className="text-sm xl:text-base text-indigo-100/90 font-medium truncate">
            {unit.description}
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <EnglishSpeechSpeedToggle variant="segmented" tone="indigo" />
          <div className="hidden md:flex items-center shrink-0">
            <EnglishStorybookFrame
              testId="eng3-hub-hero-art"
              assetKey="u3HonestReturn"
              alt="走廊微笑歸還筆袋鉛筆與前排木桌文具的水彩繪本插畫"
              className="w-[136px] xl:w-[168px] aspect-video rounded-2xl border-2 border-indigo-300/80 shadow-md"
            />
          </div>
        </div>
      </section>

      {/* 五大關卡卡片（前 4 關 2×2 ＋ 第 5 關滿版邏輯挑戰室） */}
      <section aria-label="英語 Unit 3 五大關卡" className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
        {unit.stages.map((stage) => {
          const rec = getStage(unit.id, stage.id);
          const isDone = rec.status === 'completed';
          const isDoing = rec.status === 'in_progress';
          const isBoss = stage.stageNumber === 5;

          return (
            <button
              key={stage.id}
              id={`btn-eng3-enter-${stage.id}`}
              type="button"
              onClick={() => onSelectStage(stage.id)}
              className={`pit-btn text-left rounded-2xl border-2 px-5 py-2.5 flex items-center justify-between gap-4 cursor-pointer group ${
                isBoss
                  ? 'md:col-span-2 bg-gradient-to-r from-indigo-50 via-violet-50 to-amber-50 hover:from-indigo-100 hover:to-amber-100 border-indigo-500 hover:border-indigo-800 shadow-[0_4px_0_#4338ca]'
                  : 'bg-white hover:bg-indigo-50/70 border-indigo-200 hover:border-indigo-700 shadow-[0_4px_0_#cbd5e1]'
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

                <h3 className="text-lg lg:text-xl xl:text-2xl font-black text-slate-900 group-hover:text-indigo-800 transition-colors">
                  {stage.title}
                </h3>
                <p className="text-sm xl:text-base font-bold text-slate-600 truncate">{stage.subtitle}</p>
              </div>

              <div
                className={`w-12 h-12 rounded-2xl text-white flex items-center justify-center shrink-0 transition-colors ${
                  isBoss
                    ? 'bg-indigo-600 group-hover:bg-slate-900'
                    : 'bg-slate-900 group-hover:bg-indigo-700'
                }`}
              >
                <ChevronRight className="w-6 h-6" />
              </div>
            </button>
          );
        })}
      </section>

      {/* 5 枚原創 SVG 榮譽徽章櫃 */}
      <EnglishUnit03Badges stages={unit.stages} unlockedMap={unlockedMap} />
    </div>
  );
};
