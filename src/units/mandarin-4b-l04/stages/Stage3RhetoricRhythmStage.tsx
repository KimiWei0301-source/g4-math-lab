import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, Link2, Megaphone, RotateCcw, Undo2 } from 'lucide-react';
import { MissionCard } from '../../../components/MissionCard';
import { RuleBanner } from '../../../components/RuleBanner';
import { StageLayout } from '../../../components/StageLayout';
import { useProgress } from '../../../storage/ProgressContext';
import type { StageProps } from '../../math-4a-unit09/stages/Stage1TankFiller';
import { MANDARIN_4B_L04_STAGES } from '../data/stages';
import {
  evaluateL04Stage3Chain,
  evaluateL04Stage3Identify,
  generateMandarin4bL04Stage3Round,
  type L04Stage3Task,
} from '../mandarin4bL04Engine';

/**
 * 第 3 關｜呼告＆頂真修辭節奏台
 * - 前 2 題：辨識「呼告」（阿里棒棒！）與「頂真」（等待，等待…／賜予，賜予…）修辭與節奏美感
 * - 第 3 題：互動接龍拼出首尾相連的頂真句（點選 2 張詞卡填入「接龍頭詞」＋「後半句」）
 * - 作答前絕不提前高亮破梗詞或呈現答案對照表；解開後以翠綠點亮首尾銜接節奏
 */
