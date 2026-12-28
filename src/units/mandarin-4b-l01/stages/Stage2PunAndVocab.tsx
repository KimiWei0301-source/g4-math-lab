import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, BookOpen, Check } from 'lucide-react';
import { MissionCard } from '../../../components/MissionCard';
import { RuleBanner } from '../../../components/RuleBanner';
import { StageLayout } from '../../../components/StageLayout';
import { useProgress } from '../../../storage/ProgressContext';
import type { StageProps } from '../../math-4a-unit09/stages/Stage1TankFiller';
import { MANDARIN_4B_L01_STAGES } from '../data/stages';
import {
  evaluateL01Stage2Answer,
  generateMandarin4bL01Stage2Round,
  type L01Stage2Task,
} from '../mandarin4bL01Engine';

/**
 * 第 2 關｜語詞與「甲甲甲」雙關解碼
 * - 理解「甲甲甲」（鴨叫聲＋特優甲等米雙關）、雄赳赳氣昂昂、繼續、季節、自然農法情境選詞與抓誤用
 * - 作答前零劇透、首錯不洩答、保留原本選擇、即時給予針對性溫和提示
 */
export const Stage2PunAndVocab: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng: rngProp,
}) => {
  const stageMeta = MANDARIN_4B_L01_STAGES[1];
  const { markStageEnter, markMistake, markComplete } = useProgress();
  const rng = rngProp ?? Math.random;

  const [tasks, setTasks] = useState<L01Stage2Task[]>(() => generateMandarin4bL01Stage2Round(rng));
  const [stepIdx, setStepIdx] = useState(0);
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

  const handleSubmit = () => {
    if (solved) return;
    const res = evaluateL01Stage2Answer(task, selectedId);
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
    setTasks(generateMandarin4bL01Stage2Round(rng));
    setStepIdx(0);
    setSelectedId(null);
    setWrongId(null);
    setSolved(false);
    setFeedback(null);
    setFeedbackTone('info');
    setShowRule(false);
  };

  const isWideCards =
    task.category === 'misuse_detective' || task.options.some((o) => o.label.length > 13);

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
                歡迎來到甲等金米解碼台！一起解讀小鴨叫聲{' '}
                <strong className="text-emerald-700">「甲甲甲」的幽默雙關</strong>，並活用{' '}
                <strong className="text-lime-700">
                  雄赳赳氣昂昂、繼續、季節、自然農法
                </strong>{' '}
                完成語境選詞與誤用抓錯！
              </p>
              <p className="text-sm text-slate-600">
                細讀前後文畫面，選出最合理的一張卡片後按下「送出驗證」！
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
              ? '語詞解碼過關！按下右側按鈕前往下一題！'
              : selectedId
                ? '已選好語詞卡片，按下右側「送出驗證」核對！'
                : '從上方三張卡片中點選最符合語境的一張！'}
          </div>

          <div className="flex items-center gap-3">
            {!solved ? (
              <button
                id="btn-md-4b-l01-s2-submit"
                data-testid="md-4b-l01-s2-submit"
                type="button"
                onClick={handleSubmit}
                className="touch-target pit-btn px-6 py-3 rounded-2xl bg-emerald-700 hover:bg-emerald-600 text-white text-base xl:text-lg font-black flex items-center gap-2 cursor-pointer"
              >
                <Check className="w-5 h-5" />
                <span>送出驗證</span>
              </button>
            ) : (
              <button
                id="btn-md-4b-l01-s2-next"
                data-testid="md-4b-l01-s2-next"
                type="button"
                onClick={handleNext}
                className="touch-target pit-btn px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white text-base xl:text-lg font-black flex items-center gap-2 cursor-pointer"
              >
                <span>{stepIdx === tasks.length - 1 ? '領取甲等金米語詞章' : '下一題'}</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            )}
          </div>
        </>
      }
    >
      <div
        data-testid="md-4b-l01-s2-root"
        className="w-full max-w-5xl flex flex-col gap-3 xl:gap-4"
      >
        {/* 題目語境看板 */}
        <section className="bg-white rounded-3xl border-2 border-emerald-300 shadow-sm px-5 xl:px-6 py-3.5 xl:py-4 space-y-2.5">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1.5 text-xs xl:text-sm font-black text-white bg-emerald-700 px-3 py-1 rounded-full">
              <BookOpen className="w-3.5 h-3.5" />
              <span>{task.categoryBadge}</span>
            </span>
            <span className="text-xs xl:text-sm font-black text-emerald-950 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
              {task.focusChip}
            </span>
          </div>

          <div className="rounded-2xl bg-emerald-50/75 border border-emerald-200 px-5 py-3.5 xl:py-4 text-lg xl:text-2xl font-black text-slate-900 leading-relaxed">
            {task.sampleSentence}
          </div>
        </section>

        {/* 三選一作答卡 */}
        <section
          aria-label="雙關與語詞選項"
          className={
            isWideCards
              ? 'flex flex-col gap-2.5 xl:gap-3'
              : 'grid grid-cols-1 md:grid-cols-3 gap-3 xl:gap-4'
          }
        >
          {task.options.map((opt, idx) => {
            const isSelected = selectedId === opt.id;
            const isWrongMarked = wrongId === opt.id;
            const isCorrectShown = solved && opt.id === task.correctOptionId;

            if (isWideCards) {
              return (
                <button
                  key={opt.id}
                  id={`btn-md-4b-l01-s2-opt-${idx}`}
                  data-testid={`md-4b-l01-s2-opt-${idx}`}
                  data-option-id={opt.id}
                  type="button"
                  disabled={solved}
                  onClick={() => handleSelect(opt.id)}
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
                        {opt.subLabel}
                      </div>
                    </div>
                  </div>
                  {isWrongMarked && (
                    <span className="text-xs font-black text-amber-900 bg-amber-200 px-2.5 py-0.5 rounded-full shrink-0">
                      再看語境
                    </span>
                  )}
                  {isCorrectShown && (
                    <span className="text-xs font-black text-emerald-900 bg-emerald-200 px-2.5 py-0.5 rounded-full shrink-0">
                      解碼成功
                    </span>
                  )}
                </button>
              );
            }

            return (
              <button
                key={opt.id}
                id={`btn-md-4b-l01-s2-opt-${idx}`}
                data-testid={`md-4b-l01-s2-opt-${idx}`}
                data-option-id={opt.id}
                type="button"
                disabled={solved}
                onClick={() => handleSelect(opt.id)}
                className={`touch-target pit-btn rounded-3xl border-2 p-4 xl:p-5 flex flex-col items-center justify-between gap-2 text-center cursor-pointer transition-all ${
                  isCorrectShown
                    ? 'bg-emerald-50 border-emerald-600 shadow-[0_4px_0_#059669]'
                    : isWrongMarked
                      ? 'bg-amber-50 border-amber-500 shadow-[0_4px_0_#d97706]'
                      : isSelected
                        ? 'bg-emerald-50 border-emerald-700 shadow-[0_4px_0_#15803d]'
                        : 'bg-white border-slate-300 hover:border-emerald-500 shadow-[0_4px_0_#cbd5e1]'
                }`}
              >
                <div className="w-full flex items-center justify-between">
                  <span
                    className={`w-8 h-8 rounded-xl text-sm font-black flex items-center justify-center ${
                      isCorrectShown
                        ? 'bg-emerald-600 text-white'
                        : isSelected
                          ? 'bg-emerald-700 text-white'
                          : 'bg-slate-900 text-white'
                    }`}
                  >
                    {idx + 1}
                  </span>
                  {isWrongMarked && (
                    <span className="text-xs font-black text-amber-900 bg-amber-200 px-2.5 py-0.5 rounded-full">
                      再看提示
                    </span>
                  )}
                  {isCorrectShown && (
                    <span className="text-xs font-black text-emerald-900 bg-emerald-200 px-2.5 py-0.5 rounded-full">
                      品味精準
                    </span>
                  )}
                </div>

                <div className="text-2xl xl:text-3xl font-black text-slate-950 tracking-wide py-1">
                  {opt.label}
                </div>

                <div className="text-xs xl:text-sm font-bold text-slate-600 leading-snug">
                  {opt.subLabel}
                </div>
              </button>
            );
          })}
        </section>
      </div>
    </StageLayout>
  );
};
