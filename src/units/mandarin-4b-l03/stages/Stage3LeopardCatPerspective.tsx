import React, { useEffect, useId, useRef, useState } from 'react';
import { ArrowRight, Check, Eye } from 'lucide-react';
import { MissionCard } from '../../../components/MissionCard';
import { RuleBanner } from '../../../components/RuleBanner';
import { StageLayout } from '../../../components/StageLayout';
import { useProgress } from '../../../storage/ProgressContext';
import type { StageProps } from '../../math-4a-unit09/stages/Stage1TankFiller';
import { MANDARIN_4B_L03_STAGES } from '../data/stages';
import {
  evaluateL03Stage3Answer,
  generateMandarin4bL03Stage3Round,
  type L03InspectZoneId,
  type L03Stage3Task,
} from '../mandarin4bL03Engine';

/** 中性觀察區按鈕名稱（作答前不提前揭曉「白紋／白斑」等正解文字） */
const INSPECT_ZONES: readonly { id: L03InspectZoneId; label: string }[] = [
  { id: 'forehead', label: '觀察眼部周邊' },
  { id: 'ears', label: '觀察雙耳背面' },
  { id: 'coat', label: '觀察毛色尾紋' },
  { id: 'habitat', label: '觀察周遭棲地' },
];

/**
 * 台灣石虎＆淺山棲地互動觀察 SVG（使用 useId() 隔離 defs，零 <title> tooltip，作答前不放答案文字標籤）
 */