export const Stage3RhetoricRhythmStage: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng: rngProp,
}) => {
  const stageMeta = MANDARIN_4B_L04_STAGES[2];
  const { markStageEnter, markMistake, markComplete } = useProgress();
  const rng = rngProp ?? Math.random;

  const [tasks, setTasks] = useState<L04Stage3Task[]>(() => generateMandarin4bL04Stage3Round(rng));
  const [stepIdx, setStepIdx] = useState(0);

  // 修辭辨識狀態
  const [selectedOptId, setSelectedOptId] = useState<string | null>(null);
  const [wrongOptId, setWrongOptId] = useState<string | null>(null);

  // 頂真互動接龍狀態
  const [chainSlots, setChainSlots] = useState<[string | null, string | null]>([null, null]);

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

  const resetStep = () => {
    setSelectedOptId(null);
    setWrongOptId(null);
    setChainSlots([null, null]);
    setSolved(false);
    setFeedback(null);
    setFeedbackTone('info');
  };

  const handlePlaceTile = (tileId: string) => {
    if (solved || chainSlots.includes(tileId)) return;
    if (chainSlots[0] === null) {
      setChainSlots([tileId, chainSlots[1]]);
    } else if (chainSlots[1] === null) {
      setChainSlots([chainSlots[0], tileId]);
    }
    setFeedback(null);
    setFeedbackTone('info');
  };

  const handleRemoveChainSlot = (slotIdx: 0 | 1) => {
    if (solved || chainSlots[slotIdx] === null) return;
    const next: [string | null, string | null] = [...chainSlots] as [string | null, string | null];
    next[slotIdx] = null;
    setChainSlots(next);
    setFeedback(null);
    setFeedbackTone('info');
  };

  const handleSubmit = () => {
    if (solved) return;
    if (task.kind === 'rhetoric_identify') {
      const res = evaluateL04Stage3Identify(task, selectedOptId);
      if (res.passed) {
        setWrongOptId(null);
        setSolved(true);
        setFeedback(res.feedback);
        setFeedbackTone('success');
        if (stepIdx === tasks.length - 1) {
          markComplete(unit.id, stageMeta.id);
        }
      } else {
        if (selectedOptId && res.misconceptionTag) {
          setWrongOptId(selectedOptId);
          markMistake(unit.id, stageMeta.id, res.misconceptionTag);
        }
        setFeedback(res.feedback);
        setFeedbackTone('hint');
      }
      return;
    }

    const res = evaluateL04Stage3Chain(task, chainSlots);
    if (res.passed) {
      setSolved(true);
      setFeedback(res.feedback);
      setFeedbackTone('success');
      if (stepIdx === tasks.length - 1) {
        markComplete(unit.id, stageMeta.id);
      }
    } else {
      if (res.misconceptionTag) {
        markMistake(unit.id, stageMeta.id, res.misconceptionTag);
      }
      setFeedback(res.feedback);
      setFeedbackTone('hint');
    }
  };

  const handleNext = () => {
    if (stepIdx < tasks.length - 1) {
      setStepIdx((prev) => prev + 1);
      resetStep();
    } else {
      setShowRule(true);
    }
  };

  const handleReplay = () => {
    setTasks(generateMandarin4bL04Stage3Round(rng));
    setStepIdx(0);
    resetStep();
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
                踏上海潮修辭節奏台！先分辨《阿里棒棒》裡的兩大詩歌魔法——
                <strong className="text-sky-700">呼告</strong> 與{' '}
                <strong className="text-cyan-700">頂真</strong>，
                最後再動手玩 <strong className="text-emerald-700">頂真接龍</strong>，親手拼出首尾緊扣的詩句！
              </p>
              <p className="text-sm text-slate-600">
                在心裡輕輕朗讀詩句節奏，感受海浪一波連一波的韻律吧！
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
              ? '詩歌節奏完全點亮！點右側按鈕前往下一題！'
              : task.kind === 'dingzhen_chain'
                ? '點選下方 2 張詞卡依序拼出頂真接龍句，點已填格子可退回！'
                : '細讀詩句節奏並點選最正確的修辭分析卡片！'}
          </div>

          <div className="flex items-center gap-2.5">
            {!solved && task.kind === 'dingzhen_chain' && (
              <button
                id="btn-md-4b-l04-s3-reset"
                data-testid="md-4b-l04-s3-reset"
                type="button"
                onClick={() => {
                  setChainSlots([null, null]);
                  setFeedback(null);
                  setFeedbackTone('info');
                }}
                className="touch-target px-4 py-3 rounded-2xl bg-white hover:bg-slate-100 text-slate-700 border-2 border-slate-300 text-sm xl:text-base font-black flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>重接詞卡</span>
              </button>
            )}

            {!solved ? (
              <button
                id="btn-md-4b-l04-s3-submit"
                data-testid="md-4b-l04-s3-submit"
                type="button"
                onClick={handleSubmit}
                className="touch-target pit-btn px-6 py-3 rounded-2xl bg-cyan-700 hover:bg-cyan-600 text-white text-base xl:text-lg font-black flex items-center gap-2 cursor-pointer"
              >
                <Check className="w-5 h-5" />
                <span>{task.kind === 'dingzhen_chain' ? '驗證頂真接龍' : '送出辨識'}</span>
              </button>
            ) : (
              <button
                id="btn-md-4b-l04-s3-next"
                data-testid="md-4b-l04-s3-next"
                type="button"
                onClick={handleNext}
                className="touch-target pit-btn px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white text-base xl:text-lg font-black flex items-center gap-2 cursor-pointer"
              >
                <span>{stepIdx === tasks.length - 1 ? '領取海潮頂真節奏章' : '下一題'}</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            )}
          </div>
        </>
      }
    >
      <div
        data-testid="md-4b-l04-s3-root"
        data-task-kind={task.kind}
        className="w-full max-w-5xl flex flex-col gap-3.5"
      >
        {task.kind === 'rhetoric_identify' ? (
          <>
            <section className="bg-white rounded-3xl border-2 border-cyan-300 shadow-sm px-6 py-4 xl:py-5 space-y-2.5">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="inline-flex items-center gap-1.5 text-xs xl:text-sm font-black text-white bg-cyan-700 px-3 py-1 rounded-full">
                  <Megaphone className="w-3.5 h-3.5" />
                  <span>{task.badgeLabel}</span>
                </span>
                <span className="text-xs font-black text-cyan-900 bg-cyan-50 border border-cyan-200 px-3 py-0.5 rounded-full">
                  輕輕朗讀感受海潮節奏
                </span>
              </div>

              <div className="rounded-2xl bg-sky-950 text-sky-50 px-6 py-4 text-xl xl:text-2xl font-black tracking-wide text-center border-2 border-cyan-500/70">
                {task.verse}
              </div>
            </section>

            <section className="flex flex-col gap-2.5">
              {task.options.map((opt, idx) => {
                const isSelected = selectedOptId === opt.id;
                const isWrongMarked = wrongOptId === opt.id;
                const isCorrectShown = solved && opt.id === task.correctOptionId;

                return (
                  <button
                    key={opt.id}
                    id={`btn-md-4b-l04-s3-opt-${idx}`}
                    data-testid={`md-4b-l04-s3-opt-${idx}`}
                    data-option-id={opt.id}
                    type="button"
                    disabled={solved}
                    onClick={() => {
                      setSelectedOptId(opt.id);
                      if (wrongOptId !== opt.id) setWrongOptId(null);
                      setFeedback(null);
                      setFeedbackTone('info');
                    }}
                    className={`touch-target pit-btn rounded-2xl border-2 px-5 py-3 flex items-center justify-between gap-3 text-left cursor-pointer transition-all ${
                      isCorrectShown
                        ? 'bg-emerald-50 border-emerald-600 shadow-[0_3px_0_#059669]'
                        : isWrongMarked
                          ? 'bg-amber-50 border-amber-500 shadow-[0_3px_0_#d97706]'
                          : isSelected
                            ? 'bg-cyan-50 border-cyan-700 shadow-[0_3px_0_#0e7490]'
                            : 'bg-white border-slate-300 hover:border-cyan-500 shadow-[0_3px_0_#cbd5e1]'
                    }`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <span
                        className={`w-8 h-8 rounded-xl text-sm font-black flex items-center justify-center shrink-0 ${
                          isCorrectShown
                            ? 'bg-emerald-600 text-white'
                            : isSelected
                              ? 'bg-cyan-700 text-white'
                              : 'bg-slate-900 text-white'
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <div className="min-w-0">
                        <div className="text-base xl:text-lg font-black text-slate-950 leading-snug">
                          {opt.label}
                        </div>
                        <div className="text-xs xl:text-sm font-bold text-slate-600">
                          {opt.detail}
                        </div>
                      </div>
                    </div>
                    {isWrongMarked && (
                      <span className="text-xs font-black text-amber-900 bg-amber-200 px-2.5 py-0.5 rounded-full shrink-0">
                        再唸一次
                      </span>
                    )}
                    {isCorrectShown && (
                      <span className="text-xs font-black text-emerald-900 bg-emerald-200 px-2.5 py-0.5 rounded-full shrink-0">
                        節奏命中
                      </span>
                    )}
                  </button>
                );
              })}
            </section>
          </>
        ) : (
          <>
            {/* 頂真互動接龍軌道 */}
            <section className="bg-white rounded-3xl border-2 border-cyan-300 shadow-sm p-5 space-y-3">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="inline-flex items-center gap-1.5 text-xs xl:text-sm font-black text-white bg-cyan-700 px-3 py-1 rounded-full">
                  <Link2 className="w-3.5 h-3.5" />
                  <span>{task.badgeLabel}</span>
                </span>
                <span className="text-xs font-bold text-slate-500">
                  點選下方詞卡接在前半句後面，點格子可退回重選
                </span>
              </div>

              <div className="rounded-2xl bg-sky-950 p-4 flex flex-wrap items-center justify-center gap-2.5 border-2 border-cyan-500/70">
                <span className="text-lg xl:text-2xl font-black text-sky-50 px-2 py-1">
                  {task.firstHalf}
                </span>

                {([0, 1] as const).map((slotIdx) => {
                  const tileId = chainSlots[slotIdx];
                  const tile = tileId ? task.tiles.find((t) => t.id === tileId) ?? null : null;
                  return (
                    <button
                      key={`chain-slot-${slotIdx}`}
                      id={`btn-md-4b-l04-s3-slot-${slotIdx}`}
                      data-testid={`md-4b-l04-s3-slot-${slotIdx}`}
                      data-tile-id={tileId ?? ''}
                      type="button"
                      disabled={solved || !tile}
                      onClick={() => handleRemoveChainSlot(slotIdx)}
                      className={`touch-target rounded-2xl border-2 px-4 py-2 text-base xl:text-xl font-black flex items-center gap-2 transition-all ${
                        solved
                          ? 'bg-emerald-500 text-white border-emerald-300'
                          : tile
                            ? 'bg-cyan-100 text-cyan-950 border-cyan-400 hover:bg-cyan-200 cursor-pointer'
                            : 'bg-sky-900/70 text-sky-300 border-dashed border-sky-500 cursor-default'
                      }`}
                    >
                      <span>{tile ? tile.text : slotIdx === 0 ? '① 放入接龍詞' : '② 放入後半句'}</span>
                      {tile && !solved && <Undo2 className="w-4 h-4 text-cyan-800" />}
                    </button>
                  );
                })}
              </div>

              {solved && (
                <div
                  data-testid="md-4b-l04-s3-bridge-highlight"
                  className="rounded-xl bg-emerald-50 border border-emerald-300 px-4 py-2 text-sm font-black text-emerald-900 text-center"
                >
                  首尾相扣銜接詞：「{task.bridgeWord}」➔「{task.bridgeWord}」
                </div>
              )}
            </section>

            {/* 4 張詞卡池 */}
            <section
              aria-label="頂真接龍待選詞卡"
              className="grid grid-cols-1 md:grid-cols-2 gap-3"
            >
              {task.tiles.map((tile, idx) => {
                const isUsed = chainSlots.includes(tile.id);
                return (
                  <button
                    key={tile.id}
                    id={`btn-md-4b-l04-s3-tile-${idx}`}
                    data-testid={`md-4b-l04-s3-tile-${idx}`}
                    data-tile-id={tile.id}
                    type="button"
                    disabled={solved || isUsed}
                    onClick={() => handlePlaceTile(tile.id)}
                    className={`touch-target pit-btn rounded-2xl border-2 px-5 py-3.5 flex items-center gap-3 text-left transition-all ${
                      isUsed
                        ? 'bg-slate-100 border-slate-200 opacity-50 cursor-default'
                        : 'bg-white border-sky-300 hover:border-cyan-600 hover:bg-cyan-50/60 shadow-[0_3px_0_#0284c7] cursor-pointer'
                    }`}
                  >
                    <span
                      className={`w-8 h-8 rounded-xl text-sm font-black flex items-center justify-center shrink-0 ${
                        isUsed ? 'bg-slate-400 text-white' : 'bg-sky-700 text-white'
                      }`}
                    >
                      {idx + 1}
                    </span>
                    <span className="text-base xl:text-lg font-black text-slate-900">
                      {tile.text}
                    </span>
                  </button>
                );
              })}
            </section>
          </>
        )}
      </div>
    </StageLayout>
  );
};
