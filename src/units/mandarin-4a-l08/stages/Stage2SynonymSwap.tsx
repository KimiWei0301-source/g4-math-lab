import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, CloudRain, MessageSquareText, Sparkles } from 'lucide-react';
import { MissionCard } from '../../../components/MissionCard';
import { RuleBanner } from '../../../components/RuleBanner';
import { StageLayout } from '../../../components/StageLayout';
import { useProgress } from '../../../storage/ProgressContext';
import type { StageProps } from '../../math-4a-unit09/stages/Stage1TankFiller';
import { MANDARIN_L08_STAGES } from '../data/stages';
import {
  evaluateL08Stage2Answer,
  generateL08Stage2Round,
  type L08Stage2Round,
} from '../mandarinL08Engine';

/**
 * 將情境句中的【...】以暖色標籤標出，方便孩子快速定位需替換的重複詞或空格
 */
function renderHighlightedSceneText(text: string): React.ReactNode {
  const parts = text.split(/(【[^】]+】)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('【') && part.endsWith('】')) {
      return (
        <span
          key={idx}
          className="inline-block mx-0.5 px-2 py-0.5 rounded-lg bg-rose-100 text-rose-900 border border-rose-300 font-black"
        >
          {part}
        </span>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

/**
 * 第 2 關｜相似詞＆語境替換站
 * - 每輪 4 題混合三大生活語文任務：相似詞升級替換、關鍵語詞情境判斷／抓誤用句、雨天擬聲詞配對（純文字視覺圖卡，嚴格零中文 TTS）
 * - 答錯不洩答、保留原本選擇並即時給予語境線索，零紅叉
 */
export const Stage2SynonymSwap: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng: rngProp,
}) => {
  const stageMeta = MANDARIN_L08_STAGES[1];
  const { markStageEnter, markMistake, markComplete } = useProgress();
  const rng = rngProp ?? Math.random;

  const [round, setRound] = useState<L08Stage2Round>(() => generateL08Stage2Round(rng));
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
    const ev = evaluateL08Stage2Answer(currentQ, selectedId);
    if (ev.passed) {
      setSolved(true);
      setWrongAttemptedId(null);
      setFeedback(ev.feedback);
      setFeedbackTone('success');
      return;
    }
    if (ev.reasonKey === 'wrong_option' && selectedId) {
      setWrongAttemptedId(selectedId);
      markMistake(unit.id, stageMeta.id, `md_l08_s2_${currentQ.id}_${selectedId}`);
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
    const fresh = generateL08Stage2Round(rng, seenSignaturesRef.current);
    seenSignaturesRef.current.add(fresh.signature);
    setRound(fresh);
    setStepIdx(0);
    resetQuestionState();
    setShowRule(false);
    setShowMission(false);
    markStageEnter(unit.id, stageMeta.id);
  };

  const isLongSentenceOptions =
    currentQ.kind === 'spot_misuse' ||
    currentQ.options.some((opt) => opt.label.length >= 14);
  const isThreeColumnOnomatopoeia =
    currentQ.kind === 'onomatopoeia' && !isLongSentenceOptions;

  const badgeTone =
    currentQ.kind === 'synonym_swap'
      ? 'bg-sky-700 text-white'
      : currentQ.kind === 'onomatopoeia'
        ? 'bg-indigo-700 text-white'
        : currentQ.kind === 'spot_misuse'
          ? 'bg-amber-700 text-white'
          : 'bg-rose-700 text-white';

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
              ? '語境配對完美過關！按右側按鈕前進下一題。'
              : selectedId
                ? '已選好你的語詞卡片，按下右側「送出替換」驗證！'
                : '讀懂生活情境畫面，點選最自然貼切的一張卡片！'}
          </div>

          <div className="flex items-center gap-2.5 ml-auto">
            {!solved ? (
              <button
                id="btn-md-l08-s2-submit"
                data-testid="md-l08-s2-submit"
                type="button"
                onClick={handleSubmit}
                className="pit-btn px-6 py-3 rounded-2xl bg-sky-600 hover:bg-sky-500 text-white font-black text-lg shadow-[0_4px_0_#0369a1] flex items-center gap-2 cursor-pointer"
              >
                <Check className="w-5 h-5 stroke-[3]" />
                <span>送出替換</span>
              </button>
            ) : (
              <button
                id="btn-md-l08-s2-next"
                data-testid="md-l08-s2-next"
                type="button"
                onClick={handleNext}
                className="pit-btn px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-lg shadow-[0_4px_0_#065f46] flex items-center gap-2 cursor-pointer"
              >
                <span>
                  {stepIdx < round.questions.length - 1 ? '下一道語境替換' : '領取語境替換雨滴章！'}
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
              title="歡迎來到相似詞＆語境替換站！"
              onStart={() => setShowMission(false)}
            >
              <p>
                寫文章如果一直重複同一個詞會有點單調！這關要練習用相似詞（<strong>不知所措 ⇄ 慌張、頓時 ⇄ 立刻、中斷 ⇄ 停止</strong>）幫句子升級，還要抓出語詞誤用句，並配對雨天畫面最傳神的擬聲詞（<strong>叭達叭達、嘩啦嘩啦、轟隆轟隆</strong>）。
              </p>
            </MissionCard>
          )}

          {showRule && (
            <RuleBanner
              stageTitle={stageMeta.title}
              ruleSummary={stageMeta.ruleSummary}
              badge={stageMeta.badge}
              hubLabel={unit.hubLabel}
              ruleHeading="雨天語境升級小祕笈"
              successTag="過關成功・語詞替換與擬聲畫面一把罩！"
              onBackToHub={onBackToHub}
              onReplayNewRound={handleReplayNewRound}
              onNextStage={onNextStage}
            />
          )}
        </>
      }
    >
      <div
        data-testid="md-l08-s2-root"
        data-round-signature={round.signature}
        data-question-id={currentQ.id}
        data-kind={currentQ.kind}
        className="w-full max-w-5xl flex flex-col gap-3 xl:gap-4"
      >
        {/* 情境句顯示卡 */}
        <section className="bg-white rounded-3xl border-2 border-sky-300 shadow-sm p-4 xl:p-5 space-y-2.5">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span
              className={`inline-flex items-center gap-1.5 text-xs xl:text-sm font-black px-3 py-1 rounded-xl ${badgeTone}`}
            >
              {currentQ.kind === 'onomatopoeia' ? (
                <CloudRain className="w-4 h-4 shrink-0" />
              ) : (
                <MessageSquareText className="w-4 h-4 shrink-0" />
              )}
              <span>{currentQ.badgeLabel}</span>
            </span>

            {currentQ.visualCue && (
              <span
                data-testid="md-l08-s2-visual-cue"
                className="text-xs xl:text-sm font-black bg-indigo-50 text-indigo-950 border-2 border-indigo-200 px-3 py-1 rounded-xl"
              >
                {currentQ.visualCue}
              </span>
            )}
          </div>

          <div className="rounded-2xl bg-sky-50/75 border-2 border-sky-200 px-5 py-3.5 xl:py-4">
            <p className="reading-copy font-black text-slate-900 leading-relaxed">
              {renderHighlightedSceneText(currentQ.sceneText)}
            </p>
          </div>
        </section>

        {/* 依題型動態切換版面（長句單欄、擬聲詞三欄、相似詞雙欄） */}
        <section
          aria-label="相似詞與語境選項"
          className={
            isLongSentenceOptions
              ? 'flex flex-col gap-2.5'
              : isThreeColumnOnomatopoeia
                ? 'grid grid-cols-1 md:grid-cols-3 gap-3'
                : 'grid grid-cols-1 md:grid-cols-2 gap-2.5 xl:gap-3'
          }
        >
          {currentQ.options.map((opt, idx) => {
            const isSelected = selectedId === opt.id;
            const isWrongTry = !solved && wrongAttemptedId === opt.id;
            const isSolvedCorrect = solved && opt.isCorrect;

            return (
              <button
                key={opt.id}
                id={`btn-md-l08-s2-opt-${idx}`}
                data-testid={`md-l08-s2-opt-${idx}`}
                data-option-id={opt.id}
                data-correct={opt.isCorrect ? 'true' : 'false'}
                data-selected={isSelected ? 'true' : 'false'}
                type="button"
                disabled={solved}
                aria-pressed={isSelected}
                onClick={() => handleSelectOption(opt.id)}
                className={`pit-btn rounded-2xl border-2 text-left cursor-pointer disabled:cursor-default ${
                  isLongSentenceOptions
                    ? 'w-full px-4 py-3 flex items-center gap-3'
                    : isThreeColumnOnomatopoeia
                      ? 'p-4 xl:p-5 flex flex-col items-center justify-between gap-2 text-center'
                      : 'px-4 py-3 xl:py-3.5 flex items-center gap-3'
                } ${
                  isSolvedCorrect
                    ? 'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-200 shadow-[0_3px_0_#059669]'
                    : isWrongTry
                      ? 'bg-amber-50 border-amber-500 ring-2 ring-amber-300 shadow-[0_3px_0_#d97706]'
                      : isSelected
                        ? 'bg-sky-50 border-sky-700 ring-2 ring-sky-200 shadow-[0_3px_0_#0369a1]'
                        : 'bg-white hover:bg-sky-50/50 border-slate-300 hover:border-sky-400 shadow-[0_3px_0_#cbd5e1]'
                }`}
              >
                <span
                  className={`w-8 h-8 rounded-xl font-black text-sm flex items-center justify-center shrink-0 tabular-nums-mono ${
                    isSolvedCorrect
                      ? 'bg-emerald-600 text-white'
                      : isSelected
                        ? 'bg-sky-700 text-white'
                        : 'bg-slate-800 text-sky-200'
                  }`}
                >
                  {idx + 1}
                </span>

                <div className={isThreeColumnOnomatopoeia ? 'space-y-1' : 'min-w-0 flex-1'}>
                  <div
                    className={`font-black text-slate-950 leading-snug ${
                      isLongSentenceOptions
                        ? 'text-sm lg:text-base xl:text-lg'
                        : isThreeColumnOnomatopoeia
                          ? 'text-xl xl:text-2xl'
                          : 'text-lg xl:text-xl'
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

                {isSolvedCorrect && (
                  <Sparkles className="w-5 h-5 text-emerald-600 shrink-0" />
                )}
              </button>
            );
          })}
        </section>
      </div>
    </StageLayout>
  );
};
