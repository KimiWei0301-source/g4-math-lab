import React, { useEffect, useId, useRef, useState } from 'react';
import { ArrowRight, Check, Play, Sparkles } from 'lucide-react';
import { MissionCard } from '../../../components/MissionCard';
import { RuleBanner } from '../../../components/RuleBanner';
import { StageLayout } from '../../../components/StageLayout';
import { useProgress } from '../../../storage/ProgressContext';
import type { StageProps } from '../../math-4a-unit09/stages/Stage1TankFiller';
import { MANDARIN_4B_L01_STAGES } from '../data/stages';
import {
  evaluateL01Stage3Answer,
  generateMandarin4bL01Stage3Round,
  L01_CONCRETE_POEM_STAGES,
  type L01PoemStageIndex,
  type L01Stage3Task,
} from '../mandarin4bL01Engine';

const TILE_PALETTE = {
  lime: { fill: '#dcfce7', stroke: '#4ade80', text: '#166534' },
  emerald: { fill: '#bbf7d0', stroke: '#16a34a', text: '#14532d' },
  green: { fill: '#d9f99d', stroke: '#65a30d', text: '#365314' },
  gold: { fill: '#fef08a', stroke: '#eab308', text: '#854d0e' },
  duck: { fill: '#fffbeb', stroke: '#f97316', text: '#9a3412' },
} as const;

/**
 * 互動 5×5 稻田圖像詩動畫台 SVG（零 <title> tooltip、defs ID 使用 useId）
 * - 純視覺呈現四階段 5×5 字陣（苗 ➔ 禾 ➔ 稻 ➔ 穗）與「鴨」字巡田移動及退場畫面
 * - 作答前絕不預先揭曉任何推論答案文字
 */
