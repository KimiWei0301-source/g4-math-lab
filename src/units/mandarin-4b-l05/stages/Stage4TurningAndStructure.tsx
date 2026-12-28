import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, GitCompareArrows, Layers } from 'lucide-react';
import { MissionCard } from '../../../components/MissionCard';
import { RuleBanner } from '../../../components/RuleBanner';
import { StageLayout } from '../../../components/StageLayout';
import { useProgress } from '../../../storage/ProgressContext';
import type { StageProps } from '../../math-4a-unit09/stages/Stage1TankFiller';
import { MANDARIN_4B_L05_STAGES } from '../data/stages';
import {
  evaluateL05Stage4Answer,
  generateMandarin4bL05Stage4Round,
  type L05Stage4Task,
} from '../mandarin4bL05Engine';

/**
 * 第 4 關｜轉折句＆說明方式判別台（配合統整活動二）
 * - 辨識「前後意思相反或相對的轉折句」（雖然……但是……／卻……）與說明文「總分總」結構及說明方式
 * - 視覺雙向橋／總分總藍圖卡片保持中性不破梗，答對才點亮解析與細節
 */
export const Stage4TurningAndStructure: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng: rngProp,
}) => {
  const stageMeta = MANDARIN_4B_L05_STAGES[3];
  const { markStageEnter, markMistake, markComplete } = useProgress();
  const rng = rngProp ?? Math.random;

  const [tasks, setTasks] = useState<L05Stage4Task[]>(() =>
    generateMandarin4bL05Stage4Round(rng)
  );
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
    const res = evaluateL05Stage4Answer(task, selectedId);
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
        markMistake(unit.id, stageMeta.id, task.misconceptionTag);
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
    setTasks(generateMandarin4bL05Stage4Round(rng));
    setStepIdx(0);
    setSelectedId(null);
    setWrongId(null);
    setSolved(false);
    setFeedback(null);
    setFeedbackTone('info');
    setShowRule(false);
  };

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
                進入統整活動二「轉折句＆說明方式判別台」！前兩題考驗你揪出{' '}
                <strong className="text-rose-700">前後意思相反或相對的轉折句</strong>（雖然……但是……／卻……），後兩題帶你看懂說明文{' '}
                <strong className="text-pink-700">「總—分—總」結構</strong> 與說明方式！
              </p>
              <p className="text-sm text-slate-600">
                仔細檢查前後句有沒有語意大轉彎，並想想每個段落在整篇文章裡扮演的角色！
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
              ? '架構解碼成功！按下右側前往下一題！'
              : selectedId
                ? '已選好判別卡片，按下右側「送出判別」驗證！'
                : '讀讀上方句意提示與三個選項，挑出最精準的答案！'}
          </div>

          <div className="flex items-center gap-3">
            {!solved ? (
              <button
                id="btn-md-4b-l05-s4-submit"
                data-testid="md-4b-l05-s4-submit"
                type="button"
                onClick={handleSubmit}
                className="touch-target pit-btn px-6 py-3 rounded-2xl bg-pink-600 hover:bg-pink-500 text-white text-base xl:text-lg font-black flex items-center gap-2 cursor-pointer"
              >
                <Check className="w-5 h-5" />
                <span>送出判別</span>
              </button>
            ) : (
              <button
                id="btn-md-4b-l05-s4-next"
                data-testid="md-4b-l05-s4-next"
                type="button"
                onClick={handleNext}
                className="touch-target pit-btn px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white text-base xl:text-lg font-black flex items-center gap-2 cursor-pointer"
              >
                <span>{stepIdx === tasks.length - 1 ? '領取轉折總分架構章' : '下一題'}</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            )}
          </div>
        </>
      }
    >
      <div
        data-testid="md-4b-l05-s4-root"
        data-diagram-mode={task.diagramMode}
        className="w-full max-w-5xl flex flex-col gap-3.5 xl:gap-4"
      >
        {/* 視覺化句意轉折橋 ／ 總分總結構藍圖看板 */}
        <section
          data-testid="md-4b-l05-s4-blueprint"
          className="bg-white rounded-3xl border-2 border-pink-300 shadow-sm px-5 py-3.5 xl:py-4 space-y-2.5"
        >
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1.5 text-xs xl:text-sm font-black text-white bg-pink-600 px-3 py-1 rounded-full">
              {task.diagramMode === 'turning_bridge' ? (
                <GitCompareArrows className="w-3.5 h-3.5" />
              ) : (
                <Layers className="w-3.5 h-3.5" />
              )}
              <span>{task.categoryBadge}</span>
            </span>
            <span className="text-xs xl:text-sm font-black text-pink-900 bg-pink-50 border border-pink-200 px-3 py-1 rounded-full">
              {task.diagramMode === 'turning_bridge'
                ? '句意雙向對照橋'
                : '說明文「總 ➔ 分 ➔ 總」結構藍圖'}
            </span>
          </div>

          {task.diagramMode === 'turning_bridge' ? (
            <div className="grid grid-cols-1 md:grid-cols-11 gap-2 items-center">
              <div className="md:col-span-5 rounded-2xl bg-rose-50 border-2 border-rose-200 px-4 py-2.5 text-sm xl:text-base font-black text-slate-900 text-center">
                {task.clauseLeft}
              </div>
              <div className="md:col-span-1 flex justify-center">
                <span
                  className={`inline-flex items-center justify-center px-2.5 py-1 rounded-full text-xs font-black border-2 ${
                    solved
                      ? 'bg-emerald-600 text-white border-emerald-700'
                      : 'bg-pink-100 text-pink-900 border-pink-300'
                  }`}
                >
                  轉折
                </span>
              </div>
              <div className="md:col-span-5 rounded-2xl bg-pink-50 border-2 border-pink-200 px-4 py-2.5 text-sm xl:text-base font-black text-slate-900 text-center">
                {task.clauseRight}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-2.5">
              {[
                { badge: '一・總說', desc: '開頭點題' },
                { badge: '二・分說', desc: '舉例比較' },
                { badge: '三・總結', desc: '收束呼應' },
              ].map((tier) => (
                <div
                  key={tier.badge}
                  className={`rounded-2xl border-2 px-3 py-2 text-center transition-colors ${
                    solved
                      ? 'bg-emerald-50/70 border-emerald-400'
                      : 'bg-pink-50/60 border-pink-200'
                  }`}
                >
                  <div className="text-xs xl:text-sm font-black text-pink-950">{tier.badge}</div>
                  <div className="text-[11px] xl:text-xs font-bold text-slate-600">{tier.desc}</div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* 三選一判別選項 */}
        <section aria-label="轉折句與說明結構選項" className="flex flex-col gap-2.5">
          {task.options.map((opt, idx) => {
            const isSelected = selectedId === opt.id;
            const isWrongMarked = wrongId === opt.id;
            const isCorrectShown = solved && opt.id === task.correctOptionId;

            return (
              <button
                key={opt.id}
                id={`btn-md-4b-l05-s4-opt-${idx}`}
                data-testid={`md-4b-l05-s4-opt-${idx}`}
                data-option-id={opt.id}
                type="button"
                disabled={solved}
                onClick={() => handleSelect(opt.id)}
                className={`touch-target pit-btn rounded-2xl border-2 px-5 py-3 xl:py-3.5 flex items-center justify-between gap-4 text-left cursor-pointer transition-all ${
                  isCorrectShown
                    ? 'bg-emerald-50 border-emerald-600 shadow-[0_3px_0_#059669]'
                    : isWrongMarked
                      ? 'bg-amber-50 border-amber-500 shadow-[0_3px_0_#d97706]'
                      : isSelected
                        ? 'bg-pink-50 border-pink-600 shadow-[0_3px_0_#db2777]'
                        : 'bg-white border-slate-300 hover:border-pink-500 shadow-[0_3px_0_#cbd5e1]'
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <span
                    className={`w-8 h-8 rounded-xl text-sm font-black flex items-center justify-center shrink-0 ${
                      isCorrectShown
                        ? 'bg-emerald-600 text-white'
                        : isSelected
                          ? 'bg-pink-600 text-white'
                          : 'bg-slate-900 text-white'
                    }`}
                  >
                    {idx + 1}
                  </span>
                  <div className="min-w-0">
                    <div className="text-base xl:text-lg font-black text-slate-950 leading-snug">
                      {opt.label}
                    </div>
                    {solved && (
                      <div className="text-xs xl:text-sm font-bold text-slate-600 mt-0.5">
                        {opt.detail}
                      </div>
                    )}
                  </div>
                </div>
                {isWrongMarked && (
                  <span className="text-xs font-black text-amber-900 bg-amber-200 px-2.5 py-0.5 rounded-full shrink-0">
                    再檢查
                  </span>
                )}
                {isCorrectShown && (
                  <span className="text-xs font-black text-emerald-900 bg-emerald-200 px-2.5 py-0.5 rounded-full shrink-0">
                    判別成功
                  </span>
                )}
              </button>
            );
          })}
        </section>
      </div>
    </StageLayout>
  );
};
