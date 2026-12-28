import React, { useEffect, useId, useRef, useState } from 'react';
import { ArrowRight, Check, Compass } from 'lucide-react';
import { MissionCard } from '../../../components/MissionCard';
import { RuleBanner } from '../../../components/RuleBanner';
import { StageLayout } from '../../../components/StageLayout';
import { useProgress } from '../../../storage/ProgressContext';
import type { StageProps } from '../../math-4a-unit09/stages/Stage1TankFiller';
import { MANDARIN_4B_L05_STAGES } from '../data/stages';
import {
  evaluateL05Stage3Answer,
  generateMandarin4bL05Stage3Round,
  type L05CultureRegionId,
  type L05Stage3Task,
} from '../mandarin4bL05Engine';

const REGION_TABS: readonly { id: L05CultureRegionId; shortLabel: string; pavilionName: string }[] = [
  { id: 'taiwan', shortLabel: '臺灣展區', pavilionName: '臺灣・四月四日童玩草地' },
  { id: 'japan_boys', shortLabel: '鯉魚旗區', pavilionName: '日本・五月五日鯉魚旗藍天' },
  { id: 'japan_girls', shortLabel: '桃花人偶區', pavilionName: '日本・三月三日桃花雛壇' },
  { id: 'world_global', shortLabel: '世界廣場', pavilionName: '世界多元兒童日交流廣場' },
];

/**
 * 互動世界兒童節文化對照盤 SVG（defs ID 以 useId() 隔離、零 <title>、作答前零破梗）
 */
