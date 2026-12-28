import React from 'react';
import { CheckCircle2, ChevronRight, Leaf } from 'lucide-react';
import { BaseStorybookFrame } from '../../components/StorybookFrame';
import { useProgress } from '../../storage/ProgressContext';
import type { UnitManifest } from '../../types/unit';
import { MANDARIN_STORYBOOK_META } from '../mandarin-shared/mandarinStorybookAssets';
import { Mandarin4bL02Badges } from './components/Mandarin4bL02Badges';

export interface Mandarin4bL02HubProps {
  unit: UnitManifest;
  onSelectStage: (stageId: string) => void;
}

/**
 * 翰林四下國語第 2 課《綠色魔法學校》（作者：黃惠鈴・記敘與說明導覽，配合統整活動一）選關大廳
 * - 單屏鎖高，5 大互動關卡＋5 枚原創 SVG 徽章
 * - 橫幅右側復用全站共用 BaseStorybookFrame 嵌入 mandarin-4b-l02-green-magic-school.jpg
 * - 嚴格零語音朗讀、零紅叉、零巢狀 <button>、零 SVG <title>
 */
export const Mandarin4bL02Hub: React.FC<Mandarin4bL02HubProps> = ({ unit, onSelectStage }) => {
  const { getStage } = useProgress();
  const heroArt = MANDARIN_STORYBOOK_META.l02GreenMagicSchool;

  const unlockedMap: Record<string, boolean> = {};
  for (const stage of unit.stages) {
    unlockedMap[stage.id] = getStage(unit.id, stage.id).badgeUnlocked;
  }

  return (
    <div
      data-testid="md-4b-l02-hub-root"
      className="w-full max-w-[1440px] mx-auto flex flex-col justify-between gap-2.5 h-full"
    >
      {/* 綠色魔法建築館橫幅 */}
      <section className="bg-slate-900 text-white rounded-3xl px-6 py-3 border-2 border-teal-400/85 flex items-center justify-between gap-6">
        <div className="min-w-0 space-y-0.5">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-black bg-teal-700 text-white px-2.5 py-0.5 rounded-md">
              {unit.gradeLabel}・{unit.unitCode}《{unit.title}》
            </span>
            <span className="text-xs font-bold text-teal-300 flex items-center gap-1">
              <Leaf className="w-3.5 h-3.5" />
              <span>作者：黃惠鈴・記敘與說明導覽（配合統整活動一）</span>
            </span>
          </div>
          <h2 className="text-2xl lg:text-3xl font-black tracking-tight">{unit.themeTitle}</h2>
          <p className="text-sm xl:text-base text-slate-200/95 font-medium max-w-4xl">
            {unit.description}
          </p>
        </div>

        <div className="hidden md:flex items-center shrink-0">
          <BaseStorybookFrame
            testId="md-4b-l02-hub-hero-art"
            dataAssetKey={heroArt.key}
            src={heroArt.src}
            alt={heroArt.alt}
            objectPositionClass={heroArt.objectPositionClass}
            className="w-[152px] xl:w-[180px] aspect-video rounded-2xl border-2 border-teal-300/90 shadow-[0_0_20px_rgba(45,212,191,0.35)]"
          />
        </div>
      </section>

      {/* 五大互動探究關卡（前 4 關 2×2 ＋ 第 5 關滿版邏輯挑戰室） */}
      <section aria-label="綠色魔法學校五大關卡" className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
        {unit.stages.map((stage) => {
          const rec = getStage(unit.id, stage.id);
          const isDone = rec.status === 'completed';
          const isDoing = rec.status === 'in_progress';
          const isBossChallenge = stage.stageNumber === 5;

          return (
            <button
              key={stage.id}
              id={`btn-md-4b-l02-enter-${stage.id}`}
              data-testid={`md-4b-l02-enter-${stage.id}`}
              type="button"
              onClick={() => onSelectStage(stage.id)}
              className={`touch-target pit-btn text-left rounded-2xl border-2 px-5 py-2.5 flex items-center justify-between gap-4 cursor-pointer group ${
                isBossChallenge
                  ? 'md:col-span-2 bg-teal-50/95 hover:bg-teal-100/85 border-teal-500 hover:border-teal-800 shadow-[0_4px_0_#0f766e]'
                  : 'bg-white hover:bg-teal-50/55 border-slate-300 hover:border-teal-700 shadow-[0_4px_0_#cbd5e1]'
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
                    <span className="text-xs font-extrabold text-teal-800 bg-teal-100 px-2 py-0.5 rounded-full">
                      練習中
                    </span>
                  )}
                </div>

                <h3 className="text-lg lg:text-xl xl:text-2xl font-black text-slate-900 group-hover:text-teal-900 transition-colors">
                  {stage.title}
                </h3>
                <p className="text-sm xl:text-base font-bold text-slate-600 truncate">
                  {stage.subtitle}
                </p>
              </div>

              <div
                className={`w-12 h-12 rounded-2xl text-white flex items-center justify-center shrink-0 transition-colors ${
                  isBossChallenge
                    ? 'bg-teal-700 group-hover:bg-slate-900'
                    : 'bg-slate-900 group-hover:bg-teal-700'
                }`}
              >
                <ChevronRight className="w-6 h-6" />
              </div>
            </button>
          );
        })}
      </section>

      {/* 5 枚原創 SVG 榮譽徽章展示櫃 */}
      <Mandarin4bL02Badges stages={unit.stages} unlockedMap={unlockedMap} />
    </div>
  );
};
