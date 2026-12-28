import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, Compass, MapPin, RotateCcw, Undo2 } from 'lucide-react';
import { MissionCard } from '../../../components/MissionCard';
import { RuleBanner } from '../../../components/RuleBanner';
import { StageLayout } from '../../../components/StageLayout';
import { useProgress } from '../../../storage/ProgressContext';
import type { StageProps } from '../../math-4a-unit09/stages/Stage1TankFiller';
import { MANDARIN_4B_L02_STAGES } from '../data/stages';
import {
  createEmptyL02Stage4Slots,
  evaluateL02Stage4Method,
  evaluateL02Stage4Sequence,
  generateMandarin4bL02Stage4Round,
  placeL02Stage4Slot,
  removeL02Stage4Slot,
  type L02Stage4Slots,
  type L02Stage4Task,
} from '../mandarin4bL02Engine';

/**
 * 第 4 關｜遊記順序與說明手法偵探（配合統整活動一）
 * - Step 0：互動「移步換景參觀路線」4 步排序（防原序洗牌、點擊填入、單格退回不左移、送出前零對錯標記）
 * - Step 1–2：說明手法偵探（舉例說明、比較說明、數字說明、譬喻說明與移步換景寫作特色）
 */
export const Stage4TourAndMethods: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng: rngProp,
}) => {
  const stageMeta = MANDARIN_4B_L02_STAGES[3];
  const { markStageEnter, markMistake, markComplete } = useProgress();
  const rng = rngProp ?? Math.random;

  const [tasks, setTasks] = useState<L02Stage4Task[]>(() => generateMandarin4bL02Stage4Round(rng));
  const [stepIdx, setStepIdx] = useState(0);
  const [slots, setSlots] = useState<L02Stage4Slots>(() => createEmptyL02Stage4Slots());
  const [flaggedSlotIdx, setFlaggedSlotIdx] = useState<number | null>(null);
  const [selectedOptId, setSelectedOptId] = useState<string | null>(null);
  const [wrongOptId, setWrongOptId] = useState<string | null>(null);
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

  const handlePlaceStep = (stepId: string) => {
    if (solved) return;
    setSlots((prev) => placeL02Stage4Slot(prev, stepId));
    setFlaggedSlotIdx(null);
    setFeedback(null);
    setFeedbackTone('info');
  };

  const handleRemoveSlot = (slotIdx: number) => {
    if (solved) return;
    setSlots((prev) => removeL02Stage4Slot(prev, slotIdx));
    setFlaggedSlotIdx(null);
    setFeedback(null);
    setFeedbackTone('info');
  };

  const handleResetSlots = () => {
    if (solved) return;
    setSlots(createEmptyL02Stage4Slots());
    setFlaggedSlotIdx(null);
    setFeedback('已清空順序格，可以重新排列參觀路線！');
    setFeedbackTone('info');
  };

  const handleSelectOpt = (optId: string) => {
    if (solved) return;
    setSelectedOptId(optId);
    if (wrongOptId !== optId) setWrongOptId(null);
    setFeedback(null);
    setFeedbackTone('info');
  };

  const handleSubmit = () => {
    if (solved) return;

    if (task.kind === 'tour_sequence') {
      const res = evaluateL02Stage4Sequence(task, slots);
      if (res.passed) {
        setFlaggedSlotIdx(null);
        setSolved(true);
        setFeedback(res.feedback);
        setFeedbackTone('success');
        if (stepIdx === tasks.length - 1) {
          markComplete(unit.id, stageMeta.id);
        }
      } else {
        if (res.reasonKey === 'wrong_order') {
          setFlaggedSlotIdx(res.firstWrongIndex);
          markMistake(unit.id, stageMeta.id, task.misconceptionTag);
        }
        setFeedback(res.feedback);
        setFeedbackTone('hint');
      }
      return;
    }

    const res = evaluateL02Stage4Method(task, selectedOptId);
    if (res.passed) {
      setWrongOptId(null);
      setSolved(true);
      setFeedback(res.feedback);
      setFeedbackTone('success');
      if (stepIdx === tasks.length - 1) {
        markComplete(unit.id, stageMeta.id);
      }
    } else {
      if (selectedOptId) {
        setWrongOptId(selectedOptId);
        markMistake(unit.id, stageMeta.id, task.misconceptionTag);
      }
      setFeedback(res.feedback);
      setFeedbackTone('hint');
    }
  };

  const handleNext = () => {
    if (stepIdx < tasks.length - 1) {
      setStepIdx((prev) => prev + 1);
      setSlots(createEmptyL02Stage4Slots());
      setFlaggedSlotIdx(null);
      setSelectedOptId(null);
      setWrongOptId(null);
      setSolved(false);
      setFeedback(null);
      setFeedbackTone('info');
    } else {
      setShowRule(true);
    }
  };

  const handleReplay = () => {
    setTasks(generateMandarin4bL02Stage4Round(rng));
    setStepIdx(0);
    setSlots(createEmptyL02Stage4Slots());
    setFlaggedSlotIdx(null);
    setSelectedOptId(null);
    setWrongOptId(null);
    setSolved(false);
    setFeedback(null);
    setFeedbackTone('info');
    setShowRule(false);
  };

  const filledCount = slots.filter((s) => s !== null).length;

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
                歡迎加入遊記導覽與說明手法偵探隊！第一題請依{' '}
                <strong className="text-teal-700">移步換景參觀路線</strong> 排好四站順序，後兩題配合統整活動一辨識{' '}
                <strong className="text-cyan-700">舉例、比較、數字、譬喻說明</strong>！
              </p>
              <p className="text-sm text-slate-600">
                路線排序點擊卡片即依序填入，若想微調可點已放入的單格退回，全部排好再按下「驗證參觀路線」！
              </p>
            </MissionCard>
          )}

          {showRule && (
            <RuleBanner
              stageTitle={stageMeta.title}
              ruleSummary={stageMeta.ruleSummary}
              badge={stageMeta.badge}
              hubLabel={unit.hubLabel}
              ruleHeading="綠建築導覽員的一句話祕訣"
              successTag="過關成功・讀懂遊記說明！"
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
              ? '偵探任務完成！按下右側按鈕前往下一題！'
              : task.kind === 'tour_sequence'
                ? filledCount === 4
                  ? '四張路線卡已排滿，按下右側「驗證參觀路線」核對順序！'
                  : `已放入 ${filledCount} ∕ 4 張路線卡，點選下方待選卡片依序排入！`
                : selectedOptId
                  ? '已選好說明手法卡，按下右側「送出判斷」驗證！'
                  : '細讀上方摘錄句的關鍵訊號，選出對應的說明或寫作手法！'}
          </div>

          <div className="flex items-center gap-2.5">
            {!solved && task.kind === 'tour_sequence' && (
              <button
                id="btn-md-4b-l02-s4-reset"
                data-testid="md-4b-l02-s4-reset"
                type="button"
                onClick={handleResetSlots}
                className="touch-target px-4 py-3 rounded-2xl bg-white hover:bg-slate-100 text-slate-700 border-2 border-slate-300 text-sm xl:text-base font-black flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>全部重排</span>
              </button>
            )}

            {!solved ? (
              <button
                id="btn-md-4b-l02-s4-submit"
                data-testid="md-4b-l02-s4-submit"
                type="button"
                onClick={handleSubmit}
                className="touch-target pit-btn px-6 py-3 rounded-2xl bg-cyan-700 hover:bg-cyan-600 text-white text-base xl:text-lg font-black flex items-center gap-2 cursor-pointer"
              >
                <Check className="w-5 h-5" />
                <span>{task.kind === 'tour_sequence' ? '驗證參觀路線' : '送出判斷'}</span>
              </button>
            ) : (
              <button
                id="btn-md-4b-l02-s4-next"
                data-testid="md-4b-l02-s4-next"
                type="button"
                onClick={handleNext}
                className="touch-target pit-btn px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white text-base xl:text-lg font-black flex items-center gap-2 cursor-pointer"
              >
                <span>{stepIdx === tasks.length - 1 ? '領取移步換景導覽章' : '下一題'}</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            )}
          </div>
        </>
      }
    >
      <div
        data-testid="md-4b-l02-s4-root"
        data-task-kind={task.kind}
        className="w-full max-w-6xl flex flex-col gap-3 xl:gap-4"
      >
        {task.kind === 'tour_sequence' ? (
          <>
            {/* 4 步移步換景路線槽位（送出前零對錯標記，點擊已填單格即可退回） */}
            <section
              data-testid="md-4b-l02-s4-seq-board"
              data-correct-order={JSON.stringify(task.correctOrder)}
              data-solved={solved ? 'true' : 'false'}
              className="bg-white rounded-3xl border-2 border-cyan-300 shadow-sm p-4 space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="inline-flex items-center gap-1.5 text-xs xl:text-sm font-black text-white bg-cyan-700 px-3 py-1 rounded-full">
                  <MapPin className="w-3.5 h-3.5" />
                  <span>{task.badgeLabel}</span>
                </span>
                <span className="text-xs xl:text-sm font-bold text-slate-600">
                  {task.sceneHint}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-2.5">
                {slots.map((stepId, slotIdx) => {
                  const placedCard = stepId
                    ? task.shuffledSteps.find((s) => s.id === stepId) ?? null
                    : null;
                  const isFlagged = flaggedSlotIdx === slotIdx;

                  return (
                    <button
                      key={slotIdx}
                      id={`btn-md-4b-l02-s4-slot-${slotIdx}`}
                      data-testid={`md-4b-l02-s4-slot-${slotIdx}`}
                      data-filled={placedCard ? 'true' : 'false'}
                      data-step-id={placedCard?.id ?? ''}
                      data-flagged={isFlagged ? 'true' : 'false'}
                      data-solved={solved ? 'true' : 'false'}
                      type="button"
                      disabled={solved || !placedCard}
                      onClick={() => handleRemoveSlot(slotIdx)}
                      className={`touch-target rounded-2xl border-2 p-3 min-h-[112px] flex flex-col justify-between text-left transition-all ${
                        solved
                          ? 'bg-emerald-50 border-emerald-600 shadow-[0_3px_0_#059669]'
                          : isFlagged
                            ? 'bg-amber-50 border-amber-500 shadow-[0_3px_0_#d97706] cursor-pointer'
                            : placedCard
                              ? 'bg-teal-50 border-teal-600 shadow-[0_3px_0_#0f766e] cursor-pointer hover:bg-teal-100/70'
                              : 'bg-slate-50 border-dashed border-slate-300 text-slate-400'
                      }`}
                    >
                      <div className="w-full flex items-center justify-between gap-1.5">
                        <span
                          className={`text-xs font-black px-2 py-0.5 rounded-lg ${
                            solved
                              ? 'bg-emerald-600 text-white'
                              : isFlagged
                                ? 'bg-amber-500 text-slate-950'
                                : placedCard
                                  ? 'bg-teal-700 text-white'
                                  : 'bg-slate-200 text-slate-600'
                          }`}
                        >
                          第 {slotIdx + 1} 站
                        </span>
                        {placedCard && !solved && (
                          <span className="inline-flex items-center gap-0.5 text-[11px] font-black text-teal-800">
                            <Undo2 className="w-3 h-3" />
                            <span>退回</span>
                          </span>
                        )}
                      </div>

                      {placedCard ? (
                        <div className="text-xs xl:text-sm font-black text-slate-900 leading-snug mt-1">
                          {placedCard.text}
                        </div>
                      ) : (
                        <div className="text-xs font-bold text-slate-400 py-2">
                          點選下方路線卡放入此站
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </section>

            {/* 洗牌後的 4 張待選路線卡（中性 A–D 標籤） */}
            <section
              aria-label="移步換景待選路線卡"
              className="grid grid-cols-1 md:grid-cols-2 gap-2.5"
            >
              {task.shuffledSteps.map((card) => {
                const isPlaced = slots.includes(card.id);
                return (
                  <button
                    key={card.id}
                    id={`btn-md-4b-l02-s4-card-${card.code}`}
                    data-testid={`md-4b-l02-s4-card-${card.code}`}
                    data-step-id={card.id}
                    data-placed={isPlaced ? 'true' : 'false'}
                    type="button"
                    disabled={solved || isPlaced}
                    onClick={() => handlePlaceStep(card.id)}
                    className={`touch-target pit-btn rounded-2xl border-2 px-4 py-3 flex items-center gap-3 text-left transition-all ${
                      isPlaced
                        ? 'bg-slate-100 border-slate-200 text-slate-400 opacity-55'
                        : 'bg-white border-slate-300 hover:border-teal-600 hover:bg-teal-50/50 text-slate-900 shadow-[0_3px_0_#cbd5e1] cursor-pointer'
                    }`}
                  >
                    <span
                      className={`w-9 h-9 rounded-xl text-sm font-black flex items-center justify-center shrink-0 ${
                        isPlaced ? 'bg-slate-300 text-slate-500' : 'bg-cyan-700 text-white'
                      }`}
                    >
                      {card.code}
                    </span>
                    <span className="text-sm xl:text-base font-black leading-snug">
                      {card.text}
                    </span>
                  </button>
                );
              })}
            </section>
          </>
        ) : (
          <>
            {/* 說明手法摘錄看板 */}
            <section className="bg-white rounded-3xl border-2 border-cyan-300 shadow-sm px-6 py-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="inline-flex items-center gap-1.5 text-xs xl:text-sm font-black text-white bg-cyan-700 px-3 py-1 rounded-full">
                  <Compass className="w-3.5 h-3.5" />
                  <span>{task.badgeLabel}</span>
                </span>
                <span className="text-xs xl:text-sm font-black text-cyan-900 bg-cyan-50 border border-cyan-200 px-3 py-1 rounded-full">
                  {task.focusChip}
                </span>
              </div>
              <div className="rounded-2xl bg-cyan-50/75 border border-cyan-200 px-5 py-3.5 xl:py-4 text-lg xl:text-xl font-black text-slate-900 leading-relaxed">
                「{task.excerpt}」
              </div>
            </section>

            {/* 三選一說明手法卡 */}
            <section aria-label="說明手法偵探選項" className="flex flex-col gap-2.5">
              {task.options.map((opt, idx) => {
                const isSelected = selectedOptId === opt.id;
                const isWrongMarked = wrongOptId === opt.id;
                const isCorrectShown = solved && opt.id === task.correctOptionId;

                return (
                  <button
                    key={opt.id}
                    id={`btn-md-4b-l02-s4-opt-${idx}`}
                    data-testid={`md-4b-l02-s4-opt-${idx}`}
                    data-option-id={opt.id}
                    type="button"
                    disabled={solved}
                    onClick={() => handleSelectOpt(opt.id)}
                    className={`touch-target pit-btn rounded-2xl border-2 px-5 py-3 xl:py-3.5 flex items-center justify-between gap-4 text-left cursor-pointer transition-all ${
                      isCorrectShown
                        ? 'bg-emerald-50 border-emerald-600 shadow-[0_3px_0_#059669]'
                        : isWrongMarked
                          ? 'bg-amber-50 border-amber-500 shadow-[0_3px_0_#d97706]'
                          : isSelected
                            ? 'bg-cyan-50 border-cyan-700 shadow-[0_3px_0_#0e7490]'
                            : 'bg-white border-slate-300 hover:border-cyan-500 shadow-[0_3px_0_#cbd5e1]'
                    }`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <span
                        className={`w-9 h-9 rounded-xl text-sm font-black flex items-center justify-center shrink-0 ${
                          isCorrectShown
                            ? 'bg-emerald-600 text-white'
                            : isSelected
                              ? 'bg-cyan-700 text-white'
                              : 'bg-slate-900 text-white'
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <div className="min-w-0">
                        <div className="text-base xl:text-lg font-black text-slate-950 leading-snug">
                          {opt.label}
                        </div>
                        <div className="text-xs xl:text-sm font-bold text-slate-600 leading-snug">
                          {opt.detail}
                        </div>
                      </div>
                    </div>
                    {isWrongMarked && (
                      <span className="text-xs font-black text-amber-900 bg-amber-200 px-2.5 py-0.5 rounded-full shrink-0">
                        再比對
                      </span>
                    )}
                    {isCorrectShown && (
                      <span className="text-xs font-black text-emerald-900 bg-emerald-200 px-2.5 py-0.5 rounded-full shrink-0">
                        判斷精準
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
