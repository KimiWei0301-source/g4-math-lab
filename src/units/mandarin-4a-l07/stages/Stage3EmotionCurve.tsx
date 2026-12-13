import React, { useEffect, useRef, useState } from 'react';
import {
  Activity,
  ArrowRight,
  Check,
  MessageSquareQuote,
  RotateCcw,
  Sparkles,
  Split,
} from 'lucide-react';
import { MissionCard } from '../../../components/MissionCard';
import { RuleBanner } from '../../../components/RuleBanner';
import { StageLayout } from '../../../components/StageLayout';
import { useProgress } from '../../../storage/ProgressContext';
import type { StageProps } from '../../math-4a-unit09/stages/Stage1TankFiller';
import { MANDARIN_L07_STAGES } from '../data/stages';
import {
  EMOTION_LEVEL_LABELS,
  evaluateStage3Contrast,
  evaluateStage3Curve,
  evaluateStage3Ellipsis,
  generateStage3Round,
  toggleTwoChipSelection,
  type EmotionLevel,
  type Stage3Round,
} from '../mandarinL07Engine';

const LEVEL_Y_MAP: Record<EmotionLevel, number> = {
  3: 28,
  2: 80,
  1: 132,
};

const NODE_X_COORDS = [110, 255, 400, 545, 690] as const;

/**
 * 第 3 關｜松鼠先生情緒曲線圖（3 步單屏互動）
 * - 任務 1：互動 SVG 松鼠先生情緒折線圖（點選 5 個故事時刻的心情高度，即時畫出起伏折線）
 * - 任務 2：映襯對比修辭（4 選 2 找強烈相反詞語）
 * - 任務 3：刪節號（……）對話語氣停頓判讀
 * - 嚴格零 SVG <title> tooltip、零紅叉、零中文 TTS
 */