const ConcretePoemGridSvg: React.FC<{
  viewStage: L01PoemStageIndex;
  solved: boolean;
}> = ({ viewStage, solved }) => {
  const uid = useId().replace(/:/g, '');
  const skyGradId = `md-4b-l01-s3-sky-${uid}`;
  const fieldGradId = `md-4b-l01-s3-field-${uid}`;

  const stageData = L01_CONCRETE_POEM_STAGES[viewStage];
  const skyTop = viewStage === 3 ? '#fef3c7' : viewStage === 2 ? '#ecfccb' : '#e0f2fe';
  const skyBottom = viewStage === 3 ? '#fde68a' : '#dcfce7';
  const fieldTop = viewStage === 3 ? '#a16207' : viewStage === 2 ? '#4d7c0f' : '#15803d';
  const fieldBottom = viewStage === 3 ? '#713f12' : '#14532d';

  return (
    <svg
      data-testid="md-4b-l01-s3-poem-svg"
      data-view-stage={viewStage}
      viewBox="0 0 380 250"
      className="w-full h-[200px] xl:h-[236px] rounded-2xl border-2 border-emerald-300 bg-emerald-950"
      role="img"
      aria-label={`五乘五稻田圖像詩${stageData.buttonLabel}畫面`}
    >
      <defs>
        <linearGradient id={skyGradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={skyTop} />
          <stop offset="100%" stopColor={skyBottom} />
        </linearGradient>
        <linearGradient id={fieldGradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={fieldTop} />
          <stop offset="100%" stopColor={fieldBottom} />
        </linearGradient>
      </defs>

      {/* 天空與遠山背景 */}
      <rect x="0" y="0" width="380" height="44" fill={`url(#${skyGradId})`} />
      <circle cx="342" cy="20" r="12" fill={viewStage >= 2 ? '#f59e0b' : '#fde047'} opacity="0.9" />
      <path d="M0 44 Q75 20 155 40 T315 34 L380 44 Z" fill="#86efac" opacity="0.65" />

      {/* 水田 5x5 矩陣底座 */}
      <rect x="0" y="42" width="380" height="208" fill={`url(#${fieldGradId})`} />
      <rect
        x="48"
        y="48"
        width="284"
        height="194"
        rx="14"
        fill="#052e16"
        fillOpacity="0.45"
        stroke={solved ? '#fde047' : '#86efac'}
        strokeWidth={solved ? '3' : '2'}
      />

      {/* 5×5 圖像詩文字方陣 */}
      {stageData.grid.map((row, rIdx) =>
        row.map((ch, cIdx) => {
          const colorKey = stageData.tileColors[rIdx][cIdx];
          const pal = TILE_PALETTE[colorKey];
          const x = 58 + cIdx * 54;
          const y = 55 + rIdx * 37;
          const isDuck = ch === '鴨';

          return (
            <g key={`${rIdx}-${cIdx}`}>
              <rect
                x={x}
                y={y}
                width="46"
                height="31"
                rx="8"
                fill={pal.fill}
                stroke={pal.stroke}
                strokeWidth={isDuck ? '2.4' : '1.5'}
              />
              {isDuck && (
                <circle cx={x + 9} cy={y + 8} r="3" fill="#fb923c" />
              )}
              <text
                x={x + 23}
                y={y + 22}
                textAnchor="middle"
                fontSize={isDuck ? '18' : '17'}
                fontWeight="900"
                fill={pal.text}
              >
                {ch}
              </text>
            </g>
          );
        })
      )}

      {/* 田埂波紋裝飾 */}
      <path d="M12 108 Q26 102 38 108" stroke="#7dd3fc" strokeWidth="2" strokeLinecap="round" opacity="0.6" />
      <path d="M342 162 Q356 156 368 162" stroke="#7dd3fc" strokeWidth="2" strokeLinecap="round" opacity="0.6" />
    </svg>
  );
};

/**
 * 第 3 關｜互動 5×5 圖像詩動畫台
 * - 學生可點擊切換 4 階段 5×5 圖像詩動畫台，觀察稻子成長與鴨字巡田退場，再回答觀察與推論題
 * - 每輪抽 3 題（題庫 8 題），作答前零文字劇透、首錯不洩答
 */
export const Stage3ConcretePoem: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng: rngProp,
}) => {
  const stageMeta = MANDARIN_4B_L01_STAGES[2];
  const { markStageEnter, markMistake, markComplete } = useProgress();
  const rng = rngProp ?? Math.random;

  const [tasks, setTasks] = useState<L01Stage3Task[]>(() => generateMandarin4bL01Stage3Round(rng));
  const [stepIdx, setStepIdx] = useState(0);
  const [viewStage, setViewStage] = useState<L01PoemStageIndex>(() => tasks[0].initialViewStage);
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
    if (wrongId !== optId) {
      setWrongId(null);
    }
    setFeedback(null);
    setFeedbackTone('info');
  };

  const handleStepAnimation = () => {
    setViewStage((prev) => ((prev + 1) % 4) as L01PoemStageIndex);
  };

  const handleSubmit = () => {
    if (solved) return;
    const res = evaluateL01Stage3Answer(task, selectedId);
    if (res.passed) {
      setWrongId(null);
      setSolved(true);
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
      setViewStage(tasks[nextIdx].initialViewStage);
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
    const fresh = generateMandarin4bL01Stage3Round(rng);
    setTasks(fresh);
    setStepIdx(0);
    setViewStage(fresh[0].initialViewStage);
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
                歡迎登上互動{' '}
                <strong className="text-emerald-700">5×5 圖像詩動畫台</strong>！點擊左側的
                「階段一」到「階段四」按鈕，仔細觀察稻田文字、色彩與「鴨」字位置的演變。
              </p>
              <p className="text-sm text-slate-600">
                自己切換畫面觀察發現規律後，再從右側點選最貼切的解讀卡片按下「送出推論」！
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
              ? '圖像詩推論成功！按下右側按鈕前進下一題！'
              : selectedId
                ? '已選好解讀卡片，按下右側「送出推論」驗證！'
                : '可先切換左側四個階段觀察方陣，再從右側選出答案！'}
          </div>

          <div className="flex items-center gap-3">
            {!solved ? (
              <button
                id="btn-md-4b-l01-s3-submit"
                data-testid="md-4b-l01-s3-submit"
                type="button"
                onClick={handleSubmit}
                className="touch-target pit-btn px-6 py-3 rounded-2xl bg-emerald-700 hover:bg-emerald-600 text-white text-base xl:text-lg font-black flex items-center gap-2 cursor-pointer"
              >
                <Check className="w-5 h-5" />
                <span>送出推論</span>
              </button>
            ) : (
              <button
                id="btn-md-4b-l01-s3-next"
                data-testid="md-4b-l01-s3-next"
                type="button"
                onClick={handleNext}
                className="touch-target pit-btn px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white text-base xl:text-lg font-black flex items-center gap-2 cursor-pointer"
              >
                <span>{stepIdx === tasks.length - 1 ? '領取稻浪圖像詩人章' : '下一題'}</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            )}
          </div>
        </>
      }
    >
      <div
        data-testid="md-4b-l01-s3-root"
        data-view-stage={viewStage}
        className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-3.5 xl:gap-5 items-stretch"
      >
        {/* 左側：互動 5×5 圖像詩動畫台 */}
        <section className="lg:col-span-5 bg-white rounded-3xl border-2 border-emerald-300 shadow-sm p-3.5 xl:p-4 flex flex-col justify-between gap-2.5">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1.5 text-xs xl:text-sm font-black text-white bg-emerald-700 px-3 py-1 rounded-full">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{task.badgeLabel}</span>
            </span>
            <button
              id="btn-md-4b-l01-s3-step-anim"
              data-testid="md-4b-l01-s3-step-anim"
              type="button"
              onClick={handleStepAnimation}
              className="touch-target px-3 py-1.5 rounded-xl bg-amber-100 hover:bg-amber-200 border border-amber-400 text-amber-950 text-xs font-black inline-flex items-center gap-1 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" />
              <span>切換下一階段</span>
            </button>
          </div>

          <ConcretePoemGridSvg viewStage={viewStage} solved={solved} />

          <div className="grid grid-cols-4 gap-2">
            {L01_CONCRETE_POEM_STAGES.map((st) => {
              const active = viewStage === st.stageIndex;
              return (
                <button
                  key={st.stageIndex}
                  id={`btn-md-4b-l01-s3-stage-${st.stageIndex}`}
                  data-testid={`md-4b-l01-s3-stage-${st.stageIndex}`}
                  type="button"
                  onClick={() => setViewStage(st.stageIndex)}
                  className={`touch-target rounded-2xl border-2 px-2 py-2 text-xs xl:text-sm font-black cursor-pointer transition-all ${
                    active
                      ? 'bg-emerald-700 text-white border-emerald-800 shadow-[0_2px_0_#14532d]'
                      : 'bg-emerald-50 text-emerald-950 border-emerald-200 hover:border-emerald-500'
                  }`}
                >
                  {st.buttonLabel}
                </button>
              );
            })}
          </div>
        </section>

        {/* 右側：觀察提示 ＋ 三選一推論卡片 */}
        <section className="lg:col-span-7 flex flex-col justify-between gap-3">
          <div className="bg-white rounded-3xl border-2 border-emerald-300 shadow-sm px-5 py-3.5">
            <div className="text-xs font-black text-emerald-700 mb-1">圖像詩觀察任務</div>
            <div className="rounded-2xl bg-emerald-50/80 border border-emerald-200 px-4 py-2.5 text-base xl:text-lg font-black text-slate-900 leading-relaxed">
              {task.guideHintText}
            </div>
          </div>

          <div aria-label="圖像詩推論選項" className="flex flex-col gap-2.5">
            {task.options.map((opt, idx) => {
              const isSelected = selectedId === opt.id;
              const isWrongMarked = wrongId === opt.id;
              const isCorrectShown = solved && opt.id === task.correctOptionId;

              return (
                <button
                  key={opt.id}
                  id={`btn-md-4b-l01-s3-opt-${idx}`}
                  data-testid={`md-4b-l01-s3-opt-${idx}`}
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
                          ? 'bg-emerald-50 border-emerald-700 shadow-[0_3px_0_#15803d]'
                          : 'bg-white border-slate-300 hover:border-emerald-500 shadow-[0_3px_0_#cbd5e1]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`w-8 h-8 rounded-xl text-sm font-black flex items-center justify-center shrink-0 ${
                        isCorrectShown
                          ? 'bg-emerald-600 text-white'
                          : isSelected
                            ? 'bg-emerald-700 text-white'
                            : 'bg-slate-900 text-white'
                      }`}
                    >
                      {idx + 1}
                    </span>
                    <div className="min-w-0">
                      <div className="text-sm xl:text-lg font-black text-slate-950 leading-snug">
                        {opt.label}
                      </div>
                      <div className="text-xs xl:text-sm font-bold text-slate-600 leading-snug">
                        {opt.detail}
                      </div>
                    </div>
                  </div>
                  {isWrongMarked && (
                    <span className="text-xs font-black text-amber-900 bg-amber-200 px-2.5 py-0.5 rounded-full shrink-0">
                      再觀察
                    </span>
                  )}
                  {isCorrectShown && (
                    <span className="text-xs font-black text-emerald-900 bg-emerald-200 px-2.5 py-0.5 rounded-full shrink-0">
                      解讀精準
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
