import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  Flame,
  ShieldCheck,
  Sparkles,
  ThermometerSnowflake,
  Waves,
} from 'lucide-react';
import { MissionCard } from '../../../components/MissionCard';
import { RuleBanner } from '../../../components/RuleBanner';
import { StageLayout } from '../../../components/StageLayout';
import { useProgress } from '../../../storage/ProgressContext';
import type { StageProps } from '../../math-4a-unit09/stages/Stage1TankFiller';
import { MANDARIN_L10_STAGES } from '../data/stages';
import {
  evaluateL10Stage4Answer,
  generateL10Stage4Round,
  OCEAN_ACTIVITY_RULES,
  type CoralTempMode,
  type L10Stage4Round,
} from '../mandarinL10Engine';

/**
 * 第 4 關｜珊瑚白化實驗室＆護海行動隊（4 步單屏互動）
 * - Step 0 & 1：互動水溫珊瑚白化實驗 SVG（清涼正常海水 25°C ⇄ 海水長期過高 31°C）＋ 科學觀念辨析
 * - Step 2 & 3：四條「海洋活動規範」糾察隊（海邊浮潛與旅遊真實情境檢核）
 * - 嚴格零 SVG <title> tooltip、零紅叉、零中文 TTS、零巢狀 <button>
 */
