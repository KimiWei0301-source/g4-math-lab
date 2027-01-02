import React from 'react';
import {
  Anchor,
  ArrowLeft,
  BookOpenText,
  Bug,
  CalendarDays,
  Compass,
  Crown,
  Factory,
  FileText,
  Flower2,
  Globe2,
  Home,
  Landmark,
  Leaf,
  Lightbulb,
  Music,
  PawPrint,
  Search,
  ShieldAlert,
  Sprout,
  Sun,
  TrainFront,
  Umbrella,
  Video,
  Waves,
  Wrench,
  Zap,
} from 'lucide-react';
import type { UnitManifest } from '../types/unit';
import { ParentNotesDrawer } from './ParentNotesDrawer';

export interface StageLayoutProps {
  unit: UnitManifest;
  stageNumber: number;
  stageTitle: string;
  stepIndex: number;
  totalSteps: number;
  compactPrompt: React.ReactNode;
  feedbackMessage: React.ReactNode | null;
  feedbackTone?: 'info' | 'hint' | 'success';
  onBackToHub: () => void;
  onReopenMission: () => void;
  children: React.ReactNode;
  bottomControls: React.ReactNode;
  overlay?: React.ReactNode;
  /** 選填：頂部列右側額外精簡控制項（由個別單元自行傳入） */
  headerActions?: React.ReactNode;
}

const FEEDBACK_STYLES = {
  info: 'bg-slate-800 text-white border-slate-700',
  hint: 'bg-amber-100 text-slate-900 border-amber-400',
  success: 'bg-emerald-100 text-emerald-950 border-emerald-400',
};

/**
 * 跨裝置單屏鎖高三段式版面骨架（針對 1024x768 橫向平板與桌機最佳化，操作區免上下捲動）
 */
