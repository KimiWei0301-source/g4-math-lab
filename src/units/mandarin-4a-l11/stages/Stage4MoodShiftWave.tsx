import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, Waves } from 'lucide-react';
import { MissionCard } from '../../../components/MissionCard';
import { RuleBanner } from '../../../components/RuleBanner';
import { StageLayout } from '../../../components/StageLayout';
import { useProgress } from '../../../storage/ProgressContext';
import type { StageProps } from '../../math-4a-unit09/stages/Stage1TankFiller';
import { MANDARIN_L11_STAGES } from '../data/stages';
import {
  evaluateL11Stage4ChoiceAnswer,
  evaluateL11Stage4WaveAnswer,
  generateMandarinL11Stage4Round,
  L11_STORY_WAVE_NODES,
  type L11Stage4Task,
  type L11WaveNodeId,
} from '../mandarinL11Engine';

/**
 * 互動 SVG 先喜後憂故事海浪結構圖（零 <title> tooltip）
 * 呈現「平靜開端 ➔ 興奮嘗鮮高點 ➔ 怪事轉折急轉直下 ➔ 星星浪潮沉思留白」
 */
const StoryMoodWaveSvg: React.FC<{
  activeNodeId: L11WaveNodeId | null;
  solvedNodeId: L11WaveNodeId | null;
  wrongNodeId: L11WaveNodeId | null;
}> = ({ activeNodeId, solvedNodeId, wrongNodeId }) => {
  return (
    <svg
      viewBox="0 0 840 144"
      aria-hidden="true"
      data-testid="md-l11-s4-wave-svg"
      data-active-node={activeNodeId ?? 'none'}
      className="w-full h-[108px] xl:h-[128px] block rounded-2xl border border-blue-200"
    >
      <defs>
        <linearGradient id="md-l11-wave-bg" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#eff6ff" />
          <stop offset="45%" stopColor="#fef9c3" />
          <stop offset="72%" stopColor="#fee2e2" />
          <stop offset="100%" stopColor="#e0e7ff" />
        </linearGradient>
        <linearGradient id="md-l11-wave-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#1d4ed8" stopOpacity="0.06" />
        </linearGradient>
      </defs>

      <rect x="0" y="0" width="840" height="144" rx="16" fill="url(#md-l11-wave-bg)" />

      {/* 水平情緒基準線 */}
      <line
        x1="44"
        y1="84"
        x2="800"
        y2="84"
        stroke="#94a3b8"
        strokeWidth="1.4"
        strokeDasharray="5 5"
      />
      <text x="14" y="34" fill="#b45309" fontSize="11.5" fontWeight="900">
        喜↑
      </text>
      <text x="14" y="130" fill="#be123c" fontSize="11.5" fontWeight="900">
        憂↓
      </text>

      {/* 海浪陰影填色 */}
      <path
        d="M 55 92 C 155 92, 225 38, 315 38 C 405 38, 435 122, 525 122 C 615 122, 650 96, 725 96 L 785 96 L 785 144 L 55 144 Z"
        fill="url(#md-l11-wave-fill)"
      />

      {/* 主故事波浪曲線 */}
      <path
        d="M 55 92 C 155 92, 225 38, 315 38 C 405 38, 435 122, 525 122 C 615 122, 650 96, 725 96 L 785 96"
        fill="none"
        stroke="#1d4ed8"
        strokeWidth="4.2"
        strokeLinecap="round"
      />

      {/* 四大故事節點 */}
      {L11_STORY_WAVE_NODES.map((node) => {
        const isSolved = solvedNodeId === node.id;
        const isWrong = wrongNodeId === node.id;
        const isActive = activeNodeId === node.id;
        const fill = isSolved
          ? '#059669'
          : isWrong
            ? '#d97706'
            : isActive
              ? '#1d4ed8'
              : '#ffffff';
        const stroke = isSolved
          ? '#047857'
          : isWrong
            ? '#b45309'
            : isActive
              ? '#1e3a8a'
              : '#2563eb';
        const numFill = isSolved || isWrong || isActive ? '#ffffff' : '#1e3a8a';
        const labelY = node.id === 'peak' ? node.y + 30 : node.y - 24;

        return (
          <g key={node.id}>
            {isActive && (
              <circle cx={node.x} cy={node.y} r="20" fill="#60a5fa" fillOpacity="0.32" />
            )}
            <circle cx={node.x} cy={node.y} r="14" fill={fill} stroke={stroke} strokeWidth="3" />
            <text
              x={node.x}
              y={node.y + 5}
              textAnchor="middle"
              fill={numFill}
              fontSize="13"
              fontWeight="900"
            >
              {node.order}
            </text>
            <rect
              x={node.x - 58}
              y={labelY - 13}
              width="116"
              height="20"
              rx="10"
              fill="#ffffff"
              fillOpacity="0.92"
              stroke={isActive || isSolved ? stroke : '#cbd5e1'}
              strokeWidth="1.4"
            />
            <text
              x={node.x}
              y={labelY + 1}
              textAnchor="middle"
              fill="#0f172a"
              fontSize="11.5"
              fontWeight="900"
            >
              {node.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
};

/**
 * 第 4 關｜先喜後憂故事波浪線
 * - 第 1–2 題：順敘法四階段波浪歸位（平靜開端 ➔ 興奮嘗鮮 ➔ 怪事轉折 ➔ 留白沉思）
 * - 第 3 題：辨識由喜轉憂的關鍵轉折點與敘事節奏
 * - 第 4 題：比較 L10（客觀報導說明文）與 L11（動物視角反諷童話）寫作風格差異
 */
export const Stage4MoodShiftWave: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng: rngProp,
}) => {
  const stageMeta = MANDARIN_L11_STAGES[3];
  const { markStageEnter, markMistake, markComplete } = useProgress();
  const rng = rngProp ?? Math.random;

  const [tasks, setTasks] = useState<L11Stage4Task[]>(() => generateMandarinL11Stage4Round(rng));
  const [stepIdx, setStepIdx] = useState(0);
  const [selectedNodeId, setSelectedNodeId] = useState<L11WaveNodeId | null>(null);
  const [wrongNodeId, setWrongNodeId] = useState<L11WaveNodeId | null>(null);
  const [selectedOptId, setSelectedOptId] = useState<string | null>(null);
  const [wrongOptId, setWrongOptId] = useState<string | null>(null);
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

  const handleSelectNode = (nodeId: L11WaveNodeId) => {
    if (solved) return;
    setSelectedNodeId(nodeId);
    if (wrongNodeId !== nodeId) {
      setWrongNodeId(null);
    }
    setFeedback(null);
    setFeedbackTone('info');
  };

  const handleSelectOpt = (optId: string) => {
    if (solved) return;
    setSelectedOptId(optId);
    if (wrongOptId !== optId) {
      setWrongOptId(null);
    }
    setFeedback(null);
    setFeedbackTone('info');
  };

  const handleSubmit = () => {
    if (solved) return;

    if (task.kind === 'wave_position') {
      const res = evaluateL11Stage4WaveAnswer(task, selectedNodeId);
      if (res.passed) {
        setWrongNodeId(null);
        setSolved(true);
        setFeedback(res.feedback);
        setFeedbackTone('success');
        if (stepIdx === tasks.length - 1) {
          markComplete(unit.id, stageMeta.id);
        }
      } else {
        if (selectedNodeId) {
          setWrongNodeId(selectedNodeId);
          markMistake(unit.id, stageMeta.id, `md_l11_s4_${task.id}`);
        }
        setFeedback(res.feedback);
        setFeedbackTone('hint');
      }
      return;
    }

    const res = evaluateL11Stage4ChoiceAnswer(task, selectedOptId);
    if (res.passed) {
      setWrongOptId(null);
      setSolved(true);
      setFeedback(res.feedback);
      setFeedbackTone('success');
      if (stepIdx === tasks.length - 1) {
        markComplete(unit.id, stageMeta.id);
      }
    } else {
      if (selectedOptId) {
        setWrongOptId(selectedOptId);
        markMistake(unit.id, stageMeta.id, `md_l11_s4_${task.id}`);
      }
      setFeedback(res.feedback);
      setFeedbackTone('hint');
    }
  };

  const handleNext = () => {
    if (stepIdx < tasks.length - 1) {
      setStepIdx((prev) => prev + 1);
      setSelectedNodeId(null);
      setWrongNodeId(null);
      setSelectedOptId(null);
      setWrongOptId(null);
      setSolved(false);
      setFeedback(null);
      setFeedbackTone('info');
    } else {
      setShowRule(true);
    }
  };

  const handleReplay = () => {
    setTasks(generateMandarinL11Stage4Round(rng));
    setStepIdx(0);
    setSelectedNodeId(null);
    setWrongNodeId(null);
    setSelectedOptId(null);
    setWrongOptId(null);
    setSolved(false);
    setFeedback(null);
    setFeedbackTone('info');
    setShowRule(false);
  };

  const activeSvgNode: L11WaveNodeId | null =
    task.kind === 'wave_position' ? selectedNodeId : task.highlightNodeId;
  const solvedSvgNode: L11WaveNodeId | null =
    solved && task.kind === 'wave_position' ? task.correctNodeId : null;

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
                觀察《美食島》的{' '}
                <strong className="text-blue-700">先喜後憂故事波浪線</strong>：先將情節歸位到
                「開端 ➔ 發展高點 ➔ 誤食轉折 ➔ 留白結尾」，再找出由喜轉憂的關鍵事件，並比較{' '}
                <strong className="text-cyan-700">L10 說明文 vs. L11 反諷童話</strong> 的寫作特色！
              </p>
              <p className="text-sm text-slate-600">
                點選下方波浪階段或分析卡片，再按右側送出按鈕驗證！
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
          <div className="flex items-center gap-1.5 flex-wrap">
            {['1. 波浪歸位 A', '2. 波浪歸位 B', '3. 關鍵轉折', '4. L10 對照'].map((label, i) => (
              <span
                key={label}
                className={`text-xs font-black px-2.5 py-1 rounded-full border ${
                  i === stepIdx
                    ? 'bg-blue-700 text-white border-blue-700'
                    : i < stepIdx
                      ? 'bg-emerald-100 text-emerald-900 border-emerald-300'
                      : 'bg-slate-100 text-slate-500 border-slate-200'
                }`}
              >
                {label}
              </span>
            ))}
          </div>

          <div className="flex items-center gap-3">
            {!solved ? (
              <button
                id="btn-md-l11-s4-submit"
                data-testid="md-l11-s4-submit"
                type="button"
                onClick={handleSubmit}
                className="touch-target pit-btn px-6 py-3 rounded-2xl bg-blue-700 hover:bg-blue-600 text-white text-base xl:text-lg font-black flex items-center gap-2 cursor-pointer"
              >
                <Check className="w-5 h-5" />
                <span>{task.kind === 'wave_position' ? '送出波浪歸位' : '送出結構判斷'}</span>
              </button>
            ) : (
              <button
                id="btn-md-l11-s4-next"
                data-testid="md-l11-s4-next"
                type="button"
                onClick={handleNext}
                className="touch-target pit-btn px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white text-base xl:text-lg font-black flex items-center gap-2 cursor-pointer"
              >
                <span>{stepIdx === tasks.length - 1 ? '領取先喜後憂浪潮章' : '下一題'}</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            )}
          </div>
        </>
      }
    >
      <div
        data-testid="md-l11-s4-root"
        className="w-full max-w-5xl flex flex-col gap-3 xl:gap-3.5"
      >
        {/* 互動海浪起伏結構圖 ＋ 題目文本 */}
        <section className="bg-white rounded-3xl border-2 border-blue-300 shadow-sm px-5 py-3 xl:py-3.5 space-y-2.5">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1.5 text-xs xl:text-sm font-black text-white bg-blue-700 px-3 py-1 rounded-full">
              <Waves className="w-3.5 h-3.5" />
              <span>{task.badgeLabel}</span>
            </span>
            <span className="text-xs xl:text-sm font-black text-blue-900 bg-blue-50 border border-blue-200 px-3 py-1 rounded-full">
              順敘法結構：開端驚喜 ➔ 興奮嘗鮮 ➔ 遇險轉折 ➔ 留白反思
            </span>
          </div>

          <StoryMoodWaveSvg
            activeNodeId={activeSvgNode}
            solvedNodeId={solvedSvgNode}
            wrongNodeId={task.kind === 'wave_position' ? wrongNodeId : null}
          />

          <div className="rounded-2xl bg-blue-50/75 border border-blue-200 px-4 py-2.5 text-base xl:text-lg font-black text-slate-900 leading-snug">
            {task.kind === 'wave_position' ? `情節片段：「${task.excerptText}」` : task.contextText}
          </div>
        </section>

        {/* 作答區：波浪四選一 OR 三選一分析卡 */}
        {task.kind === 'wave_position' ? (
          <section
            aria-label="故事波浪四階段選擇"
            className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 xl:gap-3"
          >
            {L11_STORY_WAVE_NODES.map((node) => {
              const isSelected = selectedNodeId === node.id;
              const isWrongMarked = wrongNodeId === node.id;
              const isCorrectShown = solved && node.id === task.correctNodeId;

              return (
                <button
                  key={node.id}
                  id={`btn-md-l11-s4-node-${node.id}`}
                  data-testid={`md-l11-s4-node-${node.id}`}
                  data-node-id={node.id}
                  type="button"
                  disabled={solved}
                  onClick={() => handleSelectNode(node.id)}
                  className={`touch-target pit-btn rounded-2xl border-2 p-3.5 xl:p-4 flex flex-col justify-between gap-1.5 text-left cursor-pointer transition-all ${
                    isCorrectShown
                      ? 'bg-emerald-50 border-emerald-600 shadow-[0_4px_0_#059669]'
                      : isWrongMarked
                        ? 'bg-amber-50 border-amber-500 shadow-[0_4px_0_#d97706]'
                        : isSelected
                          ? 'bg-blue-50 border-blue-700 shadow-[0_4px_0_#1d4ed8]'
                          : 'bg-white border-slate-300 hover:border-blue-500 shadow-[0_4px_0_#cbd5e1]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span
                      className={`w-7 h-7 rounded-lg text-xs font-black flex items-center justify-center ${
                        isCorrectShown
                          ? 'bg-emerald-600 text-white'
                          : isSelected
                            ? 'bg-blue-700 text-white'
                            : 'bg-slate-900 text-white'
                      }`}
                    >
                      {node.order}
                    </span>
                    <span className="text-[11px] font-black text-blue-900 bg-blue-100 px-2 py-0.5 rounded-full">
                      {node.moodTag}
                    </span>
                  </div>

                  <div className="text-base xl:text-lg font-black text-slate-950 leading-snug">
                    {node.label}
                  </div>
                  <div className="text-xs font-bold text-slate-600 leading-snug">
                    {isWrongMarked
                      ? '再比對上方情節氣氛喔！'
                      : isCorrectShown
                        ? '波浪節點歸位正確！'
                        : `第 ${node.order} 階段波浪位置`}
                  </div>
                </button>
              );
            })}
          </section>
        ) : (
          <section aria-label="轉折與跨課文體分析選項" className="flex flex-col gap-2.5">
            {task.options.map((opt, idx) => {
              const isSelected = selectedOptId === opt.id;
              const isWrongMarked = wrongOptId === opt.id;
              const isCorrectShown = solved && opt.id === task.correctOptionId;

              return (
                <button
                  key={opt.id}
                  id={`btn-md-l11-s4-opt-${idx}`}
                  data-testid={`md-l11-s4-opt-${idx}`}
                  data-option-id={opt.id}
                  type="button"
                  disabled={solved}
                  onClick={() => handleSelectOpt(opt.id)}
                  className={`touch-target pit-btn rounded-2xl border-2 px-4 xl:px-5 py-2.5 xl:py-3 flex items-center justify-between gap-3 text-left cursor-pointer transition-all ${
                    isCorrectShown
                      ? 'bg-emerald-50 border-emerald-600 shadow-[0_3px_0_#059669]'
                      : isWrongMarked
                        ? 'bg-amber-50 border-amber-500 shadow-[0_3px_0_#d97706]'
                        : isSelected
                          ? 'bg-blue-50 border-blue-700 shadow-[0_3px_0_#1d4ed8]'
                          : 'bg-white border-slate-300 hover:border-blue-500 shadow-[0_3px_0_#cbd5e1]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`w-8 h-8 rounded-xl text-sm font-black flex items-center justify-center shrink-0 ${
                        isCorrectShown
                          ? 'bg-emerald-600 text-white'
                          : isSelected
                            ? 'bg-blue-700 text-white'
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
                      再想想
                    </span>
                  )}
                  {isCorrectShown && (
                    <span className="text-xs font-black text-emerald-900 bg-emerald-200 px-2.5 py-0.5 rounded-full shrink-0">
                      答對囉
                    </span>
                  )}
                </button>
              );
            })}
          </section>
        )}
      </div>
    </StageLayout>
  );
};
