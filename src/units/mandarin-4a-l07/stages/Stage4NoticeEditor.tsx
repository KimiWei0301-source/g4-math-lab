import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, ClipboardCheck, Pin, Sparkles } from 'lucide-react';
import { MissionCard } from '../../../components/MissionCard';
import { RuleBanner } from '../../../components/RuleBanner';
import { StageLayout } from '../../../components/StageLayout';
import { useProgress } from '../../../storage/ProgressContext';
import type { StageProps } from '../../math-4a-unit09/stages/Stage1TankFiller';
import { MANDARIN_L07_STAGES } from '../data/stages';
import {
  evaluateStage4Answer,
  generateStage4Round,
  type Stage4Round,
} from '../mandarinL07Engine';

/**
 * 第 4 關｜麵包店「啟事」小主編
 * - 模擬麵包樹木頭布告欄草稿，每輪 3 題：
 *   1～2 題揪出「免費試吃／徵學徒／尋物／分享會啟事」缺漏要素，即時貼紙補齊預覽
 *   第 3 題破解同音易錯字「啟事（公開通知事情）vs. 啟示（啟發道理）」
 * - 答錯不洩答、保留選擇並即時給針對性線索；零紅叉、零中文 TTS
 */
export const Stage4NoticeEditor: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng: rngProp,
}) => {
  const stageMeta = MANDARIN_L07_STAGES[3];
  const { markStageEnter, markMistake, markComplete } = useProgress();
  const rng = rngProp ?? Math.random;

  const [round, setRound] = useState<Stage4Round>(() => generateStage4Round(rng));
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
  const selectedOpt = currentQ.options.find((o) => o.id === selectedOptionId) ?? null;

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
    const ev = evaluateStage4Answer(currentQ, selectedOptionId);
    if (ev.passed) {
      setSolved(true);
      setWrongAttemptedId(null);
      setFeedback(ev.feedback);
      setFeedbackTone('success');
      return;
    }
    if (ev.reasonKey === 'wrong_option' && selectedOptionId) {
      setWrongAttemptedId(selectedOptionId);
      markMistake(unit.id, stageMeta.id, `md_l07_s4_${currentQ.id}_${selectedOptionId}`);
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
    const fresh = generateStage4Round(rng, seenSignaturesRef.current);
    seenSignaturesRef.current.add(fresh.signature);
    setRound(fresh);
    setStepIdx(0);
    resetQuestionState();
    setShowRule(false);
    setShowMission(false);
    markStageEnter(unit.id, stageMeta.id);
  };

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
              ? '這張布告欄已經校對完成！點右側繼續下一件主編任務。'
              : currentQ.kind === 'missing_element'
                ? '點選一張便利貼試貼到木頭布告欄上，確認完整後按下「核准張貼」！'
                : '看清「啟事（通知事情）」與「啟示（啟發道理）」，選出正確詞語！'}
          </div>

          <div className="flex items-center gap-2.5 ml-auto">
            {!solved ? (
              <button
                id="btn-md-s4-submit"
                data-testid="md-s4-submit"
                type="button"
                onClick={handleSubmit}
                className="pit-btn px-6 py-3 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-lg shadow-[0_4px_0_#b45309] flex items-center gap-2 cursor-pointer"
              >
                <Check className="w-5 h-5 stroke-[3]" />
                <span>{currentQ.kind === 'missing_element' ? '核准張貼' : '確認校對'}</span>
              </button>
            ) : (
              <button
                id="btn-md-s4-next"
                data-testid="md-s4-next"
                type="button"
                onClick={handleNext}
                className="pit-btn px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-lg shadow-[0_4px_0_#065f46] flex items-center gap-2 cursor-pointer"
              >
                <span>
                  {stepIdx < round.questions.length - 1 ? '下一張布告校對' : '領取布告欄主編印章！'}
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
              title="麵包樹布告欄「啟事」小主編上工囉！"
              onStart={() => setShowMission(false)}
            >
              <p>
                松鼠先生要在麵包樹布告欄張貼「<strong>免費試吃啟事</strong>」「<strong>徵學徒啟事</strong>」或「<strong>尋物啟事</strong>」，但草稿漏了關鍵資訊！
              </p>
              <p>
                請幫他補齊缺漏的要素，也要把關最容易搞混的同音字「<strong>啟事 vs. 啟示</strong>」！
              </p>
            </MissionCard>
          )}

          {showRule && (
            <RuleBanner
              stageTitle={stageMeta.title}
              ruleSummary={stageMeta.ruleSummary}
              badge={stageMeta.badge}
              hubLabel={unit.hubLabel}
              ruleHeading="布告欄主編的一句話祕訣"
              successTag="過關成功・成為啟事校對小主編！"
              onBackToHub={onBackToHub}
              onReplayNewRound={handleReplayNewRound}
              onNextStage={onNextStage}
            />
          )}
        </>
      }
    >
      <div
        data-testid="md-l07-s4-root"
        data-round-signature={round.signature}
        data-question-id={currentQ.id}
        data-question-kind={currentQ.kind}
        className="w-full max-w-5xl"
      >
        {currentQ.kind === 'missing_element' ? (
          <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] gap-3 xl:gap-4 items-stretch">
            {/* 左側：模擬麵包樹木頭布告欄草稿 */}
            <section
              aria-label="麵包樹木頭布告欄草稿"
              className="rounded-3xl bg-amber-900 border-4 border-amber-950 p-3 xl:p-4 shadow-md flex flex-col"
            >
              <div className="flex-1 rounded-2xl bg-amber-50 border-2 border-amber-200 p-4 xl:p-5 flex flex-col justify-between gap-2.5">
                <div className="flex items-center justify-between gap-2 border-b-2 border-amber-200 pb-2">
                  <div className="flex items-center gap-2">
                    <span className="w-8 h-8 rounded-full bg-amber-700 text-amber-100 flex items-center justify-center shrink-0">
                      <Pin className="w-4 h-4" />
                    </span>
                    <h2 className="text-xl xl:text-2xl font-black text-amber-950">
                      《{currentQ.noticeTitle}》
                    </h2>
                  </div>
                  <span className="text-xs font-black bg-amber-200 text-amber-950 px-2.5 py-1 rounded-full">
                    草稿校對中
                  </span>
                </div>

                <div className="space-y-2">
                  {currentQ.fields.map((field) => {
                    const isMissing = field.value === null;
                    return (
                      <div
                        key={field.key}
                        data-testid={`md-s4-field-${field.key}`}
                        data-missing={isMissing ? 'true' : 'false'}
                        className={`rounded-xl border-2 px-3.5 py-2 flex items-start gap-2.5 ${
                          isMissing
                            ? solved
                              ? 'bg-emerald-50 border-emerald-500 text-emerald-950'
                              : selectedOpt
                                ? 'bg-amber-100 border-amber-600 text-amber-950'
                                : 'bg-white border-dashed border-amber-500 text-amber-900'
                            : 'bg-white/90 border-amber-200/90 text-slate-800'
                        }`}
                      >
                        <span
                          className={`text-xs xl:text-sm font-black px-2 py-0.5 rounded-lg shrink-0 ${
                            isMissing
                              ? solved
                                ? 'bg-emerald-600 text-white'
                                : 'bg-amber-700 text-white'
                              : 'bg-amber-100 text-amber-950'
                          }`}
                        >
                          {field.label}
                        </span>
                        <p className="text-sm xl:text-base font-bold leading-snug flex-1">
                          {isMissing
                            ? selectedOpt
                              ? selectedOpt.previewText
                              : '（草稿漏寫這項重要資訊！請點選右側便利貼補上）'
                            : field.value}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* 右側：3 張可貼上的主編便利貼 */}
            <section
              aria-label="主編補齊便利貼選項"
              className="bg-white rounded-3xl border-2 border-amber-300 shadow-sm p-4 flex flex-col justify-between gap-2.5"
            >
              <div className="flex items-center gap-2">
                <ClipboardCheck className="w-5 h-5 text-amber-800 shrink-0" />
                <h3 className="text-base xl:text-lg font-black text-slate-900">
                  點選 1 張便利貼補齊啟事
                </h3>
              </div>

              <div className="flex-1 flex flex-col justify-center gap-2.5">
                {currentQ.options.map((opt, idx) => {
                  const isSelected = selectedOptionId === opt.id;
                  const isWrongTry = !solved && wrongAttemptedId === opt.id;
                  const isSolvedCorrect = solved && opt.isCorrect;

                  return (
                    <button
                      key={opt.id}
                      id={`btn-md-s4-opt-${idx}`}
                      data-testid={`md-s4-opt-${idx}`}
                      data-option-id={opt.id}
                      data-correct={opt.isCorrect ? 'true' : 'false'}
                      data-selected={isSelected ? 'true' : 'false'}
                      type="button"
                      disabled={solved}
                      aria-pressed={isSelected}
                      onClick={() => handleSelectOption(opt.id)}
                      className={`pit-btn w-full rounded-2xl border-2 px-3.5 py-3 text-left flex items-start gap-2.5 cursor-pointer disabled:cursor-default ${
                        isSolvedCorrect
                          ? 'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-200 text-emerald-950'
                          : isWrongTry
                            ? 'bg-amber-50 border-amber-500 ring-2 ring-amber-300 text-slate-950'
                            : isSelected
                              ? 'bg-amber-100/85 border-amber-700 ring-2 ring-amber-300 text-slate-950'
                              : 'bg-amber-50/45 hover:bg-amber-50 border-amber-200 hover:border-amber-500 text-slate-900'
                      }`}
                    >
                      <span
                        className={`w-7 h-7 rounded-lg text-xs font-black flex items-center justify-center shrink-0 mt-0.5 tabular-nums-mono ${
                          isSolvedCorrect
                            ? 'bg-emerald-600 text-white'
                            : isSelected
                              ? 'bg-amber-800 text-white'
                              : 'bg-slate-800 text-amber-300'
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <span className="text-sm xl:text-base font-bold leading-snug flex-1">
                        {opt.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>
        ) : (
          /* 同音易錯字：啟事 vs. 啟示 校對木板 */
          <div className="flex flex-col gap-3 xl:gap-4">
            <section className="rounded-3xl bg-amber-900 border-4 border-amber-950 p-3 xl:p-4 shadow-md">
              <div className="rounded-2xl bg-amber-50 border-2 border-amber-200 p-5 xl:p-6 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs xl:text-sm font-black bg-amber-800 text-white px-3 py-1 rounded-xl">
                    <Pin className="w-4 h-4 shrink-0" />
                    <span>{currentQ.boardLabel}・同音字大破解</span>
                  </span>
                  <span className="text-xs xl:text-sm font-black text-amber-900 bg-amber-200/80 px-3 py-1 rounded-full">
                    啟事 vs. 啟示
                  </span>
                </div>

                <p className="reading-copy font-black text-slate-950 leading-loose">
                  {currentQ.sentenceBefore}
                  <span
                    data-testid="md-s4-qishi-slot"
                    className={`inline-block mx-1.5 px-3 py-0.5 rounded-xl border-2 ${
                      solved
                        ? 'bg-emerald-100 border-emerald-500 text-emerald-900'
                        : selectedOpt
                          ? 'bg-amber-200 border-amber-700 text-amber-950'
                          : 'bg-white border-dashed border-amber-600 text-amber-700'
                    }`}
                  >
                    {selectedOpt ? selectedOpt.previewText : '【？】'}
                  </span>
                  {currentQ.sentenceAfter}
                </p>
              </div>
            </section>

            <section
              aria-label="啟事與啟示選詞卡"
              className="grid grid-cols-1 md:grid-cols-3 gap-3"
            >
              {currentQ.options.map((opt, idx) => {
                const isSelected = selectedOptionId === opt.id;
                const isWrongTry = !solved && wrongAttemptedId === opt.id;
                const isSolvedCorrect = solved && opt.isCorrect;

                return (
                  <button
                    key={opt.id}
                    id={`btn-md-s4-opt-${idx}`}
                    data-testid={`md-s4-opt-${idx}`}
                    data-option-id={opt.id}
                    data-correct={opt.isCorrect ? 'true' : 'false'}
                    data-selected={isSelected ? 'true' : 'false'}
                    type="button"
                    disabled={solved}
                    aria-pressed={isSelected}
                    onClick={() => handleSelectOption(opt.id)}
                    className={`pit-btn rounded-2xl border-2 p-4 text-left flex flex-col justify-between gap-2 cursor-pointer disabled:cursor-default ${
                      isSolvedCorrect
                        ? 'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-200 text-emerald-950 shadow-[0_4px_0_#059669]'
                        : isWrongTry
                          ? 'bg-amber-50 border-amber-500 ring-2 ring-amber-300 text-slate-950 shadow-[0_4px_0_#d97706]'
                          : isSelected
                            ? 'bg-amber-100 border-amber-700 ring-2 ring-amber-300 text-slate-950 shadow-[0_4px_0_#92400e]'
                            : 'bg-white hover:bg-amber-50/60 border-slate-300 hover:border-amber-500 text-slate-900 shadow-[0_4px_0_#cbd5e1]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-2xl font-black text-slate-950">{opt.previewText}</span>
                      {isSolvedCorrect && (
                        <span className="inline-flex items-center gap-1 text-xs font-black bg-emerald-600 text-white px-2.5 py-0.5 rounded-full">
                          <Sparkles className="w-3 h-3" />
                          正確
                        </span>
                      )}
                    </div>
                    <span className="text-sm xl:text-base font-bold text-slate-700 leading-snug">
                      {opt.label}
                    </span>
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