export const StageLayout: React.FC<StageLayoutProps> = ({
  unit,
  stageNumber,
  stageTitle,
  stepIndex,
  totalSteps,
  compactPrompt,
  feedbackMessage,
  feedbackTone = 'info',
  onBackToHub,
  onReopenMission,
  children,
  bottomControls,
  overlay,
  headerActions,
}) => {
  const isScience = unit.subject === 'science';
  const isCircuits = unit.themeKey === 'circuits';
  const isMechaForce = unit.themeKey === 'mechaforce';
  const isInsectCamp = unit.themeKey === 'insectcamp';
  const isBrickCity = unit.themeKey === 'brickcity';
  const isRailDispatch = unit.themeKey === 'raildispatch';
  const isDetectiveHouse = unit.themeKey === 'detectivehouse';
  const isSportsClub = unit.themeKey === 'sportsclub';
  const isHeritage = unit.themeKey === 'heritage';
  const isCalendar = unit.themeKey === 'calendar';
  const isDeepThink = unit.themeKey === 'deepthink';
  const isDetective = unit.themeKey === 'detective';
  const isEarthquake = unit.themeKey === 'earthquake';
  const isBakery = unit.themeKey === 'bakery';
  const isHero = unit.themeKey === 'hero';
  const isPalace = unit.themeKey === 'palace';
  const isCoral = unit.themeKey === 'coral';
  const isIsland = unit.themeKey === 'island';
  const isConcert = unit.themeKey === 'concert';
  const isPaddy = unit.themeKey === 'paddy';
  const isGreenSchool = unit.themeKey === 'greenschool';
  const isLeopardCat = unit.themeKey === 'leopardcat';
  const isFlyingFish = unit.themeKey === 'flyingfish';
  const isChildrensDay = unit.themeKey === 'childrensday';
  const isTungBlossom = unit.themeKey === 'tungblossom';

  return (
    <div
      data-testid="stage-layout-root"
      className="h-dvh max-h-dvh w-full overflow-hidden flex flex-col bg-slate-100 select-none"
    >
      {/* 1. 頂部任務與導覽列 */}
      <header className="h-[68px] shrink-0 bg-slate-900 text-white px-4 lg:px-6 flex items-center justify-between gap-3 border-b-2 border-slate-800">
        <div className="flex items-center gap-2.5 xl:gap-3 min-w-0">
          <button
            id="btn-stage-back"
            type="button"
            onClick={onBackToHub}
            className="touch-target px-3 xl:px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-sm xl:text-base font-extrabold flex items-center gap-1.5 shrink-0 cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4 xl:w-5 xl:h-5" />
            <span>{unit.hubLabel ?? '車庫'}</span>
          </button>

          <div className="min-w-0 flex items-center gap-2 xl:gap-3 flex-nowrap">
            <div className="flex items-center gap-2 min-w-0 whitespace-nowrap">
              <span
                className={`text-xs xl:text-sm font-black text-white px-2.5 py-1 rounded-lg shrink-0 ${
                  isSportsClub
                    ? 'bg-sky-700'
                    : isDetectiveHouse
                      ? 'bg-indigo-700'
                      : isRailDispatch
                        ? 'bg-rose-700'
                        : isBrickCity
                          ? 'bg-orange-700'
                          : isInsectCamp
                            ? 'bg-emerald-700'
                            : isMechaForce
                              ? 'bg-sky-700'
                              : isTungBlossom
                    ? 'bg-violet-700'
                    : isChildrensDay
                      ? 'bg-rose-600'
                      : isFlyingFish
                        ? 'bg-sky-700'
                        : isLeopardCat
                          ? 'bg-amber-700'
                          : isGreenSchool
                            ? 'bg-teal-700'
                            : isPaddy
                              ? 'bg-emerald-700'
                              : isConcert
                                ? 'bg-violet-700'
                                : isIsland
                                  ? 'bg-blue-700'
                                  : isCoral
                                    ? 'bg-cyan-700'
                                    : isPalace
                                      ? 'bg-indigo-700'
                                      : isHero
                                        ? 'bg-rose-700'
                                        : isBakery
                                          ? 'bg-amber-700'
                                          : isEarthquake
                                            ? 'bg-cyan-700'
                                            : isDetective
                                              ? 'bg-indigo-600'
                                              : isDeepThink
                                                ? 'bg-amber-600'
                                                : isCalendar
                                                  ? 'bg-rose-800'
                                                  : isHeritage
                                                    ? 'bg-amber-800'
                                                    : isCircuits
                                                      ? 'bg-blue-600'
                                                      : isScience
                                                        ? 'bg-teal-600'
                                                        : 'bg-red-600'
                }`}
              >
                關卡 {stageNumber}
              </span>
              <h1 className="text-base lg:text-lg xl:text-2xl font-black tracking-tight truncate">
                {stageTitle}
              </h1>
            </div>

            {/* 小題進度點 */}
            <div
              className="flex items-center gap-1.5 bg-slate-800 px-2.5 xl:px-3.5 py-1 rounded-full border border-slate-700 whitespace-nowrap shrink-0"
              aria-label={`第 ${stepIndex + 1} 題，共 ${totalSteps} 題`}
            >
              {Array.from({ length: totalSteps }).map((_, idx) => (
                <span
                  key={idx}
                  className={`h-2 rounded-full transition-all ${
                    idx === stepIndex
                      ? 'w-6 bg-amber-400'
                      : idx < stepIndex
                        ? 'w-2.5 bg-emerald-400'
                        : 'w-2.5 bg-slate-600'
                  }`}
                />
              ))}
              <span className="text-xs xl:text-sm text-slate-200 font-bold ml-1">
                任務 {stepIndex + 1} ∕ {totalSteps}
              </span>
            </div>
          </div>
        </div>

        {/* 右側：選填單元控制項 ＋ 重看任務卡鈕 ＋ 家長小筆記 */}
        <div className="flex items-center gap-2 shrink-0">
          {headerActions}
          <button
            id="btn-reopen-mission"
            type="button"
            onClick={onReopenMission}
            className="touch-target px-2.5 xl:px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs lg:text-sm xl:text-base font-black shrink-0 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <FileText className="w-4 h-4 shrink-0" />
            <span>重看任務卡</span>
          </button>

          <ParentNotesDrawer unit={unit} />
        </div>
      </header>

      {/* 2. 中央視覺互動操弄區 */}
      <main className="relative flex-1 min-h-0 flex flex-col px-4 py-2 xl:py-2.5 gap-2">
        {/* 溫暖情境回饋列（絕無紅叉或扣分） */}
        <div className="shrink-0 flex justify-center">
          <div
            role="status"
            data-testid="engineer-feedback-bar"
            className={`w-full max-w-6xl xl:max-w-[1440px] rounded-2xl border-2 px-4 xl:px-5 py-2 flex items-center gap-3 transition-colors ${FEEDBACK_STYLES[feedbackTone]}`}
          >
            <span className="w-9 h-9 rounded-xl bg-white/90 text-slate-900 flex items-center justify-center shrink-0 shadow-xs">
              {isSportsClub ? (
                <Video className="w-5 h-5 text-sky-700" />
              ) : isDetectiveHouse ? (
                <Home className="w-5 h-5 text-indigo-700" />
              ) : isRailDispatch ? (
                <TrainFront className="w-5 h-5 text-rose-700" />
              ) : isBrickCity ? (
                <Factory className="w-5 h-5 text-orange-700" />
              ) : isInsectCamp ? (
                <Bug className="w-5 h-5 text-emerald-700" />
              ) : isMechaForce ? (
                <Anchor className="w-5 h-5 text-sky-700" />
              ) : isTungBlossom ? (
                <Flower2 className="w-5 h-5 text-violet-700" />
              ) : isChildrensDay ? (
                <Globe2 className="w-5 h-5 text-rose-600" />
              ) : isFlyingFish ? (
                <Waves className="w-5 h-5 text-sky-700" />
              ) : isLeopardCat ? (
                <PawPrint className="w-5 h-5 text-amber-700" />
              ) : isGreenSchool ? (
                <Leaf className="w-5 h-5 text-teal-700" />
              ) : isPaddy ? (
                <Sprout className="w-5 h-5 text-emerald-700" />
              ) : isConcert ? (
                <Music className="w-5 h-5 text-violet-700" />
              ) : isIsland ? (
                <Compass className="w-5 h-5 text-blue-700" />
              ) : isCoral ? (
                <Waves className="w-5 h-5 text-cyan-700" />
              ) : isPalace ? (
                <Crown className="w-5 h-5 text-indigo-700" />
              ) : isHero ? (
                <Umbrella className="w-5 h-5 text-rose-700" />
              ) : isBakery ? (
                <BookOpenText className="w-5 h-5 text-amber-800" />
              ) : isEarthquake ? (
                <ShieldAlert className="w-5 h-5 text-cyan-700" />
              ) : isDetective ? (
                <Search className="w-5 h-5 text-indigo-600" />
              ) : isDeepThink ? (
                <Lightbulb className="w-5 h-5 text-amber-600" />
              ) : isCalendar ? (
                <CalendarDays className="w-5 h-5 text-rose-800" />
              ) : isHeritage ? (
                <Landmark className="w-5 h-5 text-amber-800" />
              ) : isCircuits ? (
                <Zap className="w-5 h-5 text-blue-600" />
              ) : isScience ? (
                <Sun className="w-5 h-5 text-amber-500" />
              ) : (
                <Wrench className="w-5 h-5 text-red-600" />
              )}
            </span>
            <div className="text-base lg:text-lg xl:text-xl font-bold leading-snug">
              {feedbackMessage ?? compactPrompt}
            </div>
          </div>
        </div>

        {/* 視覺模型主舞台 */}
        <div className="flex-1 min-h-0 w-full max-w-[1440px] mx-auto flex items-center justify-center">
          {children}
        </div>

        {/* 任務卡或過關規律覆蓋層 */}
        {overlay}
      </main>

      {/* 3. 下方固定控制與作答列 */}
      <footer
        data-testid="stage-bottom-controls"
        className="shrink-0 min-h-[92px] xl:min-h-[96px] bg-white border-t-2 border-slate-300 px-5 py-2 xl:py-2.5 flex items-center justify-center"
      >
        <div className="w-full max-w-[1440px] flex items-center justify-between gap-4 flex-wrap">
          {bottomControls}
        </div>
      </footer>
    </div>
  );
};
