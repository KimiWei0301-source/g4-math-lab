import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, Sparkles, Type } from 'lucide-react';
import { MissionCard } from '../../../components/MissionCard';
import { RuleBanner } from '../../../components/RuleBanner';
import { StageLayout } from '../../../components/StageLayout';
import { useProgress } from '../../../storage/ProgressContext';
import type { StageProps } from '../../math-4a-unit09/stages/Stage1TankFiller';
import { MANDARIN_L08_STAGES } from '../data/stages';
import {
  evaluateL08Stage1Answer,
  generateL08Stage1Round,
  type L08Stage1Round,
} from '../mandarinL08Engine';

/**
 * 第 1 關｜「屯」字偵探＆多音字館
 * - 每輪 4 題受控隨機產出，涵蓋「屯」部件造字與筆畫觀察、本課形近字（措／錯、柱／住、折／拆、帥／師、概／既）、語境多音字（倒、折、重）
 * - 答錯不洩答、保留原本選擇並即時給予部件／語境線索，零紅叉、零中文 TTS
 */
export const Stage1WordDetective: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng: rngProp,
}) => {
  const stageMeta = MANDARIN_L08_STAGES[0];
  const { markStageEnter, markMistake, markComplete } = useProgress();
  const rng = rngProp ?? Math.random;

  const [round, setRound] = useState<L08Stage1Round>(() => generateL08Stage1Round(rng));
  const seenSignaturesRef = useRef<Set<string>>(new Set([round.signature]));

  const [stepIdx, setStepIdx] = useState(0);
  const [showMission, setShowMission] = useState(true);
  const [showRule, setShowRule] = useState(false);

  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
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

  const currentQ = round.questions[stepIdx];

  const resetQuestionState = () => {
    setSelectedOptionId(null);
    setWrongAttemptedId(null);
    setSolved(false);
    setFeedback(null);
    setFeedbackTone('info');
  };

  const handleSelectOption = (optionId: string) => {
    if (solved) return;
    setSelectedOptionId(optionId);
    if (wrongAttemptedId && wrongAttemptedId !== optionId) {
      setWrongAttemptedId(null);
    }
    setFeedback(null);
    setFeedbackTone('info');
  };

  const handleSubmit = () => {
    if (solved) return;
    const ev = evaluateL08Stage1Answer(currentQ, selectedOptionId);
    if (ev.passed) {
      setSolved(true);
      setWrongAttemptedId(null);
      setFeedback(ev.feedback);
      setFeedbackTone('success');
      return;
    }
    if (ev.reasonKey === 'wrong_option' && selectedOptionId) {
      setWrongAttemptedId(selectedOptionId);
      markMistake(unit.id, stageMeta.id, `md_l08_s1_${currentQ.id}_${selectedOptionId}`);
    }
    setFeedback(ev.feedback);
    setFeedbackTone('hint');
  };

  const handleNext = () => {
    if (stepIdx < round.questions.length - 1) {
      setStepIdx((prev) => prev + 1);
      resetQuestionState();
    } else {
      markComplete(unit.id, stageMeta.id);
      setShowRule(true);
    }
  };

  const handleReplayNewRound = () => {
    const fresh = generateL08Stage1Round(rng, seenSignaturesRef.current);
    seenSignaturesRef.current.add(fresh.signature);
    setRound(fresh);
    setStepIdx(0);
    resetQuestionState();
    setShowRule(false);
    setShowMission(false);
    markStageEnter(unit.id, stageMeta.id);
  };

  const categoryBadgeStyle =
    currentQ.category === 'tun_radical'
      ? 'bg-rose-700 text-white'
      : currentQ.category === 'confusable'
        ? 'bg-sky-700 text-white'
        : 'bg-indigo-700 text-white';

  return (
    <StageLayout
      unit={unit}
      stageNumber={stageMeta.stageNumber}
      stageTitle={stageMeta.title}
      stepIndex={stepIdx}
      totalSteps={round.questions.length}
      compactPrompt={currentQ.prompt}
      feedbackMessage={feedback}
      feedbackTone={feedbackTone}
      onBackToHub={onBackToHub}
      onReopenMission={() => setShowMission(true)}
      bottomControls={
        <div className="w-full flex items-center justify-between gap-3 flex-wrap">
          <div className="text-sm xl:text-base font-bold text-slate-600">
            {solved
              ? '偵探推理完成囉！點右側按鈕挑戰下一題。'
              : selectedOptionId
                ? '已選好你的推理卡片，按下右側「送出推理」檢查！'
                : '細讀雨天生活例句的語境，點選下方最合理的卡片！'}
          </div>

          <div className="flex items-center gap-2.5 ml-auto">
            {!solved ? (
              <button
                id="btn-md-l08-s1-submit"
                data-testid="md-l08-s1-submit"
                type="button"
                onClick={handleSubmit}
                className="pit-btn px-6 py-3 rounded-2xl bg-rose-600 hover:bg-rose-500 text-white font-black text-lg shadow-[0_4px_0_#9f1239] flex items-center gap-2 cursor-pointer"
              >
                <Check className="w-5 h-5 stroke-[3]" />
                <span>送出推理</span>
              </button>
            ) : (
              <button
                id="btn-md-l08-s1-next"
                data-testid="md-l08-s1-next"
                type="button"
                onClick={handleNext}
                className="pit-btn px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-lg shadow-[0_4px_0_#065f46] flex items-center gap-2 cursor-pointer"
              >
                <span>
                  {stepIdx < round.questions.length - 1 ? '下一道偵探謎題' : '領取屯字筆畫放大鏡！'}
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
              stepTotal={round.questions.length}
              title="歡迎來到「屯」字偵探＆多音字館！"
              onStart={() => setShowMission(false)}
            >
              <p>
                大姐姐的雨天線索裡藏著共同部件「<strong>屯</strong>」（<strong>頓、純、鈍、囤</strong>）、形近字（<strong>措／錯、柱／住、折／拆、帥／師、概／既</strong>）與語境多音字（<strong>倒、折、重</strong>）。
              </p>
              <p>
                不用死背罰寫！請讀懂完整句子語境，從部件位置與字義推理出正確答案。
              </p>
            </MissionCard>
          )}

          {showRule && (
            <RuleBanner
              stageTitle={stageMeta.title}
              ruleSummary={stageMeta.ruleSummary}
              badge={stageMeta.badge}
              hubLabel={unit.hubLabel}
              ruleHeading="騎樓大俠的部件與字音筆記"
              successTag="過關成功・掌握部件避讓與語境辨字！"
              onBackToHub={onBackToHub}
              onReplayNewRound={handleReplayNewRound}
              onNextStage={onNextStage}
            />
          )}
        </>
      }
    >
      <div
        data-testid="md-l08-s1-root"
        data-round-signature={round.signature}
        data-question-id={currentQ.id}
        data-category={currentQ.category}
        className="w-full max-w-5xl flex flex-col gap-3 xl:gap-4"
      >
        {/* 雨天騎樓例句線索卡 */}
        <section className="bg-white rounded-3xl border-2 border-rose-300 shadow-sm p-4 xl:p-6 space-y-3">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span
              className={`inline-flex items-center gap-1.5 text-xs xl:text-sm font-black px-3 py-1 rounded-xl ${categoryBadgeStyle}`}
            >
              <Type className="w-4 h-4 shrink-0" />
              <span>{currentQ.categoryLabel}</span>
            </span>

            <span
              data-testid="md-l08-s1-focus-badge"
              className="text-sm xl:text-base font-black bg-rose-100 text-rose-950 border-2 border-rose-300 px-3.5 py-1 rounded-xl"
            >
              {currentQ.focusBadge}
            </span>
          </div>

          <div className="rounded-2xl bg-slate-50 border-2 border-rose-200 px-5 py-4 xl:py-5">
            <p className="reading-copy font-black text-slate-900 tracking-wide">
              {currentQ.sentence}
            </p>
          </div>
        </section>

        {/* 三張觸控推理選項卡 */}
        <section
          aria-label="字音與部件推理選項"
          className="grid grid-cols-1 md:grid-cols-3 gap-3 xl:gap-4"
        >
          {currentQ.options.map((opt, idx) => {
            const isSelected = selectedOptionId === opt.id;
            const isWrongTry = !solved && wrongAttemptedId === opt.id;
            const isSolvedCorrect = solved && opt.isCorrect;

            return (
              <button
                key={opt.id}
                id={`btn-md-l08-s1-opt-${idx}`}
                data-testid={`md-l08-s1-opt-${idx}`}
                data-option-id={opt.id}
                data-correct={opt.isCorrect ? 'true' : 'false'}
                data-selected={isSelected ? 'true' : 'false'}
                type="button"
                disabled={solved}
                aria-pressed={isSelected}
                onClick={() => handleSelectOption(opt.id)}
                className={`pit-btn rounded-3xl border-2 p-4 xl:p-5 text-left flex flex-col justify-between gap-2 cursor-pointer disabled:cursor-default ${
                  isSolvedCorrect
                    ? 'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-200 shadow-[0_4px_0_#059669]'
                    : isWrongTry
                      ? 'bg-amber-50 border-amber-500 ring-2 ring-amber-300 shadow-[0_4px_0_#d97706]'
                      : isSelected
                        ? 'bg-rose-50 border-rose-700 ring-2 ring-rose-200 shadow-[0_4px_0_#be123c]'
                        : 'bg-white hover:bg-rose-50/50 border-slate-300 hover:border-rose-400 shadow-[0_4px_0_#cbd5e1]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`w-8 h-8 rounded-xl font-black text-sm flex items-center justify-center shrink-0 tabular-nums-mono ${
                      isSolvedCorrect
                        ? 'bg-emerald-600 text-white'
                        : isSelected
                          ? 'bg-rose-700 text-white'
                          : 'bg-slate-800 text-rose-200'
                    }`}
                  >
                    {idx + 1}
                  </span>
                  {isSolvedCorrect && (
                    <span className="inline-flex items-center gap-1 text-xs font-black text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-full">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>推理正確</span>
                    </span>
                  )}
                  {isWrongTry && (
                    <span className="text-xs font-black text-amber-900 bg-amber-200/80 px-2.5 py-0.5 rounded-full">
                      再看線索
                    </span>
                  )}
                </div>

                <div className="text-center py-1 xl:py-2">
                  <div className="text-3xl xl:text-4xl font-black text-slate-950 tracking-wide">
                    {opt.label}
                  </div>
                </div>

                <p className="text-xs lg:text-sm font-bold text-slate-600 text-center leading-snug">
                  {opt.sublabel}
                </p>
              </button>
            );
          })}
        </section>
      </div>
    </StageLayout>
  );
};
