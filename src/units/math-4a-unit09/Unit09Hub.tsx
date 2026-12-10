import React from 'react';
import { CheckCircle2, ChevronRight, Gauge } from 'lucide-react';
import { BaseStorybookFrame } from '../../components/StorybookFrame';
import { useProgress } from '../../storage/ProgressContext';
import type { UnitManifest } from '../../types/unit';
import { MATH_STORYBOOK_META } from '../math-shared/mathStorybookAssets';
import { GarageBadges } from './components/GarageBadges';

export interface Unit09HubProps {
  unit: UnitManifest;
  onSelectStage: (stageId: string) => void;
}

/**
 * 第 9 單元 F1 賽車極速維修站車庫選關主面板（嵌入首頁或獨立單元頁皆相容）
 */
export const Unit09Hub: React.FC<Unit09HubProps> = ({ unit, onSelectStage }) => {
  const { getStage } = useProgress();
  const heroArt = MATH_STORYBOOK_META.u9F1PitGarage;

  const unlockedMap: Record<string, boolean> = {};
  for (const stage of unit.stages) {
    unlockedMap[stage.id] = getStage(unit.id, stage.id).badgeUnlocked;
  }

  return (
    <div className="w-full max-w-[1440px] mx-auto flex flex-col justify-between gap-2.5 h-full">
      {/* 單元主題橫幅 */}
      <section className="bg-slate-900 text-white rounded-3xl px-6 py-3 border-2 border-slate-800 flex items-center justify-between gap-6">
        <div className="min-w-0 space-y-0.5">
          <div className="flex items-center gap-2">
            <span className="text-xs font-black bg-red-600 text-white px-2.5 py-0.5 rounded-md">
              {unit.gradeLabel}・{unit.unitCode}《{unit.title}》
            </span>
            <span className="text-xs font-bold text-amber-300 flex items-center gap-1">
              <Gauge className="w-3.5 h-3.5" />
              Pit Stop Fuel Lab
            </span>
          </div>
          <h2 className="text-2xl lg:text-3xl font-black tracking-tight">
            {unit.themeTitle}
          </h2>
          <p className="text-sm xl:text-base text-slate-300 font-medium max-w-4xl">
            {unit.description}
          </p>
        </div>

        <div className="hidden md:flex items-center shrink-0">
          <BaseStorybookFrame
            testId="math-u9-hub-hero-art"
            dataAssetKey={heroArt.key}
            src={heroArt.src}
            alt={heroArt.alt}
            className="w-[148px] xl:w-[172px] aspect-video rounded-2xl border-2 border-amber-300/85 shadow-[0_0_20px_rgba(248,113,113,0.35)]"
          />
        </div>
      </section>

      {/* 五大關卡選擇卡片（前 4 關 2×2 + 第 5 關滿版邏輯挑戰室） */}
      <section aria-label="分數五大關卡" className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
        {unit.stages.map((stage) => {
          const rec = getStage(unit.id, stage.id);
          const isDone = rec.status === 'completed';
          const isDoing = rec.status === 'in_progress';
          const isBossChallenge = stage.stageNumber === 5;

          return (
            <button
              key={stage.id}
              id={`btn-enter-${stage.id}`}
              type="button"
              onClick={() => onSelectStage(stage.id)}
              className={`pit-btn text-left rounded-2xl border-2 px-5 py-2.5 flex items-center justify-between gap-4 cursor-pointer group ${
                isBossChallenge
                  ? 'md:col-span-2 bg-amber-50/90 hover:bg-amber-100/80 border-amber-400 hover:border-amber-700 shadow-[0_4px_0_#d97706]'
                  : 'bg-white hover:bg-amber-50/60 border-slate-300 hover:border-slate-800 shadow-[0_4px_0_#cbd5e1]'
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

                <h3 className="text-lg lg:text-xl xl:text-2xl font-black text-slate-900 group-hover:text-red-700 transition-colors">
                  {stage.title}
                </h3>
                <p className="text-sm xl:text-base font-bold text-slate-600 truncate">{stage.subtitle}</p>
              </div>

              <div
                className={`w-12 h-12 rounded-2xl text-white flex items-center justify-center shrink-0 transition-colors ${
                  isBossChallenge
                    ? 'bg-amber-700 group-hover:bg-slate-900'
                    : 'bg-slate-900 group-hover:bg-red-600'
                }`}
              >
                <ChevronRight className="w-6 h-6" />
              </div>
            </button>
          );
        })}
      </section>

      {/* 首頁車庫 5 枚徽章展示架 */}
      <GarageBadges stages={unit.stages} unlockedMap={unlockedMap} />
    </div>
  );
};
