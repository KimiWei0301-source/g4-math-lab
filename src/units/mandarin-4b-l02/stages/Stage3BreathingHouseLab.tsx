import React, { useEffect, useId, useRef, useState } from 'react';
import { ArrowRight, Check, Sun, Wind } from 'lucide-react';
import { MissionCard } from '../../../components/MissionCard';
import { RuleBanner } from '../../../components/RuleBanner';
import { StageLayout } from '../../../components/StageLayout';
import { useProgress } from '../../../storage/ProgressContext';
import type { StageProps } from '../../math-4a-unit09/stages/Stage1TankFiller';
import { MANDARIN_4B_L02_STAGES } from '../data/stages';
import {
  evaluateL02Stage3Answer,
  generateMandarin4bL02Stage3Round,
  type L02Stage3LabMode,
  type L02Stage3Task,
  type L02Stage3ZoneId,
} from '../mandarin4bL02Engine';

const ZONE_NEUTRAL_NAMES: Record<L02Stage3ZoneId, string> = {
  tower: '屋頂通風塔',
  louvers: '百葉通風門',
  hall: '室內大廳',
  solar: '太陽能光電板',
  console: '船形控制臺',
  garden: '空中花園',
};

/**
 * 原創互動 SVG：會呼吸的房子綠建築剖面圖
 * - 所有 <defs> ID 均採 useId()，絕無硬編碼 ID 衝突
 * - 零 <title>、零 title 屬性、零 data-tooltip
 * - 作答前僅標示中性構造名稱與純視覺氣流／日照角度動畫，絕不提前以文字劇透答案
 */
