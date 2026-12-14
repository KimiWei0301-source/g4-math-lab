import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, Eye, ScanSearch, Sparkles } from 'lucide-react';
import { MissionCard } from '../../../components/MissionCard';
import { RuleBanner } from '../../../components/RuleBanner';
import { StageLayout } from '../../../components/StageLayout';
import { useProgress } from '../../../storage/ProgressContext';
import type { StageProps } from '../../math-4a-unit09/stages/Stage1TankFiller';
import { MANDARIN_L11_STAGES } from '../data/stages';
import {
  evaluateL11Stage3Answer,
  generateMandarinL11Stage3Round,
  type L11AnimalSceneId,
  type L11Stage3Task,
} from '../mandarinL11Engine';

/**
 * 互動 SVG 海底透視掃描視窗（零 <title> tooltip）
 * - 未過關前：切換「動物視角」與「透視掃描模式」（透視模式顯示聲納掃描框與外型輪廓，不洩漏答案文字）
 * - 答對後：立刻揭曉真正人類垃圾造型與對動物的傷害摘要
 */
const UnderwaterXraySvg: React.FC<{
  animalId: L11AnimalSceneId;
  animalName: string;
  perceivedFood: string;
  actualTrash: string;
  harmSummary: string;
  xrayActive: boolean;
  revealed: boolean;
}> = ({
  animalId,
  animalName,
  perceivedFood,
  actualTrash,
  harmSummary,
  xrayActive,
  revealed,
}) => {
  const showDecoded = revealed;

  return (
    <svg
      viewBox="0 0 820 138"
      aria-hidden="true"
      data-testid="md-l11-s3-xray-svg"
      data-mode={showDecoded ? 'decoded' : xrayActive ? 'scanning' : 'animal'}
      className="w-full h-[112px] xl:h-[132px] block rounded-2xl border border-teal-200"
    >
      <defs>
        <linearGradient id="md-l11-sea-bg" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={xrayActive || showDecoded ? '#0f172a' : '#0369a1'} />
          <stop offset="50%" stopColor={xrayActive || showDecoded ? '#134e4a' : '#0284c7'} />
          <stop offset="100%" stopColor={xrayActive || showDecoded ? '#1e293b' : '#0e7490'} />
        </linearGradient>
      </defs>

      <rect x="0" y="0" width="820" height="138" rx="16" fill="url(#md-l11-sea-bg)" />

      {/* 海水光線與掃描格線 */}
      {(xrayActive || showDecoded) && (
        <g opacity="0.22" stroke="#5eead4" strokeWidth="1">
          <line x1="250" y1="14" x2="250" y2="124" strokeDasharray="4 4" />
          <line x1="530" y1="14" x2="530" y2="124" strokeDasharray="4 4" />
          <line x1="250" y1="69" x2="530" y2="69" strokeDasharray="4 4" />
        </g>
      )}

      {/* 左側：動物角色卡 */}
      <rect
        x="18"
        y="16"
        width="214"
        height="106"
        rx="14"
        fill="#ffffff"
        fillOpacity="0.95"
        stroke="#38bdf8"
        strokeWidth="2"
      />
      <rect x="30" y="25" width="96" height="22" rx="11" fill="#0369a1" />
      <text x="78" y="40" textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="800">
        動物眼中的美食
      </text>
      <text x="32" y="72" fill="#0f172a" fontSize="17" fontWeight="900">
        {animalName}
      </text>
      <text x="32" y="96" fill="#0369a1" fontSize="14" fontWeight="800">
        以為是「{perceivedFood}」
      </text>

      {/* 中央：海底透視視窗圖案 */}
      <rect
        x="252"
        y="14"
        width="276"
        height="110"
        rx="16"
        fill={showDecoded ? '#fef3c7' : xrayActive ? '#042f2e' : '#e0f2fe'}
        stroke={showDecoded ? '#f59e0b' : xrayActive ? '#2dd4bf' : '#7dd3fc'}
        strokeWidth="2.5"
      />

      {/* 依 4 種動物繪製清楚可愛的圖示 */}
      {animalId === 'sunfish' && (
        <g>
          {/* 翻車魚剪影 */}
          <ellipse cx="322" cy="70" rx="34" ry="26" fill="#64748b" stroke="#334155" strokeWidth="2" />
          <path d="M318 44 L328 24 L334 45" fill="#475569" />
          <path d="M318 96 L328 114 L334 95" fill="#475569" />
          <circle cx="340" cy="65" r="3.5" fill="#ffffff" />
          <circle cx="341" cy="65" r="1.8" fill="#0f172a" />
          {/* 目標物：紅白條紋漂浮物（解碼後呈現提把塑膠袋，掃描時顯示輪廓） */}
          {showDecoded ? (
            <g>
              <path
                d="M425 46 L425 32 L438 32 L438 46 M462 46 L462 32 L475 32 L475 46"
                fill="none"
                stroke="#dc2626"
                strokeWidth="3.2"
                strokeLinecap="round"
              />
              <rect x="422" y="45" width="56" height="52" rx="8" fill="#ffffff" stroke="#dc2626" strokeWidth="2.5" />
              <line x1="436" y1="46" x2="436" y2="96" stroke="#ef4444" strokeWidth="5" />
              <line x1="450" y1="46" x2="450" y2="96" stroke="#ef4444" strokeWidth="5" />
              <line x1="464" y1="46" x2="464" y2="96" stroke="#ef4444" strokeWidth="5" />
            </g>
          ) : (
            <g>
              <path
                d="M422 66 C422 40 478 40 478 66 Z"
                fill={xrayActive ? 'none' : '#fecaca'}
                stroke={xrayActive ? '#2dd4bf' : '#ef4444'}
                strokeWidth="2.6"
                strokeDasharray={xrayActive ? '5 3' : undefined}
              />
              <path
                d="M432 66 Q428 84 434 98 M445 66 Q449 84 445 100 M458 66 Q454 84 460 98 M470 66 Q474 84 468 96"
                stroke={xrayActive ? '#5eead4' : '#ef4444'}
                strokeWidth="2.4"
                strokeLinecap="round"
                fill="none"
              />
            </g>
          )}
        </g>
      )}

      {animalId === 'seabird' && (
        <g>
          {/* 海鳥剪影 */}
          <path
            d="M286 58 Q312 34 338 56 Q360 44 374 56 Q348 72 322 72 Q302 72 286 58 Z"
            fill="#f8fafc"
            stroke="#475569"
            strokeWidth="2"
          />
          <polygon points="372,56 388,61 372,66" fill="#f59e0b" />
          <circle cx="362" cy="57" r="2.2" fill="#0f172a" />
          {showDecoded ? (
            <g>
              {/* 白色塑膠湯匙 */}
              <ellipse cx="436" cy="70" rx="16" ry="11" fill="#ffffff" stroke="#0f766e" strokeWidth="2.5" />
              <rect x="450" y="66" width="44" height="8" rx="4" fill="#ffffff" stroke="#0f766e" strokeWidth="2.5" />
            </g>
          ) : (
            <g>
              <path
                d="M426 78 C432 54 464 52 480 68 C470 76 452 74 440 84 Z"
                fill={xrayActive ? 'none' : '#ffffff'}
                stroke={xrayActive ? '#2dd4bf' : '#64748b'}
                strokeWidth="2.4"
                strokeDasharray={xrayActive ? '5 3' : undefined}
              />
            </g>
          )}
        </g>
      )}

      {animalId === 'lanternfish' && (
        <g>
          {/* 發光小燈籠魚 */}
          <ellipse cx="322" cy="76" rx="28" ry="16" fill="#475569" stroke="#1e293b" strokeWidth="2" />
          <polygon points="294,76 276,63 276,89" fill="#334155" />
          <path d="M332 61 Q350 40 368 54" stroke="#94a3b8" strokeWidth="2.2" fill="none" />
          <circle cx="370" cy="56" r="6" fill="#fde047" />
          <circle cx="338" cy="73" r="2.6" fill="#ffffff" />
          <circle cx="339" cy="73" r="1.4" fill="#0f172a" />
          {/* 漂浮顆粒 */}
          <g>
            {[
              [422, 46],
              [446, 38],
              [468, 52],
              [432, 72],
              [458, 76],
              [482, 64],
              [444, 96],
              [474, 94],
            ].map(([cx, cy], i) => (
              <polygon
                key={i}
                points={`${cx},${cy - 5} ${cx + 5},${cy} ${cx},${cy + 5} ${cx - 5},${cy}`}
                fill={showDecoded ? '#f97316' : xrayActive ? '#2dd4bf' : '#fde047'}
                stroke={showDecoded ? '#9a3412' : '#0f766e'}
                strokeWidth="1.2"
              />
            ))}
          </g>
        </g>
      )}

      {animalId === 'dolphin_turtle' && (
        <g>
          {/* 小海龜 */}
          <ellipse cx="328" cy="72" rx="30" ry="20" fill="#15803d" stroke="#14532d" strokeWidth="2" />
          <circle cx="365" cy="68" r="10" fill="#4ade80" stroke="#14532d" strokeWidth="2" />
          <circle cx="368" cy="66" r="2" fill="#0f172a" />
          <ellipse cx="342" cy="94" rx="12" ry="5" fill="#4ade80" stroke="#14532d" strokeWidth="1.6" />
          {/* 纏繞漁網或海藻 */}
          <g
            stroke={showDecoded ? '#b45309' : xrayActive ? '#2dd4bf' : '#10b981'}
            strokeWidth="2.4"
            fill="none"
            strokeDasharray={xrayActive && !showDecoded ? '4 3' : undefined}
          >
            <path d="M416 36 L488 102 M438 34 L496 86 M412 58 L466 108" />
            <path d="M488 36 L416 102 M466 34 L412 86 M496 58 L438 108" />
          </g>
        </g>
      )}

      {/* 右側：透視鏡解碼結果卡 */}
      <rect
        x="546"
        y="16"
        width="256"
        height="106"
        rx="14"
        fill="#ffffff"
        fillOpacity="0.96"
        stroke={showDecoded ? '#f59e0b' : xrayActive ? '#14b8a6' : '#94a3b8'}
        strokeWidth="2.2"
      />
      <rect
        x="558"
        y="25"
        width="116"
        height="22"
        rx="11"
        fill={showDecoded ? '#d97706' : xrayActive ? '#0f766e' : '#475569'}
      />
      <text x="616" y="40" textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="800">
        {showDecoded ? '透視鏡真相揭曉' : xrayActive ? '透視掃描啟動中' : '等待啟動透視鏡'}
      </text>

      {showDecoded ? (
        <>
          <text x="560" y="72" fill="#b45309" fontSize="17" fontWeight="900">
            真相：{actualTrash}
          </text>
          <text x="560" y="95" fill="#334155" fontSize="12" fontWeight="700">
            {harmSummary.slice(0, 19)}
          </text>
          {harmSummary.length > 19 && (
            <text x="560" y="112" fill="#334155" fontSize="12" fontWeight="700">
              {harmSummary.slice(19)}
            </text>
          )}
        </>
      ) : (
        <>
          <text x="560" y="73" fill="#0f172a" fontSize="15" fontWeight="900">
            {xrayActive ? '已標記可疑人造外型！' : '看起來像美味大餐？'}
          </text>
          <text x="560" y="96" fill="#475569" fontSize="12.5" fontWeight="700">
            請從下方選出真正的人類垃圾，
          </text>
          <text x="560" y="113" fill="#475569" fontSize="12.5" fontWeight="700">
            按「送出掃描」立刻揭曉真相！
          </text>
        </>
      )}
    </svg>
  );
};

