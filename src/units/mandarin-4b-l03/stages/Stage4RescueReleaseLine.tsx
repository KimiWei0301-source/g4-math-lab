import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, Compass, RotateCcw, ShieldCheck, Undo2 } from 'lucide-react';
import { MissionCard } from '../../../components/MissionCard';
import { RuleBanner } from '../../../components/RuleBanner';
import { StageLayout } from '../../../components/StageLayout';
import { useProgress } from '../../../storage/ProgressContext';
import type { StageProps } from '../../math-4a-unit09/stages/Stage1TankFiller';
import { MANDARIN_4B_L03_STAGES } from '../data/stages';
import {
  evaluateL03Stage4Action,
  evaluateL03Stage4Sequence,
  generateMandarin4bL03Stage4Round,
  type L03Stage4Task,
} from '../mandarin4bL03Engine';

type SlotTuple = [string | null, string | null, string | null, string | null];

/**
 * 第 4 關｜淺山危機與野放守護線
 * - 第 1 題：情節結構 4 步互動排序（外出覓食 ➔ 遭遇環境危機 ➔ 好心人救援照護 ➔ 順利野放回山林）
 *   - 支援點擊放入第一個空槽、點擊已填槽位退回不左移，作答前零對錯劇透
 * - 第 2–3 題：動物保育行動判別（減速慢行、友善農法、生態廊道、正確通報救傷、負責任飼養、友善圍網）
 */