const GreenBuildingCrossSectionSvg: React.FC<{
  mode: L02Stage3LabMode;
  seasonAngle: 'summer' | 'winter';
  highlightZone: L02Stage3ZoneId;
  solved: boolean;
}> = ({ mode, seasonAngle, highlightZone, solved }) => {
  const uid = useId();
  const skyGradId = `${uid}-gms-sky`;
  const wallGradId = `${uid}-gms-wall`;
  const solarGradId = `${uid}-gms-solar`;
  const coolArrowId = `${uid}-gms-cool-arrow`;
  const warmArrowId = `${uid}-gms-warm-arrow`;
  const sunBeamId = `${uid}-gms-sun-beam`;

  const isVent = mode === 'ventilation';
  const isSolar = mode === 'solar';
  const panelTilt = seasonAngle === 'summer' ? -10 : -24;
  const sunCx = seasonAngle === 'summer' ? 92 : 60;
  const sunCy = seasonAngle === 'summer' ? 30 : 54;

  return (
    <svg
      data-testid="md-4b-l02-s3-cross-section-svg"
      viewBox="0 0 460 250"
      preserveAspectRatio="xMidYMid meet"
      className="w-full h-[196px] xl:h-[238px] rounded-2xl border-2 border-teal-200 bg-sky-50"
      role="img"
      aria-label="綠色魔法學校剖面構造互動圖"
    >
      <defs>
        <linearGradient id={skyGradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={isSolar ? '#bae6fd' : '#e0f2fe'} />
          <stop offset="100%" stopColor="#f0fdfa" />
        </linearGradient>
        <linearGradient id={wallGradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#f1f5f9" />
        </linearGradient>
        <linearGradient id={solarGradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#0284c7" />
          <stop offset="100%" stopColor="#1e3a8a" />
        </linearGradient>
        <linearGradient id={sunBeamId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fde047" stopOpacity="0.6" />
          <stop offset="100%" stopColor="#fde047" stopOpacity="0" />
        </linearGradient>
        <marker
          id={coolArrowId}
          viewBox="0 0 10 10"
          refX="7"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M 1 2 L 8 5 L 1 8 z" fill="#0284c7" />
        </marker>
        <marker
          id={warmArrowId}
          viewBox="0 0 10 10"
          refX="7"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M 1 2 L 8 5 L 1 8 z" fill="#ea580c" />
        </marker>
      </defs>

      {/* 背景天空與綠樹草地 */}
      <rect x="0" y="0" width="460" height="250" fill={`url(#${skyGradId})`} />
      <rect x="0" y="218" width="460" height="32" fill="#86efac" />
      <rect x="0" y="226" width="460" height="24" fill="#34d399" opacity="0.55" />

      {/* 左側茂密樹林剪影 */}
      <g opacity="0.92">
        <rect x="28" y="182" width="10" height="38" rx="3" fill="#92400e" />
        <circle cx="33" cy="166" r="24" fill="#15803d" />
        <circle cx="18" cy="178" r="18" fill="#16a34a" />
        <circle cx="48" cy="180" r="16" fill="#22c55e" />
      </g>

      {/* 右側樹影 */}
      <g opacity="0.88">
        <rect x="424" y="188" width="9" height="32" rx="3" fill="#92400e" />
        <circle cx="428" cy="174" r="20" fill="#16a34a" />
      </g>

      {/* 太陽與日照光束（太陽能模式凸顯） */}
      <g opacity={isSolar ? 1 : 0.45}>
        <circle cx={sunCx} cy={sunCy} r="15" fill="#facc15" stroke="#fde047" strokeWidth="4" />
        {isSolar && (
          <>
            <polygon
              points={`${sunCx + 8},${sunCy + 10} 260,86 156,102 ${sunCx - 4},${sunCy + 16}`}
              fill={`url(#${sunBeamId})`}
            />
            <line
              x1={sunCx + 12}
              y1={sunCy + 10}
              x2="188"
              y2="82"
              stroke="#eab308"
              strokeWidth="2.2"
              strokeDasharray="5 4"
            />
            <line
              x1={sunCx + 4}
              y1={sunCy + 14}
              x2="148"
              y2="92"
              stroke="#eab308"
              strokeWidth="2.2"
              strokeDasharray="5 4"
            />
          </>
        )}
      </g>

      {/* 建築主體剖面（白色船首綠建築） */}
      <path
        d="M94 114 L368 114 L392 146 L378 218 L94 218 Z"
        fill={`url(#${wallGradId})`}
        stroke="#0f766e"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      {/* 室內大廳背景剖面 */}
      <rect
        x="104"
        y="124"
        width="256"
        height="88"
        rx="6"
        fill={isVent ? '#ecfeff' : '#f8fafc'}
        stroke={highlightZone === 'hall' ? '#0d9488' : '#cbd5e1'}
        strokeWidth={highlightZone === 'hall' ? '2.5' : '1.5'}
      />

      {/* 屋頂高處通風塔 */}
      <g>
        <path
          d="M276 114 L282 44 L340 44 L346 114 Z"
          fill="#f0fdfa"
          stroke={highlightZone === 'tower' || isVent ? '#0f766e' : '#64748b'}
          strokeWidth={highlightZone === 'tower' ? '3' : '2.2'}
        />
        {/* 通風塔頂蓋與排氣開口 */}
        <path d="M270 44 L311 26 L352 44 Z" fill="#0f766e" />
        <rect x="292" y="50" width="38" height="12" rx="3" fill="#0d9488" opacity="0.28" />
      </g>

      {/* 屋頂太陽能光電板（可隨季節調整傾斜角） */}
      <g transform={`translate(182, 88) rotate(${panelTilt})`}>
        {/* 遮陽陰影區（太陽能模式凸顯） */}
        {isSolar && (
          <rect x="-56" y="14" width="112" height="12" rx="3" fill="#0f172a" opacity="0.14" />
        )}
        <rect
          x="-54"
          y="-8"
          width="108"
          height="16"
          rx="3"
          fill={`url(#${solarGradId})`}
          stroke={highlightZone === 'solar' || isSolar ? '#38bdf8' : '#0369a1'}
          strokeWidth={highlightZone === 'solar' ? '2.8' : '1.8'}
        />
        <line x1="-28" y1="-8" x2="-28" y2="8" stroke="#7dd3fc" strokeWidth="1.2" />
        <line x1="0" y1="-8" x2="0" y2="8" stroke="#7dd3fc" strokeWidth="1.2" />
        <line x1="28" y1="-8" x2="28" y2="8" stroke="#7dd3fc" strokeWidth="1.2" />
        {/* 支架 */}
        <line x1="-30" y1="8" x2="-30" y2="24" stroke="#475569" strokeWidth="3" />
        <line x1="30" y1="8" x2="30" y2="24" stroke="#475569" strokeWidth="3" />
      </g>

      {/* 船形控制臺（屋頂前緣） */}
      <g>
        <path
          d="M348 114 L360 88 L398 96 L384 114 Z"
          fill="#ccfbf1"
          stroke={highlightZone === 'console' || isSolar ? '#0f766e' : '#64748b'}
          strokeWidth={highlightZone === 'console' ? '2.8' : '2'}
        />
        <circle
          cx="374"
          cy="102"
          r="5"
          fill={isSolar ? '#0284c7' : '#0d9488'}
        />
        {/* 季節角度弧線指示 */}
        {isSolar && (
          <path
            d={seasonAngle === 'summer' ? 'M356 80 Q374 72 392 84' : 'M354 84 Q374 66 394 82'}
            fill="none"
            stroke="#0284c7"
            strokeWidth="2.2"
            strokeDasharray="3 3"
          />
        )}
      </g>

      {/* 屋頂空中花園（耐旱花草） */}
      <g>
        <rect
          x="104"
          y="102"
          width="66"
          height="12"
          rx="3"
          fill="#92400e"
          opacity="0.72"
          stroke={highlightZone === 'garden' ? '#15803d' : 'none'}
          strokeWidth="2"
        />
        <circle cx="116" cy="99" r="6" fill="#22c55e" />
        <circle cx="129" cy="97" r="7" fill="#16a34a" />
        <circle cx="144" cy="99" r="6" fill="#10b981" />
        <circle cx="158" cy="98" r="6" fill="#22c55e" />
        {/* 五彩小花點 */}
        <circle cx="116" cy="97" r="2.2" fill="#f43f5e" />
        <circle cx="131" cy="95" r="2.4" fill="#facc15" />
        <circle cx="146" cy="98" r="2.2" fill="#a855f7" />
        <circle cx="158" cy="96" r="2.2" fill="#fb923c" />
      </g>

      {/* 左側低處百葉通風門 */}
      <g>
        <rect
          x="88"
          y="162"
          width="18"
          height="50"
          rx="3"
          fill="#e0f2fe"
          stroke={highlightZone === 'louvers' || isVent ? '#0284c7' : '#475569'}
          strokeWidth={highlightZone === 'louvers' ? '3' : '2'}
        />
        <line x1="90" y1="172" x2="104" y2="168" stroke="#0369a1" strokeWidth="2" />
        <line x1="90" y1="183" x2="104" y2="179" stroke="#0369a1" strokeWidth="2" />
        <line x1="90" y1="194" x2="104" y2="190" stroke="#0369a1" strokeWidth="2" />
        <line x1="90" y1="205" x2="104" y2="201" stroke="#0369a1" strokeWidth="2" />
      </g>

      {/* 自然通風對流視覺氣流（純圖像箭頭，無文字劇透） */}
      {isVent && (
        <g>
          {/* 戶外低處流入之藍色氣流 */}
          <path
            d="M46 186 Q72 184 114 186 T194 184"
            fill="none"
            stroke="#0284c7"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeDasharray="7 5"
            markerEnd={`url(#${coolArrowId})`}
          />
          <path
            d="M54 202 Q84 200 132 200 T228 194"
            fill="none"
            stroke="#0ea5e9"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeDasharray="6 5"
            markerEnd={`url(#${coolArrowId})`}
          />
          {/* 室內上升並從通風塔排出之暖橘色氣流 */}
          <path
            d="M206 176 Q272 168 302 124 T306 58"
            fill="none"
            stroke="#ea580c"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeDasharray="7 5"
            markerEnd={`url(#${warmArrowId})`}
          />
          <path
            d="M244 184 Q298 172 318 124 T322 58"
            fill="none"
            stroke="#f97316"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeDasharray="6 5"
            markerEnd={`url(#${warmArrowId})`}
          />
          {/* 塔頂排出氣流波紋 */}
          <path
            d="M312 36 Q336 20 364 24"
            fill="none"
            stroke="#ea580c"
            strokeWidth="2.8"
            strokeLinecap="round"
            markerEnd={`url(#${warmArrowId})`}
          />
        </g>
      )}

      {/* 屋頂太陽能電流視覺線（太陽能模式凸顯，純視覺光點不劇透文字） */}
      {isSolar && (
        <g>
          <path
            d="M196 102 L196 140 L240 140"
            fill="none"
            stroke="#eab308"
            strokeWidth="3"
            strokeDasharray="5 4"
            strokeLinecap="round"
          />
          <circle cx="244" cy="140" r="8" fill="#fef08a" stroke="#ca8a04" strokeWidth="2" />
          <polygon points="244,134 240,141 245,141 243,147 249,139 244,139" fill="#ca8a04" />
        </g>
      )}

      {/* 中性構造名稱標籤（僅構造名稱，絕不提前文字劇透原理答案） */}
      <g fontSize="11" fontWeight="800" textAnchor="middle">
        <rect x="272" y="6" width="78" height="19" rx="9" fill="#0f766e" />
        <text x="311" y="19" fill="#ffffff">
          屋頂通風塔
        </text>

        <rect x="136" y="42" width="88" height="19" rx="9" fill="#0369a1" />
        <text x="180" y="55" fill="#ffffff">
          太陽能光電板
        </text>

        <rect x="352" y="60" width="78" height="19" rx="9" fill="#0d9488" />
        <text x="391" y="73" fill="#ffffff">
          船形控制臺
        </text>

        <rect x="66" y="76" width="66" height="19" rx="9" fill="#15803d" />
        <text x="99" y="89" fill="#ffffff">
          空中花園
        </text>

        <rect x="12" y="218" width="78" height="19" rx="9" fill="#0369a1" />
        <text x="51" y="231" fill="#ffffff">
          百葉通風門
        </text>

        <rect x="192" y="156" width="66" height="19" rx="9" fill={solved ? '#059669' : '#334155'} />
        <text x="225" y="169" fill="#ffffff">
          室內大廳
        </text>
      </g>
    </svg>
  );
};

/**
 * 第 3 關｜會呼吸的房子 SVG 剖面實驗室
 * - 互動切換「自然通風對流」與「屋頂太陽能＆船形控制臺（含季節調角觀察）」
 * - 作答前 SVG 僅呈現中性構造名稱與視覺動畫，絕不提前劇透答案
 */
export const Stage3BreathingHouseLab: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng: rngProp,
}) => {
  const stageMeta = MANDARIN_4B_L02_STAGES[2];
  const { markStageEnter, markMistake, markComplete } = useProgress();
  const rng = rngProp ?? Math.random;

  const [tasks, setTasks] = useState<L02Stage3Task[]>(() => generateMandarin4bL02Stage3Round(rng));
  const [stepIdx, setStepIdx] = useState(0);
  const [labMode, setLabMode] = useState<L02Stage3LabMode>(() => tasks[0]?.recommendedMode ?? 'ventilation');
  const [seasonAngle, setSeasonAngle] = useState<'summer' | 'winter'>('summer');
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
    const res = evaluateL02Stage3Answer(task, selectedId);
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
      const nextStep = stepIdx + 1;
      setStepIdx(nextStep);
      setLabMode(tasks[nextStep].recommendedMode);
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
    const nextTasks = generateMandarin4bL02Stage3Round(rng);
    setTasks(nextTasks);
    setStepIdx(0);
    setLabMode(nextTasks[0]?.recommendedMode ?? 'ventilation');
    setSeasonAngle('summer');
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
                歡迎進入「會呼吸的房子」剖面實驗室！點選左側開關自由觀察{' '}
                <strong className="text-teal-700">自然通風對流</strong> 與{' '}
                <strong className="text-sky-700">屋頂太陽能光電板＆船形控制臺</strong> 的運作畫面！
              </p>
              <p className="text-sm text-slate-600">
                仔細觀察剖面構造位置、氣流方向與四季陽光仰角，再從右方選出正確的設施功能推論！
              </p>
            </MissionCard>
          )}

          {showRule && (
            <RuleBanner
              stageTitle={stageMeta.title}
              ruleSummary={stageMeta.ruleSummary}
              badge={stageMeta.badge}
              hubLabel={unit.hubLabel}
              ruleHeading="綠建築導覽員的一句話祕訣"
              successTag="過關成功・解開呼吸秘密！"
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
              ? '剖面實驗驗證成功！點右側按鈕進行下一項設施檢核！'
              : selectedId
                ? '已選好實驗推論卡，按下右側「送出檢核」驗證！'
                : '可先切換左側剖面觀察模式，再從右方選出正確的功能推論！'}
          </div>

          <div className="flex items-center gap-3">
            {!solved ? (
              <button
                id="btn-md-4b-l02-s3-submit"
                data-testid="md-4b-l02-s3-submit"
                type="button"
                onClick={handleSubmit}
                className="touch-target pit-btn px-6 py-3 rounded-2xl bg-teal-700 hover:bg-teal-600 text-white text-base xl:text-lg font-black flex items-center gap-2 cursor-pointer"
              >
                <Check className="w-5 h-5" />
                <span>送出檢核</span>
              </button>
            ) : (
              <button
                id="btn-md-4b-l02-s3-next"
                data-testid="md-4b-l02-s3-next"
                type="button"
                onClick={handleNext}
                className="touch-target pit-btn px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white text-base xl:text-lg font-black flex items-center gap-2 cursor-pointer"
              >
                <span>{stepIdx === tasks.length - 1 ? '領取自然對流風塔章' : '下一題'}</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            )}
          </div>
        </>
      }
    >
      <div
        data-testid="md-4b-l02-s3-root"
        data-lab-mode={labMode}
        data-season-angle={seasonAngle}
        className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-3.5 xl:gap-5 items-stretch"
      >
        {/* 左側：互動綠建築剖面 SVG 實驗台 */}
        <section className="lg:col-span-5 bg-white rounded-3xl border-2 border-teal-300 shadow-sm p-3.5 xl:p-4 flex flex-col justify-between gap-2.5">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1.5 text-xs xl:text-sm font-black text-white bg-teal-700 px-3 py-1 rounded-full">
              {labMode === 'ventilation' ? <Wind className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
              <span>{task.badgeLabel}</span>
            </span>
            <span className="text-xs font-black text-teal-900 bg-teal-50 border border-teal-200 px-2.5 py-1 rounded-full">
              觀察焦點：{ZONE_NEUTRAL_NAMES[task.highlightZone]}
            </span>
          </div>

          <GreenBuildingCrossSectionSvg
            mode={labMode}
            seasonAngle={seasonAngle}
            highlightZone={task.highlightZone}
            solved={solved}
          />

          <div className="space-y-2">
            <div className="grid grid-cols-2 gap-2">
              <button
                id="btn-md-4b-l02-s3-mode-vent"
                data-testid="md-4b-l02-s3-mode-vent"
                type="button"
                onClick={() => setLabMode('ventilation')}
                className={`touch-target rounded-2xl border-2 px-3 py-2 text-xs xl:text-sm font-black flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                  labMode === 'ventilation'
                    ? 'bg-teal-700 text-white border-teal-800 shadow-[0_2px_0_#115e59]'
                    : 'bg-teal-50 text-teal-900 border-teal-200 hover:border-teal-400'
                }`}
              >
                <Wind className="w-4 h-4 shrink-0" />
                <span>自然通風對流</span>
              </button>
              <button
                id="btn-md-4b-l02-s3-mode-solar"
                data-testid="md-4b-l02-s3-mode-solar"
                type="button"
                onClick={() => setLabMode('solar')}
                className={`touch-target rounded-2xl border-2 px-3 py-2 text-xs xl:text-sm font-black flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                  labMode === 'solar'
                    ? 'bg-sky-700 text-white border-sky-800 shadow-[0_2px_0_#075985]'
                    : 'bg-sky-50 text-sky-900 border-sky-200 hover:border-sky-400'
                }`}
              >
                <Sun className="w-4 h-4 shrink-0" />
                <span>太陽能與控制臺</span>
              </button>
            </div>

            {labMode === 'solar' && (
              <div className="grid grid-cols-2 gap-2">
                <button
                  id="btn-md-4b-l02-s3-season-summer"
                  data-testid="md-4b-l02-s3-season-summer"
                  type="button"
                  onClick={() => setSeasonAngle('summer')}
                  className={`touch-target rounded-xl border px-3 py-1.5 text-xs font-black cursor-pointer transition-all ${
                    seasonAngle === 'summer'
                      ? 'bg-amber-500 text-slate-950 border-amber-600'
                      : 'bg-amber-50 text-amber-900 border-amber-200 hover:border-amber-400'
                  }`}
                >
                  夏季日照角度
                </button>
                <button
                  id="btn-md-4b-l02-s3-season-winter"
                  data-testid="md-4b-l02-s3-season-winter"
                  type="button"
                  onClick={() => setSeasonAngle('winter')}
                  className={`touch-target rounded-xl border px-3 py-1.5 text-xs font-black cursor-pointer transition-all ${
                    seasonAngle === 'winter'
                      ? 'bg-cyan-700 text-white border-cyan-800'
                      : 'bg-cyan-50 text-cyan-900 border-cyan-200 hover:border-cyan-400'
                  }`}
                >
                  冬季日照角度
                </button>
              </div>
            )}
          </div>
        </section>

        {/* 右側：觀察引導 ＋ 三選一設施功能檢核 */}
        <section className="lg:col-span-7 flex flex-col justify-between gap-3">
          <div className="bg-white rounded-3xl border-2 border-emerald-300 shadow-sm px-5 py-3 xl:py-3.5">
            <div className="text-xs font-black text-emerald-700 mb-1">實驗室觀察引導</div>
            <div className="rounded-2xl bg-emerald-50/75 border border-emerald-200 px-4 py-2.5 text-sm xl:text-base font-black text-slate-900 leading-relaxed">
              {task.contextNote}
            </div>
          </div>

          <div aria-label="綠建築構造功能選項" className="flex flex-col gap-2.5">
            {task.options.map((opt, idx) => {
              const isSelected = selectedId === opt.id;
              const isWrongMarked = wrongId === opt.id;
              const isCorrectShown = solved && opt.id === task.correctOptionId;

              return (
                <button
                  key={opt.id}
                  id={`btn-md-4b-l02-s3-opt-${idx}`}
                  data-testid={`md-4b-l02-s3-opt-${idx}`}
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
                          ? 'bg-teal-50 border-teal-700 shadow-[0_3px_0_#0f766e]'
                          : 'bg-white border-slate-300 hover:border-teal-500 shadow-[0_3px_0_#cbd5e1]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`w-8 h-8 rounded-xl text-sm font-black flex items-center justify-center shrink-0 ${
                        isCorrectShown
                          ? 'bg-emerald-600 text-white'
                          : isSelected
                            ? 'bg-teal-700 text-white'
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
                      再觀察
                    </span>
                  )}
                  {isCorrectShown && (
                    <span className="text-xs font-black text-emerald-900 bg-emerald-200 px-2.5 py-0.5 rounded-full shrink-0">
                      驗證成功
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
