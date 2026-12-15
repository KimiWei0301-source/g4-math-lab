import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, Music } from 'lucide-react';
import { MissionCard } from '../../../components/MissionCard';
import { RuleBanner } from '../../../components/RuleBanner';
import { StageLayout } from '../../../components/StageLayout';
import { useProgress } from '../../../storage/ProgressContext';
import type { StageProps } from '../../math-4a-unit09/stages/Stage1TankFiller';
import { MANDARIN_L12_STAGES } from '../data/stages';
import {
  evaluateL12Stage1Answer,
  generateMandarinL12Stage1Round,
  type L12Stage1Task,
} from '../mandarinL12Engine';

/**
 * 第 1 關｜「夂／夊」辨字音符站
 * - 涵蓋相近部件「夂（各、冬）vs. 夊（夏、優）」、多音字「載（ㄗㄞˋ／ㄗㄞˇ）」「曲（ㄑㄩ／ㄑㄩˇ）」與本課形近字
 * - 嚴格統一答錯回饋（首錯不洩答、保留選擇、即時給線索）、零中文 TTS、零紅叉
 */
export const Stage1WordDetective: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng: rngProp,
}) => {
  const stageMeta = MANDARIN_L12_STAGES[0];
  const { markStageEnter, markMistake, markComplete } = useProgress();
  const rng = rngProp ?? Math.random;

  const [tasks, setTasks] = useState<L12Stage1Task[]>(() => generateMandarinL12Stage1Round(rng));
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
    if (wrongId !== optId) {
      setWrongId(null);
    }
    setFeedback(null);
    setFeedbackTone('info');
  };

  const handleSubmit = () => {
    if (solved) return;
    const res = evaluateL12Stage1Answer(task, selectedId);
    if (res.passed) {
      setWrongId(null);
      setSolved(true);
      setFeedback(res.feedback);
      setFeedbackTone('success');
      if (stepIdx === tasks.length - 1) {
        markComplete(unit.id, stageMeta.id);
      }
    } else {
      if (selectedId) {
        setWrongId(selectedId);
        markMistake(unit.id, stageMeta.id, `md_l12_s1_${task.id}`);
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
    setTasks(generateMandarinL12Stage1Round(rng));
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
                歡迎步入深海調音站！請讀一讀完整的深海詩意例句，分辨{' '}
                <strong className="text-violet-700">部件「夂（各、冬）vs. 夊（夏、優）」</strong>、
                <strong className="text-indigo-700">多音字「載／曲」</strong> 與{' '}
                <strong className="text-purple-700">本課形近字（譯／擇、賓／濱、寧／擰）</strong>。
              </p>
              <p className="text-sm text-slate-600">
                不靠死背！觀察字義、部件位置與部首線索，選好卡片後按下「送出辨識」驗證！
              </p>
            </MissionCard>
          )}

          {showRule && (
            <RuleBanner
              stageTitle={stageMeta.title}
              ruleSummary={stageMeta.ruleSummary}
              badge={stageMeta.badge}
              hubLabel={unit.hubLabel}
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
              ? '音符解鎖成功！點右側按鈕前往下一題！'
              : selectedId
                ? '已選好辨識卡片，按下右側「送出辨識」驗證！'
                : '請從上方三張音符卡片中點選最符合語境的字或讀音！'}
          </div>

          <div className="flex items-center gap-3">
            {!solved ? (
              <button
                id="btn-md-l12-s1-submit"
                data-testid="md-l12-s1-submit"
                type="button"
                onClick={handleSubmit}
                className="touch-target pit-btn px-6 py-3 rounded-2xl bg-violet-700 hover:bg-violet-600 text-white text-base xl:text-lg font-black flex items-center gap-2 cursor-pointer"
              >
                <Check className="w-5 h-5" />
                <span>送出辨識</span>
              </button>
            ) : (
              <button
                id="btn-md-l12-s1-next"
                data-testid="md-l12-s1-next"
                type="button"
                onClick={handleNext}
                className="touch-target pit-btn px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white text-base xl:text-lg font-black flex items-center gap-2 cursor-pointer"
              >
                <span>{stepIdx === tasks.length - 1 ? '領取夂夊音符辨識章' : '下一題'}</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            )}
          </div>
        </>
      }
    >
      <div
        data-testid="md-l12-s1-root"
        className="w-full max-w-5xl flex flex-col gap-3.5 xl:gap-5"
      >
        {/* 語境句子看板 */}
        <section className="bg-white rounded-3xl border-2 border-violet-300 shadow-sm px-6 py-4 xl:py-5 space-y-3">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1.5 text-xs xl:text-sm font-black text-white bg-violet-700 px-3 py-1 rounded-full">
              <Music className="w-3.5 h-3.5" />
              <span>{task.categoryBadge}</span>
            </span>
            <span className="text-xs xl:text-sm font-black text-violet-950 bg-violet-50 border border-violet-200 px-3 py-1 rounded-full">
              {task.pairChip}
            </span>
          </div>

          {task.category === 'component_sui' && (
            <div
              data-testid="md-l12-s1-sui-guide"
              className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs xl:text-sm"
            >
              <div className="rounded-xl border border-violet-200 bg-violet-50/70 px-3.5 py-2 flex items-center justify-between gap-2">
                <div>
                  <span className="font-black text-violet-950">部件「夂」</span>
                  <span className="font-bold text-slate-600 ml-1.5">居於字首上方（各、冬）</span>
                </div>
                <span className="font-black text-violet-800 bg-white border border-violet-200 px-2 py-0.5 rounded-lg shrink-0">
                  各自・冬天
                </span>
              </div>
              <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 px-3.5 py-2 flex items-center justify-between gap-2">
                <div>
                  <span className="font-black text-indigo-950">部件「夊」</span>
                  <span className="font-bold text-slate-600 ml-1.5">居於下方或右下（夏、優）</span>
                </div>
                <span className="font-black text-indigo-800 bg-white border border-indigo-200 px-2 py-0.5 rounded-lg shrink-0">
                  夏天・優美
                </span>
              </div>
            </div>
          )}

          <div className="rounded-2xl bg-violet-50/70 border border-violet-200 px-5 py-4 xl:py-5 text-xl xl:text-2xl font-black text-slate-900 leading-relaxed">
            <span>{task.sentenceBefore}</span>
            <span
              className={`inline-flex items-center justify-center min-w-[68px] px-3 py-0.5 mx-1.5 rounded-xl border-2 transition-colors ${
                solved
                  ? 'bg-emerald-100 border-emerald-500 text-emerald-950'
                  : 'bg-violet-100 border-violet-500 text-violet-950'
              }`}
            >
              {task.category === 'polyphone' ? (
                <span>
                  {task.blankLabel}
                  {solved && selectedOpt ? `（${selectedOpt.label}）` : ''}
                </span>
              ) : (
                <span>【{blankText}】</span>
              )}
            </span>
            <span>{task.sentenceAfter}</span>
          </div>
        </section>

        {/* 三選一辨識卡片 */}
        <section
          aria-label="字音部件辨識選項"
          className="grid grid-cols-1 md:grid-cols-3 gap-3.5 xl:gap-4"
        >
          {task.options.map((opt, idx) => {
            const isSelected = selectedId === opt.id;
            const isWrongMarked = wrongId === opt.id;
            const isCorrectShown = solved && opt.id === task.correctOptionId;

            return (
              <button
                key={opt.id}
                id={`btn-md-l12-s1-opt-${idx}`}
                data-testid={`md-l12-s1-opt-${idx}`}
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
                        ? 'bg-violet-50 border-violet-700 shadow-[0_4px_0_#6d28d9]'
                        : 'bg-white border-slate-300 hover:border-violet-500 shadow-[0_4px_0_#cbd5e1]'
                }`}
              >
                <div className="w-full flex items-center justify-between">
                  <span
                    className={`w-8 h-8 rounded-xl text-sm font-black flex items-center justify-center ${
                      isCorrectShown
                        ? 'bg-emerald-600 text-white'
                        : isSelected
                          ? 'bg-violet-700 text-white'
                          : 'bg-slate-900 text-white'
                    }`}
                  >
                    {idx + 1}
                  </span>
                  {isWrongMarked && (
                    <span className="text-xs font-black text-amber-900 bg-amber-200 px-2.5 py-0.5 rounded-full">
                      再看線索
                    </span>
                  )}
                  {isCorrectShown && (
                    <span className="text-xs font-black text-emerald-900 bg-emerald-200 px-2.5 py-0.5 rounded-full">
                      音符點亮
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