export const Stage3EmotionCurve: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng: rngProp,
}) => {
  const stageMeta = MANDARIN_L07_STAGES[2];
  const { markStageEnter, markMistake, markComplete } = useProgress();
  const rng = rngProp ?? Math.random;

  const [round, setRound] = useState<Stage3Round>(() => generateStage3Round(rng));
  const seenSignaturesRef = useRef<Set<string>>(new Set([round.signature]));

  const [stepIdx, setStepIdx] = useState<0 | 1 | 2>(0);
  const [showMission, setShowMission] = useState(true);
  const [showRule, setShowRule] = useState(false);

  // Step 0: 情緒曲線 5 節點高度（初始皆未點選，讓孩子親自閱讀並描點）
  const [plottedLevels, setPlottedLevels] = useState<(EmotionLevel | null)[]>(() =>
    round.curveTask.nodes.map(() => null)
  );
  const [flaggedNodeIdx, setFlaggedNodeIdx] = useState<number | null>(null);
  const [focusedNodeIdx, setFocusedNodeIdx] = useState<number>(0);

  // Step 1: 映襯修辭 4 選 2
  const [selectedChips, setSelectedChips] = useState<string[]>([]);

  // Step 2: 刪節號語氣 3 選 1
  const [selectedEllipsisId, setSelectedEllipsisId] = useState<string | null>(null);
  const [wrongEllipsisId, setWrongEllipsisId] = useState<string | null>(null);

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

  const resetStepState = (nodeCount: number = round.curveTask.nodes.length) => {
    setPlottedLevels(Array.from({ length: nodeCount }, () => null));
    setFlaggedNodeIdx(null);
    setFocusedNodeIdx(0);
    setSelectedChips([]);
    setSelectedEllipsisId(null);
    setWrongEllipsisId(null);
    setSolved(false);
    setFeedback(null);
    setFeedbackTone('info');
  };

  const handlePlotLevel = (nodeIdx: number, level: EmotionLevel) => {
    if (solved) return;
    setFocusedNodeIdx(nodeIdx);
    setPlottedLevels((prev) => {
      const next = [...prev];
      next[nodeIdx] = level;
      return next;
    });
    if (flaggedNodeIdx === nodeIdx) {
      setFlaggedNodeIdx(null);
    }
    setFeedback(null);
    setFeedbackTone('info');
  };

  const handleToggleChip = (chipId: string) => {
    if (solved) return;
    setSelectedChips((prev) => toggleTwoChipSelection(prev, chipId));
    setFeedback(null);
    setFeedbackTone('info');
  };

  const handlePickEllipsis = (optId: string) => {
    if (solved) return;
    setSelectedEllipsisId(optId);
    if (wrongEllipsisId && wrongEllipsisId !== optId) {
      setWrongEllipsisId(null);
    }
    setFeedback(null);
    setFeedbackTone('info');
  };

  const handleSubmit = () => {
    if (solved) return;

    if (stepIdx === 0) {
      const ev = evaluateStage3Curve(round.curveTask, plottedLevels);
      if (ev.passed) {
        setFlaggedNodeIdx(null);
        setSolved(true);
        setFeedback(ev.feedback);
        setFeedbackTone('success');
      } else {
        setFlaggedNodeIdx(ev.firstWrongIndex);
        if (ev.firstWrongIndex !== null) {
          setFocusedNodeIdx(ev.firstWrongIndex);
        }
        if (ev.reasonKey === 'mismatch') {
          markMistake(unit.id, stageMeta.id, `md_l07_s3_curve_n${(ev.firstWrongIndex ?? 0) + 1}`);
        }
        setFeedback(ev.feedback);
        setFeedbackTone('hint');
      }
      return;
    }

    if (stepIdx === 1) {
      const ev = evaluateStage3Contrast(round.contrastTask, selectedChips);
      if (ev.passed) {
        setSolved(true);
        setFeedback(ev.feedback);
        setFeedbackTone('success');
      } else {
        if (ev.reasonKey !== 'incomplete') {
          markMistake(unit.id, stageMeta.id, `md_l07_s3_contrast_${ev.reasonKey}`);
        }
        setFeedback(ev.feedback);
        setFeedbackTone('hint');
      }
      return;
    }

    const ev = evaluateStage3Ellipsis(round.ellipsisTask, selectedEllipsisId);
    if (ev.passed) {
      setWrongEllipsisId(null);
      setSolved(true);
      setFeedback(ev.feedback);
      setFeedbackTone('success');
    } else {
      if (ev.reasonKey === 'wrong_option' && selectedEllipsisId) {
        setWrongEllipsisId(selectedEllipsisId);
        markMistake(unit.id, stageMeta.id, `md_l07_s3_ellipsis_${selectedEllipsisId}`);
      }
      setFeedback(ev.feedback);
      setFeedbackTone('hint');
    }
  };

  const handleNext = () => {
    if (stepIdx < 2) {
      setStepIdx((prev) => (prev + 1) as 0 | 1 | 2);
      resetStepState();
      setShowMission(true);
    } else {
      markComplete(unit.id, stageMeta.id);
      setShowRule(true);
    }
  };

  const handleReplayNewRound = () => {
    const fresh = generateStage3Round(rng, seenSignaturesRef.current);
    seenSignaturesRef.current.add(fresh.signature);
    setRound(fresh);
    setStepIdx(0);
    resetStepState(fresh.curveTask.nodes.length);
    setShowRule(false);
    setShowMission(false);
    markStageEnter(unit.id, stageMeta.id);
  };

  // 計算 SVG 連續折線線段（只要相鄰兩點皆有描點即連線）
  const segments: Array<{ x1: number; y1: number; x2: number; y2: number }> = [];
  for (let i = 0; i < round.curveTask.nodes.length - 1; i++) {
    const l1 = plottedLevels[i];
    const l2 = plottedLevels[i + 1];
    if (l1 != null && l2 != null) {
      segments.push({
        x1: NODE_X_COORDS[i],
        y1: LEVEL_Y_MAP[l1],
        x2: NODE_X_COORDS[i + 1],
        y2: LEVEL_Y_MAP[l2],
      });
    }
  }

  const plottedCount = plottedLevels.filter((v) => v !== null).length;
  const focusedNode = round.curveTask.nodes[focusedNodeIdx] ?? round.curveTask.nodes[0];

  const stepChips = ['1. 情緒折線圖', '2. 映襯對比', '3. 刪節號語氣'] as const;
  const missionTitle =
    stepIdx === 0
      ? round.curveTask.title
      : stepIdx === 1
        ? '修辭偵探：找出「映襯」強烈對比'
        : '標點語氣師：讀懂刪節號（……）';
  const compactPrompt =
    stepIdx === 0
      ? round.curveTask.storyPrompt
      : stepIdx === 1
        ? round.contrastTask.prompt
        : round.ellipsisTask.prompt;

  return (
    <StageLayout
      unit={unit}
      stageNumber={stageMeta.stageNumber}
      stageTitle={stageMeta.title}
      stepIndex={stepIdx}
      totalSteps={3}
      compactPrompt={compactPrompt}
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
                    ? 'bg-emerald-700 text-white border-emerald-900'
                    : idx < stepIdx
                      ? 'bg-emerald-100 text-emerald-900 border-emerald-300'
                      : 'bg-slate-100 text-slate-600 border-slate-300'
                }`}
              >
                {label}
              </span>
            ))}
          </div>

          <div className="flex items-center gap-2.5 ml-auto">
            {stepIdx === 0 && !solved && (
              <button
                id="btn-md-s3-clear-curve"
                data-testid="md-s3-clear-curve"
                type="button"
                onClick={() => {
                  setPlottedLevels(round.curveTask.nodes.map(() => null));
                  setFlaggedNodeIdx(null);
                  setFeedback(null);
                  setFeedbackTone('info');
                }}
                className="pit-btn px-4 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 border-2 border-slate-300 text-slate-800 font-black text-sm lg:text-base flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>重畫折線</span>
              </button>
            )}

            {!solved ? (
              <button
                id="btn-md-s3-submit"
                data-testid="md-s3-submit"
                type="button"
                onClick={handleSubmit}
                className="pit-btn px-6 py-3 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-lg shadow-[0_4px_0_#b45309] flex items-center gap-2 cursor-pointer"
              >
                <Check className="w-5 h-5 stroke-[3]" />
                <span>
                  {stepIdx === 0
                    ? '驗證情緒曲線'
                    : stepIdx === 1
                      ? '確認映襯對比'
                      : '送出語氣判讀'}
                </span>
              </button>
            ) : (
              <button
                id="btn-md-s3-next"
                data-testid="md-s3-next"
                type="button"
                onClick={handleNext}
                className="pit-btn px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-lg shadow-[0_4px_0_#065f46] flex items-center gap-2 cursor-pointer"
              >
                <span>{stepIdx < 2 ? '進入下一個閱讀策略' : '領取心情折線畫筆章！'}</span>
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
              stepTotal={3}
              title={missionTitle}
              onStart={() => setShowMission(false)}
            >
              <p>{compactPrompt}</p>
            </MissionCard>
          )}

          {showRule && (
            <RuleBanner
              stageTitle={stageMeta.title}
              ruleSummary={stageMeta.ruleSummary}
              badge={stageMeta.badge}
              hubLabel={unit.hubLabel}
              ruleHeading="閱讀策略的一句話祕訣"
              successTag="過關成功・看懂故事心情起伏！"
              onBackToHub={onBackToHub}
              onReplayNewRound={handleReplayNewRound}
              onNextStage={onNextStage}
            />
          )}
        </>
      }
    >
      <div
        data-testid="md-l07-s3-root"
        data-round-signature={round.signature}
        data-step={stepIdx}
        className="w-full max-w-5xl flex flex-col gap-2.5"
      >
        {/* 任務 A：互動 SVG 情緒曲線圖 */}
        {stepIdx === 0 && (
          <div
            data-testid="md-s3-curve-panel"
            data-expected-levels={JSON.stringify(
              round.curveTask.nodes.map((n) => n.expectedLevel)
            )}
            className="w-full bg-white rounded-3xl border-2 border-emerald-300 shadow-sm p-3 xl:p-4 flex flex-col gap-2"
          >
            {/* 頂部故事事件焦點條（隨點擊節點即時顯示完整 1 句劇情描述） */}
            <div className="rounded-2xl bg-emerald-50/90 border border-emerald-200 px-3.5 py-1.5 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <Activity className="w-4 h-4 text-emerald-700 shrink-0" />
                <span className="text-xs xl:text-sm font-black text-emerald-900 shrink-0">
                  {focusedNode.shortLabel}：
                </span>
                <span
                  data-testid="md-s3-focused-desc"
                  className="text-xs xl:text-base font-bold text-slate-800 truncate"
                >
                  {focusedNode.eventDesc}
                </span>
              </div>
              <span className="text-xs font-black bg-emerald-700 text-white px-2.5 py-0.5 rounded-full shrink-0 tabular-nums-mono">
                已描 {plottedCount} ∕ {round.curveTask.nodes.length} 點
              </span>
            </div>

            {/* 乾淨互動 SVG 情緒折線圖（嚴格零 <title> tooltip） */}
            <div className="w-full rounded-2xl bg-slate-50 border border-slate-200 px-2 py-1">
              <svg
                viewBox="0 0 760 170"
                className="w-full h-[142px] xl:h-[186px] block"
                role="img"
                aria-label="松鼠先生故事心情起伏折線圖"
                data-testid="md-s3-curve-svg"
              >
                {/* 水平情緒基準線：高興感動 / 平靜 / 低落 */}
                {([3, 2, 1] as const).map((lvl) => {
                  const y = LEVEL_Y_MAP[lvl];
                  return (
                    <g key={lvl}>
                      <line
                        x1="78"
                        y1={y}
                        x2="730"
                        y2={y}
                        stroke={lvl === 3 ? '#bbf7d0' : lvl === 2 ? '#e2e8f0' : '#fed7aa'}
                        strokeWidth="2"
                        strokeDasharray={lvl === 2 ? '6 6' : undefined}
                      />
                      <text
                        x="70"
                        y={y + 5}
                        textAnchor="end"
                        fill={lvl === 3 ? '#15803d' : lvl === 2 ? '#475569' : '#c2410c'}
                        fontSize="13"
                        fontWeight="800"
                      >
                        {EMOTION_LEVEL_LABELS[lvl]}
                      </text>
                    </g>
                  );
                })}

                {/* 縱向事件輔助線與底部短標籤 */}
                {round.curveTask.nodes.map((node, idx) => {
                  const cx = NODE_X_COORDS[idx];
                  const isFlagged = !solved && flaggedNodeIdx === idx;
                  return (
                    <g key={node.id}>
                      <line
                        x1={cx}
                        y1="16"
                        x2={cx}
                        y2="146"
                        stroke={isFlagged ? '#f59e0b' : '#cbd5e1'}
                        strokeWidth={isFlagged ? '2.5' : '1.5'}
                        strokeDasharray="4 4"
                      />
                      <text
                        x={cx}
                        y="164"
                        textAnchor="middle"
                        fill={isFlagged ? '#b45309' : '#334155'}
                        fontSize="13"
                        fontWeight="800"
                      >
                        {node.shortLabel}
                      </text>
                    </g>
                  );
                })}

                {/* 即時相連之情緒折線 */}
                {segments.map((seg, i) => (
                  <line
                    key={i}
                    data-testid={`md-s3-line-seg-${i}`}
                    x1={seg.x1}
                    y1={seg.y1}
                    x2={seg.x2}
                    y2={seg.y2}
                    stroke={solved ? '#16a34a' : '#d97706'}
                    strokeWidth="4.5"
                    strokeLinecap="round"
                  />
                ))}

                {/* 描點圓圈 */}
                {round.curveTask.nodes.map((node, idx) => {
                  const lvl = plottedLevels[idx];
                  if (lvl == null) return null;
                  const cx = NODE_X_COORDS[idx];
                  const cy = LEVEL_Y_MAP[lvl];
                  const isFlagged = !solved && flaggedNodeIdx === idx;
                  return (
                    <g key={`dot-${node.id}`} data-testid={`md-s3-dot-${idx}`} data-level={lvl}>
                      <circle
                        cx={cx}
                        cy={cy}
                        r="11"
                        fill={solved ? '#16a34a' : isFlagged ? '#f59e0b' : '#b45309'}
                        stroke="#ffffff"
                        strokeWidth="3"
                      />
                      <circle cx={cx} cy={cy} r="3.5" fill="#fef3c7" />
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* 5 欄觸控點選列（每欄 3 顆 >= 48×48px 按鈕，免拖曳防平板誤捲動） */}
            <div className="grid grid-cols-5 gap-2">
              {round.curveTask.nodes.map((node, idx) => {
                const chosen = plottedLevels[idx];
                const isFlagged = !solved && flaggedNodeIdx === idx;
                return (
                  <div
                    key={node.id}
                    data-testid={`md-s3-node-col-${idx}`}
                    data-flagged={isFlagged ? 'true' : 'false'}
                    className={`rounded-2xl border-2 p-1.5 xl:p-2 flex flex-col gap-1 transition-colors ${
                      solved
                        ? 'bg-emerald-50/75 border-emerald-400'
                        : isFlagged
                          ? 'bg-amber-50 border-amber-500 ring-2 ring-amber-200'
                          : focusedNodeIdx === idx
                            ? 'bg-slate-50 border-slate-400'
                            : 'bg-white border-slate-200'
                    }`}
                  >
                    <div className="text-[11px] xl:text-xs font-black text-slate-900 text-center truncate">
                      {node.shortLabel}
                    </div>
                    <p className="hidden xl:block text-[11px] font-bold text-slate-500 text-center line-clamp-2 min-h-[2.2em]">
                      {node.eventDesc}
                    </p>
                    <div className="flex flex-col gap-1">
                      {([3, 2, 1] as const).map((lvl) => {
                        const active = chosen === lvl;
                        return (
                          <button
                            key={lvl}
                            id={`btn-md-s3-n${idx}-l${lvl}`}
                            data-testid={`md-s3-n${idx}-l${lvl}`}
                            type="button"
                            disabled={solved}
                            aria-pressed={active}
                            onClick={() => handlePlotLevel(idx, lvl)}
                            className={`touch-target w-full min-h-[48px] px-1.5 py-1 rounded-xl border-2 text-xs xl:text-sm font-black cursor-pointer disabled:cursor-default transition-colors ${
                              active
                                ? lvl === 3
                                  ? 'bg-emerald-600 text-white border-emerald-800'
                                  : lvl === 2
                                    ? 'bg-sky-600 text-white border-sky-800'
                                    : 'bg-amber-700 text-white border-amber-900'
                                : 'bg-slate-50 hover:bg-amber-50 text-slate-800 border-slate-300'
                            }`}
                          >
                            {EMOTION_LEVEL_LABELS[lvl]}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 任務 B-1：映襯對比修辭偵探 */}
        {stepIdx === 1 && (
          <div
            data-testid="md-s3-contrast-panel"
            className="w-full bg-white rounded-3xl border-2 border-emerald-300 shadow-sm p-5 xl:p-6 space-y-4"
          >
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1.5 text-xs xl:text-sm font-black bg-emerald-700 text-white px-3 py-1 rounded-xl">
                <Split className="w-4 h-4 shrink-0" />
                <span>閱讀修辭：映襯（強烈對比）</span>
              </span>
              <span
                data-testid="md-s3-contrast-count"
                className="text-xs xl:text-sm font-black bg-slate-100 text-slate-700 px-3 py-1 rounded-full tabular-nums-mono"
              >
                已選 {selectedChips.length} ∕ 2 個對比詞
              </span>
            </div>

            <div className="rounded-2xl bg-amber-50/85 border-2 border-amber-200 px-5 py-4">
              <p className="reading-copy font-black text-slate-900">
                {round.contrastTask.sentence}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {round.contrastTask.chips.map((chip, idx) => {
                const isSelected = selectedChips.includes(chip.id);
                const isSolvedTarget = solved && chip.isContrastPair;
                return (
                  <button
                    key={chip.id}
                    id={`btn-md-s3-chip-${idx}`}
                    data-testid={`md-s3-chip-${idx}`}
                    data-contrast={chip.isContrastPair ? 'true' : 'false'}
                    data-selected={isSelected ? 'true' : 'false'}
                    type="button"
                    disabled={solved}
                    aria-pressed={isSelected}
                    onClick={() => handleToggleChip(chip.id)}
                    className={`pit-btn rounded-2xl border-2 px-5 py-4 flex items-center justify-between gap-2 text-lg xl:text-2xl font-black cursor-pointer disabled:cursor-default ${
                      isSolvedTarget
                        ? 'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-200 text-emerald-950'
                        : isSelected
                          ? 'bg-amber-100 border-amber-700 ring-2 ring-amber-300 text-slate-950'
                          : 'bg-slate-50 hover:bg-emerald-50/60 border-slate-300 text-slate-900'
                    }`}
                  >
                    <span>{chip.text}</span>
                    {isSolvedTarget ? (
                      <span className="inline-flex items-center gap-1 text-xs font-black bg-emerald-600 text-white px-2.5 py-1 rounded-full">
                        <Sparkles className="w-3.5 h-3.5" />
                        映襯對比
                      </span>
                    ) : isSelected ? (
                      <span className="inline-flex items-center gap-1 text-xs font-black bg-amber-700 text-white px-2.5 py-1 rounded-full">
                        <Check className="w-3 h-3 stroke-[3]" />
                        已選取
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* 任務 B-2：刪節號語氣停頓判讀 */}
        {stepIdx === 2 && (
          <div
            data-testid="md-s3-ellipsis-panel"
            className="w-full bg-white rounded-3xl border-2 border-amber-300 shadow-sm p-5 xl:p-6 space-y-4"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs xl:text-sm font-black bg-amber-700 text-white px-3 py-1 rounded-xl">
                <MessageSquareQuote className="w-4 h-4 shrink-0" />
                <span>標點語氣：刪節號（……）</span>
              </span>
              <span className="text-xs xl:text-sm font-bold text-slate-500">
                {round.ellipsisTask.speaker}
              </span>
            </div>

            <div className="rounded-2xl bg-amber-50/90 border-2 border-amber-200 px-5 py-4">
              <p className="reading-copy font-black text-slate-950">
                {round.ellipsisTask.dialogue}
              </p>
            </div>

            <div className="flex flex-col gap-2.5">
              {round.ellipsisTask.options.map((opt, idx) => {
                const isSelected = selectedEllipsisId === opt.id;
                const isWrongTry = !solved && wrongEllipsisId === opt.id;
                const isSolvedCorrect = solved && opt.isCorrect;

                return (
                  <button
                    key={opt.id}
                    id={`btn-md-s3-ellip-${idx}`}
                    data-testid={`md-s3-ellip-${idx}`}
                    data-correct={opt.isCorrect ? 'true' : 'false'}
                    data-selected={isSelected ? 'true' : 'false'}
                    type="button"
                    disabled={solved}
                    aria-pressed={isSelected}
                    onClick={() => handlePickEllipsis(opt.id)}
                    className={`pit-btn w-full rounded-2xl border-2 px-4 py-3.5 text-left flex items-center gap-3 cursor-pointer disabled:cursor-default ${
                      isSolvedCorrect
                        ? 'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-200 text-emerald-950'
                        : isWrongTry
                          ? 'bg-amber-50 border-amber-500 ring-2 ring-amber-300 text-slate-950'
                          : isSelected
                            ? 'bg-amber-100/80 border-amber-700 ring-2 ring-amber-300 text-slate-950'
                            : 'bg-slate-50 hover:bg-amber-50/50 border-slate-300 text-slate-900'
                    }`}
                  >
                    <span
                      className={`w-8 h-8 rounded-xl font-black text-sm flex items-center justify-center shrink-0 tabular-nums-mono ${
                        isSolvedCorrect
                          ? 'bg-emerald-600 text-white'
                          : isSelected
                            ? 'bg-amber-800 text-white'
                            : 'bg-slate-800 text-amber-300'
                      }`}
                    >
                      {idx + 1}
                    </span>
                    <span className="text-base xl:text-lg font-bold leading-snug flex-1">
                      {opt.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </StageLayout>
  );
};
