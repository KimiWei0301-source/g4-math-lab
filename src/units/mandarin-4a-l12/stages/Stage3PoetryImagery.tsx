import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, Sparkles } from 'lucide-react';
import { MissionCard } from '../../../components/MissionCard';
import { RuleBanner } from '../../../components/RuleBanner';
import { StageLayout } from '../../../components/StageLayout';
import { useProgress } from '../../../storage/ProgressContext';
import type { StageProps } from '../../math-4a-unit09/stages/Stage1TankFiller';
import { MANDARIN_L12_STAGES } from '../data/stages';
import {
  evaluateL12Stage3Answer,
  generateMandarinL12Stage3Round,
  type L12Stage3Task,
  type L12StagePerformerId,
} from '../mandarinL12Engine';

const PERFORMER_LABELS: Record<L12StagePerformerId, string> = {
  fish: '微笑魚兒（甜美歌聲）',
  coral: '搖曳珊瑚（深海舞台）',
  starfish: '閃亮海星（寧靜伴奏）',
  octopus: '舞動章魚（深海主舞）',
};

/**
 * 互動深海音樂會舞台 SVG（零 <title> tooltip、零中文 TTS）
 * - 依據當前題目主角與舞台光影模式點亮柔和光暈與上升氣泡
 */
const DeepSeaConcertStageSvg: React.FC<{
  activePerformer: L12StagePerformerId;
  resonanceMode: 'calm' | 'bright';
  solved: boolean;
}> = ({ activePerformer, resonanceMode, solved }) => {
  const isBright = resonanceMode === 'bright' || solved;
  const glowOpacity = isBright ? 0.55 : 0.28;

  const haloCoords: Record<L12StagePerformerId, { cx: number; cy: number; r: number; fill: string }> = {
    fish: { cx: 108, cy: 98, r: 54, fill: '#38bdf8' },
    coral: { cx: 74, cy: 194, r: 56, fill: '#fb7185' },
    starfish: { cx: 342, cy: 196, r: 50, fill: '#fbbf24' },
    octopus: { cx: 214, cy: 160, r: 64, fill: '#c084fc' },
  };
  const halo = haloCoords[activePerformer];

  return (
    <svg
      data-testid="md-l12-s3-stage-svg"
      viewBox="0 0 420 245"
      preserveAspectRatio="xMidYMid slice"
      className="w-full h-[185px] xl:h-[235px] rounded-2xl border-2 border-indigo-200 bg-indigo-950"
      role="img"
      aria-label="深海寧靜音樂會互動意象舞台"
    >
      <defs>
        <linearGradient id="md-l12-sea-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={isBright ? '#312e81' : '#1e1b4b'} />
          <stop offset="55%" stopColor={isBright ? '#1d4ed8' : '#1e3a8a'} />
          <stop offset="100%" stopColor="#0f766e" />
        </linearGradient>
        <linearGradient id="md-l12-beam" x1="0.5" y1="0" x2="0.5" y2="1">
          <stop offset="0%" stopColor="#fef08a" stopOpacity={isBright ? '0.35' : '0.18'} />
          <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* 深海背景與溫柔光束 */}
      <rect x="0" y="0" width="420" height="245" fill="url(#md-l12-sea-bg)" />
      <polygon points="85,0 165,0 225,245 35,245" fill="url(#md-l12-beam)" />
      <polygon points="245,0 335,0 390,245 190,245" fill="url(#md-l12-beam)" />

      {/* 柔和弧形五線譜水波 */}
      <path
        d="M16 68 Q120 44 220 70 T408 58"
        fill="none"
        stroke="#e0e7ff"
        strokeWidth="1.5"
        strokeOpacity={isBright ? '0.55' : '0.28'}
        strokeDasharray="6 5"
      />
      <path
        d="M16 82 Q125 60 225 84 T408 72"
        fill="none"
        stroke="#bae6fd"
        strokeWidth="1.2"
        strokeOpacity={isBright ? '0.45' : '0.22'}
      />

      {/* 焦點演出者柔和光暈 */}
      <circle cx={halo.cx} cy={halo.cy} r={halo.r} fill={halo.fill} opacity={glowOpacity} />
      <circle
        cx={halo.cx}
        cy={halo.cy}
        r={halo.r + 14}
        fill="none"
        stroke="#fde68a"
        strokeWidth="2.5"
        strokeDasharray="6 6"
        opacity={isBright ? 0.9 : 0.55}
      />

      {/* 海底沙丘舞台 */}
      <path d="M0 214 Q115 194 220 212 T420 206 L420 245 L0 245 Z" fill="#fef3c7" opacity="0.22" />
      <path d="M0 225 Q140 208 265 224 T420 218 L420 245 L0 245 Z" fill="#134e4a" opacity="0.7" />

      {/* 搖曳珊瑚（左下） */}
      <g transform="translate(26, 150)">
        <path
          d="M28 74 C24 48 16 34 10 18 C16 14 26 24 30 38 C32 22 36 8 44 4 C50 8 48 24 44 42 C52 28 64 20 72 24 C74 34 62 46 52 58 L54 74 Z"
          fill={activePerformer === 'coral' ? '#fda4af' : '#fb7185'}
          stroke="#fff1f2"
          strokeWidth={activePerformer === 'coral' ? '2.5' : '1.4'}
        />
        <circle cx="14" cy="18" r="4" fill="#fde68a" />
        <circle cx="44" cy="8" r="4.5" fill="#fde68a" />
        <circle cx="69" cy="25" r="4" fill="#fde68a" />
      </g>

      {/* 微笑的魚兒（左上） */}
      <g transform="translate(64, 72)">
        <path d="M12 24 L-12 10 L-8 24 L-12 38 Z" fill="#f59e0b" />
        <ellipse
          cx="42"
          cy="24"
          rx="32"
          ry="18"
          fill={activePerformer === 'fish' ? '#7dd3fc' : '#38bdf8'}
          stroke="#f0f9ff"
          strokeWidth={activePerformer === 'fish' ? '2.5' : '1.4'}
        />
        <path d="M36 8 Q46 -4 56 8" fill="#fde047" />
        <circle cx="56" cy="19" r="3.4" fill="#0f172a" />
        <circle cx="57" cy="18" r="1.2" fill="#ffffff" />
        {/* 完美微笑嘴脣曲線 */}
        <path
          d="M54 29 Q62 35 70 28"
          fill="none"
          stroke="#1e1b4b"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
      </g>

      {/* 舞動章魚（舞台中央） */}
      <g transform="translate(174, 114)">
        <ellipse
          cx="40"
          cy="34"
          rx="27"
          ry="24"
          fill={activePerformer === 'octopus' ? '#fdba74' : '#fb923c'}
          stroke="#fff7ed"
          strokeWidth={activePerformer === 'octopus' ? '2.5' : '1.4'}
        />
        <path d="M18 46 Q4 62 12 78" fill="none" stroke="#fb923c" strokeWidth="7" strokeLinecap="round" />
        <path d="M30 52 Q24 72 34 84" fill="none" stroke="#fb923c" strokeWidth="7" strokeLinecap="round" />
        <path d="M50 52 Q56 72 46 84" fill="none" stroke="#fb923c" strokeWidth="7" strokeLinecap="round" />
        <path d="M62 46 Q78 58 72 76" fill="none" stroke="#fb923c" strokeWidth="7" strokeLinecap="round" />
        <circle cx="31" cy="31" r="3.4" fill="#0f172a" />
        <circle cx="49" cy="31" r="3.4" fill="#0f172a" />
        <path
          d="M33 41 Q40 47 47 41"
          fill="none"
          stroke="#7c2d12"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </g>

      {/* 閃亮海星（右下） */}
      <g transform="translate(306, 162)">
        <polygon
          points="36,4 44,24 66,24 49,38 56,58 36,46 16,58 23,38 6,24 28,24"
          fill={activePerformer === 'starfish' ? '#fde047' : '#fbbf24'}
          stroke="#fefce8"
          strokeWidth={activePerformer === 'starfish' ? '2.5' : '1.4'}
        />
        <circle cx="30" cy="31" r="2.4" fill="#1e293b" />
        <circle cx="42" cy="31" r="2.4" fill="#1e293b" />
        <path d="M32 38 Q36 42 40 38" fill="none" stroke="#78350f" strokeWidth="2" strokeLinecap="round" />
      </g>

      {/* 上升透明氣泡與柔和漂浮光點 */}
      <circle cx="146" cy="54" r="5" fill="#e0f2fe" opacity={isBright ? '0.85' : '0.45'} />
      <circle cx="162" cy="36" r="3.5" fill="#bae6fd" opacity={isBright ? '0.8' : '0.4'} />
      <circle cx="272" cy="58" r="6" fill="#ede9fe" opacity={isBright ? '0.85' : '0.45'} />
      <circle cx="292" cy="40" r="3.5" fill="#fef08a" opacity={isBright ? '0.9' : '0.45'} />
      <circle cx="366" cy="112" r="4.5" fill="#e0f2fe" opacity={isBright ? '0.8' : '0.4'} />
      {isBright && (
        <>
          <circle cx="212" cy="52" r="4" fill="#fde68a" opacity="0.9" />
          <circle cx="328" cy="76" r="5" fill="#c4b5fd" opacity="0.85" />
          <circle cx="52" cy="126" r="4" fill="#f9a8d4" opacity="0.85" />
        </>
      )}
    </svg>
  );
};

