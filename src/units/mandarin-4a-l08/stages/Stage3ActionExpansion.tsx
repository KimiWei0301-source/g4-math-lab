import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  Clapperboard,
  Film,
  RotateCcw,
  Sparkles,
  Undo2,
} from 'lucide-react';
import { MissionCard } from '../../../components/MissionCard';
import { RuleBanner } from '../../../components/RuleBanner';
import { StageLayout } from '../../../components/StageLayout';
import { useProgress } from '../../../storage/ProgressContext';
import type { StageProps } from '../../math-4a-unit09/stages/Stage1TankFiller';
import { MANDARIN_L08_STAGES } from '../data/stages';
import {
  evaluateL08Stage3Expand,
  evaluateL08Stage3Sequence,
  generateL08Stage3Round,
  type L08Stage3Round,
} from '../mandarinL08Engine';

/**
 * 第 3 關｜慢動作「擴寫」導演室（3 步單屏互動）
 * - 任務 1 & 2（慢動作擴寫拼裝）：從 4 張鏡頭卡選出 3 張有效的「連續動作鏡頭卡」，避開 1 張離題雜訊卡，即時拼出一段生動擴寫段落
 * - 任務 3（連續動作排順序）：將打亂的 4 張動作分鏡卡排成合理連續順序（鏡頭 1 ➔ 2 ➔ 3 ➔ 4）
 * - 嚴格零中文 TTS、零紅叉、零巢狀 <button>、零 SVG <title> tooltip
 */
