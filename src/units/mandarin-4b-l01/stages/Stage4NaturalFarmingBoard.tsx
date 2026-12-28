import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, Leaf, Recycle } from 'lucide-react';
import { MissionCard } from '../../../components/MissionCard';
import { RuleBanner } from '../../../components/RuleBanner';
import { StageLayout } from '../../../components/StageLayout';
import { useProgress } from '../../../storage/ProgressContext';
import type { StageProps } from '../../math-4a-unit09/stages/Stage1TankFiller';
import { MANDARIN_4B_L01_STAGES } from '../data/stages';
import {
  evaluateL01Stage4Compare,
  evaluateL01Stage4DutyMatch,
  generateMandarin4bL01Stage4Round,
  L01_DUCK_DUTIES,
  type L01DuckDutyId,
  type L01Stage4Task,
} from '../mandarin4bL01Engine';

const DUTY_THEMES: Record<
  L01DuckDutyId,
  { badge: string; selected: string; idleBorder: string; iconBg: string }
> = {
  pest_control: {
    badge: 'bg-emerald-700 text-white',
    selected: 'bg-emerald-50 border-emerald-700 shadow-[0_4px_0_#15803d]',
    idleBorder: 'border-emerald-200 hover:border-emerald-500',
    iconBg: '#dcfce7',
  },
  weeding: {
    badge: 'bg-lime-700 text-white',
    selected: 'bg-lime-50 border-lime-700 shadow-[0_4px_0_#4d7c0f]',
    idleBorder: 'border-lime-200 hover:border-lime-500',
    iconBg: '#ecfccb',
  },
  root_treading: {
    badge: 'bg-amber-700 text-white',
    selected: 'bg-amber-50 border-amber-700 shadow-[0_4px_0_#b45309]',
    idleBorder: 'border-amber-200 hover:border-amber-500',
    iconBg: '#fef3c7',
  },
  natural_fertilizer: {
    badge: 'bg-teal-700 text-white',
    selected: 'bg-teal-50 border-teal-700 shadow-[0_4px_0_#0f766e]',
    idleBorder: 'border-teal-200 hover:border-teal-500',
    iconBg: '#ccfbf1',
  },
};

const DutyMiniIconSvg: React.FC<{ dutyId: L01DuckDutyId }> = ({ dutyId }) => (
  <svg viewBox="0 0 40 40" className="w-10 h-10 shrink-0" aria-hidden="true">
    <rect x="2" y="2" width="36" height="36" rx="10" fill={DUTY_THEMES[dutyId].iconBg} />
    {dutyId === 'pest_control' && (
      <>
        <circle cx="20" cy="21" r="8" fill="#fb923c" stroke="#9a3412" strokeWidth="1.8" />
        <path d="M16 18 Q20 14 24 18" stroke="#9a3412" strokeWidth="1.8" fill="none" />
        <line x1="14" y1="13" x2="17" y2="16" stroke="#9a3412" strokeWidth="1.8" strokeLinecap="round" />
        <line x1="26" y1="13" x2="23" y2="16" stroke="#9a3412" strokeWidth="1.8" strokeLinecap="round" />
      </>
    )}
    {dutyId === 'weeding' && (
      <>
        <path d="M20 30 V14" stroke="#4d7c0f" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M20 26 Q12 20 11 13" stroke="#65a30d" strokeWidth="2.4" strokeLinecap="round" fill="none" />
        <path d="M20 24 Q28 18 29 12" stroke="#65a30d" strokeWidth="2.4" strokeLinecap="round" fill="none" />
      </>
    )}
    {dutyId === 'root_treading' && (
      <>
        <path d="M10 26 H30" stroke="#92400e" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M20 11 V26" stroke="#15803d" strokeWidth="2.6" strokeLinecap="round" />
        <path d="M20 26 L13 33 M20 26 L20 34 M20 26 L27 33" stroke="#b45309" strokeWidth="2" strokeLinecap="round" />
      </>
    )}
    {dutyId === 'natural_fertilizer' && (
      <>
        <circle cx="20" cy="20" r="10" fill="none" stroke="#0f766e" strokeWidth="2.2" strokeDasharray="5 3" />
        <path d="M15 22 Q20 13 25 22 Q20 26 15 22 Z" fill="#14b8a6" />
      </>
    )}
  </svg>
);

/**
 * 第 4 關｜稻間鴨自然農法分工板
 * - 前 2 題：互動四大任務分工板，依田間觀察回報配對小鴨任務（吃害蟲與福壽螺、除雜草、踩實稻根、鴨糞當肥料）
 * - 後 2 題：辨析自然農法與噴灑化學農藥的生態與食安差異
 */
