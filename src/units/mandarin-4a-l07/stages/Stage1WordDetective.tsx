import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, Sparkles, Type } from 'lucide-react';
import { MissionCard } from '../../../components/MissionCard';
import { RuleBanner } from '../../../components/RuleBanner';
import { StageLayout } from '../../../components/StageLayout';
import { useProgress } from '../../../storage/ProgressContext';
import type { StageProps } from '../../math-4a-unit09/stages/Stage1TankFiller';
import { MANDARIN_L07_STAGES } from '../data/stages';
import {
  evaluateStage1Answer,
  generateStage1Round,
  type Stage1Round,
} from '../mandarinL07Engine';

/**
 * 第 1 關｜部件＆多音字烘焙坊（欠／攵 造字推理、度／渡・徵／微・擊／繫 形近字、禁／教 多音字）
 * - 每輪 4 題受控隨機產出，涵蓋三大語文能力
 * - 答錯不洩答、保留原本選擇並即時給予部件／語境線索，零紅叉、零中文 TTS
 */
export const Stage1WordDetective: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng: rngProp,
}) => {
  const stageMeta = MANDARIN_L07_STAGES[0];
  const { markStageEnter, markMistake, markComplete } = useProgress();
  const rng = rngProp ?? Math.random;

  const [round, setRound] = useState<Stage1Round>(() => generateStage1Round(rng));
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
    const ev = evaluateStage1Answer(currentQ, selectedOptionId);
    if (ev.passed) {
      setSolved(true);
      setWrongAttemptedId(null);
      setFeedback(ev.feedback);
      setFeedbackTone('success');
      return;
    }
    if (ev.reasonKey === 'wrong_option' && selectedOptionId) {
      setWrongAttemptedId(selectedOptionId);
      markMistake(unit.id, stageMeta.id, `md_l07_s1_${currentQ.id}_${selectedOptionId}`);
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
    const fresh = generateStage1Round(rng, seenSignaturesRef.current);
    seenSignaturesRef.current.add(fresh.signature);
    setRound(fresh);
    setStepIdx(0);
    resetQuestionState();
    setShowRule(false);
    setShowMission(false);
    markStageEnter(unit.id, stageMeta.id);
  };

  const categoryBadgeStyle =
    currentQ.category === 'radical'
      ? 'bg-amber-700 text-white'
      : currentQ.category === 'confusable'
        ? 'bg-emerald-700 text-white'
        : 'bg-sky-700 text-white';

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
              ? '這題推理完成囉！點右側按鈕挑戰下一題。'
              : selectedOptionId
                ? '已選好你的推理卡片，按下右側「送出推理」驗證！'
                : '讀懂烘焙例句的語境，再點選下方最合理的卡片！'}
          </div>

          <div className="flex items-center gap-2.5 ml-auto">
            {!solved ? (
              <button
                id="btn-md-s1-submit"
                data-testid="md-s1-submit"
                type="button"
                onClick={handleSubmit}
                className="pit-btn px-6 py-3 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-lg shadow-[0_4px_0_#b45309] flex items-center gap-2 cursor-pointer"
              >
                <Check className="w-5 h-5 stroke-[3]" />
                <span>送出推理</span>
              </button>
            ) : (
              <button
                id="btn-md-s1-next"
                data-testid="md-s1-next"
                type="button"
                onClick={handleNext}
                className="pit-btn px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-lg shadow-[0_4px_0_#065f46] flex items-center gap-2 cursor-pointer"
              >
                <span>
                  {stepIdx < round.questions.length - 1 ? '下一道字音任務' : '領取部件揉麵印章！'}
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
              title="歡迎來到部件＆多音字烘焙坊！"
              onStart={() => setShowMission(false)}
            >
              <p>
                松鼠先生正在整理烘焙筆記，裡面藏著長得很像的部件「<strong>欠／攵</strong>」、形近字（<strong>度／渡、徵／微、擊／繫</strong>）和多音字（<strong>禁、教</strong>）。
              </p>
              <p>
                不用死背注音！請先讀懂完整生活例句，從「字義與動作來源」推理出正確答案。
              </p>
            </MissionCard>
          )}

          {showRule && (
            <RuleBanner
              stageTitle={stageMeta.title}
              ruleSummary={stageMeta.ruleSummary}
              badge={stageMeta.badge}
              hubLabel={unit.hubLabel}
              ruleHeading="松鼠先生的語文烘焙筆記"
              successTag="過關成功・掌握造字與語境辨字！"
              onBackToHub={onBackToHub}
              onReplayNewRound={handleReplayNewRound}
              onNextStage={onNextStage}
            />
          )}
        </>
      }
    >
      <div
        data-testid="md-l07-s1-root"
        data-round-signature={round.signature}
        data-question-id={currentQ.id}
        data-category={currentQ.category}
        className="w-full max-w-5xl flex flex-col gap-3 xl:gap-4"
      >
        {/* 烘焙例句黑板卡 */}
        <section className="bg-white rounded-3xl border-2 border-amber-300 shadow-sm p-4 xl:p-6 space-y-3">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span
              className={`inline-flex items-center gap-1.5 text-xs xl:text-sm font-black px-3 py-1 rounded-xl ${categoryBadgeStyle}`}
            >
              <Type className="w-4 h-4 shrink-0" />
              <span>{currentQ.categoryLabel}</span>
            </span>

            <span
              data-testid="md-s1-focus-badge"
              className="text-sm xl:text-base font-black bg-amber-100 text-amber-950 border-2 border-amber-300 px-3.5 py-1 rounded-xl"
            >
              {currentQ.focusBadge}
            </span>
          </div>

          <div className="rounded-2xl bg-amber-50/80 border-2 border-amber-200 px-5 py-4 xl:py-5">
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
                id={`btn-md-s1-opt-${idx}`}
                data-testid={`md-s1-opt-${idx}`}
                data-option-id={opt.id}
                data-correct={opt.isCorrect ? 'true' : 'false'}
                data-selected={isSelected ? 'true' : 'false'}
                type="button"
                disabled={solved}
                aria-pressed={isSelected}
                onClick={() => handleSelectOption(opt.id)}
                className={`pit-btn rounded-3xl border-2 p-4 xl:p-5 text-left flex flex-col justify-between gap-2.5 cursor-pointer disabled:cursor-default ${
                  isSolvedCorrect
                    ? 'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-200 text-emerald-950 shadow-[0_4px_0_#059669]'
                    : isWrongTry
                      ? 'bg-amber-50 border-amber-500 ring-2 ring-amber-300 text-slate-950 shadow-[0_4px_0_#d97706]'
                      : isSelected
                        ? 'bg-amber-100/80 border-amber-700 ring-2 ring-amber-300 text-slate-950 shadow-[0_4px_0_#92400e]'
                        : 'bg-white hover:bg-amber-50/50 border-slate-300 hover:border-amber-500 text-slate-900 shadow-[0_4px_0_#cbd5e1]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`text-2xl xl:text-3xl font-black px-3.5 py-1.5 rounded-2xl ${
                      isSolvedCorrect
                        ? 'bg-emerald-600 text-white'
                        : isSelected
                          ? 'bg-amber-800 text-white'
                          : 'bg-slate-900 text-amber-300'
                    }`}
                  >
                    {opt.label}
                  </span>

                  {isSolvedCorrect ? (
                    <span className="inline-flex items-center gap-1 text-xs font-black bg-emerald-600 text-white px-2.5 py-1 rounded-full">
                      <Sparkles className="w-3.5 h-3.5" />
                      正解
                    </span>
                  ) : isWrongTry ? (
                    <span className="text-xs font-black bg-amber-200 text-amber-950 px-2.5 py-1 rounded-full">
                      再想一想
                    </span>
                  ) : isSelected ? (
                    <span className="inline-flex items-center gap-1 text-xs font-black bg-amber-700 text-white px-2.5 py-1 rounded-full">
                      <Check className="w-3 h-3 stroke-[3]" />
                      已選取
                    </span>
                  ) : null}
                </div>

                <p className="text-sm xl:text-base font-bold text-slate-700 leading-relaxed">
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
