import React from 'react';
import { CheckCircle2, ChevronRight, Flower2 } from 'lucide-react';
import { BaseStorybookFrame } from '../../components/StorybookFrame';
import { useProgress } from '../../storage/ProgressContext';
import type { UnitManifest } from '../../types/unit';
import { MANDARIN_STORYBOOK_META } from '../mandarin-shared/mandarinStorybookAssets';
import { Mandarin4bL06Badges } from './components/Mandarin4bL06Badges';

export interface Mandarin4bL06HubProps {
  unit: UnitManifest;
  onSelectStage: (stageId: string) => void;
}

/**
 * 翰林四下國語第 6 課《阿公的祕密》（記敘文・客家油桐花與擂茶）選關大廳
 * - 單屏鎖高，5 關卡＋5 枚原創 SVG 徽章，橫幅右側復用 BaseStorybookFrame 呈現繪本主視覺
 * - 嚴格零語音、零紅叉、零巢狀 <button>、零 SVG <title> tooltip
 */
export const Mandarin4bL06Hub: React.FC<Mandarin4bL06HubProps> = ({ unit, onSelectStage }) => {
  const { getStage } = useProgress();
  const heroArt = MANDARIN_STORYBOOK_META.l06GrandpaSecret;

  const unlockedMap: Record<string, boolean> = {};
  for (const stage of unit.stages) {
    unlockedMap[stage.id] = getStage(unit.id, stage.id).badgeUnlocked;
  }

  return (
    <div
      data-testid="md-4b-l06-hub-root"
      className="w-full max-w-[1440px] mx-auto flex flex-col justify-between gap-2.5 h-full"
    >
      {/* 桐花擂茶故事屋橫幅 */}
      <section className="bg-slate-900 text-white rounded-3xl px-6 py-3 border-2 border-violet-400/85 flex items-center justify-between gap-6">
        <div className="min-w-0 space-y-0.5">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-black bg-violet-700 text-white px-2.5 py-0.5 rounded-md">
              {unit.gradeLabel}・{unit.unitCode}《{unit.title}》
            </span>
            <span className="text-xs font-bold text-violet-300 flex items-center gap-1">
              <Flower2 className="w-3.5 h-3.5" />
              <span>記敘文・客家油桐花與擂茶親情故事</span>
            </span>
          </div>
          <h2 className="text-2xl lg:text-3xl font-black tracking-tight">{unit.themeTitle}</h2>
          <p className="text-sm xl:text-base text-slate-200/95 font-medium max-w-4xl">
            {unit.description}
          </p>
        </div>

        <div className="hidden md:flex items-center shrink-0">
          <BaseStorybookFrame
            testId="md-4b-l06-hub-hero-art"
            dataAssetKey={heroArt.key}
            src={heroArt.src}
            alt={heroArt.alt}
            objectPositionClass={heroArt.objectPositionClass}
            className="w-[152px] xl:w-[180px] aspect-video rounded-2xl border-2 border-violet-300/90 shadow-[0_0_20px_rgba(167,139,250,0.38)]"
          />
        </div>
      </section>

      {/* 五大互動探究關卡（前 4 關 2×2 ＋ 第 5 關滿版邏輯挑戰室） */}
      <section aria-label="阿公的祕密五大關卡" className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
        {unit.stages.map((stage) => {
          const rec = getStage(unit.id, stage.id);
          const isDone = rec.status === 'completed';
          const isDoing = rec.status === 'in_progress';
          const isBossChallenge = stage.stageNumber === 5;

          return (
            <button
              key={stage.id}
              id={`btn-md-4b-l06-enter-${stage.id}`}
              data-testid={`md-4b-l06-enter-${stage.id}`}
              type="button"
              onClick={() => onSelectStage(stage.id)}
              className={`pit-btn touch-target text-left rounded-2xl border-2 px-5 py-2.5 flex items-center justify-between gap-4 cursor-pointer group ${
                isBossChallenge
                  ? 'md:col-span-2 bg-violet-50/95 hover:bg-violet-100/85 border-violet-500 hover:border-violet-800 shadow-[0_4px_0_#7c3aed]'
                  : 'bg-white hover:bg-violet-50/55 border-slate-300 hover:border-violet-700 shadow-[0_4px_0_#cbd5e1]'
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
                    <span className="text-xs font-extrabold text-violet-800 bg-violet-100 px-2 py-0.5 rounded-full">
                      練習中
                    </span>
                  )}
                </div>

                <h3 className="text-lg lg:text-xl xl:text-2xl font-black text-slate-900 group-hover:text-violet-900 transition-colors">
                  {stage.title}
                </h3>
                <p className="text-sm xl:text-base font-bold text-slate-600 truncate">
                  {stage.subtitle}
                </p>
              </div>

              <div
                className={`w-12 h-12 rounded-2xl text-white flex items-center justify-center shrink-0 transition-colors ${
                  isBossChallenge
                    ? 'bg-violet-700 group-hover:bg-slate-900'
                    : 'bg-slate-900 group-hover:bg-violet-700'
                }`}
              >
                <ChevronRight className="w-6 h-6" />
              </div>
            </button>
          );
        })}
      </section>

      {/* 5 枚原創 SVG 榮譽徽章展示櫃 */}
      <Mandarin4bL06Badges stages={unit.stages} unlockedMap={unlockedMap} />
    </div>
  );
};
