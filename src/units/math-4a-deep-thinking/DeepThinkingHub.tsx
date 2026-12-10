import React from 'react';
import { CheckCircle2, ChevronRight, Sparkles } from 'lucide-react';
import { BaseStorybookFrame } from '../../components/StorybookFrame';
import { useProgress } from '../../storage/ProgressContext';
import type { UnitManifest } from '../../types/unit';
import { MATH_STORYBOOK_META } from '../math-shared/mathStorybookAssets';
import { DeepThinkingBadges } from './components/DeepThinkingBadges';

export interface DeepThinkingHubProps {
  unit: UnitManifest;
  onSelectStage: (stageId: string) => void;
}

/**
 * 特別館【數學深度思考館】選關主面板（金色特別館風格，單屏鎖高，5 關卡＋5 枚原創 SVG 徽章）
 */
export const DeepThinkingHub: React.FC<DeepThinkingHubProps> = ({ unit, onSelectStage }) => {
  const { getStage } = useProgress();
  const heroArt = MATH_STORYBOOK_META.deepThinkingLab;

  const unlockedMap: Record<string, boolean> = {};
  for (const stage of unit.stages) {
    unlockedMap[stage.id] = getStage(unit.id, stage.id).badgeUnlocked;
  }

  return (
    <div
      data-testid="dt-hub-root"
      className="w-full max-w-[1440px] mx-auto flex flex-col justify-between gap-2.5 h-full"
    >
      {/* 金色特別館橫幅 */}
      <section className="bg-gradient-to-r from-slate-900 via-amber-950 to-slate-900 text-white rounded-3xl px-6 py-3 border-2 border-amber-400 flex items-center justify-between gap-6 shadow-sm">
        <div className="min-w-0 space-y-0.5">
          <div className="flex items-center gap-2">
            <span className="text-xs font-black bg-amber-400 text-slate-950 px-2.5 py-0.5 rounded-md">
              ★ {unit.gradeLabel}・{unit.unitCode}《{unit.title}》
            </span>
            <span className="text-xs font-bold text-amber-300 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" />
              Low-Calc・High-Thinking Lab
            </span>
          </div>
          <h2 className="text-2xl lg:text-3xl font-black tracking-tight text-amber-100">
            {unit.themeTitle}
          </h2>
          <p className="text-sm xl:text-base text-amber-100/90 font-medium max-w-4xl">{unit.description}</p>
        </div>

        <div className="hidden md:flex items-center shrink-0">
          <BaseStorybookFrame
            testId="dt-hub-hero-art"
            dataAssetKey={heroArt.key}
            src={heroArt.src}
            alt={heroArt.alt}
            className="w-[148px] xl:w-[172px] aspect-video rounded-2xl border-2 border-amber-300/90 shadow-[0_0_20px_rgba(251,191,36,0.4)]"
          />
        </div>
      </section>

      {/* 五大關卡卡片（前 4 關 2×2 ＋ 第 5 關滿版跨單元總決賽） */}
      <section aria-label="數學深度思考五大關卡" className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
        {unit.stages.map((stage) => {
          const rec = getStage(unit.id, stage.id);
          const isDone = rec.status === 'completed';
          const isDoing = rec.status === 'in_progress';
          const isFinale = stage.stageNumber === 5;

          return (
            <button
              key={stage.id}
              id={`btn-dt-enter-${stage.id}`}
              type="button"
              onClick={() => onSelectStage(stage.id)}
              className={`pit-btn text-left rounded-2xl border-2 px-5 py-2.5 flex items-center justify-between gap-4 cursor-pointer group ${
                isFinale
                  ? 'md:col-span-2 bg-gradient-to-r from-amber-50 via-yellow-50 to-amber-100/90 hover:from-amber-100 hover:to-yellow-100 border-amber-500 hover:border-amber-800 shadow-[0_4px_0_#b45309]'
                  : 'bg-white hover:bg-amber-50/70 border-amber-300/90 hover:border-amber-700 shadow-[0_4px_0_#d6d3d1]'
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

                <h3 className="text-lg lg:text-xl xl:text-2xl font-black text-slate-900 group-hover:text-amber-800 transition-colors">
                  {stage.title}
                </h3>
                <p className="text-sm xl:text-base font-bold text-slate-600 truncate">{stage.subtitle}</p>
              </div>

              <div
                className={`w-12 h-12 rounded-2xl text-white flex items-center justify-center shrink-0 transition-colors ${
                  isFinale
                    ? 'bg-amber-600 group-hover:bg-slate-900'
                    : 'bg-slate-900 group-hover:bg-amber-700'
                }`}
              >
                <ChevronRight className="w-6 h-6" />
              </div>
            </button>
          );
        })}
      </section>

      {/* 5 枚深度思考榮譽徽章櫃 */}
      <DeepThinkingBadges stages={unit.stages} unlockedMap={unlockedMap} />
    </div>
  );
};
