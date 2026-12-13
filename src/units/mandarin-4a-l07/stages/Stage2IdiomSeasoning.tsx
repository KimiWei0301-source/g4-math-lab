import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, Search, Sparkles, UtensilsCrossed } from 'lucide-react';
import { MissionCard } from '../../../components/MissionCard';
import { RuleBanner } from '../../../components/RuleBanner';
import { StageLayout } from '../../../components/StageLayout';
import { useProgress } from '../../../storage/ProgressContext';
import type { StageProps } from '../../math-4a-unit09/stages/Stage1TankFiller';
import { MANDARIN_L07_STAGES } from '../data/stages';
import {
  evaluateStage2Answer,
  generateStage2Round,
  IDIOM_DICTIONARY,
  type Stage2Round,
} from '../mandarinL07Engine';

/**
 * 第 2 關｜「如」字成語調味台
 * - 每輪 4 題混合「情境選詞（4 罐調味料挑 1 罐）」與「抓出誤用句（3 句抓 1 句誤用）」
 * - 完整涵蓋 8 組「如」字語詞；答錯不洩答、保留選擇並給專屬比喻語義線索
 */
export const Stage2IdiomSeasoning: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng: rngProp,
}) => {
  const stageMeta = MANDARIN_L07_STAGES[1];
  const { markStageEnter, markMistake, markComplete } = useProgress();
  const rng = rngProp ?? Math.random;

  const [round, setRound] = useState<Stage2Round>(() => generateStage2Round(rng));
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

  const handlePick = (id: string) => {
    if (solved) return;
    setSelectedId(id);
    if (wrongAttemptedId && wrongAttemptedId !== id) {
      setWrongAttemptedId(null);
    }
    setFeedback(null);
    setFeedbackTone('info');
  };

  const handleSubmit = () => {
    if (solved) return;
    const ev = evaluateStage2Answer(currentQ, selectedId);
    if (ev.passed) {
      setSolved(true);
      setWrongAttemptedId(null);
      setFeedback(ev.feedback);
      setFeedbackTone('success');
      return;
    }
    if (ev.reasonKey === 'wrong_option' && selectedId) {
      setWrongAttemptedId(selectedId);
      markMistake(unit.id, stageMeta.id, `md_l07_s2_${currentQ.id}_${selectedId}`);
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
    const fresh = generateStage2Round(rng, seenSignaturesRef.current);
    seenSignaturesRef.current.add(fresh.signature);
    setRound(fresh);
    setStepIdx(0);
    resetQuestionState();
    setShowRule(false);
    setShowMission(false);
    markStageEnter(unit.id, stageMeta.id);
  };

  const compactPrompt =
    currentQ.kind === 'fill_context'
      ? '讀懂下面這段烘焙生活情境，從 4 罐「如」字調味罐中挑出最貼切的一罐！'
      : currentQ.prompt;

  return (
    <StageLayout
      unit={unit}
      stageNumber={stageMeta.stageNumber}
      stageTitle={stageMeta.title}
      stepIndex={stepIdx}
      totalSteps={round.questions.length}
      compactPrompt={compactPrompt}
      feedbackMessage={feedback}
      feedbackTone={feedbackTone}
      onBackToHub={onBackToHub}
      onReopenMission={() => setShowMission(true)}
      bottomControls={
        <div className="w-full flex items-center justify-between gap-3 flex-wrap">
          <div className="text-sm xl:text-base font-bold text-slate-600">
            {solved
              ? '太棒了！點右側按鈕挑戰下一題。'
              : currentQ.kind === 'fill_context'
                ? '先點選一罐「如」字調味罐，再按「確認調味」！'
                : '仔細對比 3 句話，點出把語詞用錯的那 1 句！'}
          </div>

          <div className="flex items-center gap-2.5 ml-auto">
            {!solved ? (
              <button
                id="btn-md-s2-submit"
                data-testid="md-s2-submit"
                type="button"
                onClick={handleSubmit}
                className="pit-btn px-6 py-3 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-lg shadow-[0_4px_0_#b45309] flex items-center gap-2 cursor-pointer"
              >
                <Check className="w-5 h-5 stroke-[3]" />
                <span>{currentQ.kind === 'fill_context' ? '確認調味' : '確認抓錯'}</span>
              </button>
            ) : (
              <button
                id="btn-md-s2-next"
                data-testid="md-s2-next"
                type="button"
                onClick={handleNext}
                className="pit-btn px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-lg shadow-[0_4px_0_#065f46] flex items-center gap-2 cursor-pointer"
              >
                <span>
                  {stepIdx < round.questions.length - 1 ? '下一題成語調味' : '領取語詞海鹽罐章！'}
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
              title="來當「如」字成語小調味師！"
              onStart={() => setShowMission(false)}
            >
              <p>
                課文裡藏著好多生動的「如」字語詞，像是「<strong>淚如雨下</strong>」「<strong>堆積如山</strong>」，就像替句子撒上恰到好處的調味料。
              </p>
              <p>
                這一關混合了「<strong>情境選詞</strong>」和「<strong>抓出誤用句</strong>」兩種任務，想清楚每個比喻的畫面就能輕鬆過關！
              </p>
            </MissionCard>
          )}

          {showRule && (
            <RuleBanner
              stageTitle={stageMeta.title}
              ruleSummary={stageMeta.ruleSummary}
              badge={stageMeta.badge}
              hubLabel={unit.hubLabel}
              ruleHeading="調味台的一句話祕訣"
              successTag="過關成功・活用「如」字四字語詞！"
              onBackToHub={onBackToHub}
              onReplayNewRound={handleReplayNewRound}
              onNextStage={onNextStage}
            />
          )}
        </>
      }
    >
      <div
        data-testid="md-l07-s2-root"
        data-round-signature={round.signature}
        data-question-id={currentQ.id}
        data-question-kind={currentQ.kind}
        className="w-full max-w-5xl flex flex-col gap-3 xl:gap-4"
      >
        {currentQ.kind === 'fill_context' ? (
          <>
            {/* 情境餐牌 */}
            <section className="bg-white rounded-3xl border-2 border-teal-300 shadow-sm p-4 xl:p-6 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs xl:text-sm font-black bg-teal-700 text-white px-3 py-1 rounded-xl">
                  <UtensilsCrossed className="w-4 h-4 shrink-0" />
                  <span>任務類型：情境選詞調味台</span>
                </span>
                <span className="text-xs xl:text-sm font-bold text-slate-500">
                  4 罐選 1 罐最貼切的語詞
                </span>
              </div>

              <div className="rounded-2xl bg-amber-50/85 border-2 border-amber-200 px-5 py-4">
                <p className="reading-copy font-black text-slate-900">
                  {currentQ.scenario}
                </p>
              </div>
            </section>

            {/* 4 罐調味罐按鈕 */}
            <section
              aria-label="四字語詞調味罐選項"
              className="grid grid-cols-2 lg:grid-cols-4 gap-3"
            >
              {currentQ.options.map((opt, idx) => {
                const entry = IDIOM_DICTIONARY[opt.idiomId];
                const isSelected = selectedId === opt.id;
                const isWrongTry = !solved && wrongAttemptedId === opt.id;
                const isSolvedCorrect = solved && opt.isCorrect;

                return (
                  <button
                    key={opt.id}
                    id={`btn-md-s2-jar-${idx}`}
                    data-testid={`md-s2-opt-${idx}`}
                    data-option-id={opt.id}
                    data-correct={opt.isCorrect ? 'true' : 'false'}
                    data-selected={isSelected ? 'true' : 'false'}
                    type="button"
                    disabled={solved}
                    aria-pressed={isSelected}
                    onClick={() => handlePick(opt.id)}
                    className={`pit-btn rounded-3xl border-2 p-3.5 xl:p-4 flex flex-col items-center justify-center gap-2.5 text-center cursor-pointer disabled:cursor-default ${
                      isSolvedCorrect
                        ? 'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-200 shadow-[0_4px_0_#059669]'
                        : isWrongTry
                          ? 'bg-amber-50 border-amber-500 ring-2 ring-amber-300 shadow-[0_4px_0_#d97706]'
                          : isSelected
                            ? 'bg-teal-50 border-teal-700 ring-2 ring-teal-300 shadow-[0_4px_0_#0f766e]'
                            : 'bg-white hover:bg-amber-50/60 border-slate-300 hover:border-teal-600 shadow-[0_4px_0_#cbd5e1]'
                    }`}
                  >
                    {/* 小調味罐木蓋與罐身視覺（純裝飾，無 <title>） */}
                    <div className="flex flex-col items-center" aria-hidden="true">
                      <span className="w-10 h-2.5 rounded-t-md bg-amber-800 block" />
                      <span
                        className="w-14 h-4 rounded-b-lg border-2 border-slate-800/15 block"
                        style={{ backgroundColor: entry.jarColor }}
                      />
                    </div>

                    <span className="text-xl xl:text-2xl font-black text-slate-950 tracking-wider">
                      {opt.label}
                    </span>

                    <span
                      className={`text-xs font-black px-2.5 py-0.5 rounded-full ${
                        isSolvedCorrect
                          ? 'bg-emerald-600 text-white'
                          : isWrongTry
                            ? 'bg-amber-200 text-amber-950'
                            : isSelected
                              ? 'bg-teal-700 text-white'
                              : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {isSolvedCorrect
                        ? '完美入菜！'
                        : isWrongTry
                          ? '味道不太搭'
                          : isSelected
                            ? '已拿起這罐'
                            : '點選試味'}
                    </span>
                  </button>
                );
              })}
            </section>
          </>
        ) : (
          /* 抓出誤用句模式 */
          <section className="bg-white rounded-3xl border-2 border-amber-400 shadow-sm p-4 xl:p-5 space-y-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1.5 text-xs xl:text-sm font-black bg-amber-700 text-white px-3 py-1 rounded-xl">
                <Search className="w-4 h-4 shrink-0" />
                <span>任務類型：抓出誤用成語的句子</span>
              </span>
              <span className="text-xs xl:text-sm font-bold text-slate-500">
                3 句裡只有 1 句把語詞用錯情境
              </span>
            </div>

            <div className="flex flex-col gap-2.5 xl:gap-3">
              {currentQ.sentences.map((sent, idx) => {
                const isSelected = selectedId === sent.id;
                const isWrongTry = !solved && wrongAttemptedId === sent.id;
                const isSolvedMisused = solved && sent.isMisused;

                return (
                  <button
                    key={sent.id}
                    id={`btn-md-s2-sent-${idx}`}
                    data-testid={`md-s2-opt-${idx}`}
                    data-option-id={sent.id}
                    data-correct={sent.isMisused ? 'true' : 'false'}
                    data-selected={isSelected ? 'true' : 'false'}
                    type="button"
                    disabled={solved}
                    aria-pressed={isSelected}
                    onClick={() => handlePick(sent.id)}
                    className={`pit-btn w-full rounded-2xl border-2 px-4 py-3.5 text-left flex items-center gap-3.5 cursor-pointer disabled:cursor-default ${
                      isSolvedMisused
                        ? 'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-200 text-emerald-950'
                        : isWrongTry
                          ? 'bg-amber-50 border-amber-500 ring-2 ring-amber-300 text-slate-950'
                          : isSelected
                            ? 'bg-amber-100/80 border-amber-700 ring-2 ring-amber-300 text-slate-950'
                            : 'bg-slate-50 hover:bg-amber-50/50 border-slate-300 hover:border-amber-500 text-slate-900'
                    }`}
                  >
                    <span
                      className={`w-9 h-9 rounded-xl font-black text-base flex items-center justify-center shrink-0 tabular-nums-mono ${
                        isSolvedMisused
                          ? 'bg-emerald-600 text-white'
                          : isSelected
                            ? 'bg-amber-800 text-white'
                            : 'bg-slate-800 text-amber-300'
                      }`}
                    >
                      {idx + 1}
                    </span>

                    <p className="text-base lg:text-lg xl:text-xl font-bold leading-snug flex-1">
                      {sent.text}
                    </p>

                    {isSolvedMisused ? (
                      <span className="inline-flex items-center gap-1 text-xs font-black bg-emerald-600 text-white px-2.5 py-1 rounded-full shrink-0">
                        <Sparkles className="w-3.5 h-3.5" />
                        抓到誤用
                      </span>
                    ) : isWrongTry ? (
                      <span className="text-xs font-black bg-amber-200 text-amber-950 px-2.5 py-1 rounded-full shrink-0">
                        這句沒用錯
                      </span>
                    ) : isSelected ? (
                      <span className="text-xs font-black bg-amber-700 text-white px-2.5 py-1 rounded-full shrink-0">
                        懷疑這句
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </StageLayout>
  );
};
