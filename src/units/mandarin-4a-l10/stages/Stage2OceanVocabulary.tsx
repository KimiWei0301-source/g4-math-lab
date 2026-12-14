import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, BookOpen, Check, Search, Sparkles } from 'lucide-react';
import { MissionCard } from '../../../components/MissionCard';
import { RuleBanner } from '../../../components/RuleBanner';
import { StageLayout } from '../../../components/StageLayout';
import { useProgress } from '../../../storage/ProgressContext';
import type { StageProps } from '../../math-4a-unit09/stages/Stage1TankFiller';
import { MANDARIN_L10_STAGES } from '../data/stages';
import {
  evaluateL10Stage2Answer,
  generateL10Stage2Round,
  XI_IDIOM_GUIDE,
  type L10Stage2Round,
} from '../mandarinL10Engine';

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
 * 第 2 關｜「息」字成語＆海洋詞彙庫
 * - 每輪 4 題：1 題「息息相關 vs. 生生不息」視覺對照辨析 ＋ 2 題海洋語詞情境選詞 ＋ 1 題海洋小報導抓誤用句
 * - 嚴格零中文 TTS、零紅叉、答錯不洩答並保留選取
 */
export const Stage2OceanVocabulary: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng: rngProp,
}) => {
  const stageMeta = MANDARIN_L10_STAGES[1];
  const { markStageEnter, markMistake, markComplete } = useProgress();
  const rng = rngProp ?? Math.random;

  const [round, setRound] = useState<L10Stage2Round>(() => generateL10Stage2Round(rng));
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
    const ev = evaluateL10Stage2Answer(currentQ, selectedId);
    if (ev.passed) {
      setSolved(true);
      setWrongAttemptedId(null);
      setFeedback(ev.feedback);
      setFeedbackTone('success');
      return;
    }
    if (ev.reasonKey === 'wrong_option' && selectedId) {
      setWrongAttemptedId(selectedId);
      markMistake(unit.id, stageMeta.id, `md_l10_s2_${currentQ.id}_${selectedId}`);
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
    const fresh = generateL10Stage2Round(rng, seenSignaturesRef.current);
    seenSignaturesRef.current.add(fresh.signature);
    setRound(fresh);
    setStepIdx(0);
    resetQuestionState();
    setShowRule(false);
    setShowMission(false);
    markStageEnter(unit.id, stageMeta.id);
  };

  const isXiContrast = currentQ.kind === 'xi_contrast';
  const isMisuse = currentQ.kind === 'spot_misuse';
  const badgeTone = isXiContrast
    ? 'bg-teal-700 text-white'
    : isMisuse
      ? 'bg-amber-700 text-white'
      : 'bg-cyan-700 text-white';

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
              ? '海洋詞彙運用精準！點右側按鈕前往下一題。'
              : selectedId
                ? '已選好語詞或報導卡片，按下右側「送出驗證」！'
                : '分辨「息息相關」與「生生不息」及海洋語詞情境，選出正確卡片！'}
          </div>

          <div className="flex items-center gap-3">
            {!solved ? (
              <button
                id="btn-md-l10-s2-submit"
                data-testid="md-l10-s2-submit"
                type="button"
                onClick={handleSubmit}
                className="pit-btn px-6 py-3 rounded-2xl bg-teal-700 hover:bg-teal-600 text-white font-black text-base xl:text-lg shadow-[0_4px_0_#115e59] flex items-center gap-2 cursor-pointer"
              >
                <Check className="w-5 h-5" />
                <span>送出驗證</span>
              </button>
            ) : (
              <button
                id="btn-md-l10-s2-next"
                data-testid="md-l10-s2-next"
                type="button"
                onClick={handleNext}
                className="pit-btn px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-base xl:text-lg shadow-[0_4px_0_#047857] flex items-center gap-2 cursor-pointer"
              >
                <span>
                  {stepIdx < round.questions.length - 1 ? '下一題詞彙' : '完成海洋詞彙庫'}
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
              title="歡迎來到「息」字成語＆海洋詞彙庫！"
              onStart={() => setShowMission(false)}
            >
              <p>
                「<strong>息息相關</strong>」和「<strong>生生不息</strong>
                」都藏著「息」字，意思卻完全不同！觀察短文是在講「關係密切」還是「繁衍不斷」，再幫海洋詞彙找對位置、揪出報導誤用句！
              </p>
              <p>先讀懂前後文感情與因果，答錯時會保留你的選擇並立刻給詞義線索。</p>
            </MissionCard>
          )}
          {showRule && (
            <RuleBanner
              stageTitle={stageMeta.title}
              ruleSummary={stageMeta.ruleSummary}
              badge={stageMeta.badge}
              hubLabel={unit.hubLabel}
              ruleHeading="海洋詞彙庫的成語辨析秘笈"
              successTag="過關成功・精準區分息息相關與生生不息！"
              onReplayNewRound={handleReplayNewRound}
              onNextStage={onNextStage}
              onBackToHub={onBackToHub}
            />
          )}
        </>
      }
    >
      <div
        data-testid="md-l10-s2-root"
        className="w-full max-w-[1080px] mx-auto flex flex-col gap-3 xl:gap-4"
      >
        {/* 題目情境看板（含「息」字雙成語對照條） */}
        <section className="bg-white rounded-3xl border-2 border-teal-300 shadow-sm px-5 xl:px-7 py-3.5 xl:py-5 space-y-2.5">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span
              className={`inline-flex items-center gap-1.5 text-xs xl:text-sm font-black px-3 py-1 rounded-full ${badgeTone}`}
            >
              {isMisuse ? <Search className="w-3.5 h-3.5" /> : <BookOpen className="w-3.5 h-3.5" />}
              <span>{currentQ.badgeLabel}</span>
            </span>
            <span className="text-xs font-black text-teal-900 bg-teal-50 border border-teal-200 px-3 py-0.5 rounded-full">
              {isXiContrast
                ? '核心對照：關係密切 vs. 生命繁衍不斷'
                : isMisuse
                  ? '海洋小報導校對・揪出 1 句誤用'
                  : '說明文核心語詞・依語境精選'}
            </span>
          </div>

          {isXiContrast && (
            <div
              data-testid="md-l10-s2-xi-guide"
              className="grid grid-cols-2 gap-2.5 bg-teal-50/70 border border-teal-200 rounded-2xl p-2.5"
            >
              {XI_IDIOM_GUIDE.map((item) => (
                <div
                  key={item.idiom}
                  className="rounded-xl bg-white border border-teal-200 px-3 py-2 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="text-sm xl:text-base font-black text-teal-900">{item.idiom}</div>
                    <div className="text-[11px] xl:text-xs font-bold text-slate-600">{item.cue}</div>
                  </div>
                  <span className="text-[11px] xl:text-xs font-black text-teal-800 bg-teal-100 px-2.5 py-1 rounded-lg whitespace-nowrap shrink-0">
                    {item.core}
                  </span>
                </div>
              ))}
            </div>
          )}

          <div className="rounded-2xl bg-teal-50/55 border border-teal-200 px-4 xl:px-5 py-3.5 xl:py-4">
            <p className="text-base lg:text-lg xl:text-2xl font-black text-slate-900 leading-relaxed">
              {renderHighlightedBlank(currentQ.context)}
            </p>
          </div>
        </section>

        {/* 選項卡：抓誤用採單欄三長句；語詞選填採三欄大卡 */}
        <section
          aria-label="語詞與報導選項"
          className={
            isMisuse
              ? 'flex flex-col gap-2.5 xl:gap-3'
              : 'grid grid-cols-1 md:grid-cols-3 gap-3 xl:gap-4'
          }
        >
          {currentQ.options.map((opt, idx) => {
            const isSelected = selectedId === opt.id;
            const isWrongFlagged = wrongAttemptedId === opt.id && !solved;
            const isSolvedCorrect = solved && opt.isCorrect;

            return (
              <button
                key={opt.id}
                id={`btn-md-l10-s2-opt-${idx}`}
                data-testid={`md-l10-s2-opt-${idx}`}
                data-option-id={opt.id}
                data-correct={opt.isCorrect ? 'true' : 'false'}
                data-flagged={isWrongFlagged ? 'true' : 'false'}
                type="button"
                aria-pressed={isSelected}
                disabled={solved}
                onClick={() => handleSelectOption(opt.id)}
                className={`pit-btn rounded-2xl border-2 text-left transition-all cursor-pointer ${
                  isMisuse
                    ? 'min-h-[64px] xl:min-h-[76px] px-4 xl:px-5 py-2.5 flex items-center gap-3.5'
                    : 'min-h-[118px] xl:min-h-[138px] px-5 py-4 flex flex-col justify-between gap-2'
                } ${
                  isSolvedCorrect
                    ? 'bg-emerald-50 border-emerald-500 shadow-[0_4px_0_#059669] ring-2 ring-emerald-300'
                    : isWrongFlagged
                      ? 'bg-amber-50 border-amber-500 shadow-[0_4px_0_#d97706] ring-2 ring-amber-300'
                      : isSelected
                        ? 'bg-teal-50 border-teal-600 shadow-[0_4px_0_#0f766e] ring-2 ring-teal-300'
                        : 'bg-white border-slate-300 hover:border-teal-500 hover:bg-teal-50/40 shadow-[0_4px_0_#cbd5e1]'
                }`}
              >
                {isMisuse ? (
                  <>
                    <span
                      className={`w-9 h-9 rounded-xl font-black text-base flex items-center justify-center shrink-0 ${
                        isSolvedCorrect
                          ? 'bg-emerald-600 text-white'
                          : isSelected
                            ? 'bg-teal-700 text-white'
                            : 'bg-slate-800 text-white'
                      }`}
                    >
                      {idx + 1}
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm lg:text-base xl:text-lg font-black text-slate-900 leading-snug">
                        {opt.label}
                      </div>
                    </div>
                    {isSolvedCorrect && (
                      <span className="inline-flex items-center gap-1 text-xs font-black text-emerald-800 bg-emerald-100 px-2.5 py-1 rounded-full shrink-0">
                        <Sparkles className="w-3.5 h-3.5" />
                        揪出誤用
                      </span>
                    )}
                    {isWrongFlagged && (
                      <span className="text-xs font-black text-amber-900 bg-amber-200/80 px-2.5 py-1 rounded-full shrink-0">
                        再看線索
                      </span>
                    )}
                  </>
                ) : (
                  <>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`w-8 h-8 rounded-xl font-black text-sm flex items-center justify-center ${
                          isSolvedCorrect
                            ? 'bg-emerald-600 text-white'
                            : isSelected
                              ? 'bg-teal-700 text-white'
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
                      <div className="text-2xl xl:text-3xl font-black text-slate-950 tracking-wide">
                        {opt.label}
                      </div>
                      <div className="text-xs xl:text-sm font-bold text-slate-600 mt-1.5 leading-snug">
                        {opt.sublabel}
                      </div>
                    </div>
                  </>
                )}
              </button>
            );
          })}
        </section>
      </div>
    </StageLayout>
  );
};
