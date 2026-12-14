import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, RotateCcw, Scissors, Sparkles } from 'lucide-react';
import { MissionCard } from '../../../components/MissionCard';
import { RuleBanner } from '../../../components/RuleBanner';
import { StageLayout } from '../../../components/StageLayout';
import { useProgress } from '../../../storage/ProgressContext';
import type { StageProps } from '../../math-4a-unit09/stages/Stage1TankFiller';
import { MANDARIN_L10_STAGES } from '../data/stages';
import {
  buildCondensedPreview,
  evaluateL10Stage3Click,
  evaluateL10Stage3Summary,
  generateL10Stage3Round,
  type L10Stage3Round,
} from '../mandarinL10Engine';

/**
 * 第 3 關｜長句縮寫剪刀手（4 步單屏互動）
 * - Step 0 & 1：互動剪刀手（點選「原因」與「舉例」語意積木收起，即時預覽縮寫後的核心重點句）
 * - Step 2 & 3：精準縮寫句三選一（保留主旨、不曲解原意、沒有多餘舉例）
 * - 嚴格零中文 TTS、零紅叉、零 SVG <title> tooltip
 */
export const Stage3SentenceCondenser: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng: rngProp,
}) => {
  const stageMeta = MANDARIN_L10_STAGES[2];
  const { markStageEnter, markMistake, markComplete } = useProgress();
  const rng = rngProp ?? Math.random;

  const [round, setRound] = useState<L10Stage3Round>(() => generateL10Stage3Round(rng));
  const seenSignaturesRef = useRef<Set<string>>(new Set([round.signature]));

  const [stepIdx, setStepIdx] = useState<0 | 1 | 2 | 3>(0);
  const [showMission, setShowMission] = useState(true);
  const [showRule, setShowRule] = useState(false);

  // Step 0 & 1: 被孩子點選剪掉的片段 ID
  const [clippedIds, setClippedIds] = useState<string[]>([]);
  const [flaggedSegId, setFlaggedSegId] = useState<string | null>(null);

  // Step 2 & 3: 縮寫句三選一
  const [selectedSumId, setSelectedSumId] = useState<string | null>(null);
  const [wrongSumId, setWrongSumId] = useState<string | null>(null);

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

  const isClickStep = stepIdx === 0 || stepIdx === 1;
  const activeClickTask = stepIdx === 0 ? round.clickTasks[0] : round.clickTasks[1];
  const activeSummaryTask = stepIdx === 2 ? round.summaryTasks[0] : round.summaryTasks[1];

  const resetStepState = () => {
    setClippedIds([]);
    setFlaggedSegId(null);
    setSelectedSumId(null);
    setWrongSumId(null);
    setSolved(false);
    setFeedback(null);
    setFeedbackTone('info');
  };

  const handleToggleSegment = (segId: string) => {
    if (solved) return;
    setClippedIds((prev) =>
      prev.includes(segId) ? prev.filter((id) => id !== segId) : [...prev, segId]
    );
    setFlaggedSegId(null);
    setFeedback(null);
    setFeedbackTone('info');
  };

  const handleClearClips = () => {
    if (solved) return;
    setClippedIds([]);
    setFlaggedSegId(null);
    setFeedback('已全部還原為原本長句，重新點選「原因」和「舉例」來剪掉吧！');
    setFeedbackTone('info');
  };

  const handleSelectSummary = (optId: string) => {
    if (solved) return;
    setSelectedSumId(optId);
    if (wrongSumId && wrongSumId !== optId) {
      setWrongSumId(null);
    }
    setFeedback(null);
    setFeedbackTone('info');
  };

  const handleSubmit = () => {
    if (solved) return;
    if (isClickStep) {
      const ev = evaluateL10Stage3Click(activeClickTask, clippedIds);
      if (ev.passed) {
        setFlaggedSegId(null);
        setSolved(true);
        setFeedback(ev.feedback);
        setFeedbackTone('success');
      } else {
        setFlaggedSegId(ev.flaggedSegmentId);
        if (ev.reasonKey !== 'empty') {
          markMistake(unit.id, stageMeta.id, `md_l10_s3_click_${activeClickTask.id}_${ev.reasonKey}`);
        }
        setFeedback(ev.feedback);
        setFeedbackTone('hint');
      }
      return;
    }

    const ev = evaluateL10Stage3Summary(activeSummaryTask, selectedSumId);
    if (ev.passed) {
      setWrongSumId(null);
      setSolved(true);
      setFeedback(ev.feedback);
      setFeedbackTone('success');
    } else {
      if (ev.reasonKey === 'wrong_option' && selectedSumId) {
        setWrongSumId(selectedSumId);
        markMistake(unit.id, stageMeta.id, `md_l10_s3_sum_${activeSummaryTask.id}_${selectedSumId}`);
      }
      setFeedback(ev.feedback);
      setFeedbackTone('hint');
    }
  };

  const handleNext = () => {
    if (stepIdx < 3) {
      const nextStep = (stepIdx + 1) as 0 | 1 | 2 | 3;
      setStepIdx(nextStep);
      resetStepState();
      if (nextStep === 2) {
        setShowMission(true);
      }
    } else {
      markComplete(unit.id, stageMeta.id);
      setShowRule(true);
    }
  };

  const handleReplayNewRound = () => {
    const fresh = generateL10Stage3Round(rng, seenSignaturesRef.current);
    seenSignaturesRef.current.add(fresh.signature);
    setRound(fresh);
    setStepIdx(0);
    resetStepState();
    setShowRule(false);
    setShowMission(false);
    markStageEnter(unit.id, stageMeta.id);
  };

  const stepChips = ['1. 剪刀縮句 A', '2. 剪刀縮句 B', '3. 精選重點 A', '4. 精選重點 B'] as const;
  const compactPrompt = isClickStep ? activeClickTask.prompt : activeSummaryTask.prompt;
  const liveCondensed = isClickStep ? buildCondensedPreview(activeClickTask, clippedIds) : '';

  return (
    <StageLayout
      unit={unit}
      stageNumber={stageMeta.stageNumber}
      stageTitle={stageMeta.title}
      stepIndex={stepIdx}
      totalSteps={4}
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
                    ? 'bg-sky-700 text-white border-sky-900'
                    : idx < stepIdx
                      ? 'bg-emerald-100 text-emerald-900 border-emerald-300'
                      : 'bg-slate-100 text-slate-500 border-slate-200'
                }`}
              >
                {label}
              </span>
            ))}
          </div>

          <div className="flex items-center gap-2.5">
            {isClickStep && !solved && (
              <button
                id="btn-md-l10-s3-clear"
                data-testid="md-l10-s3-clear"
                type="button"
                onClick={handleClearClips}
                className="pit-btn px-4 py-2.5 rounded-2xl bg-white hover:bg-slate-100 text-slate-700 border-2 border-slate-300 font-black text-sm xl:text-base flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>還原長句</span>
              </button>
            )}

            {!solved ? (
              <button
                id="btn-md-l10-s3-submit"
                data-testid="md-l10-s3-submit"
                type="button"
                onClick={handleSubmit}
                className="pit-btn px-6 py-3 rounded-2xl bg-sky-700 hover:bg-sky-600 text-white font-black text-base xl:text-lg shadow-[0_4px_0_#0369a1] flex items-center gap-2 cursor-pointer"
              >
                {isClickStep ? <Scissors className="w-5 h-5" /> : <Check className="w-5 h-5" />}
                <span>{isClickStep ? '檢查縮寫重點' : '送出重點句'}</span>
              </button>
            ) : (
              <button
                id="btn-md-l10-s3-next"
                data-testid="md-l10-s3-next"
                type="button"
                onClick={handleNext}
                className="pit-btn px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-base xl:text-lg shadow-[0_4px_0_#047857] flex items-center gap-2 cursor-pointer"
              >
                <span>{stepIdx < 3 ? '前往下一步' : '完成剪刀手挑戰'}</span>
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
                isClickStep
                  ? '長句縮寫剪刀手：剪掉原因和舉例！'
                  : '說明文小編輯：選出最精準縮寫句！'
              }
              onStart={() => setShowMission(false)}
            >
              <p>
                {isClickStep
                  ? '讀說明文長句子時，先點選「因為…（原因）」和「例如…／像是…（舉例）」這兩類積木把它收起剪掉，下方就會立刻亮出精簡主幹句！'
                  : '閱讀完整的海洋說明句，從 3 個縮寫方案中選出「留住核心主旨、沒有多餘舉例、絕不曲解原意」的最佳縮寫句！'}
              </p>
              <p>小心別剪掉「主角」或「核心結論」，也別選把課文事實講反的選項喔！</p>
            </MissionCard>
          )}
          {showRule && (
            <RuleBanner
              stageTitle={stageMeta.title}
              ruleSummary={stageMeta.ruleSummary}
              badge={stageMeta.badge}
              hubLabel={unit.hubLabel}
              ruleHeading="剪刀手的一句話縮句心法"
              successTag="過關成功・刪掉原因舉例精準抓重點！"
              onReplayNewRound={handleReplayNewRound}
              onNextStage={onNextStage}
              onBackToHub={onBackToHub}
            />
          )}
        </>
      }
    >
      <div
        data-testid="md-l10-s3-root"
        className="w-full max-w-[1080px] mx-auto flex flex-col gap-3 xl:gap-4"
      >
        {isClickStep ? (
          <>
            {/* 互動語意積木板（點選即剪除／再點即還原） */}
            <section
              data-testid="md-l10-s3-click-board"
              className="bg-white rounded-3xl border-2 border-sky-300 shadow-sm px-5 xl:px-6 py-4 space-y-3"
            >
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="inline-flex items-center gap-1.5 text-xs xl:text-sm font-black bg-sky-700 text-white px-3 py-1 rounded-full">
                  <Scissors className="w-3.5 h-3.5" />
                  <span>{activeClickTask.badgeLabel}</span>
                </span>
                <span className="text-xs font-black text-sky-900 bg-sky-50 border border-sky-200 px-3 py-0.5 rounded-full">
                  已剪掉 {clippedIds.length} 個片段（再點一下即可還原）
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 xl:gap-3">
                {activeClickTask.segments.map((seg, idx) => {
                  const isClipped = clippedIds.includes(seg.id);
                  const isFlagged = flaggedSegId === seg.id && !solved;
                  const isCore = seg.role === 'core';

                  return (
                    <button
                      key={seg.id}
                      id={`btn-md-l10-s3-seg-${seg.id}`}
                      data-testid={`md-l10-s3-seg-${seg.id}`}
                      data-role={seg.role}
                      data-clipped={isClipped ? 'true' : 'false'}
                      data-flagged={isFlagged ? 'true' : 'false'}
                      type="button"
                      aria-pressed={isClipped}
                      disabled={solved}
                      onClick={() => handleToggleSegment(seg.id)}
                      className={`pit-btn min-h-[76px] xl:min-h-[88px] rounded-2xl border-2 px-4 py-3 text-left flex flex-col justify-between gap-1.5 transition-all cursor-pointer ${
                        solved
                          ? isCore
                            ? 'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-200'
                            : 'bg-slate-100 border-dashed border-slate-300 opacity-75'
                          : isFlagged
                            ? 'bg-amber-50 border-amber-500 ring-2 ring-amber-300 shadow-[0_3px_0_#d97706]'
                            : isClipped
                              ? 'bg-sky-50/90 border-dashed border-sky-500 shadow-[0_2px_0_#0284c7]'
                              : 'bg-white border-slate-300 hover:border-sky-500 hover:bg-sky-50/40 shadow-[0_3px_0_#cbd5e1]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`text-[11px] xl:text-xs font-black px-2.5 py-0.5 rounded-full ${
                            solved
                              ? isCore
                                ? 'bg-emerald-600 text-white'
                                : 'bg-slate-500 text-white'
                              : isClipped
                                ? 'bg-sky-700 text-white'
                                : 'bg-slate-800 text-white'
                          }`}
                        >
                          片段 {idx + 1}
                          {solved ? `・${seg.roleLabel}` : ''}
                        </span>
                        <span
                          className={`text-[11px] xl:text-xs font-black px-2 py-0.5 rounded-full ${
                            isFlagged
                              ? 'bg-amber-200 text-amber-950'
                              : isClipped
                                ? 'bg-sky-200 text-sky-950'
                                : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {isFlagged ? '別剪重點喔' : isClipped ? '✂️ 已剪除' : '保留中'}
                        </span>
                      </div>

                      <div
                        className={`text-sm lg:text-base xl:text-lg font-black leading-snug ${
                          isClipped && !isFlagged ? 'line-through text-slate-400' : 'text-slate-900'
                        }`}
                      >
                        {seg.text}
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* 即時縮寫預覽燈箱 */}
            <section
              data-testid="md-l10-s3-live-preview"
              className={`rounded-3xl border-2 px-5 xl:px-6 py-3.5 xl:py-4 transition-colors ${
                solved
                  ? 'bg-emerald-50 border-emerald-400'
                  : 'bg-slate-900 text-white border-sky-400/80'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-1">
                <span
                  className={`text-xs xl:text-sm font-black flex items-center gap-1.5 ${
                    solved ? 'text-emerald-800' : 'text-sky-300'
                  }`}
                >
                  <Sparkles className="w-4 h-4" />
                  <span>{solved ? '完成！精煉核心重點句：' : '即時縮寫預覽（目前留下的句子）：'}</span>
                </span>
              </div>
              <p
                className={`text-base lg:text-lg xl:text-2xl font-black leading-relaxed ${
                  solved ? 'text-emerald-950' : 'text-white'
                }`}
              >
                {liveCondensed.trim().length > 0
                  ? liveCondensed
                  : '（目前所有片段都被剪掉了！留住主角與核心結論喔）'}
              </p>
            </section>
          </>
        ) : (
          /* Step 2 & 3：選出最精準的縮寫重點句 */
          <>
            <section className="bg-white rounded-3xl border-2 border-sky-300 shadow-sm px-5 xl:px-7 py-4 xl:py-5 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs xl:text-sm font-black bg-sky-700 text-white px-3 py-1 rounded-full">
                  <Scissors className="w-3.5 h-3.5" />
                  <span>{activeSummaryTask.badgeLabel}</span>
                </span>
                <span className="text-xs font-black text-sky-900 bg-sky-50 border border-sky-200 px-3 py-0.5 rounded-full">
                  檢核原則：保留主旨・不曲解原意・無多餘舉例
                </span>
              </div>
              <div className="rounded-2xl bg-sky-50/70 border border-sky-200 px-4 xl:px-5 py-3.5">
                <p className="text-base lg:text-lg xl:text-xl font-black text-slate-900 leading-relaxed">
                  {activeSummaryTask.originalSentence}
                </p>
              </div>
            </section>

            <section
              data-testid="md-l10-s3-summary-panel"
              aria-label="縮寫重點句選項"
              className="flex flex-col gap-2.5 xl:gap-3"
            >
              {activeSummaryTask.options.map((opt, idx) => {
                const isSelected = selectedSumId === opt.id;
                const isWrong = wrongSumId === opt.id && !solved;
                const isCorrectSolved = solved && opt.isCorrect;

                return (
                  <button
                    key={opt.id}
                    id={`btn-md-l10-s3-sum-${idx}`}
                    data-testid={`md-l10-s3-sum-${idx}`}
                    data-correct={opt.isCorrect ? 'true' : 'false'}
                    data-flagged={isWrong ? 'true' : 'false'}
                    type="button"
                    aria-pressed={isSelected}
                    disabled={solved}
                    onClick={() => handleSelectSummary(opt.id)}
                    className={`pit-btn min-h-[64px] xl:min-h-[76px] rounded-2xl border-2 px-4 xl:px-5 py-3 text-left flex items-center gap-3.5 transition-all cursor-pointer ${
                      isCorrectSolved
                        ? 'bg-emerald-50 border-emerald-500 shadow-[0_4px_0_#059669] ring-2 ring-emerald-300'
                        : isWrong
                          ? 'bg-amber-50 border-amber-500 shadow-[0_4px_0_#d97706] ring-2 ring-amber-300'
                          : isSelected
                            ? 'bg-sky-50 border-sky-600 shadow-[0_4px_0_#0369a1] ring-2 ring-sky-300'
                            : 'bg-white border-slate-300 hover:border-sky-500 hover:bg-sky-50/40 shadow-[0_4px_0_#cbd5e1]'
                    }`}
                  >
                    <span
                      className={`w-9 h-9 rounded-xl font-black text-base flex items-center justify-center shrink-0 ${
                        isCorrectSolved
                          ? 'bg-emerald-600 text-white'
                          : isSelected
                            ? 'bg-sky-700 text-white'
                            : 'bg-slate-800 text-white'
                      }`}
                    >
                      {idx + 1}
                    </span>
                    <div className="flex-1 text-sm lg:text-base xl:text-lg font-black text-slate-900 leading-snug">
                      {opt.text}
                    </div>
                    {isCorrectSolved && (
                      <span className="inline-flex items-center gap-1 text-xs font-black text-emerald-800 bg-emerald-100 px-2.5 py-1 rounded-full shrink-0">
                        <Sparkles className="w-3.5 h-3.5" />
                        精準縮寫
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
