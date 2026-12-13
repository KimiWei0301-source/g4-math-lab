import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, Gauge, Sparkles, Target } from 'lucide-react';
import { MissionCard } from '../../../components/MissionCard';
import { RuleBanner } from '../../../components/RuleBanner';
import { StageLayout } from '../../../components/StageLayout';
import { useProgress } from '../../../storage/ProgressContext';
import type { StageProps } from '../../math-4a-unit09/stages/Stage1TankFiller';
import { MANDARIN_L09_STAGES } from '../data/stages';
import {
  evaluateL09Stage2Answer,
  generateL09Stage2Round,
  TONE_SCALE_GUIDE,
  type L09Stage2Round,
} from '../mandarinL09Engine';

function renderHighlightedBlank(text: string): React.ReactNode {
  const parts = text.split(/(【[^】]+】)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('【') && part.endsWith('】')) {
      return (
        <span
          key={idx}
          className="inline-block mx-0.5 px-2 py-0.5 rounded-lg bg-teal-100 text-teal-950 border border-teal-400 font-black"
        >
          {part}
        </span>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

/**
 * 第 2 關｜語氣溫度計＆成語靶場
 * - 每輪 4 題：2 題猜測語氣溫度計（恐怕／大概／應該／肯定視覺量表）＋ 1 題「不分」／本課成語選詞 ＋ 1 題成語抓誤用句
 * - 嚴格零中文 TTS、零紅叉、答錯不洩答並保留選取
 */
export const Stage2ToneAndIdioms: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng: rngProp,
}) => {
  const stageMeta = MANDARIN_L09_STAGES[1];
  const { markStageEnter, markMistake, markComplete } = useProgress();
  const rng = rngProp ?? Math.random;

  const [round, setRound] = useState<L09Stage2Round>(() => generateL09Stage2Round(rng));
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
    const ev = evaluateL09Stage2Answer(currentQ, selectedId);
    if (ev.passed) {
      setSolved(true);
      setWrongAttemptedId(null);
      setFeedback(ev.feedback);
      setFeedbackTone('success');
      return;
    }
    if (ev.reasonKey === 'wrong_option' && selectedId) {
      setWrongAttemptedId(selectedId);
      markMistake(unit.id, stageMeta.id, `md_l09_s2_${currentQ.id}_${selectedId}`);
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
    const fresh = generateL09Stage2Round(rng, seenSignaturesRef.current);
    seenSignaturesRef.current.add(fresh.signature);
    setRound(fresh);
    setStepIdx(0);
    resetQuestionState();
    setShowRule(false);
    setShowMission(false);
    markStageEnter(unit.id, stageMeta.id);
  };

  const isMisuse = currentQ.kind === 'spot_misuse';
  const isToneMeter = currentQ.kind === 'tone_meter';
  const selectedOpt = currentQ.options.find((o) => o.id === selectedId);
  const activeToneLevel = selectedOpt?.toneLevel ?? null;

  const badgeTone = isToneMeter
    ? 'bg-teal-700 text-white'
    : isMisuse
      ? 'bg-amber-700 text-white'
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
              ? '箭靶正中紅心！點右側按鈕前往下一題。'
              : selectedId
                ? '已選好語氣或成語卡片，按下右側「射出箭靶驗證」！'
                : '觀察角色說話把握度或成語正反感情，選出最貼切的卡片！'}
          </div>

          <div className="flex items-center gap-2.5 ml-auto">
            {!solved ? (
              <button
                id="btn-md-l09-s2-submit"
                data-testid="md-l09-s2-submit"
                type="button"
                onClick={handleSubmit}
                className="pit-btn px-6 py-3 rounded-2xl bg-teal-600 hover:bg-teal-500 text-white font-black text-lg shadow-[0_4px_0_#115e59] flex items-center gap-2 cursor-pointer"
              >
                <Check className="w-5 h-5 stroke-[3]" />
                <span>射出箭靶驗證</span>
              </button>
            ) : (
              <button
                id="btn-md-l09-s2-next"
                data-testid="md-l09-s2-next"
                type="button"
                onClick={handleNext}
                className="pit-btn px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-lg shadow-[0_4px_0_#065f46] flex items-center gap-2 cursor-pointer"
              >
                <span>
                  {stepIdx < round.questions.length - 1 ? '下一道語氣靶場' : '領取語氣紅心靶場章！'}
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
              title="歡迎來到語氣溫度計＆成語靶場！"
              onStart={() => setShowMission(false)}
            >
              <p>
                先用「語氣溫度計」感受 <strong>恐怕（擔心）➔ 大概（猜測）➔ 應該（推論）➔ 肯定（十足把握）</strong> 的語氣強弱，再挑戰「<strong>不分彼此、不分善惡、不分高下、不分晝夜</strong>」與本課成語選詞及抓誤用句！
              </p>
            </MissionCard>
          )}

          {showRule && (
            <RuleBanner
              stageTitle={stageMeta.title}
              ruleSummary={stageMeta.ruleSummary}
              badge={stageMeta.badge}
              hubLabel={unit.hubLabel}
              ruleHeading="語氣溫度與成語紅心筆記"
              successTag="過關成功・精準拿捏語氣強弱與成語褒貶！"
              onBackToHub={onBackToHub}
              onReplayNewRound={handleReplayNewRound}
              onNextStage={onNextStage}
            />
          )}
        </>
      }
    >
      <div
        data-testid="md-l09-s2-root"
        data-round-signature={round.signature}
        data-question-id={currentQ.id}
        data-kind={currentQ.kind}
        className="w-full max-w-5xl flex flex-col gap-2.5 xl:gap-3.5"
      >
        {/* 情境句與語氣溫度計 */}
        <section className="bg-white rounded-3xl border-2 border-teal-300 shadow-sm p-3.5 xl:p-5 space-y-2.5">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span
              className={`inline-flex items-center gap-1.5 text-xs xl:text-sm font-black px-3 py-1 rounded-xl ${badgeTone}`}
            >
              {isToneMeter ? (
                <Gauge className="w-4 h-4 shrink-0" />
              ) : (
                <Target className="w-4 h-4 shrink-0" />
              )}
              <span>{currentQ.badgeLabel}</span>
            </span>

            {isToneMeter && (
              <span className="text-xs font-black text-teal-900 bg-teal-50 border border-teal-200 px-3 py-1 rounded-full">
                把握度與情緒量表：擔心 ➔ 猜測 ➔ 推論 ➔ 肯定
              </span>
            )}
          </div>

          {/* 語氣溫度計視覺量表（僅於 tone_meter 顯示，點選選項即時點亮溫度刻度） */}
          {isToneMeter && (
            <div
              data-testid="md-l09-s2-tone-meter"
              className="grid grid-cols-4 gap-2 bg-slate-50 border border-slate-200 rounded-2xl p-2"
            >
              {TONE_SCALE_GUIDE.map((item) => {
                const isLit = activeToneLevel === item.level;
                const levelColors =
                  item.level === 1
                    ? 'bg-amber-500 text-slate-950 border-amber-700'
                    : item.level === 2
                      ? 'bg-sky-500 text-white border-sky-700'
                      : item.level === 3
                        ? 'bg-teal-600 text-white border-teal-800'
                        : 'bg-indigo-700 text-white border-indigo-950';

                return (
                  <div
                    key={item.id}
                    data-testid={`md-l09-s2-meter-lvl-${item.level}`}
                    data-lit={isLit ? 'true' : 'false'}
                    className={`rounded-xl border-2 px-2.5 py-1.5 text-center transition-all ${
                      isLit
                        ? `${levelColors} scale-[1.02] shadow-xs`
                        : 'bg-white border-slate-200 text-slate-500'
                    }`}
                  >
                    <div className="text-xs xl:text-sm font-black">{item.word}</div>
                    <div
                      className={`text-[10.5px] xl:text-xs font-bold ${
                        isLit ? 'opacity-95' : 'text-slate-400'
                      }`}
                    >
                      {item.moodTag}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="rounded-2xl bg-teal-50/70 border-2 border-teal-200 px-5 py-3 xl:py-4">
            <p className="reading-copy font-black text-slate-900 leading-relaxed">
              {renderHighlightedBlank(currentQ.sceneText)}
            </p>
          </div>
        </section>

        {/* 選項卡：抓誤用句單欄、其餘雙欄 2×2 */}
        <section
          aria-label="語氣與成語選項"
          className={isMisuse ? 'flex flex-col gap-2.5' : 'grid grid-cols-1 md:grid-cols-2 gap-2.5 xl:gap-3'}
        >
          {currentQ.options.map((opt, idx) => {
            const isSelected = selectedId === opt.id;
            const isWrongTry = !solved && wrongAttemptedId === opt.id;
            const isSolvedCorrect = solved && opt.isCorrect;

            return (
              <button
                key={opt.id}
                id={`btn-md-l09-s2-opt-${idx}`}
                data-testid={`md-l09-s2-opt-${idx}`}
                data-option-id={opt.id}
                data-correct={opt.isCorrect ? 'true' : 'false'}
                data-selected={isSelected ? 'true' : 'false'}
                type="button"
                disabled={solved}
                aria-pressed={isSelected}
                onClick={() => handleSelectOption(opt.id)}
                className={`pit-btn rounded-2xl border-2 px-4 py-3 text-left flex items-center gap-3 cursor-pointer disabled:cursor-default ${
                  isSolvedCorrect
                    ? 'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-200 shadow-[0_3px_0_#059669]'
                    : isWrongTry
                      ? 'bg-amber-50 border-amber-500 ring-2 ring-amber-300 shadow-[0_3px_0_#d97706]'
                      : isSelected
                        ? 'bg-teal-50 border-teal-700 ring-2 ring-teal-200 shadow-[0_3px_0_#115e59]'
                        : 'bg-white hover:bg-teal-50/50 border-slate-300 hover:border-teal-400 shadow-[0_3px_0_#cbd5e1]'
                }`}
              >
                <span
                  className={`w-8 h-8 rounded-xl font-black text-sm flex items-center justify-center shrink-0 tabular-nums-mono ${
                    isSolvedCorrect
                      ? 'bg-emerald-600 text-white'
                      : isSelected
                        ? 'bg-teal-700 text-white'
                        : 'bg-slate-800 text-teal-200'
                  }`}
                >
                  {idx + 1}
                </span>

                <div className="min-w-0 flex-1">
                  <div
                    className={`font-black text-slate-950 leading-snug ${
                      isMisuse ? 'text-sm lg:text-base xl:text-lg' : 'text-lg xl:text-xl'
                    }`}
                  >
                    {opt.label}
                  </div>
                  {opt.sublabel && (
                    <div className="text-xs lg:text-sm font-bold text-slate-600 leading-snug">
                      {opt.sublabel}
                    </div>
                  )}
                </div>

                {isSolvedCorrect && <Sparkles className="w-5 h-5 text-emerald-600 shrink-0" />}
              </button>
            );
          })}
        </section>
      </div>
    </StageLayout>
  );
};
