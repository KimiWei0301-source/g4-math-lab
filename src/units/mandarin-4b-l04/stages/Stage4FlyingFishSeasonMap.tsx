import React, { useEffect, useId, useRef, useState } from 'react';
import { ArrowRight, CalendarDays, Check } from 'lucide-react';
import { MissionCard } from '../../../components/MissionCard';
import { RuleBanner } from '../../../components/RuleBanner';
import { StageLayout } from '../../../components/StageLayout';
import { useProgress } from '../../../storage/ProgressContext';
import type { StageProps } from '../../math-4a-unit09/stages/Stage1TankFiller';
import { MANDARIN_4B_L04_STAGES } from '../data/stages';
import {
  evaluateL04Stage4Answer,
  generateMandarin4bL04Stage4Round,
  type L04SeasonView,
  type L04Stage4Task,
} from '../mandarin4bL04Engine';

/**
 * 蘭嶼三月開季 vs. 八月共享互動情境 SVG（使用 useId() 隔離 defs、零 <title> tooltip、作答前零答案標籤劇透）
 */
const LanyuSeasonMapSvg: React.FC<{
  seasonView: L04SeasonView;
  solved: boolean;
}> = ({ seasonView, solved }) => {
  const uid = useId().replace(/:/g, '');
  const skyId = `l04-sky-${uid}`;
  const seaId = `l04-sea-${uid}`;
  const isMarch = seasonView === 'march';

  return (
    <svg
      data-testid="md-4b-l04-s4-svg"
      data-season-view={seasonView}
      viewBox="0 0 420 225"
      preserveAspectRatio="xMidYMid slice"
      className="w-full h-[180px] xl:h-[215px] rounded-2xl border-2 border-sky-200 bg-sky-950"
      role="img"
      aria-label="蘭嶼三月招魚祭與八月屋前共享飛魚互動海灣圖"
    >
      <defs>
        <linearGradient id={skyId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={isMarch ? '#0C4A6E' : '#7C2D12'} />
          <stop offset="65%" stopColor={isMarch ? '#0284C7' : '#EA580C'} />
          <stop offset="100%" stopColor={isMarch ? '#7DD3FC' : '#FDE68A'} />
        </linearGradient>
        <linearGradient id={seaId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={isMarch ? '#0369A1' : '#0F766E'} />
          <stop offset="100%" stopColor="#082F49" />
        </linearGradient>
      </defs>

      {/* 天空與蘭嶼海灣日照 */}
      <rect x="0" y="0" width="420" height="122" fill={`url(#${skyId})`} />
      <circle
        cx={isMarch ? 86 : 332}
        cy={isMarch ? 48 : 54}
        r="22"
        fill={isMarch ? '#FEF08A' : '#FDBA74'}
        opacity="0.9"
      />
      <circle
        cx={isMarch ? 86 : 332}
        cy={isMarch ? 48 : 54}
        r="32"
        fill="#FEF9C3"
        opacity="0.22"
      />

      {/* 蘭嶼青山輪廓 */}
      <path d="M0 122 Q68 78 142 110 T286 98 L420 116 L420 126 L0 126 Z" fill="#14532D" opacity="0.86" />

      {/* 蔚藍海洋與柔和浪紋 */}
      <rect x="0" y="120" width="420" height="105" fill={`url(#${seaId})`} />
      <path d="M0 142 Q60 134 120 142 T240 142 T360 142 T420 140" fill="none" stroke="#BAE6FD" strokeWidth="1.8" opacity="0.55" />
      <path d="M0 174 Q70 166 140 174 T280 174 T420 172" fill="none" stroke="#7DD3FC" strokeWidth="1.6" opacity="0.45" />

      {isMarch ? (
        <>
          {/* 三月海灣：海邊沙灘、並列紅白黑拼板舟與躍出海面的飛魚 */}
          <path d="M0 184 Q120 172 228 192 L228 225 L0 225 Z" fill="#FDE68A" opacity="0.88" />

          {/* 並列兩艘達悟族拼板舟 */}
          <g transform="translate(20, 168)">
            <path d="M4 22 Q46 38 88 22 L80 6 Q46 20 12 6 Z" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2" />
            <path d="M12 18 Q46 29 80 18" stroke="#DC2626" strokeWidth="4" fill="none" strokeLinecap="round" />
            <circle cx="24" cy="15" r="3.4" fill="#0F172A" stroke="#FFFFFF" strokeWidth="1.2" />
            <circle cx="68" cy="15" r="3.4" fill="#0F172A" stroke="#FFFFFF" strokeWidth="1.2" />
          </g>
          <g transform="translate(116, 178)">
            <path d="M4 18 Q40 32 76 18 L69 5 Q40 17 11 5 Z" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.8" />
            <path d="M10 15 Q40 24 70 15" stroke="#DC2626" strokeWidth="3.5" fill="none" strokeLinecap="round" />
            <circle cx="22" cy="12" r="2.8" fill="#0F172A" stroke="#FFFFFF" strokeWidth="1" />
          </g>

          {/* 頭戴銀盔的勇士剪影高舉祈福 */}
          <g transform="translate(166, 118)">
            <path d="M12 22 C12 9 30 9 30 22 Z" fill="#E2E8F0" stroke="#64748B" strokeWidth="1.6" />
            <rect x="16" y="16" width="10" height="3" rx="1" fill="#0F172A" />
            <rect x="14" y="23" width="14" height="26" rx="5" fill="#7C2D12" />
            <path d="M26 28 L42 14" stroke="#7C2D12" strokeWidth="4.5" strokeLinecap="round" />
            {/* 高舉的紅冠雄雞意象 */}
            <ellipse cx="47" cy="12" rx="7" ry="5" fill="#F8FAFC" stroke="#B45309" strokeWidth="1.2" />
            <circle cx="52" cy="8" r="2.2" fill="#EF4444" />
          </g>

          {/* 成群躍出海面的銀白飛魚 */}
          {[
            { x: 266, y: 128, s: 1 },
            { x: 326, y: 146, s: 0.92 },
            { x: 298, y: 174, s: 0.85 },
          ].map((f, idx) => (
            <g key={`march-fish-${idx}`} transform={`translate(${f.x}, ${f.y}) scale(${f.s})`}>
              <path d="M0 12 Q18 2 40 10 Q22 18 0 12 Z" fill="#E0F2FE" stroke="#BAE6FD" strokeWidth="1.2" />
              <path d="M12 8 L22 -6 L32 8 Z" fill="#7DD3FC" opacity="0.9" />
              <path d="M0 12 L-8 6 L-6 18 Z" fill="#38BDF8" />
              <circle cx="33" cy="10" r="1.5" fill="#0F172A" />
            </g>
          ))}
        </>
      ) : (
        <>
          {/* 八月海灣：傳統屋前晾魚架、一串串張掛飛魚、全家歡聚與海面悠游永續魚群 */}
          <path d="M0 162 Q145 152 252 174 L252 225 L0 225 Z" fill="#B45309" opacity="0.82" />
          {/* 傳統木屋屋簷 */}
          <path d="M16 168 L58 124 L118 124 L144 168 Z" fill="#78350F" stroke="#451A03" strokeWidth="2" />
          <rect x="34" y="168" width="90" height="36" rx="4" fill="#92400E" />
          <rect x="64" y="180" width="28" height="24" rx="2" fill="#FEF3C7" opacity="0.85" />

          {/* 屋前曬魚架與一串串銀白飛魚 */}
          <line x1="148" y1="142" x2="246" y2="142" stroke="#FEF3C7" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="154" y1="142" x2="154" y2="206" stroke="#78350F" strokeWidth="4" />
          <line x1="240" y1="142" x2="240" y2="206" stroke="#78350F" strokeWidth="4" />
          {[168, 186, 204, 222].map((fx) => (
            <g key={`hung-fish-${fx}`} transform={`translate(${fx}, 144)`}>
              <line x1="0" y1="0" x2="0" y2="8" stroke="#E2E8F0" strokeWidth="1.2" />
              <ellipse cx="0" cy="18" rx="4.5" ry="10" fill="#E0F2FE" stroke="#64748B" strokeWidth="1" />
              <polygon points="0,28 -4,34 4,34" fill="#94A3B8" />
            </g>
          ))}

          {/* 海中留給明年的悠游魚群（永續循環光圈） */}
          <circle
            cx="336"
            cy="168"
            r="34"
            fill="#14B8A6"
            fillOpacity={solved ? '0.28' : '0.18'}
            stroke="#5EEAD4"
            strokeWidth="2.4"
            strokeDasharray="6 5"
          />
          <g transform="translate(314, 158)">
            <path d="M0 10 Q16 2 34 9 Q18 16 0 10 Z" fill="#CCFBF1" />
            <path d="M10 6 L18 -4 L26 6 Z" fill="#5EEAD4" />
            <circle cx="28" cy="9" r="1.4" fill="#0F172A" />
          </g>
          <g transform="translate(332, 178) scale(0.75)">
            <path d="M0 10 Q16 2 34 9 Q18 16 0 10 Z" fill="#BAE6FD" />
            <path d="M10 6 L18 -4 L26 6 Z" fill="#38BDF8" />
          </g>
        </>
      )}
    </svg>
  );
};

/**
 * 第 4 關｜三月招魚祭 ➔ 八月共享永續圖
 * - 互動 SVG 支援切換蘭嶼「三月開季畫面」vs.「八月收季畫面」
 * - 每輪 3 題：2 題時節儀式對應 ＋ 1 題海洋永續倫理判別
 */
export const Stage4FlyingFishSeasonMap: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng: rngProp,
}) => {
  const stageMeta = MANDARIN_4B_L04_STAGES[3];
  const { markStageEnter, markMistake, markComplete } = useProgress();
  const rng = rngProp ?? Math.random;

  const [tasks, setTasks] = useState<L04Stage4Task[]>(() => generateMandarin4bL04Stage4Round(rng));
  const [stepIdx, setStepIdx] = useState(0);
  const [seasonView, setSeasonView] = useState<L04SeasonView>('march');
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

  const handleSelect = (optId: string) => {
    if (solved) return;
    setSelectedId(optId);
    if (wrongId !== optId) setWrongId(null);
    setFeedback(null);
    setFeedbackTone('info');
  };

  const handleSubmit = () => {
    if (solved) return;
    const res = evaluateL04Stage4Answer(task, selectedId);
    if (res.passed) {
      setWrongId(null);
      setSolved(true);
      setSeasonView(task.suggestedSeason);
      setFeedback(res.feedback);
      setFeedbackTone('success');
      if (stepIdx === tasks.length - 1) {
        markComplete(unit.id, stageMeta.id);
      }
    } else {
      if (selectedId && res.misconceptionTag) {
        setWrongId(selectedId);
        markMistake(unit.id, stageMeta.id, res.misconceptionTag);
      }
      setFeedback(res.feedback);
      setFeedbackTone('hint');
    }
  };

  const handleNext = () => {
    if (stepIdx < tasks.length - 1) {
      setStepIdx((prev) => prev + 1);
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
    setTasks(generateMandarin4bL04Stage4Round(rng));
    setStepIdx(0);
    setSeasonView('march');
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
                展開蘭嶼飛魚季時節海灣圖！點選左側按鈕切換觀察{' '}
                <strong className="text-sky-700">三月開季海灣</strong> 與{' '}
                <strong className="text-teal-700">八月收季屋前</strong> 兩幅畫面，
                對應儀式重點並體會 <strong className="text-emerald-700">不貪求、不剩餘</strong>{' '}
                的海洋永續倫理！
              </p>
              <p className="text-sm text-slate-600">
                完成三道時節與永續判別題，就能點亮「飛魚星海永續章」！
              </p>
            </MissionCard>
          )}

          {showRule && (
            <RuleBanner
              stageTitle={stageMeta.title}
              ruleSummary={stageMeta.ruleSummary}
              badge={stageMeta.badge}
              hubLabel={unit.hubLabel}
              ruleHeading="蘭嶼海灣的一句話收穫"
              successTag="過關成功・致敬飛魚永續！"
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
              ? '時節與永續智慧滿分！點右側繼續前進！'
              : '可切換左側「三月海灣」與「八月屋前」觀察對照，再點選右方結論！'}
          </div>

          <div className="flex items-center gap-3">
            {!solved ? (
              <button
                id="btn-md-4b-l04-s4-submit"
                data-testid="md-4b-l04-s4-submit"
                type="button"
                onClick={handleSubmit}
                className="touch-target pit-btn px-6 py-3 rounded-2xl bg-teal-700 hover:bg-teal-600 text-white text-base xl:text-lg font-black flex items-center gap-2 cursor-pointer"
              >
                <Check className="w-5 h-5" />
                <span>送出判別</span>
              </button>
            ) : (
              <button
                id="btn-md-4b-l04-s4-next"
                data-testid="md-4b-l04-s4-next"
                type="button"
                onClick={handleNext}
                className="touch-target pit-btn px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white text-base xl:text-lg font-black flex items-center gap-2 cursor-pointer"
              >
                <span>{stepIdx === tasks.length - 1 ? '領取飛魚星海永續章' : '下一題'}</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            )}
          </div>
        </>
      }
    >
      <div
        data-testid="md-4b-l04-s4-root"
        data-season-view={seasonView}
        className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-stretch"
      >
        {/* 左欄：蘭嶼三月 vs 八月互動海灣圖 */}
        <section className="lg:col-span-5 bg-white rounded-3xl border-2 border-teal-300 shadow-sm p-3.5 flex flex-col justify-between gap-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-black text-white bg-teal-700 px-3 py-1 rounded-full">
              <CalendarDays className="w-3.5 h-3.5" />
              <span>蘭嶼時節海灣圖</span>
            </span>
            <span className="text-xs font-bold text-slate-500">自由切換兩幅畫面觀察</span>
          </div>

          <LanyuSeasonMapSvg seasonView={seasonView} solved={solved} />

          <div className="grid grid-cols-2 gap-2">
            <button
              id="btn-md-4b-l04-s4-view-march"
              data-testid="md-4b-l04-s4-view-march"
              type="button"
              onClick={() => setSeasonView('march')}
              className={`touch-target rounded-xl border-2 px-3 py-2 text-xs xl:text-sm font-black cursor-pointer transition-all ${
                seasonView === 'march'
                  ? 'bg-sky-700 text-white border-sky-800 shadow-[0_2px_0_#075985]'
                  : 'bg-sky-50 text-sky-950 border-sky-200 hover:border-sky-500'
              }`}
            >
              三月海灣畫面
            </button>
            <button
              id="btn-md-4b-l04-s4-view-august"
              data-testid="md-4b-l04-s4-view-august"
              type="button"
              onClick={() => setSeasonView('august')}
              className={`touch-target rounded-xl border-2 px-3 py-2 text-xs xl:text-sm font-black cursor-pointer transition-all ${
                seasonView === 'august'
                  ? 'bg-teal-700 text-white border-teal-800 shadow-[0_2px_0_#115e59]'
                  : 'bg-teal-50 text-teal-950 border-teal-200 hover:border-teal-500'
              }`}
            >
              八月屋前畫面
            </button>
          </div>
        </section>

        {/* 右欄：情境與三選一永續判別 */}
        <section className="lg:col-span-7 flex flex-col justify-between gap-2.5">
          <div className="bg-white rounded-3xl border-2 border-sky-200 shadow-sm px-5 py-3.5 space-y-2">
            <span className="inline-block text-xs font-black text-sky-900 bg-sky-100 px-3 py-0.5 rounded-full">
              {task.badgeLabel}
            </span>
            <p className="text-sm xl:text-base font-black text-slate-900 leading-relaxed">
              {task.excerpt}
            </p>
          </div>

          <div className="flex flex-col gap-2">
            {task.options.map((opt, idx) => {
              const isSelected = selectedId === opt.id;
              const isWrongMarked = wrongId === opt.id;
              const isCorrectShown = solved && opt.id === task.correctOptionId;

              return (
                <button
                  key={opt.id}
                  id={`btn-md-4b-l04-s4-opt-${idx}`}
                  data-testid={`md-4b-l04-s4-opt-${idx}`}
                  data-option-id={opt.id}
                  type="button"
                  disabled={solved}
                  onClick={() => handleSelect(opt.id)}
                  className={`touch-target pit-btn rounded-2xl border-2 px-4 py-2.5 flex items-center justify-between gap-3 text-left cursor-pointer transition-all ${
                    isCorrectShown
                      ? 'bg-emerald-50 border-emerald-600 shadow-[0_3px_0_#059669]'
                      : isWrongMarked
                        ? 'bg-amber-50 border-amber-500 shadow-[0_3px_0_#d97706]'
                        : isSelected
                          ? 'bg-teal-50 border-teal-700 shadow-[0_3px_0_#0f766e]'
                          : 'bg-white border-slate-300 hover:border-teal-500 shadow-[0_3px_0_#cbd5e1]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`w-8 h-8 rounded-xl text-sm font-black flex items-center justify-center shrink-0 ${
                        isCorrectShown
                          ? 'bg-emerald-600 text-white'
                          : isSelected
                            ? 'bg-teal-700 text-white'
                            : 'bg-slate-900 text-white'
                      }`}
                    >
                      {idx + 1}
                    </span>
                    <div className="min-w-0">
                      <div className="text-sm xl:text-base font-black text-slate-950 leading-snug">
                        {opt.label}
                      </div>
                      <div className="text-xs font-bold text-slate-600">{opt.detail}</div>
                    </div>
                  </div>
                  {isWrongMarked && (
                    <span className="text-xs font-black text-amber-900 bg-amber-200 px-2 py-0.5 rounded-full shrink-0">
                      再對照
                    </span>
                  )}
                  {isCorrectShown && (
                    <span className="text-xs font-black text-emerald-900 bg-emerald-200 px-2 py-0.5 rounded-full shrink-0">
                      永續滿分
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
