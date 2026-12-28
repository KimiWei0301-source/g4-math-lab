import React, { useEffect, useRef, useState } from 'react';
import { Anchor, ArrowRight, Check } from 'lucide-react';
import { MissionCard } from '../../../components/MissionCard';
import { RuleBanner } from '../../../components/RuleBanner';
import { StageLayout } from '../../../components/StageLayout';
import { useProgress } from '../../../storage/ProgressContext';
import type { StageProps } from '../../math-4a-unit09/stages/Stage1TankFiller';
import { MANDARIN_4B_L04_STAGES } from '../data/stages';
import {
  evaluateL04Stage1Answer,
  generateMandarin4bL04Stage1Round,
  type L04Stage1Task,
} from '../mandarin4bL04Engine';

/**
 * 第 1 關｜部件＆量詞辨字港灣站
 * - 辨識「戴／帶、艘／搜、盔／虧、召／招」形近字、部首（舟部、戈部、示部、貝部）與量詞（一艘艘、一串串、一頂、一隻）
 * - 作答前零步驟劇透、首錯不洩答保留選取、零紅叉、零語音
 */
export const Stage1HarborWordDetective: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng: rngProp,
}) => {
  const stageMeta = MANDARIN_4B_L04_STAGES[0];
  const { markStageEnter, markMistake, markComplete } = useProgress();
  const rng = rngProp ?? Math.random;

  const [tasks, setTasks] = useState<L04Stage1Task[]>(() => generateMandarin4bL04Stage1Round(rng));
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
    if (wrongId !== optId) setWrongId(null);
    setFeedback(null);
    setFeedbackTone('info');
  };

  const handleSubmit = () => {
    if (solved) return;
    const res = evaluateL04Stage1Answer(task, selectedId);
    if (res.passed) {
      setWrongId(null);
      setSolved(true);
      setFeedback(res.feedback);
      setFeedbackTone('success');
      if (stepIdx === tasks.length - 1) {
        markComplete(unit.id, stageMeta.id);
      }
    } else {
      if (selectedId && res.misconceptionTag) {
        setWrongId(selectedId);
        markMistake(unit.id, stageMeta.id, res.misconceptionTag);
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
    setTasks(generateMandarin4bL04Stage1Round(rng));
    setStepIdx(0);
    setSelectedId(null);
    setWrongId(null);
    setSolved(false);
    setFeedback(null);
    setFeedbackTone('info');
    setShowRule(false);
  };

  const selectedOpt = task.options.find((o) => o.id === selectedId);
  const blankText = solved && selectedOpt ? selectedOpt.label : task.blankLabel;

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
                歡迎抵達蘭嶼辨字港灣！請讀一讀飛魚季詩句，靠部首與句義分辨{' '}
                <strong className="text-sky-700">形近字（戴／帶、艘／搜、盔／虧、召／招）</strong>、
                <strong className="text-cyan-700">核心部首</strong> 與{' '}
                <strong className="text-teal-700">拼板舟與飛魚量詞</strong>。
              </p>
              <p className="text-sm text-slate-600">
                選好港灣卡片後按下「送出辨識」，連過四關解鎖「拼板舟紋辨字章」！
              </p>
            </MissionCard>
          )}

          {showRule && (
            <RuleBanner
              stageTitle={stageMeta.title}
              ruleSummary={stageMeta.ruleSummary}
              badge={stageMeta.badge}
              hubLabel={unit.hubLabel}
              ruleHeading="蘭嶼海灣的一句話收穫"
              successTag="過關成功・致敬飛魚永續！"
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
              ? '港灣辨字成功！點右側按鈕前往下一題！'
              : selectedId
                ? '已選好港灣卡片，按下右側「送出辨識」驗證！'
                : '請從上方三張港灣卡片中點選最符合語境的字、部首或量詞！'}
          </div>

          <div className="flex items-center gap-3">
            {!solved ? (
              <button
                id="btn-md-4b-l04-s1-submit"
                data-testid="md-4b-l04-s1-submit"
                type="button"
                onClick={handleSubmit}
                className="touch-target pit-btn px-6 py-3 rounded-2xl bg-sky-700 hover:bg-sky-600 text-white text-base xl:text-lg font-black flex items-center gap-2 cursor-pointer"
              >
                <Check className="w-5 h-5" />
                <span>送出辨識</span>
              </button>
            ) : (
              <button
                id="btn-md-4b-l04-s1-next"
                data-testid="md-4b-l04-s1-next"
                type="button"
                onClick={handleNext}
                className="touch-target pit-btn px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white text-base xl:text-lg font-black flex items-center gap-2 cursor-pointer"
              >
                <span>{stepIdx === tasks.length - 1 ? '領取拼板舟紋辨字章' : '下一題'}</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            )}
          </div>
        </>
      }
    >
      <div
        data-testid="md-4b-l04-s1-root"
        className="w-full max-w-5xl flex flex-col gap-3.5 xl:gap-5"
      >
        <section className="bg-white rounded-3xl border-2 border-sky-300 shadow-sm px-6 py-4 xl:py-5 space-y-3">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1.5 text-xs xl:text-sm font-black text-white bg-sky-700 px-3 py-1 rounded-full">
              <Anchor className="w-3.5 h-3.5" />
              <span>{task.categoryBadge}</span>
            </span>
            <span className="text-xs xl:text-sm font-black text-sky-950 bg-sky-50 border border-sky-200 px-3 py-1 rounded-full">
              {task.pairChip}
            </span>
          </div>

          <div className="rounded-2xl bg-sky-50/75 border border-sky-200 px-5 py-4 xl:py-5 text-xl xl:text-2xl font-black text-slate-900 leading-relaxed">
            <span>{task.sentenceBefore}</span>
            <span
              className={`inline-flex items-center justify-center min-w-[68px] px-3 py-0.5 mx-1.5 rounded-xl border-2 transition-colors ${
                solved
                  ? 'bg-emerald-100 border-emerald-500 text-emerald-950'
                  : 'bg-sky-100 border-sky-500 text-sky-950'
              }`}
            >
              <span>【{blankText}】</span>
            </span>
            <span>{task.sentenceAfter}</span>
          </div>
        </section>

        <section
          aria-label="港灣部件與量詞辨識選項"
          className="grid grid-cols-1 md:grid-cols-3 gap-3.5 xl:gap-4"
        >
          {task.options.map((opt, idx) => {
            const isSelected = selectedId === opt.id;
            const isWrongMarked = wrongId === opt.id;
            const isCorrectShown = solved && opt.id === task.correctOptionId;

            return (
              <button
                key={opt.id}
                id={`btn-md-4b-l04-s1-opt-${idx}`}
                data-testid={`md-4b-l04-s1-opt-${idx}`}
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
                        ? 'bg-sky-50 border-sky-700 shadow-[0_4px_0_#0369a1]'
                        : 'bg-white border-slate-300 hover:border-sky-500 shadow-[0_4px_0_#cbd5e1]'
                }`}
              >
                <div className="w-full flex items-center justify-between">
                  <span
                    className={`w-8 h-8 rounded-xl text-sm font-black flex items-center justify-center ${
                      isCorrectShown
                        ? 'bg-emerald-600 text-white'
                        : isSelected
                          ? 'bg-sky-700 text-white'
                          : 'bg-slate-900 text-white'
                    }`}
                  >
                    {idx + 1}
                  </span>
                  {isWrongMarked && (
                    <span className="text-xs font-black text-amber-900 bg-amber-200 px-2.5 py-0.5 rounded-full">
                      再看部首
                    </span>
                  )}
                  {isCorrectShown && (
                    <span className="text-xs font-black text-emerald-900 bg-emerald-200 px-2.5 py-0.5 rounded-full">
                      港灣點亮
                    </span>
                  )}
                </div>

                <div className="text-3xl xl:text-4xl font-black text-slate-950 tracking-wide py-1">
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