const LeopardCatFieldSvg: React.FC<{
  activeZone: L03InspectZoneId;
  solved: boolean;
}> = ({ activeZone, solved }) => {
  const uid = useId().replace(/:/g, '');
  const skyGradId = `l03-sky-${uid}`;
  const hillGradId = `l03-hill-${uid}`;

  const ringByZone: Record<L03InspectZoneId, { cx: number; cy: number; r: number }> = {
    forehead: { cx: 158, cy: 112, r: 28 },
    ears: { cx: 158, cy: 84, r: 36 },
    coat: { cx: 244, cy: 152, r: 46 },
    habitat: { cx: 342, cy: 114, r: 52 },
  };
  const ring = ringByZone[activeZone];

  return (
    <svg
      data-testid="md-4b-l03-s3-svg"
      data-active-zone={activeZone}
      viewBox="0 0 420 225"
      preserveAspectRatio="xMidYMid slice"
      className="w-full h-[178px] xl:h-[215px] rounded-2xl border-2 border-amber-200 bg-amber-950"
      role="img"
      aria-label="台灣石虎外觀與淺山丘陵棲地互動觀察圖"
    >
      <defs>
        <linearGradient id={skyGradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#431407" />
          <stop offset="55%" stopColor="#9A3412" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
        <linearGradient id={hillGradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#166534" />
          <stop offset="100%" stopColor="#14532D" />
        </linearGradient>
      </defs>

      {/* 暮色橘黃天空與夕陽 */}
      <rect x="0" y="0" width="420" height="225" fill={`url(#${skyGradId})`} />
      <circle cx="354" cy="54" r="24" fill="#FDE68A" opacity="0.82" />
      <circle cx="354" cy="54" r="34" fill="#FDE047" opacity="0.22" />

      {/* 起起伏伏的淺山丘陵與竹林樹洞 */}
      <path d="M0 154 Q85 110 185 142 T360 124 L420 138 L420 225 L0 225 Z" fill="#15803D" opacity="0.72" />
      <path d="M0 172 Q125 144 255 168 T420 154 L420 225 L0 225 Z" fill={`url(#${hillGradId})`} />

      {/* 右側竹林與老樹洞棲地 */}
      <g transform="translate(310, 74)">
        <path d="M22 92 C18 52 26 24 44 10 C64 20 72 52 68 92 Z" fill="#78350F" stroke="#451A03" strokeWidth="2" />
        <ellipse cx="45" cy="64" rx="13" ry="18" fill="#292524" />
        <line x1="8" y1="90" x2="4" y2="16" stroke="#4ADE80" strokeWidth="3.5" strokeLinecap="round" />
        <line x1="82" y1="90" x2="88" y2="20" stroke="#86EFAC" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M4 34 Q-8 28 -10 38" stroke="#86EFAC" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        <path d="M86 40 Q98 32 102 44" stroke="#4ADE80" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      </g>

      {/* 台灣石虎全身主體 */}
      <g>
        {/* 黃黑相間粗尾巴 */}
        <path
          d="M254 156 Q292 146 304 166 Q314 184 286 188"
          fill="none"
          stroke="#D97706"
          strokeWidth="14"
          strokeLinecap="round"
        />
        <path
          d="M266 154 L270 162 M282 153 L285 162 M296 161 L294 170 M299 175 L292 182"
          stroke="#292524"
          strokeWidth="4"
          strokeLinecap="round"
        />

        {/* 四肢與身體 */}
        <ellipse cx="212" cy="156" rx="52" ry="26" fill="#EAB308" stroke="#78350F" strokeWidth="2" />
        <rect x="176" y="168" width="13" height="28" rx="6" fill="#CA8A04" stroke="#78350F" strokeWidth="1.8" />
        <rect x="234" y="168" width="14" height="28" rx="6" fill="#CA8A04" stroke="#78350F" strokeWidth="1.8" />

        {/* 體側錢幣狀深褐色斑點 */}
        <circle cx="195" cy="152" r="5" fill="#78350F" />
        <circle cx="212" cy="146" r="5.5" fill="#451A03" />
        <circle cx="228" cy="154" r="5" fill="#78350F" />
        <circle cx="206" cy="162" r="4.5" fill="#78350F" />
        <circle cx="242" cy="148" r="4.5" fill="#451A03" />

        {/* 圓圓雙耳（黑底＋明顯白色塊斑） */}
        <circle cx="136" cy="86" r="13" fill="#1C1917" stroke="#FEF3C7" strokeWidth="1.4" />
        <circle cx="180" cy="86" r="13" fill="#1C1917" stroke="#FEF3C7" strokeWidth="1.4" />
        <ellipse cx="134" cy="85" rx="5.5" ry="4.5" fill="#FFFFFF" />
        <ellipse cx="182" cy="85" rx="5.5" ry="4.5" fill="#FFFFFF" />

        {/* 石虎頭部 */}
        <ellipse cx="158" cy="114" rx="30" ry="25" fill="#F59E0B" stroke="#78350F" strokeWidth="2" />
        {/* 眼間延伸到額頭的兩條清晰白色條紋 */}
        <path d="M153 93 L151 112" stroke="#FFFFFF" strokeWidth="3.6" strokeLinecap="round" />
        <path d="M163 93 L165 112" stroke="#FFFFFF" strokeWidth="3.6" strokeLinecap="round" />
        {/* 額頭深褐陪襯細紋 */}
        <path d="M147 96 L145 106 M169 96 L171 106" stroke="#451A03" strokeWidth="2.2" strokeLinecap="round" />

        {/* 雙眼、粉棕鼻與微笑嘴線 */}
        <circle cx="144" cy="112" r="4.2" fill="#1C1917" />
        <circle cx="145.3" cy="110.7" r="1.4" fill="#FFFFFF" />
        <circle cx="172" cy="112" r="4.2" fill="#1C1917" />
        <circle cx="173.3" cy="110.7" r="1.4" fill="#FFFFFF" />
        <polygon points="158,120 153.5,125 162.5,125" fill="#78350F" />
        <path d="M152 128 Q158 132 164 128" fill="none" stroke="#451A03" strokeWidth="2" strokeLinecap="round" />
        {/* 細鬚 */}
        <path d="M134 122 L120 120 M134 126 L122 128 M182 122 L196 120 M182 126 L194 128" stroke="#FEF3C7" strokeWidth="1.4" strokeLinecap="round" />
      </g>

      {/* 點點螢火蟲 */}
      <circle cx="52" cy="82" r="3" fill="#FEF08A" opacity="0.88" />
      <circle cx="84" cy="64" r="2.2" fill="#FDE047" opacity="0.78" />
      <circle cx="268" cy="72" r="2.8" fill="#FEF08A" opacity="0.85" />

      {/* 互動放大觀察焦點環（純幾何光環，不含答案劇透文字） */}
      <circle
        cx={ring.cx}
        cy={ring.cy}
        r={ring.r}
        fill={solved ? '#34D399' : '#FDE047'}
        fillOpacity={solved ? '0.18' : '0.14'}
        stroke={solved ? '#6EE7B7' : '#FEF08A'}
        strokeWidth="3"
        strokeDasharray="6 5"
      />
    </svg>
  );
};

/**
 * 第 3 關｜第一人稱視角＆石虎特徵辨識台
 * - 互動 SVG 讓學生自由切換 4 個中性觀察區域（眼部周邊／雙耳背面／毛色尾紋／周遭棲地）
 * - 每輪 3 題：2 題石虎特徵辨識 ＋ 1 題第一人稱視角同理心品味
 */
export const Stage3LeopardCatPerspective: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng: rngProp,
}) => {
  const stageMeta = MANDARIN_4B_L03_STAGES[2];
  const { markStageEnter, markMistake, markComplete } = useProgress();
  const rng = rngProp ?? Math.random;

  const [tasks, setTasks] = useState<L03Stage3Task[]>(() => generateMandarin4bL03Stage3Round(rng));
  const [stepIdx, setStepIdx] = useState(0);
  const [activeZone, setActiveZone] = useState<L03InspectZoneId>('forehead');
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
    const res = evaluateL03Stage3Answer(task, selectedId);
    if (res.passed) {
      setWrongId(null);
      setSolved(true);
      setActiveZone(task.suggestedZone);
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
    setTasks(generateMandarin4bL03Stage3Round(rng));
    setStepIdx(0);
    setActiveZone('forehead');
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
                打開淺山觀察鏡！你可以點選左方四個觀察部位細看{' '}
                <strong className="text-amber-700">台灣石虎的外觀與淺山棲地</strong>，
                再一起體會作者用 <strong className="text-orange-700">石虎第一人稱「我」</strong>{' '}
                寫作帶來的同理心力量！
              </p>
              <p className="text-sm text-slate-600">
                仔細觀察特徵並閱讀右方短文，選出最準確的答案後按下「送出辨識」！
              </p>
            </MissionCard>
          )}

          {showRule && (
            <RuleBanner
              stageTitle={stageMeta.title}
              ruleSummary={stageMeta.ruleSummary}
              badge={stageMeta.badge}
              hubLabel={unit.hubLabel}
              ruleHeading="淺山保育員的一句話收穫"
              successTag="過關成功・守護淺山石虎！"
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
              ? '特徵與視角掌握滿分！點右側按鈕繼續前進！'
              : '可點選左側 4 個觀察區域聚焦檢視，再選出右方最正確的結論！'}
          </div>

          <div className="flex items-center gap-3">
            {!solved ? (
              <button
                id="btn-md-4b-l03-s3-submit"
                data-testid="md-4b-l03-s3-submit"
                type="button"
                onClick={handleSubmit}
                className="touch-target pit-btn px-6 py-3 rounded-2xl bg-amber-700 hover:bg-amber-600 text-white text-base xl:text-lg font-black flex items-center gap-2 cursor-pointer"
              >
                <Check className="w-5 h-5" />
                <span>送出辨識</span>
              </button>
            ) : (
              <button
                id="btn-md-4b-l03-s3-next"
                data-testid="md-4b-l03-s3-next"
                type="button"
                onClick={handleNext}
                className="touch-target pit-btn px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white text-base xl:text-lg font-black flex items-center gap-2 cursor-pointer"
              >
                <span>{stepIdx === tasks.length - 1 ? '領取淺山白紋觀察章' : '下一題'}</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            )}
          </div>
        </>
      }
    >
      <div
        data-testid="md-4b-l03-s3-root"
        data-inspect-zone={activeZone}
        className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-stretch"
      >
        {/* 左欄：石虎互動觀察台 */}
        <section className="lg:col-span-5 bg-white rounded-3xl border-2 border-amber-300 shadow-sm p-3.5 flex flex-col justify-between gap-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-black text-white bg-amber-700 px-3 py-1 rounded-full">
              <Eye className="w-3.5 h-3.5" />
              <span>淺山石虎觀察台</span>
            </span>
            <span className="text-xs font-bold text-slate-500">點選按鈕切換焦點</span>
          </div>

          <LeopardCatFieldSvg activeZone={activeZone} solved={solved} />

          <div className="grid grid-cols-2 gap-2">
            {INSPECT_ZONES.map((z) => {
              const active = activeZone === z.id;
              return (
                <button
                  key={z.id}
                  id={`btn-md-4b-l03-s3-zone-${z.id}`}
                  data-testid={`md-4b-l03-s3-zone-${z.id}`}
                  type="button"
                  onClick={() => setActiveZone(z.id)}
                  className={`touch-target rounded-xl border-2 px-3 py-2 text-xs xl:text-sm font-black cursor-pointer transition-all ${
                    active
                      ? 'bg-amber-700 text-white border-amber-800 shadow-[0_2px_0_#78350f]'
                      : 'bg-amber-50/70 text-amber-950 border-amber-200 hover:border-amber-500'
                  }`}
                >
                  {z.label}
                </button>
              );
            })}
          </div>
        </section>

        {/* 右欄：課文片段與三選一結論 */}
        <section className="lg:col-span-7 flex flex-col justify-between gap-2.5">
          <div className="bg-white rounded-3xl border-2 border-amber-200 shadow-sm px-5 py-3.5 space-y-2">
            <span className="inline-block text-xs font-black text-amber-900 bg-amber-100 px-3 py-0.5 rounded-full">
              {task.badgeLabel}
            </span>
            <p className="text-sm xl:text-base font-black text-slate-900 leading-relaxed">
              {task.excerpt}
            </p>
          </div>

          <div className="flex flex-col gap-2">
            {task.options.map((opt, idx) => {
              const isSelected = selectedId === opt.id;
              const isWrongMarked = wrongId === opt.id;
              const isCorrectShown = solved && opt.id === task.correctOptionId;

              return (
                <button
                  key={opt.id}
                  id={`btn-md-4b-l03-s3-opt-${idx}`}
                  data-testid={`md-4b-l03-s3-opt-${idx}`}
                  data-option-id={opt.id}
                  type="button"
                  disabled={solved}
                  onClick={() => handleSelect(opt.id)}
                  className={`touch-target pit-btn rounded-2xl border-2 px-4 py-2.5 flex items-center justify-between gap-3 text-left cursor-pointer transition-all ${
                    isCorrectShown
                      ? 'bg-emerald-50 border-emerald-600 shadow-[0_3px_0_#059669]'
                      : isWrongMarked
                        ? 'bg-amber-50 border-amber-500 shadow-[0_3px_0_#d97706]'
                        : isSelected
                          ? 'bg-amber-50 border-amber-700 shadow-[0_3px_0_#b45309]'
                          : 'bg-white border-slate-300 hover:border-amber-500 shadow-[0_3px_0_#cbd5e1]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`w-8 h-8 rounded-xl text-sm font-black flex items-center justify-center shrink-0 ${
                        isCorrectShown
                          ? 'bg-emerald-600 text-white'
                          : isSelected
                            ? 'bg-amber-700 text-white'
                            : 'bg-slate-900 text-white'
                      }`}
                    >
                      {idx + 1}
                    </span>
                    <div className="min-w-0">
                      <div className="text-sm xl:text-base font-black text-slate-950 leading-snug">
                        {opt.label}
                      </div>
                      <div className="text-xs font-bold text-slate-600">{opt.detail}</div>
                    </div>
                  </div>
                  {isWrongMarked && (
                    <span className="text-xs font-black text-amber-900 bg-amber-200 px-2 py-0.5 rounded-full shrink-0">
                      再細看
                    </span>
                  )}
                  {isCorrectShown && (
                    <span className="text-xs font-black text-emerald-900 bg-emerald-200 px-2 py-0.5 rounded-full shrink-0">
                      觀察滿分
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
