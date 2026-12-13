import React from 'react';
import { CheckCircle2, ChevronRight, Umbrella } from 'lucide-react';
import { BaseStorybookFrame } from '../../components/StorybookFrame';
import { useProgress } from '../../storage/ProgressContext';
import type { UnitManifest } from '../../types/unit';
import { MANDARIN_STORYBOOK_META } from '../mandarin-shared/mandarinStorybookAssets';
import { MandarinL08Badges } from './components/MandarinL08Badges';

export interface MandarinL08HubProps {
  unit: UnitManifest;
  onSelectStage: (stageId: string) => void;
}

/**
 * 翰林四上國語第 8 課《平凡的大俠》選關大廳（單屏鎖高，5 關卡＋5 枚原創 SVG 俠義徽章）
 * - 橫幅右側直接復用全站共用 BaseStorybookFrame 嵌入 mandarin-l08-ordinary-hero.jpg
 * - 嚴格零中文 TTS、零紅叉、零巢狀 <button>、零 SVG <title> tooltip
 */
export const MandarinL08Hub: React.FC<MandarinL08HubProps> = ({ unit, onSelectStage }) => {
  const { getStage } = useProgress();
  const heroArt = MANDARIN_STORYBOOK_META.l08OrdinaryHero;

  const unlockedMap: Record<string, boolean> = {};
  for (const stage of unit.stages) {
    unlockedMap[stage.id] = getStage(unit.id, stage.id).badgeUnlocked;
  }

  return (
    <div
      data-testid="md-l08-hub-root"
      className="w-full max-w-[1440px] mx-auto flex flex-col justify-between gap-2.5 h-full"
    >
      {/* 雨天騎樓俠義館橫幅 */}
      <section className="bg-slate-900 text-white rounded-3xl px-6 py-3 border-2 border-rose-500/80 flex items-center justify-between gap-6">
        <div className="min-w-0 space-y-0.5">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-black bg-rose-700 text-white px-2.5 py-0.5 rounded-md">
              {unit.gradeLabel}・{unit.unitCode}《{unit.title}》
            </span>
            <span className="text-xs font-bold text-sky-300 flex items-center gap-1">
              <Umbrella className="w-3.5 h-3.5" />
              <span>江湖救急・重理解零罰寫</span>
            </span>
          </div>
          <h2 className="text-2xl lg:text-3xl font-black tracking-tight">{unit.themeTitle}</h2>
          <p className="text-sm xl:text-base text-slate-200/95 font-medium max-w-4xl">
            {unit.description}
          </p>
        </div>

        <div className="hidden md:flex items-center shrink-0">
          <BaseStorybookFrame
            testId="md-l08-hub-hero-art"
            dataAssetKey={heroArt.key}
            src={heroArt.src}
            alt={heroArt.alt}
            objectPositionClass={heroArt.objectPositionClass}
            className="w-[152px] xl:w-[180px] aspect-video rounded-2xl border-2 border-rose-300/90 shadow-[0_0_20px_rgba(244,63,94,0.35)]"
          />
        </div>
      </section>

      {/* 五大互動探究關卡（前 4 關 2×2 ＋ 第 5 關滿版邏輯挑戰室） */}
      <section aria-label="平凡的大俠五大關卡" className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
        {unit.stages.map((stage) => {
          const rec = getStage(unit.id, stage.id);
          const isDone = rec.status === 'completed';
          const isDoing = rec.status === 'in_progress';
          const isBossChallenge = stage.stageNumber === 5;

          return (
            <button
              key={stage.id}
              id={`btn-md-l08-enter-${stage.id}`}
              data-testid={`md-l08-enter-${stage.id}`}
              type="button"
              onClick={() => onSelectStage(stage.id)}
              className={`pit-btn text-left rounded-2xl border-2 px-5 py-2.5 flex items-center justify-between gap-4 cursor-pointer group ${
                isBossChallenge
                  ? 'md:col-span-2 bg-rose-50/95 hover:bg-rose-100/85 border-rose-500 hover:border-rose-800 shadow-[0_4px_0_#9f1239]'
                  : 'bg-white hover:bg-rose-50/55 border-slate-300 hover:border-rose-700 shadow-[0_4px_0_#cbd5e1]'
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

                <h3 className="text-lg lg:text-xl xl:text-2xl font-black text-slate-900 group-hover:text-rose-900 transition-colors">
                  {stage.title}
                </h3>
                <p className="text-sm xl:text-base font-bold text-slate-600 truncate">
                  {stage.subtitle}
                </p>
              </div>

              <div
                className={`w-12 h-12 rounded-2xl text-white flex items-center justify-center shrink-0 transition-colors ${
                  isBossChallenge
                    ? 'bg-rose-700 group-hover:bg-slate-900'
                    : 'bg-slate-900 group-hover:bg-rose-700'
                }`}
              >
                <ChevronRight className="w-6 h-6" />
              </div>
            </button>
          );
        })}
      </section>

      {/* 5 枚原創 SVG 榮譽徽章展示櫃 */}
      <MandarinL08Badges stages={unit.stages} unlockedMap={unlockedMap} />
    </div>
  );
};