const WorldChildrensDayDialSvg: React.FC<{
  activeRegion: L05CultureRegionId;
  solved: boolean;
}> = ({ activeRegion, solved }) => {
  const uid = useId().replace(/:/g, '');
  const skyGradId = `l05-s3-sky-${uid}`;
  const sunGradId = `l05-s3-sun-${uid}`;
  const hillGradId = `l05-s3-hill-${uid}`;

  const skyTop =
    activeRegion === 'japan_girls'
      ? '#fce7f3'
      : activeRegion === 'japan_boys'
        ? '#bae6fd'
        : activeRegion === 'taiwan'
          ? '#fef3c7'
          : '#ede9fe';
  const skyBottom =
    activeRegion === 'japan_girls'
      ? '#fbcfe8'
      : activeRegion === 'japan_boys'
        ? '#e0f2fe'
        : activeRegion === 'taiwan'
          ? '#dcfce7'
          : '#dbeafe';

  return (
    <svg
      data-testid="md-4b-l05-s3-culture-svg"
      viewBox="0 0 420 235"
      preserveAspectRatio="xMidYMid slice"
      className="w-full h-[175px] xl:h-[220px] rounded-2xl border-2 border-rose-200 bg-rose-50"
      role="img"
      aria-label="世界兒童節文化對照互動展區插畫"
    >
      <defs>
        <linearGradient id={skyGradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={skyTop} />
          <stop offset="100%" stopColor={skyBottom} />
        </linearGradient>
        <radialGradient id={sunGradId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="100%" stopColor="#fb923c" />
        </radialGradient>
        <linearGradient id={hillGradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#86efac" />
          <stop offset="100%" stopColor="#22c55e" />
        </linearGradient>
      </defs>

      {/* 背景天空與太陽 */}
      <rect x="0" y="0" width="420" height="235" fill={`url(#${skyGradId})`} />
      <circle cx="362" cy="44" r="24" fill={`url(#${sunGradId})`} opacity="0.92" />
      <ellipse cx="94" cy="40" rx="34" ry="13" fill="#ffffff" opacity="0.78" />
      <ellipse cx="122" cy="45" rx="22" ry="10" fill="#ffffff" opacity="0.78" />

      {/* 底部綠丘與展區舞臺 */}
      <path d="M0 185 Q120 156 235 182 T420 174 L420 235 L0 235 Z" fill={`url(#${hillGradId})`} />

      {/* 展區 1：日本五月五日鯉魚旗與紙頭盔 */}
      {activeRegion === 'japan_boys' && (
        <g>
          <line x1="88" y1="28" x2="88" y2="210" stroke="#78350f" strokeWidth="6" strokeLinecap="round" />
          <circle cx="88" cy="24" r="8" fill="#fbbf24" stroke="#b45309" strokeWidth="2" />
          {/* 黑鯉魚 */}
          <path d="M96 48 Q168 28 242 46 L226 62 L246 78 Q168 82 96 68 Z" fill="#1e293b" stroke="#f8fafc" strokeWidth="2.5" strokeLinejoin="round" />
          <circle cx="118" cy="57" r="6" fill="#ffffff" />
          <circle cx="119" cy="57" r="3" fill="#0f172a" />
          <path d="M148 48 Q158 58 148 68 M174 47 Q184 58 174 69 M200 48 Q210 58 200 68" stroke="#94a3b8" strokeWidth="2.2" fill="none" />
          {/* 紅鯉魚 */}
          <path d="M96 96 Q160 80 226 96 L212 110 L230 124 Q160 128 96 114 Z" fill="#e11d48" stroke="#fff1f2" strokeWidth="2.5" strokeLinejoin="round" />
          <circle cx="116" cy="104" r="5.5" fill="#ffffff" />
          <circle cx="117" cy="104" r="2.7" fill="#0f172a" />
          <path d="M144 96 Q153 105 144 114 M168 95 Q177 105 168 115 M192 97 Q201 105 192 114" stroke="#fda4af" strokeWidth="2" fill="none" />
          {/* 藍小鯉魚 */}
          <path d="M96 138 Q148 126 198 139 L186 150 L201 160 Q148 164 96 152 Z" fill="#0284c7" stroke="#e0f2fe" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="114" cy="145" r="4.5" fill="#ffffff" />
          <circle cx="115" cy="145" r="2.2" fill="#0f172a" />
          {/* 右下摺紙武士頭盔意象 */}
          <g transform="translate(274, 134)">
            <polygon points="50,6 92,58 8,58" fill="#4f46e5" stroke="#eef2ff" strokeWidth="2.5" strokeLinejoin="round" />
            <polygon points="50,16 74,48 26,48" fill="#818cf8" />
            <path d="M50 10 L32 -4 M50 10 L68 -4" stroke="#f59e0b" strokeWidth="4" strokeLinecap="round" />
          </g>
        </g>
      )}

      {/* 展區 2：日本三月三日桃花雛壇意象 */}
      {activeRegion === 'japan_girls' && (
        <g>
          {/* 金色屏風 */}
          <rect x="86" y="42" width="248" height="104" rx="8" fill="#fef08a" stroke="#d97706" strokeWidth="3" />
          <line x1="148" y1="42" x2="148" y2="146" stroke="#eab308" strokeWidth="2" />
          <line x1="210" y1="42" x2="210" y2="146" stroke="#eab308" strokeWidth="2" />
          <line x1="272" y1="42" x2="272" y2="146" stroke="#eab308" strokeWidth="2" />
          {/* 紅色雛壇階梯 */}
          <rect x="74" y="136" width="272" height="32" rx="4" fill="#be123c" stroke="#881337" strokeWidth="2.5" />
          <rect x="52" y="168" width="316" height="36" rx="4" fill="#e11d48" stroke="#881337" strokeWidth="2.5" />
          {/* 左方人偶輪廓 */}
          <circle cx="164" cy="94" r="14" fill="#fff7ed" stroke="#9a3412" strokeWidth="2" />
          <path d="M142 136 L154 108 H174 L186 136 Z" fill="#1d4ed8" stroke="#dbeafe" strokeWidth="2" />
          <path d="M156 80 L164 70 L172 80 Z" fill="#0f172a" />
          {/* 右方人偶輪廓 */}
          <circle cx="256" cy="94" r="14" fill="#fff7ed" stroke="#9a3412" strokeWidth="2" />
          <path d="M230 136 L244 108 H268 L282 136 Z" fill="#f43f5e" stroke="#ffe4e6" strokeWidth="2" />
          <path d="M245 81 Q256 71 267 81" stroke="#f59e0b" strokeWidth="3.5" fill="none" />
          {/* 桃花花朵 */}
          <circle cx="110" cy="152" r="8" fill="#f9a8d4" stroke="#ffffff" strokeWidth="1.8" />
          <circle cx="310" cy="152" r="8" fill="#f9a8d4" stroke="#ffffff" strokeWidth="1.8" />
          <circle cx="52" cy="78" r="6" fill="#f472b6" opacity="0.85" />
          <circle cx="378" cy="112" r="6" fill="#f472b6" opacity="0.85" />
        </g>
      )}

      {/* 展區 3：臺灣四月四日童玩風車草地 */}
      {activeRegion === 'taiwan' && (
        <g>
          {/* 天空彩繪風箏 */}
          <polygon points="104,48 134,76 104,104 74,76" fill="#f43f5e" stroke="#ffffff" strokeWidth="2.5" />
          <polygon points="104,48 134,76 104,76" fill="#fde047" />
          <path d="M104 104 Q118 134 94 162" stroke="#f97316" strokeWidth="2.5" strokeDasharray="5 4" fill="none" />
          {/* 中央大紙風車 */}
          <line x1="218" y1="104" x2="218" y2="210" stroke="#78350f" strokeWidth="6" strokeLinecap="round" />
          <path d="M218 104 L218 54 L254 78 Z" fill="#e11d48" stroke="#ffffff" strokeWidth="2" />
          <path d="M218 104 L268 104 L244 140 Z" fill="#0ea5e9" stroke="#ffffff" strokeWidth="2" />
          <path d="M218 104 L218 154 L182 130 Z" fill="#f59e0b" stroke="#ffffff" strokeWidth="2" />
          <path d="M218 104 L168 104 L192 68 Z" fill="#10b981" stroke="#ffffff" strokeWidth="2" />
          <circle cx="218" cy="104" r="9" fill="#fef08a" stroke="#9f1239" strokeWidth="2.5" />
          {/* 右側傳統陀螺童玩 */}
          <g transform="translate(302, 134)">
            <polygon points="28,12 52,32 28,62 4,32" fill="#f97316" stroke="#fff7ed" strokeWidth="2.2" />
            <line x1="6" y1="32" x2="50" y2="32" stroke="#fde047" strokeWidth="4" />
            <rect x="24" y="4" width="8" height="10" rx="2" fill="#7c2d12" />
          </g>
        </g>
      )}

      {/* 展區 4：世界多元兒童日交流廣場 */}
      {activeRegion === 'world_global' && (
        <g>
          {/* 地球中心 */}
          <circle cx="210" cy="116" r="56" fill="#38bdf8" stroke="#0369a1" strokeWidth="3" />
          <path d="M174 96 Q192 78 214 88 Q224 102 204 116 Q182 122 174 96 Z" fill="#4ade80" />
          <path d="M222 106 Q244 96 254 118 Q246 144 224 142 Q212 128 222 106 Z" fill="#4ade80" />
          <path d="M178 134 Q196 130 206 150 Q186 156 178 134 Z" fill="#4ade80" />
          {/* 彩帶與多色慶典三角旗 */}
          <path d="M40 52 Q128 84 210 56 T380 52" stroke="#e11d48" strokeWidth="3" fill="none" />
          <polygon points="72,62 92,66 80,86" fill="#f43f5e" />
          <polygon points="122,72 142,72 132,94" fill="#f59e0b" />
          <polygon points="278,66 298,64 288,86" fill="#10b981" />
          <polygon points="326,60 346,56 338,80" fill="#6366f1" />
          {/* 環繞祝福星光 */}
          <circle cx="116" cy="138" r="10" fill="#fde047" stroke="#b45309" strokeWidth="2" />
          <circle cx="304" cy="138" r="10" fill="#fb7185" stroke="#9f1239" strokeWidth="2" />
        </g>
      )}

      {/* 過關時綻放的慶祝煙火星點 */}
      {solved && (
        <g>
          <circle cx="48" cy="36" r="6" fill="#fde047" />
          <circle cx="384" cy="96" r="5.5" fill="#fb7185" />
          <circle cx="212" cy="24" r="6" fill="#34d399" />
          <circle cx="318" cy="34" r="4.5" fill="#60a5fa" />
        </g>
      )}
    </svg>
  );
};

/**
 * 第 3 關｜世界兒童節文化對照盤
 * - 互動 SVG 供學生自由切換四大展區探索意象（作答前絕不提前揭曉答案或對照結論）
 * - 練習「分類比較」說明文閱讀法（每輪 3 題，題庫 8 題，所有日期均寫中文零斜線）
 */
export const Stage3WorldCultureDial: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng: rngProp,
}) => {
  const stageMeta = MANDARIN_4B_L05_STAGES[2];
  const { markStageEnter, markMistake, markComplete } = useProgress();
  const rng = rngProp ?? Math.random;

  const [tasks, setTasks] = useState<L05Stage3Task[]>(() =>
    generateMandarin4bL05Stage3Round(rng)
  );
  const [stepIdx, setStepIdx] = useState(0);
  const [exploredRegion, setExploredRegion] = useState<L05CultureRegionId>(
    () => tasks[0].focusRegion
  );
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [wrongId, setWrongId] = useState<string | null>(null);
  const [solved, setSolved] = useState(false);
  const [feedback, setFeedback] = useState<React.ReactNode | null>(null);
  const [feedbackTone, setFeedbackTone] = useState<'info' | 'hint' | 'success'>('info');
  const [showMission, setShowMission] = useState(true);
  const [showRule, setShowRule] = useState(false);

  const enteredRef = useRef(false);
  useEffect(() => {
    if (!enteredRef.current) {
      enteredRef.current = true;
      markStageEnter(unit.id, stageMeta.id);
    }
  }, [markStageEnter, stageMeta.id, unit.id]);

  const task = tasks[stepIdx];
  const activeTabInfo = REGION_TABS.find((t) => t.id === exploredRegion) ?? REGION_TABS[0];

  const handleSelect = (optId: string) => {
    if (solved) return;
    setSelectedId(optId);
    if (wrongId !== optId) {
      setWrongId(null);
    }
    setFeedback(null);
    setFeedbackTone('info');
  };

  const handleSubmit = () => {
    if (solved) return;
    const res = evaluateL05Stage3Answer(task, selectedId);
    if (res.passed) {
      setWrongId(null);
      setSolved(true);
      setExploredRegion(task.focusRegion);
      setFeedback(res.feedback);
      setFeedbackTone('success');
      if (stepIdx === tasks.length - 1) {
        markComplete(unit.id, stageMeta.id);
      }
    } else {
      if (selectedId) {
        setWrongId(selectedId);
        markMistake(unit.id, stageMeta.id, task.misconceptionTag);
      }
      setFeedback(res.feedback);
      setFeedbackTone('hint');
    }
  };

  const handleNext = () => {
    if (stepIdx < tasks.length - 1) {
      const nextIdx = stepIdx + 1;
      setStepIdx(nextIdx);
      setExploredRegion(tasks[nextIdx].focusRegion);
      setSelectedId(null);
      setWrongId(null);
      setSolved(false);
      setFeedback(null);
      setFeedbackTone('info');
    } else {
      setShowRule(true);
    }
  };

  const handleReplay = () => {
    const nextTasks = generateMandarin4bL05Stage3Round(rng);
    setTasks(nextTasks);
    setStepIdx(0);
    setExploredRegion(nextTasks[0].focusRegion);
    setSelectedId(null);
    setWrongId(null);
    setSolved(false);
    setFeedback(null);
    setFeedbackTone('info');
    setShowRule(false);
  };

  return (
    <StageLayout
      unit={unit}
      stageNumber={stageMeta.stageNumber}
      stageTitle={stageMeta.title}
      stepIndex={stepIdx}
      totalSteps={tasks.length}
      compactPrompt={task.prompt}
      feedbackMessage={feedback}
      feedbackTone={feedbackTone}
      onBackToHub={onBackToHub}
      onReopenMission={() => setShowMission(true)}
      overlay={
        <>
          {showMission && (
            <MissionCard
              stageLabel={`關卡 ${stageMeta.stageNumber}・${stageMeta.sectionCode}`}
              stepCurrent={stepIdx + 1}
              stepTotal={tasks.length}
              title={stageMeta.title}
              onStart={() => setShowMission(false)}
            >
              <p>
                歡迎走進世界兒童節文化對照盤！可自由切換左方四大展區插畫，認識{' '}
                <strong className="text-rose-700">臺灣四月四日</strong>、
                <strong className="text-sky-700">日本五月五日鯉魚旗</strong> 與{' '}
                <strong className="text-pink-700">三月三日雛人形</strong> 等各國特色！
              </p>
              <p className="text-sm text-slate-600">
                運用「分類比較」說明文閱讀法，細讀右側摘錄後選出最精準的文化解讀！
              </p>
            </MissionCard>
          )}

          {showRule && (
            <RuleBanner
              stageTitle={stageMeta.title}
              ruleSummary={stageMeta.ruleSummary}
              badge={stageMeta.badge}
              hubLabel={unit.hubLabel}
              onBackToHub={onBackToHub}
              onReplayNewRound={handleReplay}
              onNextStage={onNextStage}
            />
          )}
        </>
      }
      bottomControls={
        <>
          <div className="text-sm xl:text-base font-bold text-slate-600">
            {solved
              ? '文化郵戳解鎖成功！點擊右側前往下一站探索！'
              : selectedId
                ? '已選好文化解讀，按下右側「送出對照」驗證！'
                : '可先點選左側展區切換畫面，再選出最貼切的比較答案！'}
          </div>

          <div className="flex items-center gap-3">
            {!solved ? (
              <button
                id="btn-md-4b-l05-s3-submit"
                data-testid="md-4b-l05-s3-submit"
                type="button"
                onClick={handleSubmit}
                className="touch-target pit-btn px-6 py-3 rounded-2xl bg-rose-600 hover:bg-rose-500 text-white text-base xl:text-lg font-black flex items-center gap-2 cursor-pointer"
              >
                <Check className="w-5 h-5" />
                <span>送出對照</span>
              </button>
            ) : (
              <button
                id="btn-md-4b-l05-s3-next"
                data-testid="md-4b-l05-s3-next"
                type="button"
                onClick={handleNext}
                className="touch-target pit-btn px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white text-base xl:text-lg font-black flex items-center gap-2 cursor-pointer"
              >
                <span>{stepIdx === tasks.length - 1 ? '領取多元文化對照章' : '下一題'}</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            )}
          </div>
        </>
      }
    >
      <div
        data-testid="md-4b-l05-s3-root"
        data-explored-region={exploredRegion}
        className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-3.5 xl:gap-5 items-stretch"
      >
        {/* 左側：世界兒童節文化展區互動 SVG ＋ 四展區切換鈕 */}
        <section className="lg:col-span-5 bg-white rounded-3xl border-2 border-rose-300 shadow-sm p-4 xl:p-5 flex flex-col justify-between gap-2.5">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1.5 text-xs xl:text-sm font-black text-white bg-rose-600 px-3 py-1 rounded-full">
              <Compass className="w-3.5 h-3.5" />
              <span>{task.badgeLabel}</span>
            </span>
            <span className="text-xs font-black text-rose-900 bg-rose-50 border border-rose-200 px-2.5 py-1 rounded-full">
              {solved ? `已解鎖：${task.unlockedStamp}` : activeTabInfo.pavilionName}
            </span>
          </div>

          <WorldChildrensDayDialSvg activeRegion={exploredRegion} solved={solved} />

          <div className="grid grid-cols-2 gap-2" aria-label="切換文化對照展區">
            {REGION_TABS.map((tab) => {
              const active = exploredRegion === tab.id;
              return (
                <button
                  key={tab.id}
                  id={`btn-md-4b-l05-s3-region-${tab.id}`}
                  data-testid={`md-4b-l05-s3-region-${tab.id}`}
                  type="button"
                  onClick={() => setExploredRegion(tab.id)}
                  className={`touch-target rounded-2xl border-2 px-3 py-2 text-xs xl:text-sm font-black cursor-pointer transition-all ${
                    active
                      ? 'bg-rose-600 text-white border-rose-700 shadow-[0_2px_0_#9f1239]'
                      : 'bg-rose-50 text-rose-900 border-rose-200 hover:border-rose-400'
                  }`}
                >
                  {tab.shortLabel}
                </button>
              );
            })}
          </div>
        </section>

        {/* 右側：說明文摘錄 ＋ 三選一比較選項 */}
        <section className="lg:col-span-7 flex flex-col justify-between gap-3">
          <div className="bg-white rounded-3xl border-2 border-pink-300 shadow-sm px-5 py-3.5 xl:py-4 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-black text-rose-700">說明文文化摘錄</span>
              <span className="text-xs font-black text-slate-700 bg-slate-100 px-2.5 py-0.5 rounded-full">
                比較面向：{task.compareAxis}
              </span>
            </div>
            <div className="rounded-2xl bg-rose-50/80 border border-rose-200 px-4 py-2.5 xl:py-3 text-base xl:text-lg font-black text-slate-900 leading-relaxed">
              {task.excerpt}
            </div>
          </div>

          <div aria-label="世界兒童節分類比較選項" className="flex flex-col gap-2.5">
            {task.options.map((opt, idx) => {
              const isSelected = selectedId === opt.id;
              const isWrongMarked = wrongId === opt.id;
              const isCorrectShown = solved && opt.id === task.correctOptionId;

              return (
                <button
                  key={opt.id}
                  id={`btn-md-4b-l05-s3-opt-${idx}`}
                  data-testid={`md-4b-l05-s3-opt-${idx}`}
                  data-option-id={opt.id}
                  type="button"
                  disabled={solved}
                  onClick={() => handleSelect(opt.id)}
                  className={`touch-target pit-btn rounded-2xl border-2 px-4 xl:px-5 py-2.5 xl:py-3.5 flex items-center justify-between gap-3 text-left cursor-pointer transition-all ${
                    isCorrectShown
                      ? 'bg-emerald-50 border-emerald-600 shadow-[0_3px_0_#059669]'
                      : isWrongMarked
                        ? 'bg-amber-50 border-amber-500 shadow-[0_3px_0_#d97706]'
                        : isSelected
                          ? 'bg-rose-50 border-rose-600 shadow-[0_3px_0_#e11d48]'
                          : 'bg-white border-slate-300 hover:border-rose-500 shadow-[0_3px_0_#cbd5e1]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`w-8 h-8 rounded-xl text-sm font-black flex items-center justify-center shrink-0 ${
                        isCorrectShown
                          ? 'bg-emerald-600 text-white'
                          : isSelected
                            ? 'bg-rose-600 text-white'
                            : 'bg-slate-900 text-white'
                      }`}
                    >
                      {idx + 1}
                    </span>
                    <div className="min-w-0">
                      <div className="text-sm xl:text-lg font-black text-slate-950 leading-snug">
                        {opt.label}
                      </div>
                      {solved && (
                        <div className="text-xs xl:text-sm font-bold text-slate-600 leading-snug mt-0.5">
                          {opt.detail}
                        </div>
                      )}
                    </div>
                  </div>
                  {isWrongMarked && (
                    <span className="text-xs font-black text-amber-900 bg-amber-200 px-2.5 py-0.5 rounded-full shrink-0">
                      再比對
                    </span>
                  )}
                  {isCorrectShown && (
                    <span className="text-xs font-black text-emerald-900 bg-emerald-200 px-2.5 py-0.5 rounded-full shrink-0">
                      對照成功
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </section>
      </div>
    </StageLayout>
  );
};