export const Stage4RescueReleaseLine: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng: rngProp,
}) => {
  const stageMeta = MANDARIN_4B_L03_STAGES[3];
  const { markStageEnter, markMistake, markComplete } = useProgress();
  const rng = rngProp ?? Math.random;

  const [tasks, setTasks] = useState<L03Stage4Task[]>(() => generateMandarin4bL03Stage4Round(rng));
  const [stepIdx, setStepIdx] = useState(0);

  // 情節排序狀態
  const [slots, setSlots] = useState<SlotTuple>([null, null, null, null]);
  const [flaggedSlotIdx, setFlaggedSlotIdx] = useState<number | null>(null);

  // 保育判別狀態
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

  const resetStep = () => {
    setSlots([null, null, null, null]);
    setFlaggedSlotIdx(null);
    setSelectedOptId(null);
    setWrongOptId(null);
    setSolved(false);
    setFeedback(null);
    setFeedbackTone('info');
  };

  const handlePlaceStep = (stepId: string) => {
    if (solved) return;
    if (slots.includes(stepId)) return;
    const emptyIdx = slots.indexOf(null);
    if (emptyIdx < 0) return;
    const next: SlotTuple = [...slots] as SlotTuple;
    next[emptyIdx] = stepId;
    setSlots(next);
    setFlaggedSlotIdx(null);
    setFeedback(null);
    setFeedbackTone('info');
  };

  const handleRemoveSlot = (slotIdx: number) => {
    if (solved || slots[slotIdx] === null) return;
    const next: SlotTuple = [...slots] as SlotTuple;
    next[slotIdx] = null;
    setSlots(next);
    setFlaggedSlotIdx(null);
    setFeedback(null);
    setFeedbackTone('info');
  };

  const handleSelectAction = (optId: string) => {
    if (solved) return;
    setSelectedOptId(optId);
    if (wrongOptId !== optId) setWrongOptId(null);
    setFeedback(null);
    setFeedbackTone('info');
  };

  const handleSubmit = () => {
    if (solved) return;
    if (task.kind === 'plot_sequence') {
      const res = evaluateL03Stage4Sequence(task, slots);
      if (res.passed) {
        setFlaggedSlotIdx(null);
        setSolved(true);
        setFeedback(res.feedback);
        setFeedbackTone('success');
        if (stepIdx === tasks.length - 1) {
          markComplete(unit.id, stageMeta.id);
        }
      } else {
        setFlaggedSlotIdx(res.firstWrongIndex);
        if (res.misconceptionTag) {
          markMistake(unit.id, stageMeta.id, res.misconceptionTag);
        }
        setFeedback(res.feedback);
        setFeedbackTone('hint');
      }
      return;
    }

    const res = evaluateL03Stage4Action(task, selectedOptId);
    if (res.passed) {
      setWrongOptId(null);
      setSolved(true);
      setFeedback(res.feedback);
      setFeedbackTone('success');
      if (stepIdx === tasks.length - 1) {
        markComplete(unit.id, stageMeta.id);
      }
    } else {
      if (selectedOptId && res.misconceptionTag) {
        setWrongOptId(selectedOptId);
        markMistake(unit.id, stageMeta.id, res.misconceptionTag);
      }
      setFeedback(res.feedback);
      setFeedbackTone('hint');
    }
  };

  const handleNext = () => {
    if (stepIdx < tasks.length - 1) {
      setStepIdx((prev) => prev + 1);
      resetStep();
    } else {
      setShowRule(true);
    }
  };

  const handleReplay = () => {
    setTasks(generateMandarin4bL03Stage4Round(rng));
    setStepIdx(0);
    resetStep();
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
                沿著淺山守護線出發！先動手排列《石虎兄妹》的{' '}
                <strong className="text-emerald-700">四階段情節守護線</strong>，
                再一起為現實中的淺山危機選出最安全、最友善的{' '}
                <strong className="text-amber-700">動物保育行動</strong>！
              </p>
              <p className="text-sm text-slate-600">
                排序時點選下方情節卡就會依序排入守護軸，點已填入的格子可以退回重新調整！
              </p>
            </MissionCard>
          )}

          {showRule && (
            <RuleBanner
              stageTitle={stageMeta.title}
              ruleSummary={stageMeta.ruleSummary}
              badge={stageMeta.badge}
              hubLabel={unit.hubLabel}
              ruleHeading="淺山保育員的一句話收穫"
              successTag="過關成功・守護淺山石虎！"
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
              ? '守護線任務完成！點右側按鈕前往下一題！'
              : task.kind === 'plot_sequence'
                ? '點選下方 4 張情節卡排滿時間軸，點已填槽位可退回微調！'
                : '請點選最能保護石虎又兼顧安全的保育行動方案！'}
          </div>

          <div className="flex items-center gap-2.5">
            {!solved && task.kind === 'plot_sequence' && (
              <button
                id="btn-md-4b-l03-s4-reset"
                data-testid="md-4b-l03-s4-reset"
                type="button"
                onClick={() => {
                  setSlots([null, null, null, null]);
                  setFlaggedSlotIdx(null);
                  setFeedback(null);
                  setFeedbackTone('info');
                }}
                className="touch-target px-4 py-3 rounded-2xl bg-white hover:bg-slate-100 text-slate-700 border-2 border-slate-300 text-sm xl:text-base font-black flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>重排時間軸</span>
              </button>
            )}

            {!solved ? (
              <button
                id="btn-md-4b-l03-s4-submit"
                data-testid="md-4b-l03-s4-submit"
                type="button"
                onClick={handleSubmit}
                className="touch-target pit-btn px-6 py-3 rounded-2xl bg-emerald-700 hover:bg-emerald-600 text-white text-base xl:text-lg font-black flex items-center gap-2 cursor-pointer"
              >
                <Check className="w-5 h-5" />
                <span>{task.kind === 'plot_sequence' ? '驗證情節守護線' : '送出行動'}</span>
              </button>
            ) : (
              <button
                id="btn-md-4b-l03-s4-next"
                data-testid="md-4b-l03-s4-next"
                type="button"
                onClick={handleNext}
                className="touch-target pit-btn px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white text-base xl:text-lg font-black flex items-center gap-2 cursor-pointer"
              >
                <span>{stepIdx === tasks.length - 1 ? '領取生態廊道守護章' : '下一題'}</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            )}
          </div>
        </>
      }
    >
      <div
        data-testid="md-4b-l03-s4-root"
        data-task-kind={task.kind}
        className="w-full max-w-6xl flex flex-col gap-3"
      >
        {task.kind === 'plot_sequence' ? (
          <>
            {/* 4 格互動情節守護軸 */}
            <section className="bg-white rounded-3xl border-2 border-emerald-300 shadow-sm p-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="inline-flex items-center gap-1.5 text-xs xl:text-sm font-black text-white bg-emerald-700 px-3 py-1 rounded-full">
                  <Compass className="w-3.5 h-3.5" />
                  <span>{task.badgeLabel}</span>
                </span>
                <span className="text-xs font-bold text-slate-500">
                  由左至右依序排入第 1 步到第 4 步
                </span>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
                {slots.map((stepId, idx) => {
                  const placedCard = stepId
                    ? task.shuffledSteps.find((s) => s.id === stepId) ?? null
                    : null;
                  const isFlagged = flaggedSlotIdx === idx;
                  return (
                    <button
                      key={`slot-${idx}`}
                      id={`btn-md-4b-l03-s4-slot-${idx}`}
                      data-testid={`md-4b-l03-s4-slot-${idx}`}
                      data-step-id={stepId ?? ''}
                      data-flagged={isFlagged ? 'true' : 'false'}
                      type="button"
                      disabled={solved || !placedCard}
                      onClick={() => handleRemoveSlot(idx)}
                      className={`touch-target rounded-2xl border-2 p-3 min-h-[104px] flex flex-col justify-between text-left transition-all ${
                        solved
                          ? 'bg-emerald-50 border-emerald-600'
                          : isFlagged
                            ? 'bg-amber-50 border-amber-500 ring-2 ring-amber-300 cursor-pointer'
                            : placedCard
                              ? 'bg-emerald-50/75 border-emerald-500 hover:bg-emerald-100/70 cursor-pointer'
                              : 'bg-slate-50 border-dashed border-slate-300 cursor-default'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span
                          className={`text-xs font-black px-2 py-0.5 rounded-lg ${
                            solved
                              ? 'bg-emerald-600 text-white'
                              : isFlagged
                                ? 'bg-amber-600 text-white'
                                : placedCard
                                  ? 'bg-emerald-700 text-white'
                                  : 'bg-slate-200 text-slate-600'
                          }`}
                        >
                          第 {idx + 1} 步
                        </span>
                        {placedCard && !solved && (
                          <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-slate-500">
                            <Undo2 className="w-3 h-3" />
                            退回
                          </span>
                        )}
                      </div>

                      <div className="text-xs xl:text-sm font-black text-slate-900 leading-snug mt-1.5">
                        {placedCard ? placedCard.text : '點下方卡片放入此步'}
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* 待選 4 張情節卡 */}
            <section
              aria-label="待選情節卡片"
              className="grid grid-cols-1 md:grid-cols-2 gap-2.5"
            >
              {task.shuffledSteps.map((card) => {
                const isUsed = slots.includes(card.id);
                return (
                  <button
                    key={card.id}
                    id={`btn-md-4b-l03-s4-card-${card.code}`}
                    data-testid={`md-4b-l03-s4-card-${card.code}`}
                    data-step-id={card.id}
                    type="button"
                    disabled={solved || isUsed}
                    onClick={() => handlePlaceStep(card.id)}
                    className={`touch-target pit-btn rounded-2xl border-2 px-4 py-3 flex items-center gap-3 text-left transition-all ${
                      isUsed
                        ? 'bg-slate-100 border-slate-200 opacity-50 cursor-default'
                        : 'bg-white border-amber-300 hover:border-emerald-600 hover:bg-emerald-50/50 shadow-[0_3px_0_#d97706] cursor-pointer'
                    }`}
                  >
                    <span
                      className={`w-8 h-8 rounded-xl text-sm font-black flex items-center justify-center shrink-0 ${
                        isUsed ? 'bg-slate-400 text-white' : 'bg-amber-700 text-white'
                      }`}
                    >
                      {card.code}
                    </span>
                    <span className="text-sm xl:text-base font-black text-slate-900 leading-snug">
                      {card.text}
                    </span>
                  </button>
                );
              })}
            </section>
          </>
        ) : (
          <div className="w-full max-w-5xl mx-auto flex flex-col gap-3">
            <section className="bg-white rounded-3xl border-2 border-emerald-300 shadow-sm px-6 py-4 space-y-2">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="inline-flex items-center gap-1.5 text-xs xl:text-sm font-black text-white bg-emerald-700 px-3 py-1 rounded-full">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>{task.badgeLabel}</span>
                </span>
                <span className="text-xs font-black text-emerald-900 bg-emerald-50 border border-emerald-200 px-3 py-0.5 rounded-full">
                  淺山保育行動判別
                </span>
              </div>
              <div className="rounded-2xl bg-emerald-50/75 border border-emerald-200 px-5 py-3 text-base xl:text-lg font-black text-slate-900">
                情境：{task.scenario}
              </div>
            </section>

            <section className="flex flex-col gap-2.5">
              {task.options.map((opt, idx) => {
                const isSelected = selectedOptId === opt.id;
                const isWrongMarked = wrongOptId === opt.id;
                const isCorrectShown = solved && opt.id === task.correctOptionId;

                return (
                  <button
                    key={opt.id}
                    id={`btn-md-4b-l03-s4-opt-${idx}`}
                    data-testid={`md-4b-l03-s4-opt-${idx}`}
                    data-option-id={opt.id}
                    type="button"
                    disabled={solved}
                    onClick={() => handleSelectAction(opt.id)}
                    className={`touch-target pit-btn rounded-2xl border-2 px-5 py-3 flex items-center justify-between gap-3 text-left cursor-pointer transition-all ${
                      isCorrectShown
                        ? 'bg-emerald-50 border-emerald-600 shadow-[0_3px_0_#059669]'
                        : isWrongMarked
                          ? 'bg-amber-50 border-amber-500 shadow-[0_3px_0_#d97706]'
                          : isSelected
                            ? 'bg-emerald-50 border-emerald-700 shadow-[0_3px_0_#15803d]'
                            : 'bg-white border-slate-300 hover:border-emerald-500 shadow-[0_3px_0_#cbd5e1]'
                    }`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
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
                        <div className="text-sm xl:text-base font-black text-slate-950 leading-snug">
                          {opt.label}
                        </div>
                        <div className="text-xs font-bold text-slate-600">{opt.detail}</div>
                      </div>
                    </div>
                    {isWrongMarked && (
                      <span className="text-xs font-black text-amber-900 bg-amber-200 px-2.5 py-0.5 rounded-full shrink-0">
                        再想想
                      </span>
                    )}
                    {isCorrectShown && (
                      <span className="text-xs font-black text-emerald-900 bg-emerald-200 px-2.5 py-0.5 rounded-full shrink-0">
                        守護滿分
                      </span>
                    )}
                  </button>
                );
              })}
            </section>
          </div>
        )}
      </div>
    </StageLayout>
  );
};