export const Stage4CoralReefLab: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng: rngProp,
}) => {
  const stageMeta = MANDARIN_L10_STAGES[3];
  const { markStageEnter, markMistake, markComplete } = useProgress();
  const rng = rngProp ?? Math.random;

  const [round, setRound] = useState<L10Stage4Round>(() => generateL10Stage4Round(rng));
  const seenSignaturesRef = useRef<Set<string>>(new Set([round.signature]));

  const [stepIdx, setStepIdx] = useState<0 | 1 | 2 | 3>(0);
  const [showMission, setShowMission] = useState(true);
  const [showRule, setShowRule] = useState(false);

  const [tempMode, setTempMode] = useState<CoralTempMode>(
    () => round.scienceTasks[0].suggestedTemp ?? 'normal'
  );
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [wrongAttemptedId, setWrongAttemptedId] = useState<string | null>(null);
  const [solved, setSolved] = useState(false);
  const [feedback, setFeedback] = useState<React.ReactNode | null>(null);
  const [feedbackTone, setFeedbackTone] = useState<'info' | 'hint' | 'success'>('info');

  const enteredRef = useRef(false);
  useEffect(() => {
    if (!enteredRef.current) {
      enteredRef.current = true;
      markStageEnter(unit.id, stageMeta.id);
    }
  }, [markStageEnter, stageMeta.id, unit.id]);

  const isScienceStep = stepIdx === 0 || stepIdx === 1;
  const currentQ = isScienceStep
    ? stepIdx === 0
      ? round.scienceTasks[0]
      : round.scienceTasks[1]
    : stepIdx === 2
      ? round.ruleTasks[0]
      : round.ruleTasks[1];

  const resetStepState = (nextTemp?: CoralTempMode) => {
    if (nextTemp) setTempMode(nextTemp);
    setSelectedId(null);
    setWrongAttemptedId(null);
    setSolved(false);
    setFeedback(null);
    setFeedbackTone('info');
  };

  const handleSelectOption = (optionId: string) => {
    if (solved) return;
    setSelectedId(optionId);
    if (wrongAttemptedId && wrongAttemptedId !== optionId) {
      setWrongAttemptedId(null);
    }
    setFeedback(null);
    setFeedbackTone('info');
  };

  const handleSubmit = () => {
    if (solved) return;
    const ev = evaluateL10Stage4Answer(currentQ, selectedId);
    if (ev.passed) {
      setWrongAttemptedId(null);
      setSolved(true);
      setFeedback(ev.feedback);
      setFeedbackTone('success');
    } else {
      if (ev.reasonKey === 'wrong_option' && selectedId) {
        setWrongAttemptedId(selectedId);
        markMistake(unit.id, stageMeta.id, `md_l10_s4_${currentQ.id}_${selectedId}`);
      }
      setFeedback(ev.feedback);
      setFeedbackTone('hint');
    }
  };

  const handleNext = () => {
    if (stepIdx < 3) {
      const nextStep = (stepIdx + 1) as 0 | 1 | 2 | 3;
      const nextTemp =
        nextStep === 1 ? (round.scienceTasks[1].suggestedTemp ?? 'normal') : undefined;
      setStepIdx(nextStep);
      resetStepState(nextTemp);
      if (nextStep === 2) {
        setShowMission(true);
      }
    } else {
      markComplete(unit.id, stageMeta.id);
      setShowRule(true);
    }
  };

  const handleReplayNewRound = () => {
    const fresh = generateL10Stage4Round(rng, seenSignaturesRef.current);
    seenSignaturesRef.current.add(fresh.signature);
    setRound(fresh);
    setStepIdx(0);
    resetStepState(fresh.scienceTasks[0].suggestedTemp ?? 'normal');
    setShowRule(false);
    setShowMission(false);
    markStageEnter(unit.id, stageMeta.id);
  };

  const stepChips = ['1. 珊瑚實驗 A', '2. 珊瑚實驗 B', '3. 護海規範 A', '4. 護海規範 B'] as const;
  const isHot = tempMode === 'hot';

  return (
    <StageLayout
      unit={unit}
      stageNumber={stageMeta.stageNumber}
      stageTitle={stageMeta.title}
      stepIndex={stepIdx}
      totalSteps={4}
      compactPrompt={currentQ.prompt}
      feedbackMessage={feedback}
      feedbackTone={feedbackTone}
      onBackToHub={onBackToHub}
      onReopenMission={() => setShowMission(true)}
      bottomControls={
        <div className="w-full flex items-center justify-between gap-2 flex-wrap">
          <div className="hidden md:flex items-center gap-1.5">
            {stepChips.map((label, idx) => (
              <span
                key={label}
                className={`text-xs font-black px-2.5 py-1 rounded-full border whitespace-nowrap ${
                  idx === stepIdx
                    ? 'bg-emerald-700 text-white border-emerald-950'
                    : idx < stepIdx
                      ? 'bg-emerald-100 text-emerald-900 border-emerald-300'
                      : 'bg-slate-100 text-slate-500 border-slate-200'
                }`}
              >
                {label}
              </span>
            ))}
          </div>

          <div className="flex items-center gap-3">
            {!solved ? (
              <button
                id="btn-md-l10-s4-submit"
                data-testid="md-l10-s4-submit"
                type="button"
                onClick={handleSubmit}
                className="pit-btn px-6 py-3 rounded-2xl bg-emerald-700 hover:bg-emerald-600 text-white font-black text-base xl:text-lg shadow-[0_4px_0_#047857] flex items-center gap-2 cursor-pointer"
              >
                <Check className="w-5 h-5" />
                <span>{isScienceStep ? '送出實驗結論' : '送出規範檢核'}</span>
              </button>
            ) : (
              <button
                id="btn-md-l10-s4-next"
                data-testid="md-l10-s4-next"
                type="button"
                onClick={handleNext}
                className="pit-btn px-6 py-3 rounded-2xl bg-cyan-700 hover:bg-cyan-600 text-white font-black text-base xl:text-lg shadow-[0_4px_0_#155e75] flex items-center gap-2 cursor-pointer"
              >
                <span>{stepIdx < 3 ? '前往下一步' : '完成護海實驗室'}</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>
      }
      overlay={
        <>
          {showMission && (
            <MissionCard
              stageLabel={`關卡 ${stageMeta.stageNumber}｜${stageMeta.title}`}
              stepCurrent={stepIdx + 1}
              stepTotal={4}
              title={
                isScienceStep
                  ? '珊瑚白化實驗室：動手切換水溫觀察！'
                  : '護海行動糾察隊：守護四條海洋規範！'
              }
              onStart={() => setShowMission(false)}
            >
              <p>
                {isScienceStep
                  ? '先點選「清涼正常海水」與「海水長期過高」切換實驗視窗，觀察彩藻共生與珊瑚白化的變化，再選出最正確的說明文科學真相！'
                  : '對照課本四條「海洋活動規範」（不傷害採集、不買養食用、不丟垃圾、用海洋友善防晒），判斷海邊戲水與旅遊時哪些行為正確、哪些違規！'}
              </p>
              <p>先觀察實驗現象或四條規範再判斷，答錯時會保留選擇並立刻給針對性提示。</p>
            </MissionCard>
          )}
          {showRule && (
            <RuleBanner
              stageTitle={stageMeta.title}
              ruleSummary={stageMeta.ruleSummary}
              badge={stageMeta.badge}
              hubLabel={unit.hubLabel}
              ruleHeading="珊瑚礁實驗室的護海守則"
              successTag="過關成功・看懂珊瑚白化與四條海洋規範！"
              onReplayNewRound={handleReplayNewRound}
              onNextStage={onNextStage}
              onBackToHub={onBackToHub}
            />
          )}
        </>
      }
    >
      <div
        data-testid="md-l10-s4-root"
        className="w-full max-w-[1080px] mx-auto flex flex-col gap-3 xl:gap-4"
      >
        {isScienceStep ? (
          <>
            {/* 互動水溫珊瑚白化實驗視窗 */}
            <section
              data-testid="md-l10-s4-lab-panel"
              className="bg-white rounded-3xl border-2 border-cyan-300 shadow-sm px-4 xl:px-6 py-3 xl:py-4 space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2 text-cyan-950 font-black text-sm xl:text-base">
                  <Waves className="w-4 h-4 xl:w-5 xl:h-5 text-cyan-700" />
                  <span>互動水溫實驗室（點右側按鈕切換海溫觀察珊瑚變化）</span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    id="btn-md-l10-s4-temp-normal"
                    data-testid="md-l10-s4-temp-normal"
                    type="button"
                    aria-pressed={!isHot}
                    onClick={() => setTempMode('normal')}
                    className={`touch-target px-3.5 py-2 rounded-xl border-2 font-black text-xs xl:text-sm flex items-center gap-1.5 cursor-pointer transition-all ${
                      !isHot
                        ? 'bg-cyan-700 text-white border-cyan-900 shadow-xs'
                        : 'bg-cyan-50 text-cyan-900 border-cyan-200 hover:bg-cyan-100'
                    }`}
                  >
                    <ThermometerSnowflake className="w-4 h-4" />
                    <span>正常清涼海水 25°C</span>
                  </button>
                  <button
                    id="btn-md-l10-s4-temp-hot"
                    data-testid="md-l10-s4-temp-hot"
                    type="button"
                    aria-pressed={isHot}
                    onClick={() => setTempMode('hot')}
                    className={`touch-target px-3.5 py-2 rounded-xl border-2 font-black text-xs xl:text-sm flex items-center gap-1.5 cursor-pointer transition-all ${
                      isHot
                        ? 'bg-amber-600 text-white border-amber-900 shadow-xs'
                        : 'bg-amber-50 text-amber-900 border-amber-200 hover:bg-amber-100'
                    }`}
                  >
                    <Flame className="w-4 h-4" />
                    <span>海水長期過高 31°C</span>
                  </button>
                </div>
              </div>

              {/* 零 <title> tooltip 互動珊瑚白化 SVG */}
              <svg
                data-testid="md-l10-s4-reef-svg"
                data-temp-mode={tempMode}
                viewBox="0 0 820 132"
                aria-hidden="true"
                className="w-full h-[112px] xl:h-[132px] block rounded-2xl border border-slate-200"
              >
                <defs>
                  <linearGradient id="l10-sea-normal" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#E0F7FA" />
                    <stop offset="100%" stopColor="#BAE6FD" />
                  </linearGradient>
                  <linearGradient id="l10-sea-hot" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#FEF3C7" />
                    <stop offset="100%" stopColor="#FDE68A" />
                  </linearGradient>
                </defs>

                {/* 海水背景 */}
                <rect
                  x="0"
                  y="0"
                  width="820"
                  height="132"
                  rx="14"
                  fill={isHot ? 'url(#l10-sea-hot)' : 'url(#l10-sea-normal)'}
                />
                {/* 海底礁石底層 */}
                <path
                  d="M0 112 Q180 98 380 108 T820 104 L820 132 L0 132 Z"
                  fill={isHot ? '#CBD5E1' : '#7DD3FC'}
                  opacity="0.7"
                />

                {/* 左側水溫儀表柱 */}
                <rect
                  x="22"
                  y="14"
                  width="126"
                  height="104"
                  rx="12"
                  fill="#FFFFFF"
                  stroke={isHot ? '#D97706' : '#0284C7'}
                  strokeWidth="2.2"
                />
                <rect x="42" y="28" width="14" height="58" rx="7" fill="#E2E8F0" />
                <rect
                  x="44"
                  y={isHot ? '32' : '54'}
                  width="10"
                  height={isHot ? '52' : '30'}
                  rx="5"
                  fill={isHot ? '#EA580C' : '#0284C7'}
                />
                <circle cx="49" cy="92" r="11" fill={isHot ? '#EA580C' : '#0284C7'} />
                <text
                  x="100"
                  y="54"
                  textAnchor="middle"
                  fontSize="18"
                  fontWeight="900"
                  fill={isHot ? '#9A3412' : '#0C4A6E'}
                >
                  {isHot ? '31°C' : '25°C'}
                </text>
                <text
                  x="100"
                  y="74"
                  textAnchor="middle"
                  fontSize="11.5"
                  fontWeight="800"
                  fill={isHot ? '#B45309' : '#0369A1'}
                >
                  {isHot ? '水溫長期過高' : '清涼正常海水'}
                </text>
                <text
                  x="100"
                  y="96"
                  textAnchor="middle"
                  fontSize="10.5"
                  fontWeight="800"
                  fill="#475569"
                >
                  {isHot ? '海藻被迫離開' : '彩藻安心共生'}
                </text>

                {/* 中央珊瑚群（正常彩色 vs. 白化慘白骨骼） */}
                {/* 左枝狀珊瑚 */}
                <path
                  d="M240 112 V56 M240 84 L212 62 M240 76 L266 52 M240 60 L226 38 M266 52 L280 38"
                  stroke={isHot ? '#F8FAFC' : '#F43F5E'}
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {isHot && (
                  <path
                    d="M240 112 V56 M240 84 L212 62 M240 76 L266 52 M240 60 L226 38"
                    stroke="#94A3B8"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeDasharray="4 4"
                    fill="none"
                  />
                )}

                {/* 中圓腦狀珊瑚 */}
                <ellipse
                  cx="355"
                  cy="94"
                  rx="48"
                  ry="26"
                  fill={isHot ? '#F8FAFC' : '#F59E0B'}
                  stroke={isHot ? '#94A3B8' : '#B45309'}
                  strokeWidth="2.5"
                />
                <path
                  d="M324 92 Q340 80 355 92 T386 92"
                  stroke={isHot ? '#CBD5E1' : '#FEF3C7'}
                  strokeWidth="3"
                  fill="none"
                  strokeLinecap="round"
                />

                {/* 右扇形綠藍珊瑚 */}
                <path
                  d="M465 112 V52 M465 88 L438 66 M465 82 L494 60 M465 66 L448 44 M465 62 L486 40"
                  stroke={isHot ? '#F8FAFC' : '#10B981'}
                  strokeWidth="9.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {isHot && (
                  <path
                    d="M465 112 V52 M465 88 L438 66 M465 82 L494 60"
                    stroke="#94A3B8"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeDasharray="4 4"
                    fill="none"
                  />
                )}

                {/* 體內共生海藻微點（健康時緊貼珊瑚，過熱時往水面漂散離開） */}
                {!isHot ? (
                  <g>
                    <circle cx="222" cy="54" r="4" fill="#FDE047" />
                    <circle cx="256" cy="58" r="4" fill="#38BDF8" />
                    <circle cx="342" cy="84" r="4" fill="#34D399" />
                    <circle cx="370" cy="88" r="4" fill="#FB7185" />
                    <circle cx="452" cy="58" r="4" fill="#FDE047" />
                    <circle cx="486" cy="52" r="4" fill="#38BDF8" />
                    {/* 悠游小魚與海星 */}
                    <ellipse cx="305" cy="40" rx="14" ry="8" fill="#F97316" />
                    <polygon points="318,40 328,33 328,47" fill="#FB923C" />
                    <circle cx="299" cy="38" r="2" fill="#0F172A" />
                    <ellipse cx="408" cy="36" rx="12" ry="7" fill="#0284C7" />
                    <polygon points="397,36 388,30 388,42" fill="#38BDF8" />
                    <circle cx="414" cy="35" r="1.8" fill="#0F172A" />
                  </g>
                ) : (
                  <g opacity="0.85">
                    <circle cx="232" cy="24" r="3.5" fill="#94A3B8" />
                    <circle cx="292" cy="18" r="3.5" fill="#94A3B8" />
                    <circle cx="364" cy="22" r="3.5" fill="#94A3B8" />
                    <circle cx="448" cy="18" r="3.5" fill="#94A3B8" />
                    <text
                      x="355"
                      y="32"
                      textAnchor="middle"
                      fontSize="11.5"
                      fontWeight="900"
                      fill="#9A3412"
                    >
                      ↑ 共生海藻離開珊瑚蟲，魚群失去藏身處
                    </text>
                  </g>
                )}

                {/* 右側即時狀態卡 */}
                <rect
                  x="546"
                  y="16"
                  width="252"
                  height="100"
                  rx="14"
                  fill="#FFFFFF"
                  stroke={isHot ? '#EA580C' : '#059669'}
                  strokeWidth="2.4"
                />
                <rect
                  x="560"
                  y="27"
                  width="126"
                  height="22"
                  rx="11"
                  fill={isHot ? '#EA580C' : '#059669'}
                />
                <text
                  x="623"
                  y="42"
                  textAnchor="middle"
                  fontSize="11.5"
                  fontWeight="900"
                  fill="#FFFFFF"
                >
                  {isHot ? '珊瑚白化警訊' : '健康彩藻共生'}
                </text>
                <text
                  x="562"
                  y="70"
                  fontSize="12.5"
                  fontWeight="900"
                  fill="#0F172A"
                >
                  {isHot ? '失去體內海藻 ➔ 整片褪成白色' : '珊瑚蟲＋海藻 ➔ 紅黃綠藍色彩'}
                </text>
                <text
                  x="562"
                  y="92"
                  fontSize="11.5"
                  fontWeight="700"
                  fill="#475569"
                >
                  {isHot ? '若高溫未改善，珊瑚會漸漸死去！' : '提供縫隙與食物，孕育百萬種生物！'}
                </text>
              </svg>

              <div className="rounded-2xl bg-cyan-50/75 border border-cyan-200 px-4 py-2.5 flex items-center gap-2.5">
                <span className="text-xs font-black bg-cyan-700 text-white px-2.5 py-0.5 rounded-full shrink-0">
                  {currentQ.badgeLabel}
                </span>
                <p className="text-sm lg:text-base xl:text-lg font-black text-slate-900">
                  {currentQ.scenario}
                </p>
              </div>
            </section>

            {/* 三選一科學結論卡 */}
            <section aria-label="科學觀念選項" className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {currentQ.options.map((opt, idx) => {
                const isSelected = selectedId === opt.id;
                const isWrong = wrongAttemptedId === opt.id && !solved;
                const isCorrectSolved = solved && opt.isCorrect;

                return (
                  <button
                    key={opt.id}
                    id={`btn-md-l10-s4-opt-${idx}`}
                    data-testid={`md-l10-s4-opt-${idx}`}
                    data-correct={opt.isCorrect ? 'true' : 'false'}
                    data-flagged={isWrong ? 'true' : 'false'}
                    type="button"
                    aria-pressed={isSelected}
                    disabled={solved}
                    onClick={() => handleSelectOption(opt.id)}
                    className={`pit-btn min-h-[104px] xl:min-h-[124px] rounded-2xl border-2 px-4 py-3 text-left flex flex-col justify-between gap-1.5 transition-all cursor-pointer ${
                      isCorrectSolved
                        ? 'bg-emerald-50 border-emerald-500 shadow-[0_4px_0_#059669] ring-2 ring-emerald-300'
                        : isWrong
                          ? 'bg-amber-50 border-amber-500 shadow-[0_4px_0_#d97706] ring-2 ring-amber-300'
                          : isSelected
                            ? 'bg-cyan-50 border-cyan-600 shadow-[0_4px_0_#0e7490] ring-2 ring-cyan-300'
                            : 'bg-white border-slate-300 hover:border-cyan-500 hover:bg-cyan-50/40 shadow-[0_4px_0_#cbd5e1]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`w-7 h-7 rounded-lg font-black text-xs flex items-center justify-center ${
                          isCorrectSolved
                            ? 'bg-emerald-600 text-white'
                            : isSelected
                              ? 'bg-cyan-700 text-white'
                              : 'bg-slate-800 text-white'
                        }`}
                      >
                        {idx + 1}
                      </span>
                      {isCorrectSolved && (
                        <span className="inline-flex items-center gap-1 text-xs font-black text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full">
                          <Sparkles className="w-3 h-3" />
                          真相
                        </span>
                      )}
                      {isWrong && (
                        <span className="text-xs font-black text-amber-900 bg-amber-200/80 px-2 py-0.5 rounded-full">
                          再看線索
                        </span>
                      )}
                    </div>
                    <div className="text-sm xl:text-base font-black text-slate-950 leading-snug">
                      {opt.label}
                    </div>
                    <div className="text-xs xl:text-sm font-bold text-slate-600 leading-snug">
                      {opt.detail}
                    </div>
                  </button>
                );
              })}
            </section>
          </>
        ) : (
          /* Step 2 & 3：四條「海洋活動規範」糾察隊 */
          <>
            <section
              data-testid="md-l10-s4-rules-panel"
              className="bg-white rounded-3xl border-2 border-emerald-300 shadow-sm px-5 xl:px-6 py-3.5 xl:py-4 space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="inline-flex items-center gap-1.5 text-xs xl:text-sm font-black bg-emerald-700 text-white px-3 py-1 rounded-full">
                  <ShieldCheck className="w-4 h-4" />
                  <span>{currentQ.badgeLabel}</span>
                </span>
                <span className="text-xs font-black text-emerald-900 bg-emerald-50 border border-emerald-200 px-3 py-0.5 rounded-full">
                  對照課本四條「海洋活動規範」
                </span>
              </div>

              {/* 四條規範常駐對照膠囊列 */}
              <div
                data-testid="md-l10-s4-rules-strip"
                className="grid grid-cols-2 lg:grid-cols-4 gap-2"
              >
                {OCEAN_ACTIVITY_RULES.map((rule) => (
                  <div
                    key={rule.num}
                    className="rounded-xl bg-emerald-50/80 border border-emerald-200 px-3 py-2 flex items-center gap-2"
                  >
                    <span className="w-6 h-6 rounded-full bg-emerald-700 text-white text-xs font-black flex items-center justify-center shrink-0">
                      {rule.num}
                    </span>
                    <span className="text-xs xl:text-sm font-black text-emerald-950 leading-snug">
                      {rule.short}
                    </span>
                  </div>
                ))}
              </div>

              <div className="rounded-2xl bg-slate-50 border border-slate-200 px-4 py-3">
                <p className="text-base lg:text-lg xl:text-xl font-black text-slate-900 leading-relaxed">
                  {currentQ.scenario}
                </p>
              </div>
            </section>

            <section aria-label="護海行為檢核選項" className="flex flex-col gap-2.5 xl:gap-3">
              {currentQ.options.map((opt, idx) => {
                const isSelected = selectedId === opt.id;
                const isWrong = wrongAttemptedId === opt.id && !solved;
                const isCorrectSolved = solved && opt.isCorrect;

                return (
                  <button
                    key={opt.id}
                    id={`btn-md-l10-s4-opt-${idx}`}
                    data-testid={`md-l10-s4-opt-${idx}`}
                    data-correct={opt.isCorrect ? 'true' : 'false'}
                    data-flagged={isWrong ? 'true' : 'false'}
                    type="button"
                    aria-pressed={isSelected}
                    disabled={solved}
                    onClick={() => handleSelectOption(opt.id)}
                    className={`pit-btn min-h-[62px] xl:min-h-[74px] rounded-2xl border-2 px-4 xl:px-5 py-2.5 text-left flex items-center gap-3.5 transition-all cursor-pointer ${
                      isCorrectSolved
                        ? 'bg-emerald-50 border-emerald-500 shadow-[0_4px_0_#059669] ring-2 ring-emerald-300'
                        : isWrong
                          ? 'bg-amber-50 border-amber-500 shadow-[0_4px_0_#d97706] ring-2 ring-amber-300'
                          : isSelected
                            ? 'bg-emerald-50/80 border-emerald-600 shadow-[0_4px_0_#047857] ring-2 ring-emerald-300'
                            : 'bg-white border-slate-300 hover:border-emerald-500 hover:bg-emerald-50/35 shadow-[0_4px_0_#cbd5e1]'
                    }`}
                  >
                    <span
                      className={`w-9 h-9 rounded-xl font-black text-base flex items-center justify-center shrink-0 ${
                        isCorrectSolved
                          ? 'bg-emerald-600 text-white'
                          : isSelected
                            ? 'bg-emerald-700 text-white'
                            : 'bg-slate-800 text-white'
                      }`}
                    >
                      {idx + 1}
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm lg:text-base xl:text-lg font-black text-slate-900 leading-snug">
                        {opt.label}
                      </div>
                      <div className="text-xs xl:text-sm font-bold text-slate-600 mt-0.5">
                        {opt.detail}
                      </div>
                    </div>
                    {isCorrectSolved && (
                      <span className="inline-flex items-center gap-1 text-xs font-black text-emerald-800 bg-emerald-100 px-2.5 py-1 rounded-full shrink-0">
                        <Sparkles className="w-3.5 h-3.5" />
                        通過檢核
                      </span>
                    )}
                    {isWrong && (
                      <span className="text-xs font-black text-amber-900 bg-amber-200/80 px-2.5 py-1 rounded-full shrink-0">
                        再看線索
                      </span>
                    )}
                  </button>
                );
              })}
            </section>
          </>
        )}
      </div>
    </StageLayout>
  );
};
