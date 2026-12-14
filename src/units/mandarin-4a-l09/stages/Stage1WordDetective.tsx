import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, Sparkles, Type } from 'lucide-react';
import { MissionCard } from '../../../components/MissionCard';
import { RuleBanner } from '../../../components/RuleBanner';
import { StageLayout } from '../../../components/StageLayout';
import { useProgress } from '../../../storage/ProgressContext';
import type { StageProps } from '../../math-4a-unit09/stages/Stage1TankFiller';
import { MANDARIN_L09_STAGES } from '../data/stages';
import {
  evaluateL09Stage1Answer,
  generateL09Stage1Round,
  type L09Stage1Round,
} from '../mandarinL09Engine';

/**
 * 第 1 關｜「囪／囟」辨字弓箭庫
 * - 每輪 4 題受控隨機產出，涵蓋相近部件「囪（總、窗）vs. 囟（腦、惱）」、本課形近字（箭／剪、博／搏、吵／抄）、語境多音字（惡、散）
 * - 答錯不洩答、保留原本選擇並即時給予部首／語境線索，零紅叉、零中文 TTS
 */
export const Stage1WordDetective: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng: rngProp,
}) => {
  const stageMeta = MANDARIN_L09_STAGES[0];
  const { markStageEnter, markMistake, markComplete } = useProgress();
  const rng = rngProp ?? Math.random;

  const [round, setRound] = useState<L09Stage1Round>(() => generateL09Stage1Round(rng));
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
    const ev = evaluateL09Stage1Answer(currentQ, selectedOptionId);
    if (ev.passed) {
      setSolved(true);
      setWrongAttemptedId(null);
      setFeedback(ev.feedback);
      setFeedbackTone('success');
      return;
    }
    if (ev.reasonKey === 'wrong_option' && selectedOptionId) {
      setWrongAttemptedId(selectedOptionId);
      markMistake(unit.id, stageMeta.id, `md_l09_s1_${currentQ.id}_${selectedOptionId}`);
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
    const fresh = generateL09Stage1Round(rng, seenSignaturesRef.current);
    seenSignaturesRef.current.add(fresh.signature);
    setRound(fresh);
    setStepIdx(0);
    resetQuestionState();
    setShowRule(false);
    setShowMission(false);
    markStageEnter(unit.id, stageMeta.id);
  };

  const categoryBadgeStyle =
    currentQ.category === 'radical_cong_xin'
      ? 'bg-indigo-700 text-white'
      : currentQ.category === 'confusable'
        ? 'bg-amber-700 text-white'
        : 'bg-teal-700 text-white';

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
              ? '弓箭辨字命中紅心！點右側按鈕挑戰下一題。'
              : selectedOptionId
                ? '已選好你的辨識卡片，按下右側「送出辨識」驗證！'
                : '讀懂王宮例句語境，從部首與字義推理出正確卡片！'}
          </div>

          <div className="flex items-center gap-2.5 ml-auto">
            {!solved ? (
              <button
                id="btn-md-l09-s1-submit"
                data-testid="md-l09-s1-submit"
                type="button"
                onClick={handleSubmit}
                className="pit-btn px-6 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-black text-lg shadow-[0_4px_0_#312e81] flex items-center gap-2 cursor-pointer"
              >
                <Check className="w-5 h-5 stroke-[3]" />
                <span>送出辨識</span>
              </button>
            ) : (
              <button
                id="btn-md-l09-s1-next"
                data-testid="md-l09-s1-next"
                type="button"
                onClick={handleNext}
                className="pit-btn px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-lg shadow-[0_4px_0_#065f46] flex items-center gap-2 cursor-pointer"
              >
                <span>
                  {stepIdx < round.questions.length - 1 ? '下一支辨字羽箭' : '領取羽箭辨字火眼章！'}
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
              title="歡迎來到「囪／囟」辨字弓箭庫！"
              onStart={() => setShowMission(false)}
            >
              <p>
                王宮弓箭庫裡藏著長得很像的部件「<strong>囪（總、窗）</strong> vs. <strong>囟（腦、惱）</strong>」、形近字（<strong>箭／剪、博／搏、吵／抄</strong>）以及語境多音字（<strong>惡、散</strong>）。
              </p>
              <p>
                不用死背罰寫！先讀懂句子語境，觀察部首與結構就能精準命中紅心。
              </p>
            </MissionCard>
          )}

          {showRule && (
            <RuleBanner
              stageTitle={stageMeta.title}
              ruleSummary={stageMeta.ruleSummary}
              badge={stageMeta.badge}
              hubLabel={unit.hubLabel}
              ruleHeading="王宮弓箭庫的辨字秘笈"
              successTag="過關成功・精準分辨「囪／囟」與多音字！"
              onBackToHub={onBackToHub}
              onReplayNewRound={handleReplayNewRound}
              onNextStage={onNextStage}
            />
          )}
        </>
      }
    >
      <div
        data-testid="md-l09-s1-root"
        data-round-signature={round.signature}
        data-question-id={currentQ.id}
        data-category={currentQ.category}
        className="w-full max-w-5xl flex flex-col gap-3 xl:gap-4"
      >
        <section className="bg-white rounded-3xl border-2 border-indigo-300 shadow-sm p-4 xl:p-6 space-y-3">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span
              className={`inline-flex items-center gap-1.5 text-xs xl:text-sm font-black px-3 py-1 rounded-xl ${categoryBadgeStyle}`}
            >
              <Type className="w-4 h-4 shrink-0" />
              <span>{currentQ.categoryLabel}</span>
            </span>

            <span
              data-testid="md-l09-s1-focus-badge"
              className="text-sm xl:text-base font-black bg-indigo-50 text-indigo-950 border-2 border-indigo-200 px-3.5 py-1 rounded-xl"
            >
              {currentQ.focusBadge}
            </span>
          </div>

          <div className="rounded-2xl bg-slate-50 border-2 border-indigo-200 px-5 py-4 xl:py-5">
            <p className="reading-copy font-black text-slate-900 tracking-wide">
              {currentQ.sentence}
            </p>
          </div>
        </section>

        <section
          aria-label="字形與多音字推理選項"
          className="grid grid-cols-1 md:grid-cols-3 gap-3 xl:gap-4"
        >
          {currentQ.options.map((opt, idx) => {
            const isSelected = selectedOptionId === opt.id;
            const isWrongTry = !solved && wrongAttemptedId === opt.id;
            const isSolvedCorrect = solved && opt.isCorrect;

            return (
              <button
                key={opt.id}
                id={`btn-md-l09-s1-opt-${idx}`}
                data-testid={`md-l09-s1-opt-${idx}`}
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
                        ? 'bg-indigo-50 border-indigo-700 ring-2 ring-indigo-200 shadow-[0_4px_0_#312e81]'
                        : 'bg-white hover:bg-indigo-50/50 border-slate-300 hover:border-indigo-400 shadow-[0_4px_0_#cbd5e1]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`w-8 h-8 rounded-xl font-black text-sm flex items-center justify-center shrink-0 tabular-nums-mono ${
                      isSolvedCorrect
                        ? 'bg-emerald-600 text-white'
                        : isSelected
                          ? 'bg-indigo-700 text-white'
                          : 'bg-slate-800 text-indigo-200'
                    }`}
                  >
                    {idx + 1}
                  </span>
                  {isSolvedCorrect && (
                    <span className="inline-flex items-center gap-1 text-xs font-black text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-full">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>命中紅心</span>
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