export const Stage3ActionExpansion: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng: rngProp,
}) => {
  const stageMeta = MANDARIN_L08_STAGES[2];
  const { markStageEnter, markMistake, markComplete } = useProgress();
  const rng = rngProp ?? Math.random;

  const [round, setRound] = useState<L08Stage3Round>(() => generateL08Stage3Round(rng));
  const seenSignaturesRef = useRef<Set<string>>(new Set([round.signature]));

  const [stepIdx, setStepIdx] = useState<0 | 1 | 2>(0);
  const [showMission, setShowMission] = useState(true);
  const [showRule, setShowRule] = useState(false);

  // Step 0 & 1: 擴寫鏡頭選擇
  const [selectedShotIds, setSelectedShotIds] = useState<string[]>([]);
  const [flaggedNoiseId, setFlaggedNoiseId] = useState<string | null>(null);

  // Step 2: 4 格連續動作分鏡排順序
  const [seqSlots, setSeqSlots] = useState<(string | null)[]>([null, null, null, null]);
  const [flaggedSlotIdx, setFlaggedSlotIdx] = useState<number | null>(null);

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

  const isExpandStep = stepIdx === 0 || stepIdx === 1;
  const activeExpandTask = stepIdx === 0 ? round.expandTasks[0] : round.expandTasks[1];
  const seqTask = round.sequenceTask;

  const resetStepState = () => {
    setSelectedShotIds([]);
    setFlaggedNoiseId(null);
    setSeqSlots([null, null, null, null]);
    setFlaggedSlotIdx(null);
    setSolved(false);
    setFeedback(null);
    setFeedbackTone('info');
  };

  const handleToggleShot = (shotId: string) => {
    if (solved) return;
    setSelectedShotIds((prev) =>
      prev.includes(shotId) ? prev.filter((id) => id !== shotId) : [...prev, shotId]
    );
    if (flaggedNoiseId === shotId) {
      setFlaggedNoiseId(null);
    }
    setFeedback(null);
    setFeedbackTone('info');
  };

  const handlePlaceSeqStep = (stepId: string) => {
    if (solved) return;
    if (seqSlots.includes(stepId)) return;
    const emptyIdx = seqSlots.findIndex((s) => s === null);
    if (emptyIdx === -1) return;
    setSeqSlots((prev) => {
      const next = [...prev];
      next[emptyIdx] = stepId;
      return next;
    });
    setFlaggedSlotIdx(null);
    setFeedback(null);
    setFeedbackTone('info');
  };

  const handleRemoveSeqSlot = (slotIdx: number) => {
    if (solved) return;
    if (seqSlots[slotIdx] === null) return;
    setSeqSlots((prev) => {
      const next = [...prev];
      next[slotIdx] = null;
      return next;
    });
    setFlaggedSlotIdx(null);
    setFeedback(null);
    setFeedbackTone('info');
  };

  const handleResetSeq = () => {
    if (solved) return;
    setSeqSlots([null, null, null, null]);
    setFlaggedSlotIdx(null);
    setFeedback(null);
    setFeedbackTone('info');
  };

  const handleSubmit = () => {
    if (solved) return;

    if (isExpandStep) {
      const ev = evaluateL08Stage3Expand(activeExpandTask, selectedShotIds);
      if (ev.passed) {
        setFlaggedNoiseId(null);
        setSolved(true);
        setFeedback(ev.feedback);
        setFeedbackTone('success');
        return;
      }
      if (ev.reasonKey === 'has_noise') {
        const pickedNoise = selectedShotIds
          .map((id) => activeExpandTask.shots.find((s) => s.id === id))
          .find((s) => s && !s.isValidAction);
        setFlaggedNoiseId(pickedNoise?.id ?? null);
        markMistake(unit.id, stageMeta.id, `md_l08_s3_exp_${activeExpandTask.id}`);
      }
      setFeedback(ev.feedback);
      setFeedbackTone('hint');
      return;
    }

    const ev = evaluateL08Stage3Sequence(seqTask, seqSlots);
    if (ev.passed) {
      setFlaggedSlotIdx(null);
      setSolved(true);
      setFeedback(ev.feedback);
      setFeedbackTone('success');
      return;
    }
    if (ev.reasonKey === 'wrong_order') {
      setFlaggedSlotIdx(ev.firstWrongIndex);
      markMistake(unit.id, stageMeta.id, `md_l08_s3_seq_${seqTask.id}_s${(ev.firstWrongIndex ?? 0) + 1}`);
    }
    setFeedback(ev.feedback);
    setFeedbackTone('hint');
  };

  const handleNext = () => {
    if (stepIdx < 2) {
      setStepIdx((prev) => (prev + 1) as 0 | 1 | 2);
      resetStepState();
      if (stepIdx === 1) {
        setShowMission(true);
      }
    } else {
      markComplete(unit.id, stageMeta.id);
      setShowRule(true);
    }
  };

  const handleReplayNewRound = () => {
    const fresh = generateL08Stage3Round(rng, seenSignaturesRef.current);
    seenSignaturesRef.current.add(fresh.signature);
    setRound(fresh);
    setStepIdx(0);
    resetStepState();
    setShowRule(false);
    setShowMission(false);
    markStageEnter(unit.id, stageMeta.id);
  };

  const stepChips = ['1. 擴寫拼裝 A', '2. 擴寫拼裝 B', '3. 連續動作排序'] as const;
  const compactPrompt = isExpandStep ? activeExpandTask.prompt : seqTask.prompt;
  const missionTitle = isExpandStep
    ? '慢動作擴寫拼裝：把一句話拍成小段落！'
    : seqTask.sceneTitle;

  // 即時串接已勾選的鏡頭卡預覽
  const previewText = solved
    ? activeExpandTask.assembledParagraph
    : selectedShotIds.length === 0
      ? '尚未點選鏡頭卡——點下方 3 張連續動作鏡頭，馬上變身生動小段落！'
      : selectedShotIds
          .map((id) => activeExpandTask.shots.find((s) => s.id === id)?.text)
          .filter(Boolean)
          .join('；') + '。';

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
                    ? 'bg-rose-700 text-white border-rose-900'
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
            {!isExpandStep && !solved && (
              <button
                id="btn-md-l08-s3-reset"
                data-testid="md-l08-s3-reset"
                type="button"
                onClick={handleResetSeq}
                className="pit-btn px-4 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 border-2 border-slate-300 text-slate-800 font-black text-sm lg:text-base flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>重排分鏡</span>
              </button>
            )}

            {!solved ? (
              <button
                id="btn-md-l08-s3-submit"
                data-testid="md-l08-s3-submit"
                type="button"
                onClick={handleSubmit}
                className="pit-btn px-6 py-3 rounded-2xl bg-rose-600 hover:bg-rose-500 text-white font-black text-lg shadow-[0_4px_0_#9f1239] flex items-center gap-2 cursor-pointer"
              >
                <Clapperboard className="w-5 h-5" />
                <span>{isExpandStep ? '開拍擴寫！' : '播放分鏡檢查！'}</span>
              </button>
            ) : (
              <button
                id="btn-md-l08-s3-next"
                data-testid="md-l08-s3-next"
                type="button"
                onClick={handleNext}
                className="pit-btn px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-lg shadow-[0_4px_0_#065f46] flex items-center gap-2 cursor-pointer"
              >
                <span>
                  {stepIdx === 0
                    ? '下一段擴寫鏡頭'
                    : stepIdx === 1
                      ? '進入連續動作排順序'
                      : '領取慢動作場記板章！'}
                </span>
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
              {isExpandStep ? (
                <p>
                  課文把「大姐姐借我雨傘」短短一句話，像電影慢動作一樣拆成「經過 ➔ 回頭看 ➔ 倒退回來 ➔ 打開背包遞紅傘」！請從 4 張鏡頭卡裡選出 <strong>3 張有效連續動作卡</strong>，避開 1 張離題雜訊卡。
                </p>
              ) : (
                <p>
                  現在換你當剪接師！點選下方 4 張打亂的動作分鏡卡，排成最合邏輯的「鏡頭 1 ➔ 2 ➔ 3 ➔ 4」連續動作順序。
                </p>
              )}
            </MissionCard>
          )}

          {showRule && (
            <RuleBanner
              stageTitle={stageMeta.title}
              ruleSummary={stageMeta.ruleSummary}
              badge={stageMeta.badge}
              hubLabel={unit.hubLabel}
              ruleHeading="小導演的慢動作擴寫祕訣"
              successTag="過關成功・學會由句成段的連續動作描寫！"
              onBackToHub={onBackToHub}
              onReplayNewRound={handleReplayNewRound}
              onNextStage={onNextStage}
            />
          )}
        </>
      }
    >
      <div
        data-testid="md-l08-s3-root"
        data-round-signature={round.signature}
        data-step-kind={isExpandStep ? 'expand_shots' : 'sequence_actions'}
        className="w-full max-w-5xl flex flex-col gap-2.5 xl:gap-3.5"
      >
        {/* 任務 A：慢動作擴寫拼裝 */}
        {isExpandStep && (
          <>
            <section className="bg-white rounded-3xl border-2 border-rose-300 shadow-sm px-4 py-3 xl:px-5 xl:py-4 space-y-2">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="inline-flex items-center gap-1 text-xs xl:text-sm font-black bg-slate-900 text-rose-300 px-3 py-1 rounded-xl shrink-0">
                    <Clapperboard className="w-4 h-4" />
                    <span>平淡原句</span>
                  </span>
                  <span className="text-base lg:text-lg xl:text-xl font-black text-slate-950 truncate">
                    「{activeExpandTask.plainSentence}」
                  </span>
                </div>

                <span className="text-xs xl:text-sm font-black bg-rose-100 text-rose-900 border border-rose-300 px-3 py-1 rounded-full tabular-nums-mono shrink-0">
                  已選鏡頭 {selectedShotIds.length} ∕ {activeExpandTask.requiredCount}
                </span>
              </div>

              {/* 即時拼裝段落預覽盒 */}
              <div
                data-testid="md-l08-s3-preview"
                className={`rounded-2xl border-2 px-4 py-2.5 xl:py-3 transition-colors ${
                  solved
                    ? 'bg-emerald-50 border-emerald-400 text-emerald-950'
                    : selectedShotIds.length > 0
                      ? 'bg-rose-50/70 border-rose-200 text-slate-900'
                      : 'bg-slate-50 border-dashed border-slate-300 text-slate-500'
                }`}
              >
                <div className="text-[11px] xl:text-xs font-black text-rose-700 mb-0.5 flex items-center gap-1">
                  <Film className="w-3.5 h-3.5" />
                  <span>{solved ? '擴寫完成小段落：' : '即時擴寫預覽：'}</span>
                </div>
                <p className="text-xs lg:text-sm xl:text-base font-bold leading-relaxed">
                  {previewText}
                </p>
              </div>
            </section>

            {/* 4 張可切換的鏡頭卡 */}
            <section
              aria-label="慢動作擴寫鏡頭選項"
              className="grid grid-cols-1 md:grid-cols-2 gap-2.5 xl:gap-3"
            >
              {activeExpandTask.shots.map((shot, idx) => {
                const isSelected = selectedShotIds.includes(shot.id);
                const isFlaggedNoise = !solved && flaggedNoiseId === shot.id;
                const isSolvedValid = solved && shot.isValidAction;

                return (
                  <button
                    key={shot.id}
                    id={`btn-md-l08-s3-shot-${idx}`}
                    data-testid={`md-l08-s3-shot-${idx}`}
                    data-shot-id={shot.id}
                    data-valid={shot.isValidAction ? 'true' : 'false'}
                    data-selected={isSelected ? 'true' : 'false'}
                    type="button"
                    disabled={solved}
                    aria-pressed={isSelected}
                    onClick={() => handleToggleShot(shot.id)}
                    className={`pit-btn rounded-2xl border-2 p-3.5 xl:p-4 text-left flex items-start gap-3 cursor-pointer disabled:cursor-default ${
                      isSolvedValid
                        ? 'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-200'
                        : isFlaggedNoise
                          ? 'bg-amber-50 border-amber-500 ring-2 ring-amber-300'
                          : isSelected
                            ? 'bg-rose-50 border-rose-700 ring-2 ring-rose-200 shadow-[0_3px_0_#be123c]'
                            : 'bg-white hover:bg-rose-50/45 border-slate-300 hover:border-rose-400 shadow-[0_3px_0_#cbd5e1]'
                    }`}
                  >
                    <span
                      className={`w-8 h-8 rounded-xl font-black text-sm flex items-center justify-center shrink-0 mt-0.5 ${
                        isSolvedValid
                          ? 'bg-emerald-600 text-white'
                          : isSelected
                            ? 'bg-rose-700 text-white'
                            : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {isSelected || isSolvedValid ? <Check className="w-4 h-4 stroke-[3]" /> : idx + 1}
                    </span>

                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-black bg-slate-900 text-amber-300 px-2.5 py-0.5 rounded-lg">
                          {shot.tag}
                        </span>
                        {isFlaggedNoise && (
                          <span className="text-xs font-black text-amber-900 bg-amber-200 px-2 py-0.5 rounded-full">
                            再確認是否離題
                          </span>
                        )}
                      </div>
                      <p className="text-sm lg:text-base font-bold text-slate-900 leading-snug">
                        {shot.text}
                      </p>
                    </div>
                  </button>
                );
              })}
            </section>
          </>
        )}

        {/* 任務 B：4 步連續動作分鏡排序 */}
        {!isExpandStep && (
          <div className="w-full bg-white rounded-3xl border-2 border-rose-300 p-3.5 xl:p-5 shadow-sm space-y-3">
            {/* 頂部導演板橫幅 */}
            <div className="rounded-2xl bg-slate-900 text-white px-4 py-2.5 border border-rose-500/70 flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2 min-w-0">
                <Film className="w-5 h-5 text-rose-400 shrink-0" />
                <span className="text-sm lg:text-base xl:text-lg font-black truncate">
                  {seqTask.sceneTitle}
                </span>
              </div>
              <span className="text-xs font-bold text-rose-200">
                點擊下方分鏡卡填入空位；點已排鏡頭可退回重選
              </span>
            </div>

            {/* 上方 4 格連續鏡頭軌道（鏡頭 1 ➔ 2 ➔ 3 ➔ 4） */}
            <div
              aria-label="連續動作鏡頭排序軌道"
              className="grid grid-cols-2 lg:grid-cols-4 gap-2 xl:gap-2.5"
            >
              {seqSlots.map((placedId, slotIdx) => {
                const placedStep = placedId
                  ? seqTask.shuffledSteps.find((s) => s.id === placedId)
                  : undefined;
                const isFlagged = !solved && flaggedSlotIdx === slotIdx;

                return (
                  <button
                    key={slotIdx}
                    id={`btn-md-l08-s3-slot-${slotIdx}`}
                    data-testid={`md-l08-s3-slot-${slotIdx}`}
                    data-placed-id={placedId ?? ''}
                    type="button"
                    disabled={solved || !placedStep}
                    onClick={() => handleRemoveSeqSlot(slotIdx)}
                    className={`touch-target min-h-[104px] xl:min-h-[118px] rounded-2xl border-2 p-3 text-left flex flex-col justify-between gap-1.5 transition-all ${
                      solved
                        ? 'bg-emerald-50 border-emerald-500 text-emerald-950'
                        : isFlagged
                          ? 'bg-amber-50 border-amber-500 ring-2 ring-amber-300 text-slate-950 cursor-pointer'
                          : placedStep
                            ? 'bg-rose-50 border-rose-600 text-slate-950 shadow-[0_3px_0_#be123c] cursor-pointer hover:bg-rose-100/70'
                            : 'bg-slate-50 border-dashed border-slate-300 text-slate-400 cursor-default'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1.5">
                      <span
                        className={`text-xs font-black px-2 py-0.5 rounded-lg ${
                          solved
                            ? 'bg-emerald-600 text-white'
                            : placedStep
                              ? 'bg-rose-700 text-white'
                              : 'bg-slate-200 text-slate-600'
                        }`}
                      >
                        鏡頭 {slotIdx + 1}
                      </span>
                      {placedStep && !solved && (
                        <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-slate-500">
                          <Undo2 className="w-3 h-3" />
                          <span>退回</span>
                        </span>
                      )}
                      {solved && <Sparkles className="w-4 h-4 text-emerald-600" />}
                    </div>

                    <p
                      className={`text-xs lg:text-sm font-bold leading-snug ${
                        placedStep ? 'text-slate-900' : 'text-slate-400'
                      }`}
                    >
                      {placedStep ? placedStep.text : '點下方分鏡卡放入'}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* 下方 4 張打亂待選分鏡卡 */}
            <div
              aria-label="待排序動作分鏡卡"
              className="grid grid-cols-1 md:grid-cols-2 gap-2 xl:gap-2.5"
            >
              {seqTask.shuffledSteps.map((step, idx) => {
                const isUsed = seqSlots.includes(step.id);

                return (
                  <button
                    key={step.id}
                    id={`btn-md-l08-s3-seq-card-${idx}`}
                    data-testid={`md-l08-s3-seq-card-${idx}`}
                    data-step-id={step.id}
                    data-used={isUsed ? 'true' : 'false'}
                    type="button"
                    disabled={solved || isUsed}
                    onClick={() => handlePlaceSeqStep(step.id)}
                    className={`pit-btn rounded-2xl border-2 px-3.5 py-2.5 xl:py-3 text-left flex items-center gap-3 transition-all ${
                      isUsed
                        ? 'bg-slate-100 border-slate-200 text-slate-400 opacity-55 cursor-default'
                        : 'bg-white hover:bg-rose-50 border-slate-300 hover:border-rose-500 text-slate-900 shadow-[0_3px_0_#cbd5e1] cursor-pointer'
                    }`}
                  >
                    <span
                      className={`w-8 h-8 rounded-xl font-black text-sm flex items-center justify-center shrink-0 ${
                        isUsed ? 'bg-slate-300 text-slate-500' : 'bg-rose-700 text-white'
                      }`}
                    >
                      {step.code}
                    </span>
                    <span className="text-sm lg:text-base font-bold leading-snug">{step.text}</span>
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
