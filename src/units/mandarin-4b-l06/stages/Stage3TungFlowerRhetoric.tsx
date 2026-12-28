import React, { useEffect, useId, useRef, useState } from 'react';
import { ArrowRight, Check, Sparkles } from 'lucide-react';
import { MissionCard } from '../../../components/MissionCard';
import { RuleBanner } from '../../../components/RuleBanner';
import { StageLayout } from '../../../components/StageLayout';
import { useProgress } from '../../../storage/ProgressContext';
import type { StageProps } from '../../math-4a-unit09/stages/Stage1TankFiller';
import { MANDARIN_4B_L06_STAGES } from '../data/stages';
import {
  evaluateL06Stage3Answer,
  generateMandarin4bL06Stage3Round,
  type L06Stage3Task,
  type L06TrailFocusId,
} from '../mandarin4bL06Engine';

/** 中性山徑觀景標籤（作答前嚴格零破梗，絕不揭曉修辭歸類） */
const TRAIL_FOCUS_LABELS: Record<L06TrailFocusId, string> = {
  canopy: '滿山雪白樹冠',
  petals: '微風飄落花瓣',
  branches: '枝頭搖曳花簇',
};

/**
 * 互動桐花山徑意象 SVG（所有 <defs> ID 一律使用 useId()，零 <title> tooltip，作答前零修辭劇透）
 */