/**
 * 第 3 關｜美食島真相透視鏡
 * - 任務 A（第 1–2 題）：互動 SVG 海底透視掃描視窗，將動物眼中的美食還原成人類垃圾並認識危害
 * - 任務 B（第 3–4 題）：深度解讀作者取名《美食島》的反諷手法與結尾「只問不答」的留白巧思
 */
export const Stage3TruthScanner: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng: rngProp,
}) => {
  const stageMeta = MANDARIN_L11_STAGES[2];
  const { markStageEnter, markMistake, markComplete } = useProgress();
  const rng = rngProp ?? Math.random;

  const [tasks, setTasks] = useState<L11Stage3Task[]>(() => generateMandarinL11Stage3Round(rng));
  const [stepIdx, setStepIdx] = useState(0);
  const [xrayActive, setXrayActive] = useState(false);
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
    const res = evaluateL11Stage3Answer(task, selectedId);
    if (res.passed) {
      setWrongId(null);
      setSolved(true);
      if (task.kind === 'xray_scan') {
        setXrayActive(true);
      }
      setFeedback(res.feedback);
      setFeedbackTone('success');
      if (stepIdx === tasks.length - 1) {
        markComplete(unit.id, stageMeta.id);
      }
    } else {
      if (selectedId) {
        setWrongId(selectedId);
        markMistake(unit.id, stageMeta.id, `md_l11_s3_${task.id}`);
      }
      setFeedback(res.feedback);
      setFeedbackTone('hint');
    }
  };

  const handleNext = () => {
    if (stepIdx < tasks.length - 1) {
      setStepIdx((prev) => prev + 1);
      setXrayActive(false);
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
    setTasks(generateMandarinL11Stage3Round(rng));
    setStepIdx(0);
    setXrayActive(false);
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
                戴上海底透視鏡！前兩題先掃描{' '}
                <strong className="text-teal-700">動物眼中的「美食」</strong>，還原背後真正的人類塑膠垃圾；
                後兩題一起破解作者取名{' '}
                <strong className="text-blue-700">《美食島》的反諷巧思</strong> 與星星「只問不答」的留白深意！
              </p>
              <p className="text-sm text-slate-600">
                先按透視鏡切換按鈕觀察形狀線索，再選出正確真相送出驗證！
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
            {['1. 透視掃描 A', '2. 透視掃描 B', '3. 反諷解讀 A', '4. 留白解讀 B'].map((label, i) => (
              <span
                key={label}
                className={`text-xs font-black px-2.5 py-1 rounded-full border ${
                  i === stepIdx
                    ? 'bg-teal-700 text-white border-teal-700'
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
                id="btn-md-l11-s3-submit"
                data-testid="md-l11-s3-submit"
                type="button"
                onClick={handleSubmit}
                className="touch-target pit-btn px-6 py-3 rounded-2xl bg-teal-700 hover:bg-teal-600 text-white text-base xl:text-lg font-black flex items-center gap-2 cursor-pointer"
              >
                <Check className="w-5 h-5" />
                <span>{task.kind === 'xray_scan' ? '送出透視結果' : '送出反諷解讀'}</span>
              </button>
            ) : (
              <button
                id="btn-md-l11-s3-next"
                data-testid="md-l11-s3-next"
                type="button"
                onClick={handleNext}
                className="touch-target pit-btn px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white text-base xl:text-lg font-black flex items-center gap-2 cursor-pointer"
              >
                <span>{stepIdx === tasks.length - 1 ? '領取海底透視真相章' : '下一題'}</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            )}
          </div>
        </>
      }
    >
      <div
        data-testid="md-l11-s3-root"
        className="w-full max-w-5xl flex flex-col gap-3 xl:gap-4"
      >
        {task.kind === 'xray_scan' ? (
          <section className="bg-white rounded-3xl border-2 border-teal-300 shadow-sm px-5 py-3 xl:py-3.5 space-y-2.5">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2 text-sm xl:text-base font-black text-slate-900">
                <ScanSearch className="w-5 h-5 text-teal-700" />
                <span>海底透視掃描視窗（可切換動物視角 ⇄ 透視線索）</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  id="btn-md-l11-s3-lens-animal"
                  data-testid="md-l11-s3-lens-animal"
                  type="button"
                  onClick={() => setXrayActive(false)}
                  className={`touch-target px-3.5 py-1.5 rounded-xl border-2 text-xs xl:text-sm font-black flex items-center gap-1.5 cursor-pointer transition-colors ${
                    !xrayActive && !solved
                      ? 'bg-sky-700 text-white border-sky-800'
                      : 'bg-sky-50 text-sky-900 border-sky-300 hover:bg-sky-100'
                  }`}
                >
                  <Eye className="w-4 h-4" />
                  <span>動物視角</span>
                </button>
                <button
                  id="btn-md-l11-s3-lens-xray"
                  data-testid="md-l11-s3-lens-xray"
                  type="button"
                  onClick={() => setXrayActive(true)}
                  className={`touch-target px-3.5 py-1.5 rounded-xl border-2 text-xs xl:text-sm font-black flex items-center gap-1.5 cursor-pointer transition-colors ${
                    xrayActive || solved
                      ? 'bg-teal-700 text-white border-teal-800'
                      : 'bg-teal-50 text-teal-900 border-teal-300 hover:bg-teal-100'
                  }`}
                >
                  <ScanSearch className="w-4 h-4" />
                  <span>啟動透視掃描</span>
                </button>
              </div>
            </div>

            <UnderwaterXraySvg
              animalId={task.animalId}
              animalName={task.animalName}
              perceivedFood={task.perceivedFood}
              actualTrash={task.actualTrash}
              harmSummary={task.harmSummary}
              xrayActive={xrayActive}
              revealed={solved}
            />
          </section>
        ) : (
          <section
            data-testid="md-l11-s3-irony-panel"
            className="bg-white rounded-3xl border-2 border-blue-300 shadow-sm px-6 py-4 space-y-2.5"
          >
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1.5 text-xs xl:text-sm font-black text-white bg-blue-700 px-3 py-1 rounded-full">
                <Sparkles className="w-3.5 h-3.5" />
                <span>{task.badgeLabel}</span>
              </span>
              <span className="text-xs xl:text-sm font-black text-blue-900 bg-blue-50 border border-blue-200 px-3 py-1 rounded-full">
                讀懂《美食島》作者林世仁的弦外之音
              </span>
            </div>

            <blockquote className="rounded-2xl bg-slate-900 text-amber-100 border-2 border-blue-400/70 px-5 py-3.5 text-lg xl:text-xl font-black leading-relaxed">
              「{task.quoteText}」
            </blockquote>
          </section>
        )}

        {/* 三選一作答卡 */}
        <section
          aria-label="真相透視與反諷解讀選項"
          className={
            task.kind === 'xray_scan'
              ? 'grid grid-cols-1 md:grid-cols-3 gap-3 xl:gap-4'
              : 'flex flex-col gap-2.5 xl:gap-3'
          }
        >
          {task.options.map((opt, idx) => {
            const isSelected = selectedId === opt.id;
            const isWrongMarked = wrongId === opt.id;
            const isCorrectShown = solved && opt.id === task.correctOptionId;

            if (task.kind === 'irony_ending') {
              return (
                <button
                  key={opt.id}
                  id={`btn-md-l11-s3-opt-${idx}`}
                  data-testid={`md-l11-s3-opt-${idx}`}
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
                          ? 'bg-blue-50 border-blue-700 shadow-[0_3px_0_#1d4ed8]'
                          : 'bg-white border-slate-300 hover:border-blue-500 shadow-[0_3px_0_#cbd5e1]'
                  }`}
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span
                      className={`w-9 h-9 rounded-xl text-sm font-black flex items-center justify-center shrink-0 ${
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
                      再想一想
                    </span>
                  )}
                  {isCorrectShown && (
                    <span className="text-xs font-black text-emerald-900 bg-emerald-200 px-2.5 py-0.5 rounded-full shrink-0">
                      精準破案
                    </span>
                  )}
                </button>
              );
            }

            return (
              <button
                key={opt.id}
                id={`btn-md-l11-s3-opt-${idx}`}
                data-testid={`md-l11-s3-opt-${idx}`}
                data-option-id={opt.id}
                type="button"
                disabled={solved}
                onClick={() => handleSelect(opt.id)}
                className={`touch-target pit-btn rounded-2xl border-2 p-4 flex flex-col justify-between gap-2 text-left cursor-pointer transition-all ${
                  isCorrectShown
                    ? 'bg-emerald-50 border-emerald-600 shadow-[0_4px_0_#059669]'
                    : isWrongMarked
                      ? 'bg-amber-50 border-amber-500 shadow-[0_4px_0_#d97706]'
                      : isSelected
                        ? 'bg-teal-50 border-teal-700 shadow-[0_4px_0_#0f766e]'
                        : 'bg-white border-slate-300 hover:border-teal-500 shadow-[0_4px_0_#cbd5e1]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`w-8 h-8 rounded-xl text-sm font-black flex items-center justify-center ${
                      isCorrectShown
                        ? 'bg-emerald-600 text-white'
                        : isSelected
                          ? 'bg-teal-700 text-white'
                          : 'bg-slate-900 text-white'
                    }`}
                  >
                    {idx + 1}
                  </span>
                  {isWrongMarked && (
                    <span className="text-xs font-black text-amber-900 bg-amber-200 px-2.5 py-0.5 rounded-full">
                      再對照外型
                    </span>
                  )}
                  {isCorrectShown && (
                    <span className="text-xs font-black text-emerald-900 bg-emerald-200 px-2.5 py-0.5 rounded-full">
                      真相還原
                    </span>
                  )}
                </div>

                <div className="text-lg xl:text-xl font-black text-slate-950 leading-snug">
                  {opt.label}
                </div>
                <div className="text-xs xl:text-sm font-bold text-slate-600 leading-snug">
                  {opt.detail}
                </div>
              </button>
            );
          })}
        </section>
      </div>
    </StageLayout>
  );
};
