import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, Sparkles, Type } from 'lucide-react';
import { MissionCard } from '../../../components/MissionCard';
import { RuleBanner } from '../../../components/RuleBanner';
import { StageLayout } from '../../../components/StageLayout';
import { useProgress } from '../../../storage/ProgressContext';
import type { StageProps } from '../../math-4a-unit09/stages/Stage1TankFiller';
import { MANDARIN_L10_STAGES } from '../data/stages';
import {
  evaluateL10Stage1Answer,
  generateL10Stage1Round,
  type L10Stage1Round,
} from '../mandarinL10Engine';

function renderHighlightedSentence(sentence: string): React.ReactNode {
  const parts = sentence.split(/(【[^】]+】|「[^」]+」)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('【') && part.endsWith('】')) {
      return (
        <span
          key={idx}
          className="inline-block mx-0.5 px-2 py-0.5 rounded-lg bg-cyan-100 text-cyan-950 border border-cyan-400 font-black"
        >
          {part}
        </span>
      );
    }
    if (part.startsWith('「') && part.endsWith('」')) {
      return (
        <span
          key={idx}
          className="inline-block mx-0.5 px-1.5 py-0.5 rounded-lg bg-teal-100 text-teal-950 border border-teal-300 font-black"
        >
          {part}
        </span>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

/**
 * 第 1 關｜「艹／敬」辨字＆多音字潛水站
 * - 每輪 4 題：1 題「艹／敬」部件辨識 ＋ 2 題形近字（株／珠、礁／焦、採／彩、購／構） ＋ 1 題多音字（縫／藏）
 * - 嚴格零中文 TTS、零紅叉、答錯不洩答並保留選取
 */
export const Stage1WordDetective: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng: rngProp,
}) => {
  const stageMeta = MANDARIN_L10_STAGES[0];
  const { markStageEnter, markMistake, markComplete } = useProgress();
  const rng = rngProp ?? Math.random;

  const [round, setRound] = useState<L10Stage1Round>(() => generateL10Stage1Round(rng));
  const seenSignaturesRef = useRef<Set<string>>(new Set([round.signature]));

  const [stepIdx, setStepIdx] = useState(0);
  const [showMission, setShowMission] = useState(true);
  const [showRule, setShowRule] = useState(false);

  const [selectedId, setSelectedId] = useState<string | null>(null);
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
    setSelectedId(null);
    setWrongAttemptedId(null);
    setSolved(false);
    setFeedback(null);
    setFeedbackTone('info');
  };

  const handleSelectOption = (optionId: string) => {
    if (solved) return;
    setSelectedId(optionId);
    if (wrongAttemptedId && wrongAttemptedId !== optionId) {
      setWrongAttemptedId(null);
    }
    setFeedback(null);
    setFeedbackTone('info');
  };

  const handleSubmit = () => {
    if (solved) return;
    const ev = evaluateL10Stage1Answer(currentQ, selectedId);
    if (ev.passed) {
      setSolved(true);
      setWrongAttemptedId(null);
      setFeedback(ev.feedback);
      setFeedbackTone('success');
      return;
    }
    if (ev.reasonKey === 'wrong_option' && selectedId) {
      setWrongAttemptedId(selectedId);
      markMistake(unit.id, stageMeta.id, `md_l10_s1_${currentQ.id}_${selectedId}`);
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
    const fresh = generateL10Stage1Round(rng, seenSignaturesRef.current);
    seenSignaturesRef.current.add(fresh.signature);
    setRound(fresh);
    setStepIdx(0);
    resetQuestionState();
    setShowRule(false);
    setShowMission(false);
    markStageEnter(unit.id, stageMeta.id);
  };

  const categoryColor =
    currentQ.category === 'radical'
      ? 'bg-cyan-700 text-white'
      : currentQ.category === 'polyphone'
        ? 'bg-teal-700 text-white'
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
              ? '字音部件辨識成功！點右側按鈕前往下一題。'
              : selectedId
                ? '已選好辨識卡片，按下右側「送出辨識」驗證！'
                : '從「艹／敬」部首與句子語境出發，點選最符合的卡片！'}
          </div>

          <div className="flex items-center gap-3">
            {!solved ? (
              <button
                id="btn-md-l10-s1-submit"
                data-testid="md-l10-s1-submit"
                type="button"
                onClick={handleSubmit}
                className="pit-btn px-6 py-3 rounded-2xl bg-cyan-700 hover:bg-cyan-600 text-white font-black text-base xl:text-lg shadow-[0_4px_0_#155e75] flex items-center gap-2 cursor-pointer"
              >
                <Check className="w-5 h-5" />
                <span>送出辨識</span>
              </button>
            ) : (
              <button
                id="btn-md-l10-s1-next"
                data-testid="md-l10-s1-next"
                type="button"
                onClick={handleNext}
                className="pit-btn px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-base xl:text-lg shadow-[0_4px_0_#047857] flex items-center gap-2 cursor-pointer"
              >
                <span>
                  {stepIdx < round.questions.length - 1 ? '下一題辨字' : '完成潛水站任務'}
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
              title="歡迎來到「艹／敬」辨字＆多音字潛水站！"
              onStart={() => setShowMission(false)}
            >
              <p>
                潛進珊瑚礁辨字站！用「<strong>艹（海藻植物）</strong>」對比「
                <strong>敬／警／驚</strong>」、拆解形近字（
                <strong>株／珠、礁／焦、採／彩、購／構</strong>），並靠語境秒判多音字「
                <strong>縫（ㄈㄥˋ／ㄈㄥˊ）</strong>」與「<strong>藏（ㄘㄤˊ／ㄗㄤˋ）</strong>」！
              </p>
              <p>不罰寫不死背！答錯時會保留你的選擇並立即給你造字與語境線索。</p>
            </MissionCard>
          )}
          {showRule && (
            <RuleBanner
              stageTitle={stageMeta.title}
              ruleSummary={stageMeta.ruleSummary}
              badge={stageMeta.badge}
              hubLabel={unit.hubLabel}
              ruleHeading="潛水站的辨字與多音秘笈"
              successTag="過關成功・精準分辨「艹／敬」與多音字！"
              onReplayNewRound={handleReplayNewRound}
              onNextStage={onNextStage}
              onBackToHub={onBackToHub}
            />
          )}
        </>
      }
    >
      <div
        data-testid="md-l10-s1-root"
        className="w-full max-w-[1060px] mx-auto flex flex-col gap-3.5 xl:gap-5"
      >
        {/* 情境句主看板 */}
        <section className="bg-white rounded-3xl border-2 border-cyan-300 shadow-sm px-5 xl:px-7 py-4 xl:py-6 space-y-3">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span
              className={`inline-flex items-center gap-1.5 text-xs xl:text-sm font-black px-3 py-1 rounded-full ${categoryColor}`}
            >
              <Type className="w-3.5 h-3.5" />
              <span>{currentQ.categoryLabel}</span>
            </span>
            <span
              data-testid="md-l10-s1-focus-badge"
              className="text-xs xl:text-sm font-black text-cyan-950 bg-cyan-50 border border-cyan-300 px-3 py-1 rounded-xl"
            >
              {currentQ.focusBadge}
            </span>
          </div>

          <div className="rounded-2xl bg-cyan-50/55 border border-cyan-200 px-5 py-4 xl:py-5">
            <p className="text-lg lg:text-xl xl:text-2xl font-black text-slate-900 leading-relaxed tracking-wide">
              {renderHighlightedSentence(currentQ.sentence)}
            </p>
          </div>
        </section>

        {/* 三選一互動辨字卡 */}
        <section aria-label="辨字與多音字選項" className="grid grid-cols-1 md:grid-cols-3 gap-3 xl:gap-4">
          {currentQ.options.map((opt, idx) => {
            const isSelected = selectedId === opt.id;
            const isWrongFlagged = wrongAttemptedId === opt.id && !solved;
            const isSolvedCorrect = solved && opt.isCorrect;

            return (
              <button
                key={opt.id}
                id={`btn-md-l10-s1-opt-${idx}`}
                data-testid={`md-l10-s1-opt-${idx}`}
                data-option-id={opt.id}
                data-correct={opt.isCorrect ? 'true' : 'false'}
                data-flagged={isWrongFlagged ? 'true' : 'false'}
                type="button"
                aria-pressed={isSelected}
                disabled={solved}
                onClick={() => handleSelectOption(opt.id)}
                className={`pit-btn min-h-[126px] xl:min-h-[146px] rounded-3xl border-2 px-5 py-4 text-left flex flex-col justify-between gap-2 transition-all cursor-pointer ${
                  isSolvedCorrect
                    ? 'bg-emerald-50 border-emerald-500 shadow-[0_4px_0_#059669] ring-2 ring-emerald-300'
                    : isWrongFlagged
                      ? 'bg-amber-50 border-amber-500 shadow-[0_4px_0_#d97706] ring-2 ring-amber-300'
                      : isSelected
                        ? 'bg-cyan-50 border-cyan-600 shadow-[0_4px_0_#0e7490] ring-2 ring-cyan-300'
                        : 'bg-white border-slate-300 hover:border-cyan-500 hover:bg-cyan-50/40 shadow-[0_4px_0_#cbd5e1]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`w-8 h-8 rounded-xl font-black text-sm flex items-center justify-center ${
                      isSolvedCorrect
                        ? 'bg-emerald-600 text-white'
                        : isSelected
                          ? 'bg-cyan-700 text-white'
                          : 'bg-slate-800 text-white'
                    }`}
                  >
                    {idx + 1}
                  </span>
                  {isSolvedCorrect && (
                    <span className="inline-flex items-center gap-1 text-xs font-black text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-full">
                      <Sparkles className="w-3.5 h-3.5" />
                      正解
                    </span>
                  )}
                  {isWrongFlagged && (
                    <span className="text-xs font-black text-amber-900 bg-amber-200/80 px-2.5 py-0.5 rounded-full">
                      再看線索
                    </span>
                  )}
                </div>

                <div className="text-center py-1">
                  <div className="text-3xl xl:text-4xl font-black text-slate-950 tracking-wider">
                    {opt.label}
                  </div>
                  <div className="text-xs xl:text-sm font-bold text-slate-600 mt-1.5 leading-snug">
                    {opt.sublabel}
                  </div>
                </div>
              </button>
            );
          })}
        </section>
      </div>
    </StageLayout>
  );
};