export const Stage4NaturalFarmingBoard: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng: rngProp,
}) => {
  const stageMeta = MANDARIN_4B_L01_STAGES[3];
  const { markStageEnter, markMistake, markComplete } = useProgress();
  const rng = rngProp ?? Math.random;

  const [tasks, setTasks] = useState<L01Stage4Task[]>(() => generateMandarin4bL01Stage4Round(rng));
  const [stepIdx, setStepIdx] = useState(0);
  const [selectedDutyId, setSelectedDutyId] = useState<L01DuckDutyId | null>(null);
  const [wrongDutyId, setWrongDutyId] = useState<L01DuckDutyId | null>(null);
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

  const handleSelectDuty = (dutyId: L01DuckDutyId) => {
    if (solved) return;
    setSelectedDutyId(dutyId);
    if (wrongDutyId !== dutyId) setWrongDutyId(null);
    setFeedback(null);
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
    if (task.kind === 'duty_match') {
      const res = evaluateL01Stage4DutyMatch(task, selectedDutyId);
      if (res.passed) {
        setWrongDutyId(null);
        setSolved(true);
        setFeedback(res.feedback);
        setFeedbackTone('success');
        if (stepIdx === tasks.length - 1) {
          markComplete(unit.id, stageMeta.id);
        }
      } else {
        if (selectedDutyId) {
          setWrongDutyId(selectedDutyId);
          markMistake(unit.id, stageMeta.id, task.misconceptionTag);
        }
        setFeedback(res.feedback);
        setFeedbackTone('hint');
      }
      return;
    }

    const res = evaluateL01Stage4Compare(task, selectedOptId);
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
      setSelectedDutyId(null);
      setWrongDutyId(null);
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
    setTasks(generateMandarin4bL01Stage4Round(rng));
    setStepIdx(0);
    setSelectedDutyId(null);
    setWrongDutyId(null);
    setSelectedOptId(null);
    setWrongOptId(null);
    setSolved(false);
    setFeedback(null);
    setFeedbackTone('info');
    setShowRule(false);
  };

  const hasSelection = task.kind === 'duty_match' ? Boolean(selectedDutyId) : Boolean(selectedOptId);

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
                進入「稻間鴨自然農法分工板」！前兩題根據水田現場回報，把小鴨配對到正確的{' '}
                <strong className="text-emerald-700">四大護稻任務</strong>；後兩題一起辨析{' '}
                <strong className="text-lime-700">自然農法 vs. 噴灑農藥</strong> 的生態差異！
              </p>
              <p className="text-sm text-slate-600">
                仔細閱讀水田線索，點選卡片後按下送出按鈕驗證！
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
              ? '自然農法任務完成！按下右側按鈕進入下一題！'
              : hasSelection
                ? task.kind === 'duty_match'
                  ? '已選定任務分工卡，按下右側「確認分工」驗證！'
                  : '已選定農法辨析卡，按下右側「送出辨析」驗證！'
                : task.kind === 'duty_match'
                  ? '請點選分工板上對應的小鴨任務卡片！'
                  : '請點選最符合自然農法精神的選項卡片！'}
          </div>

          <div className="flex items-center gap-3">
            {!solved ? (
              <button
                id="btn-md-4b-l01-s4-submit"
                data-testid="md-4b-l01-s4-submit"
                type="button"
                onClick={handleSubmit}
                className="touch-target pit-btn px-6 py-3 rounded-2xl bg-lime-700 hover:bg-lime-600 text-white text-base xl:text-lg font-black flex items-center gap-2 cursor-pointer"
              >
                <Check className="w-5 h-5" />
                <span>{task.kind === 'duty_match' ? '確認分工' : '送出辨析'}</span>
              </button>
            ) : (
              <button
                id="btn-md-4b-l01-s4-next"
                data-testid="md-4b-l01-s4-next"
                type="button"
                onClick={handleNext}
                className="touch-target pit-btn px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white text-base xl:text-lg font-black flex items-center gap-2 cursor-pointer"
              >
                <span>{stepIdx === tasks.length - 1 ? '領取稻鴨共生農法章' : '下一題'}</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            )}
          </div>
        </>
      }
    >
      <div
        data-testid="md-4b-l01-s4-root"
        data-task-kind={task.kind}
        className="w-full max-w-6xl flex flex-col gap-3 xl:gap-4"
      >
        {task.kind === 'duty_match' ? (
          <>
            <section className="bg-white rounded-3xl border-2 border-lime-300 shadow-sm px-6 py-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="inline-flex items-center gap-1.5 text-xs xl:text-sm font-black text-white bg-lime-700 px-3 py-1 rounded-full">
                  <Recycle className="w-3.5 h-3.5" />
                  <span>{task.badgeLabel}</span>
                </span>
                <span className="text-xs xl:text-sm font-black text-lime-950 bg-lime-50 border border-lime-200 px-3 py-1 rounded-full">
                  水田現場回報
                </span>
              </div>
              <div className="rounded-2xl bg-lime-50/75 border border-lime-200 px-5 py-3.5 xl:py-4 text-lg xl:text-xl font-black text-slate-900 leading-relaxed">
                {task.fieldScenario}
              </div>
            </section>

            {/* 互動 2×2 稻間鴨四大任務分工板 */}
            <section
              data-testid="md-4b-l01-s4-duty-board"
              aria-label="稻間鴨四大任務分工板"
              className="grid grid-cols-1 md:grid-cols-2 gap-3 xl:gap-4"
            >
              {L01_DUCK_DUTIES.map((duty) => {
                const isSelected = selectedDutyId === duty.id;
                const isWrongMarked = wrongDutyId === duty.id;
                const isCorrectShown = solved && duty.id === task.correctDutyId;
                const theme = DUTY_THEMES[duty.id];

                return (
                  <button
                    key={duty.id}
                    id={`btn-md-4b-l01-s4-duty-${duty.id}`}
                    data-testid={`md-4b-l01-s4-duty-${duty.id}`}
                    data-duty-id={duty.id}
                    type="button"
                    disabled={solved}
                    onClick={() => handleSelectDuty(duty.id)}
                    className={`touch-target pit-btn rounded-3xl border-2 px-5 py-3.5 xl:py-4 flex items-center justify-between gap-4 text-left cursor-pointer transition-all ${
                      isCorrectShown
                        ? 'bg-emerald-50 border-emerald-600 shadow-[0_4px_0_#059669]'
                        : isWrongMarked
                          ? 'bg-amber-50 border-amber-500 shadow-[0_4px_0_#d97706]'
                          : isSelected
                            ? theme.selected
                            : `bg-white ${theme.idleBorder} shadow-[0_4px_0_#cbd5e1]`
                    }`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <DutyMiniIconSvg dutyId={duty.id} />
                      <div className="min-w-0">
                        <span
                          className={`inline-block text-[11px] font-black px-2 py-0.5 rounded-full mb-1 ${theme.badge}`}
                        >
                          {duty.shortTag}
                        </span>
                        <div className="text-lg xl:text-xl font-black text-slate-950 leading-snug">
                          {duty.title}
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
                        分工命中
                      </span>
                    )}
                  </button>
                );
              })}
            </section>
          </>
        ) : (
          <>
            <section className="bg-white rounded-3xl border-2 border-emerald-300 shadow-sm px-6 py-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="inline-flex items-center gap-1.5 text-xs xl:text-sm font-black text-white bg-emerald-700 px-3 py-1 rounded-full">
                  <Leaf className="w-3.5 h-3.5" />
                  <span>{task.badgeLabel}</span>
                </span>
                <span className="text-xs xl:text-sm font-black text-emerald-950 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
                  自然農法 vs. 噴灑農藥
                </span>
              </div>
              <div className="rounded-2xl bg-emerald-50/75 border border-emerald-200 px-5 py-3 text-base xl:text-xl font-black text-slate-900 leading-relaxed">
                {task.scenarioText}
              </div>
            </section>

            <section aria-label="自然農法辨析選項" className="flex flex-col gap-2.5">
              {task.options.map((opt, idx) => {
                const isSelected = selectedOptId === opt.id;
                const isWrongMarked = wrongOptId === opt.id;
                const isCorrectShown = solved && opt.id === task.correctOptionId;

                return (
                  <button
                    key={opt.id}
                    id={`btn-md-4b-l01-s4-opt-${idx}`}
                    data-testid={`md-4b-l01-s4-opt-${idx}`}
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
                            ? 'bg-emerald-50 border-emerald-700 shadow-[0_3px_0_#15803d]'
                            : 'bg-white border-slate-300 hover:border-emerald-500 shadow-[0_3px_0_#cbd5e1]'
                    }`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <span
                        className={`w-9 h-9 rounded-xl text-sm font-black flex items-center justify-center shrink-0 ${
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
                        <div className="text-base xl:text-lg font-black text-slate-950 leading-snug">
                          {opt.label}
                        </div>
                        <div className="text-xs xl:text-sm font-bold text-slate-600">
                          {opt.detail}
                        </div>
                      </div>
                    </div>
                    {isWrongMarked && (
                      <span className="text-xs font-black text-amber-900 bg-amber-200 px-2.5 py-0.5 rounded-full shrink-0">
                        再想想
                      </span>
                    )}
                    {isCorrectShown && (
                      <span className="text-xs font-black text-emerald-900 bg-emerald-200 px-2.5 py-0.5 rounded-full shrink-0">
                        觀念滿分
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