const TungFlowerTrailSvg: React.FC<{
  focus: L06TrailFocusId;
  sceneMode: 'morning' | 'breeze';
  solved: boolean;
}> = ({ focus, sceneMode, solved }) => {
  const uid = useId();
  const skyGradId = `${uid}-sky`;
  const farHillGradId = `${uid}-far-hill`;
  const nearHillGradId = `${uid}-near-hill`;
  const beamGradId = `${uid}-beam`;

  const isBreeze = sceneMode === 'breeze' || solved;

  const haloCoords: Record<L06TrailFocusId, { cx: number; cy: number; r: number }> = {
    canopy: { cx: 145, cy: 112, r: 58 },
    petals: { cx: 235, cy: 162, r: 54 },
    branches: { cx: 328, cy: 96, r: 52 },
  };
  const halo = haloCoords[focus];

  return (
    <svg
      data-testid="md-4b-l06-s3-trail-svg"
      viewBox="0 0 420 240"
      preserveAspectRatio="xMidYMid slice"
      className="w-full h-[182px] xl:h-[228px] rounded-2xl border-2 border-violet-200 bg-indigo-950"
      role="img"
      aria-label="四、五月客家油桐花山徑互動觀察景致"
    >
      <defs>
        <linearGradient id={skyGradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={isBreeze ? '#4c1d95' : '#312e81'} />
          <stop offset="55%" stopColor={isBreeze ? '#7c3aed' : '#4f46e5'} />
          <stop offset="100%" stopColor={isBreeze ? '#ddd6fe' : '#c7d2fe'} />
        </linearGradient>
        <linearGradient id={farHillGradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1e3a8a" />
          <stop offset="100%" stopColor="#14532d" />
        </linearGradient>
        <linearGradient id={nearHillGradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#15803d" />
          <stop offset="100%" stopColor="#064e3b" />
        </linearGradient>
        <linearGradient id={beamGradId} x1="0.5" y1="0" x2="0.5" y2="1">
          <stop offset="0%" stopColor="#fef9c3" stopOpacity={isBreeze ? '0.4' : '0.24'} />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* 山林天空與柔和晨光 */}
      <rect x="0" y="0" width="420" height="240" fill={`url(#${skyGradId})`} />
      <circle cx="72" cy="46" r={isBreeze ? 24 : 20} fill="#fef08a" opacity={isBreeze ? 0.9 : 0.72} />
      <polygon points="45,0 130,0 198,240 8,240" fill={`url(#${beamGradId})`} />

      {/* 層層錯落的遠山與近山 */}
      <path d="M0 156 Q95 96 196 132 T420 120 L420 240 L0 240 Z" fill={`url(#${farHillGradId})`} />
      <path d="M0 184 Q120 132 238 168 T420 152 L420 240 L0 240 Z" fill={`url(#${nearHillGradId})`} />

      {/* 彎曲桐花石階山徑 */}
      <path
        d="M170 240 Q205 202 225 186 Q244 172 268 160 L282 166 Q256 184 242 204 Q224 226 218 240 Z"
        fill="#e2e8f0"
        opacity="0.88"
      />

      {/* 山坡遠方木涼亭剪影 */}
      <g transform="translate(262, 118)">
        <polygon points="0,16 26,2 52,16" fill="#78350f" stroke="#fde68a" strokeWidth="1.5" />
        <line x1="9" y1="16" x2="9" y2="38" stroke="#92400e" strokeWidth="3" />
        <line x1="43" y1="16" x2="43" y2="38" stroke="#92400e" strokeWidth="3" />
        <rect x="4" y="34" width="44" height="5" rx="2" fill="#78350f" />
      </g>

      {/* 左側滿山雪白油桐花樹冠（一簇簇、一球球） */}
      <g transform="translate(46, 86)">
        <rect x="66" y="54" width="12" height="52" rx="4" fill="#78350f" />
        <circle cx="48" cy="44" r="24" fill="#166534" />
        <circle cx="96" cy="46" r="26" fill="#15803d" />
        <circle cx="72" cy="28" r="28" fill="#16a34a" />
        {/* 潔白花球覆滿樹冠 */}
        <circle cx="46" cy="34" r="11" fill="#ffffff" opacity="0.96" />
        <circle cx="64" cy="20" r="13" fill="#ffffff" opacity="0.98" />
        <circle cx="86" cy="24" r="12" fill="#f5f3ff" opacity="0.96" />
        <circle cx="102" cy="38" r="11" fill="#ffffff" opacity="0.95" />
        <circle cx="74" cy="40" r="12" fill="#ffffff" opacity="0.96" />
        <circle cx="64" cy="20" r="2.6" fill="#facc15" />
        <circle cx="86" cy="24" r="2.4" fill="#facc15" />
        <circle cx="46" cy="34" r="2.4" fill="#fb7185" />
      </g>

      {/* 右側枝頭搖曳花簇 */}
      <g transform="translate(292, 46)">
        <path d="M128 38 Q78 36 32 52 Q16 58 6 66" stroke="#78350f" strokeWidth="6" strokeLinecap="round" fill="none" />
        <ellipse cx="56" cy="38" rx="14" ry="8" fill="#15803d" transform="rotate(-18 56 38)" />
        <ellipse cx="90" cy="48" rx="14" ry="8" fill="#166534" transform="rotate(14 90 48)" />
        {/* 兩朵大油桐花特寫 */}
        <g transform="translate(36, 48)">
          <circle cx="0" cy="-9" r="6" fill="#ffffff" />
          <circle cx="8.5" cy="-2.8" r="6" fill="#ffffff" />
          <circle cx="5.2" cy="7.2" r="6" fill="#ffffff" />
          <circle cx="-5.2" cy="7.2" r="6" fill="#ffffff" />
          <circle cx="-8.5" cy="-2.8" r="6" fill="#ffffff" />
          <circle cx="0" cy="0" r="3.4" fill="#facc15" />
          <circle cx="0" cy="0" r="1.4" fill="#f43f5e" />
        </g>
        <g transform="translate(76, 36)">
          <circle cx="0" cy="-7.5" r="5" fill="#ffffff" />
          <circle cx="7" cy="-2.2" r="5" fill="#ffffff" />
          <circle cx="4.3" cy="6" r="5" fill="#ffffff" />
          <circle cx="-4.3" cy="6" r="5" fill="#ffffff" />
          <circle cx="-7" cy="-2.2" r="5" fill="#ffffff" />
          <circle cx="0" cy="0" r="2.8" fill="#facc15" />
        </g>
      </g>

      {/* 微風線條與旋轉飄落花瓣 */}
      <path
        d="M150 76 Q210 62 268 78 T392 66"
        fill="none"
        stroke="#ede9fe"
        strokeWidth="1.6"
        strokeDasharray="6 5"
        opacity={isBreeze ? 0.72 : 0.34}
      />
      <g opacity={isBreeze ? 0.98 : 0.78}>
        <circle cx="196" cy="128" r="5" fill="#ffffff" />
        <circle cx="196" cy="128" r="1.6" fill="#facc15" />
        <circle cx="234" cy="154" r="5.5" fill="#ffffff" />
        <circle cx="234" cy="154" r="1.8" fill="#fb7185" />
        <circle cx="256" cy="186" r="4.5" fill="#f5f3ff" />
        <circle cx="212" cy="198" r="5" fill="#ffffff" />
        <circle cx="212" cy="198" r="1.6" fill="#facc15" />
        {isBreeze && (
          <>
            <circle cx="176" cy="166" r="4.5" fill="#ffffff" />
            <circle cx="280" cy="148" r="4.8" fill="#ffffff" />
            <circle cx="318" cy="174" r="4.4" fill="#fef08a" />
            <circle cx="242" cy="216" r="4.8" fill="#ffffff" />
          </>
        )}
      </g>

      {/* 焦點觀察柔光圈（中性觀景引導，不洩漏修辭名稱） */}
      <circle
        cx={halo.cx}
        cy={halo.cy}
        r={halo.r}
        fill={solved ? '#fde047' : '#e9d5ff'}
        opacity={solved ? 0.28 : 0.16}
      />
      <circle
        cx={halo.cx}
        cy={halo.cy}
        r={halo.r + 8}
        fill="none"
        stroke={solved ? '#fde047' : '#ddd6fe'}
        strokeWidth="2.2"
        strokeDasharray="6 6"
        opacity={solved ? 0.95 : 0.62}
      />
    </svg>
  );
};

/**
 * 第 3 關｜油桐花譬喻＆擬人魔法屋
 * - 互動桐花山徑 SVG（<defs> ID 使用 useId()，可點選切換「山徑晨光／微風花雨」，作答前零破梗）
 * - 每輪 4 題：前 2 題區分譬喻與擬人，後 2 題品味課文經典修辭表達效果
 */
export const Stage3TungFlowerRhetoric: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng: rngProp,
}) => {
  const stageMeta = MANDARIN_4B_L06_STAGES[2];
  const { markStageEnter, markMistake, markComplete } = useProgress();
  const rng = rngProp ?? Math.random;

  const [tasks, setTasks] = useState<L06Stage3Task[]>(() =>
    generateMandarin4bL06Stage3Round(rng)
  );
  const [stepIdx, setStepIdx] = useState(0);
  const [sceneMode, setSceneMode] = useState<'morning' | 'breeze'>('morning');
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
    const res = evaluateL06Stage3Answer(task, selectedId);
    if (res.passed) {
      setWrongId(null);
      setSolved(true);
      setSceneMode('breeze');
      setFeedback(res.feedback);
      setFeedbackTone('success');
      if (stepIdx === tasks.length - 1) {
        markComplete(unit.id, stageMeta.id);
      }
    } else {
      if (selectedId) {
        setWrongId(selectedId);
        markMistake(unit.id, stageMeta.id, res.misconceptionTag ?? task.misconceptionTag);
      }
      setFeedback(res.feedback);
      setFeedbackTone('hint');
    }
  };

  const handleNext = () => {
    if (stepIdx < tasks.length - 1) {
      setStepIdx((prev) => prev + 1);
      setSceneMode('morning');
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
    setTasks(generateMandarin4bL06Stage3Round(rng));
    setStepIdx(0);
    setSceneMode('morning');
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
                歡迎走進油桐花修辭魔法屋！透過左方互動桐花山徑景致，親自分辨課文裡最動人的{' '}
                <strong className="text-violet-700">譬喻</strong> 與{' '}
                <strong className="text-indigo-700">擬人</strong> 修辭，並品味作者如何讓油桐花在字裡行間輕盈起舞！
              </p>
              <p className="text-sm text-slate-600">
                可自由切換山徑光影與微風花雨感受畫面，再從右方選出最貼切的修辭或品味卡片！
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
              ? '桐花修辭魔法點亮！按右側按鈕欣賞下一句！'
              : selectedId
                ? '已選好魔法卡片，按下右側「送出魔法」點亮山徑！'
                : '細讀右側課文摘錄並觀察桐花山徑，選出最貼切的答案！'}
          </div>

          <div className="flex items-center gap-3">
            {!solved ? (
              <button
                id="btn-md-4b-l06-s3-submit"
                data-testid="md-4b-l06-s3-submit"
                type="button"
                onClick={handleSubmit}
                className="touch-target pit-btn px-6 py-3 rounded-2xl bg-violet-700 hover:bg-violet-600 text-white text-base xl:text-lg font-black flex items-center gap-2 cursor-pointer"
              >
                <Check className="w-5 h-5" />
                <span>送出魔法</span>
              </button>
            ) : (
              <button
                id="btn-md-4b-l06-s3-next"
                data-testid="md-4b-l06-s3-next"
                type="button"
                onClick={handleNext}
                className="touch-target pit-btn px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white text-base xl:text-lg font-black flex items-center gap-2 cursor-pointer"
              >
                <span>{stepIdx === tasks.length - 1 ? '領取桐花修辭魔法章' : '下一題'}</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            )}
          </div>
        </>
      }
    >
      <div
        data-testid="md-4b-l06-s3-root"
        data-scene-mode={sceneMode}
        className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-3.5 xl:gap-5 items-stretch"
      >
        {/* 左側：互動桐花山徑 SVG 與中性光影切換 */}
        <section className="lg:col-span-5 bg-white rounded-3xl border-2 border-violet-300 shadow-sm p-4 xl:p-5 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1.5 text-xs xl:text-sm font-black text-white bg-violet-700 px-3 py-1 rounded-full">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{task.badgeLabel}</span>
            </span>
            <span className="text-xs font-black text-violet-900 bg-violet-50 border border-violet-200 px-2.5 py-1 rounded-full">
              觀景焦點：{TRAIL_FOCUS_LABELS[task.trailFocus]}
            </span>
          </div>

          <TungFlowerTrailSvg
            focus={task.trailFocus}
            sceneMode={sceneMode}
            solved={solved}
          />

          <div className="grid grid-cols-2 gap-2.5">
            <button
              id="btn-md-4b-l06-s3-mode-morning"
              data-testid="md-4b-l06-s3-mode-morning"
              type="button"
              onClick={() => setSceneMode('morning')}
              className={`touch-target rounded-2xl border-2 px-3 py-2 text-xs xl:text-sm font-black cursor-pointer transition-all ${
                sceneMode === 'morning'
                  ? 'bg-indigo-700 text-white border-indigo-800 shadow-[0_2px_0_#312e81]'
                  : 'bg-indigo-50 text-indigo-900 border-indigo-200 hover:border-indigo-400'
              }`}
            >
              山徑晨光
            </button>
            <button
              id="btn-md-4b-l06-s3-mode-breeze"
              data-testid="md-4b-l06-s3-mode-breeze"
              type="button"
              onClick={() => setSceneMode('breeze')}
              className={`touch-target rounded-2xl border-2 px-3 py-2 text-xs xl:text-sm font-black cursor-pointer transition-all ${
                sceneMode === 'breeze'
                  ? 'bg-violet-700 text-white border-violet-800 shadow-[0_2px_0_#4c1d95]'
                  : 'bg-violet-50 text-violet-900 border-violet-200 hover:border-violet-400'
              }`}
            >
              微風花雨
            </button>
          </div>
        </section>

        {/* 右側：課文摘錄 ＋ 三選一修辭／品味卡 */}
        <section className="lg:col-span-7 flex flex-col justify-between gap-3">
          <div className="bg-white rounded-3xl border-2 border-violet-300 shadow-sm px-5 py-3.5 xl:py-4">
            <div className="text-xs font-black text-violet-700 mb-1">課文經典文句摘錄</div>
            <div className="rounded-2xl bg-violet-50/80 border border-violet-200 px-4 py-2.5 xl:py-3 text-base xl:text-xl font-black text-slate-900 leading-relaxed">
              「{task.excerpt}」
            </div>
          </div>

          <div aria-label="油桐花修辭與表達效果選項" className="flex flex-col gap-2.5">
            {task.options.map((opt, idx) => {
              const isSelected = selectedId === opt.id;
              const isWrongMarked = wrongId === opt.id;
              const isCorrectShown = solved && opt.id === task.correctOptionId;

              return (
                <button
                  key={opt.id}
                  id={`btn-md-4b-l06-s3-opt-${idx}`}
                  data-testid={`md-4b-l06-s3-opt-${idx}`}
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
                          ? 'bg-violet-50 border-violet-700 shadow-[0_3px_0_#6d28d9]'
                          : 'bg-white border-slate-300 hover:border-violet-500 shadow-[0_3px_0_#cbd5e1]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`w-8 h-8 rounded-xl text-sm font-black flex items-center justify-center shrink-0 ${
                        isCorrectShown
                          ? 'bg-emerald-600 text-white'
                          : isSelected
                            ? 'bg-violet-700 text-white'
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
                      魔法點亮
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