/**
 * 第 3 關｜深海詩歌意象共鳴台
 * - 互動 SVG 深海音樂會舞台（支援柔和光暈與共鳴星光切換，零中文 TTS、零 SVG <title>）
 * - 每輪 4 題：2 題修辭魔法配對（擬人／譬喻／設問／詩題對比）＋ 2 題深海詩意深度解讀
 */
export const Stage3PoetryImagery: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng: rngProp,
}) => {
  const stageMeta = MANDARIN_L12_STAGES[2];
  const { markStageEnter, markMistake, markComplete } = useProgress();
  const rng = rngProp ?? Math.random;

  const [tasks, setTasks] = useState<L12Stage3Task[]>(() => generateMandarinL12Stage3Round(rng));
  const [stepIdx, setStepIdx] = useState(0);
  const [resonanceMode, setResonanceMode] = useState<'calm' | 'bright'>('calm');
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
    const res = evaluateL12Stage3Answer(task, selectedId);
    if (res.passed) {
      setWrongId(null);
      setSolved(true);
      setResonanceMode('bright');
      setFeedback(res.feedback);
      setFeedbackTone('success');
      if (stepIdx === tasks.length - 1) {
        markComplete(unit.id, stageMeta.id);
      }
    } else {
      if (selectedId) {
        setWrongId(selectedId);
        markMistake(unit.id, stageMeta.id, `md_l12_s3_${task.id}`);
      }
      setFeedback(res.feedback);
      setFeedbackTone('hint');
    }
  };

  const handleNext = () => {
    if (stepIdx < tasks.length - 1) {
      setStepIdx((prev) => prev + 1);
      setResonanceMode('calm');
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
    setTasks(generateMandarinL12Stage3Round(rng));
    setStepIdx(0);
    setResonanceMode('calm');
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
                歡迎登上深海詩歌意象共鳴台！透過左方互動深海舞台，一起品味詩中的{' '}
                <strong className="text-violet-700">擬人、譬喻、設問／疑問</strong> 與{' '}
                <strong className="text-indigo-700">「寧靜 vs. 音樂會」</strong> 詩意對比！
              </p>
              <p className="text-sm text-slate-600">
                可自由切換舞台光影感受意象，再從右方選出最精準的修辭或詩意解讀！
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
              ? '深海共鳴點亮成功！按右側按鈕欣賞下一段詩意！'
              : selectedId
                ? '已選好解讀卡片，按下右側「送出共鳴」點亮舞台！'
                : '讀讀右側詩句並觀察深海主角，選出最貼切的答案！'}
          </div>

          <div className="flex items-center gap-3">
            {!solved ? (
              <button
                id="btn-md-l12-s3-submit"
                data-testid="md-l12-s3-submit"
                type="button"
                onClick={handleSubmit}
                className="touch-target pit-btn px-6 py-3 rounded-2xl bg-indigo-700 hover:bg-indigo-600 text-white text-base xl:text-lg font-black flex items-center gap-2 cursor-pointer"
              >
                <Check className="w-5 h-5" />
                <span>送出共鳴</span>
              </button>
            ) : (
              <button
                id="btn-md-l12-s3-next"
                data-testid="md-l12-s3-next"
                type="button"
                onClick={handleNext}
                className="touch-target pit-btn px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white text-base xl:text-lg font-black flex items-center gap-2 cursor-pointer"
              >
                <span>{stepIdx === tasks.length - 1 ? '領取深海共鳴指揮章' : '下一題'}</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            )}
          </div>
        </>
      }
    >
      <div
        data-testid="md-l12-s3-root"
        data-resonance-mode={resonanceMode}
        className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-3.5 xl:gap-5 items-stretch"
      >
        {/* 左側：深海音樂會互動舞台 SVG 與燈光模式切換 */}
        <section className="lg:col-span-5 bg-white rounded-3xl border-2 border-indigo-300 shadow-sm p-4 xl:p-5 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1.5 text-xs xl:text-sm font-black text-white bg-indigo-700 px-3 py-1 rounded-full">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{task.badgeLabel}</span>
            </span>
            <span className="text-xs font-black text-indigo-900 bg-indigo-50 border border-indigo-200 px-2.5 py-1 rounded-full">
              主角：{PERFORMER_LABELS[task.highlightPerformer]}
            </span>
          </div>

          <DeepSeaConcertStageSvg
            activePerformer={task.highlightPerformer}
            resonanceMode={resonanceMode}
            solved={solved}
          />

          <div className="grid grid-cols-2 gap-2.5">
            <button
              id="btn-md-l12-s3-glow-calm"
              data-testid="md-l12-s3-glow-calm"
              type="button"
              onClick={() => setResonanceMode('calm')}
              className={`touch-target rounded-2xl border-2 px-3 py-2 text-xs xl:text-sm font-black cursor-pointer transition-all ${
                resonanceMode === 'calm'
                  ? 'bg-indigo-700 text-white border-indigo-800 shadow-[0_2px_0_#312e81]'
                  : 'bg-indigo-50 text-indigo-900 border-indigo-200 hover:border-indigo-400'
              }`}
            >
              寧靜深海柔光
            </button>
            <button
              id="btn-md-l12-s3-glow-bright"
              data-testid="md-l12-s3-glow-bright"
              type="button"
              onClick={() => setResonanceMode('bright')}
              className={`touch-target rounded-2xl border-2 px-3 py-2 text-xs xl:text-sm font-black cursor-pointer transition-all ${
                resonanceMode === 'bright'
                  ? 'bg-violet-700 text-white border-violet-800 shadow-[0_2px_0_#4c1d95]'
                  : 'bg-violet-50 text-violet-900 border-violet-200 hover:border-violet-400'
              }`}
            >
              點亮共鳴光暈
            </button>
          </div>
        </section>

        {/* 右側：詩句摘錄 ＋ 三選一意象／修辭卡片 */}
        <section className="lg:col-span-7 flex flex-col justify-between gap-3">
          <div className="bg-white rounded-3xl border-2 border-violet-300 shadow-sm px-5 py-3.5 xl:py-4">
            <div className="text-xs font-black text-violet-700 mb-1">課文詩意摘錄</div>
            <div className="rounded-2xl bg-violet-50/80 border border-violet-200 px-4 py-2.5 xl:py-3 text-base xl:text-xl font-black text-slate-900 leading-relaxed">
              「{task.poemExcerpt}」
            </div>
          </div>

          <div aria-label="詩歌修辭與意象選項" className="flex flex-col gap-2.5">
            {task.options.map((opt, idx) => {
              const isSelected = selectedId === opt.id;
              const isWrongMarked = wrongId === opt.id;
              const isCorrectShown = solved && opt.id === task.correctOptionId;

              return (
                <button
                  key={opt.id}
                  id={`btn-md-l12-s3-opt-${idx}`}
                  data-testid={`md-l12-s3-opt-${idx}`}
                  data-option-id={opt.id}
                  type="button"
                  disabled={solved}
                  onClick={() => handleSelect(opt.id)}
                  className={`touch-target pit-btn rounded-2xl border-2 px-4 xl:px-5 py-2.5 xl:py-3.5 flex items-center justify-between gap-3 text-left cursor-pointer transition-all ${
                    isCorrectShown
                      ? 'bg-emerald-50 border-emerald-600 shadow-[0_3px_0_#059669]'
                      : isWrongMarked
                        ? 'bg-amber-50 border-amber-500 shadow-[0_3px_0_#d97706]'
                        : isSelected
                          ? 'bg-indigo-50 border-indigo-700 shadow-[0_3px_0_#4338ca]'
                          : 'bg-white border-slate-300 hover:border-indigo-500 shadow-[0_3px_0_#cbd5e1]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`w-8 h-8 rounded-xl text-sm font-black flex items-center justify-center shrink-0 ${
                        isCorrectShown
                          ? 'bg-emerald-600 text-white'
                          : isSelected
                            ? 'bg-indigo-700 text-white'
                            : 'bg-slate-900 text-white'
                      }`}
                    >
                      {idx + 1}
                    </span>
                    <div className="min-w-0">
                      <div className="text-sm xl:text-lg font-black text-slate-950 leading-snug">
                        {opt.label}
                      </div>
                      <div className="text-xs xl:text-sm font-bold text-slate-600 leading-snug">
                        {opt.detail}
                      </div>
                    </div>
                  </div>
                  {isWrongMarked && (
                    <span className="text-xs font-black text-amber-900 bg-amber-200 px-2.5 py-0.5 rounded-full shrink-0">
                      再品味
                    </span>
                  )}
                  {isCorrectShown && (
                    <span className="text-xs font-black text-emerald-900 bg-emerald-200 px-2.5 py-0.5 rounded-full shrink-0">
                      共鳴成功
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </section>
      </div>
    </StageLayout>
  );
};
