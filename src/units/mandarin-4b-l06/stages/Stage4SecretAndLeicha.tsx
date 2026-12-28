import React, { useEffect, useId, useRef, useState } from 'react';
import { ArrowRight, Check, Coffee } from 'lucide-react';
import { MissionCard } from '../../../components/MissionCard';
import { RuleBanner } from '../../../components/RuleBanner';
import { StageLayout } from '../../../components/StageLayout';
import { useProgress } from '../../../storage/ProgressContext';
import type { StageProps } from '../../math-4a-unit09/stages/Stage1TankFiller';
import { MANDARIN_4B_L06_STAGES } from '../data/stages';
import {
  evaluateL06Stage4Answer,
  generateMandarin4bL06Stage4Round,
  type L06Stage4Task,
} from '../mandarin4bL06Engine';

type MortarViewMode = 'grooves' | 'grind' | 'brew';

const MORTAR_VIEW_CAPTIONS: Record<MortarViewMode, string> = {
  grooves: '細看客家陶缽外觀與內壁一圈圈立體紋路',
  grind: '觀察木製擂棒斜握旋轉、細細研磨的動作姿態',
  brew: '感受滾熱開水沖入陶缽、緩緩升起暖香茶煙',
};

/**
 * 互動客家擂茶陶缽 SVG（所有 <defs> ID 一律使用 useId()，零 <title> tooltip，作答前絕不破梗原料名稱）
 */
const HakkaLeichaMortarSvg: React.FC<{
  viewMode: MortarViewMode;
  solved: boolean;
}> = ({ viewMode, solved }) => {
  const uid = useId();
  const backdropId = `${uid}-backdrop`;
  const ceramicId = `${uid}-ceramic`;
  const cavityId = `${uid}-cavity`;
  const pestleId = `${uid}-pestle`;
  const teaSurfId = `${uid}-tea`;

  const isGrind = viewMode === 'grind';
  const isBrew = viewMode === 'brew' || solved;

  return (
    <svg
      data-testid="md-4b-l06-s4-mortar-svg"
      viewBox="0 0 420 235"
      preserveAspectRatio="xMidYMid meet"
      className="w-full h-[180px] xl:h-[222px] rounded-2xl border-2 border-teal-200 bg-amber-50"
      role="img"
      aria-label="客家擂茶陶缽與木製擂棒互動構造示意圖"
    >
      <defs>
        <linearGradient id={backdropId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fefce8" />
          <stop offset="65%" stopColor="#fef3c7" />
          <stop offset="100%" stopColor="#e7e5e4" />
        </linearGradient>
        <linearGradient id={ceramicId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#b45309" />
          <stop offset="55%" stopColor="#92400e" />
          <stop offset="100%" stopColor="#78350f" />
        </linearGradient>
        <radialGradient id={cavityId} cx="50%" cy="45%" r="55%">
          <stop offset="0%" stopColor="#fde68a" />
          <stop offset="60%" stopColor="#d97706" />
          <stop offset="100%" stopColor="#92400e" />
        </radialGradient>
        <linearGradient id={pestleId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fcd34d" />
          <stop offset="55%" stopColor="#d97706" />
          <stop offset="100%" stopColor="#78350f" />
        </linearGradient>
        <radialGradient id={teaSurfId} cx="45%" cy="40%" r="60%">
          <stop offset="0%" stopColor="#bef264" />
          <stop offset="65%" stopColor="#4d7c0f" />
          <stop offset="100%" stopColor="#365314" />
        </radialGradient>
      </defs>

      {/* 木涼亭石桌背景與飄落小桐花 */}
      <rect x="0" y="0" width="420" height="235" fill={`url(#${backdropId})`} />
      <rect x="0" y="168" width="420" height="67" fill="#d6d3d1" />
      <line x1="0" y1="168" x2="420" y2="168" stroke="#a8a29e" strokeWidth="2" />

      {/* 桌角兩朵飄落雪白油桐花裝飾 */}
      <g transform="translate(54, 198)">
        <circle cx="0" cy="-6" r="4.5" fill="#ffffff" />
        <circle cx="5.7" cy="-1.8" r="4.5" fill="#ffffff" />
        <circle cx="3.5" cy="4.8" r="4.5" fill="#ffffff" />
        <circle cx="-3.5" cy="4.8" r="4.5" fill="#ffffff" />
        <circle cx="-5.7" cy="-1.8" r="4.5" fill="#ffffff" />
        <circle cx="0" cy="0" r="2.2" fill="#facc15" />
      </g>
      <g transform="translate(364, 202)">
        <circle cx="0" cy="-5" r="3.8" fill="#ffffff" />
        <circle cx="4.8" cy="-1.5" r="3.8" fill="#ffffff" />
        <circle cx="3" cy="4" r="3.8" fill="#ffffff" />
        <circle cx="-3" cy="4" r="3.8" fill="#ffffff" />
        <circle cx="-4.8" cy="-1.5" r="3.8" fill="#ffffff" />
        <circle cx="0" cy="0" r="1.8" fill="#fb7185" />
      </g>

      {/* 陶缽底座陰影 */}
      <ellipse cx="210" cy="202" rx="108" ry="15" fill="#78716c" opacity="0.28" />

      {/* 客家擂茶陶缽本體 */}
      <path
        d="M98 114 H322 C316 172 276 202 210 202 C144 202 104 172 98 114 Z"
        fill={`url(#${ceramicId})`}
        stroke="#451a03"
        strokeWidth="3"
      />
      {/* 陶缽口緣與內腔 */}
      <ellipse cx="210" cy="114" rx="112" ry="34" fill="#78350f" stroke="#451a03" strokeWidth="3" />
      <ellipse cx="210" cy="116" rx="100" ry="27" fill={`url(#${cavityId})`} />

      {/* 陶缽內壁細密刻紋（grooves 模式加強立體對比） */}
      <g
        stroke={viewMode === 'grooves' ? '#451a03' : '#78350f'}
        strokeWidth={viewMode === 'grooves' ? '2.2' : '1.4'}
        fill="none"
        opacity={isBrew ? 0.35 : 0.85}
      >
        <ellipse cx="210" cy="117" rx="88" ry="22" strokeDasharray="7 4" />
        <ellipse cx="210" cy="118" rx="72" ry="17" strokeDasharray="6 4" />
        <ellipse cx="210" cy="119" rx="54" ry="12" strokeDasharray="5 4" />
        <line x1="132" y1="106" x2="152" y2="128" />
        <line x1="166" y1="96" x2="178" y2="134" />
        <line x1="210" y1="92" x2="210" y2="138" />
        <line x1="254" y1="96" x2="242" y2="134" />
        <line x1="288" y1="106" x2="268" y2="128" />
      </g>

      {/* 研磨模式：缽底純視覺乾料點綴＋旋轉軌跡箭頭（絕不寫文字破梗） */}
      {isGrind && (
        <g>
          {/* 綠、褐、深棕三色自然顆粒視覺 */}
          <ellipse cx="188" cy="122" rx="9" ry="5" fill="#15803d" transform="rotate(-14 188 122)" />
          <ellipse cx="204" cy="126" rx="8" ry="4.5" fill="#166534" transform="rotate(18 204 126)" />
          <ellipse cx="228" cy="123" rx="7.5" ry="5" fill="#f59e0b" stroke="#92400e" strokeWidth="1" />
          <ellipse cx="242" cy="118" rx="6.5" ry="4.5" fill="#fbbf24" stroke="#92400e" strokeWidth="1" />
          <circle cx="198" cy="117" r="2.2" fill="#292524" />
          <circle cx="214" cy="118" r="2.1" fill="#292524" />
          <circle cx="220" cy="128" r="2.2" fill="#292524" />
          <circle cx="176" cy="119" r="2.1" fill="#292524" />
          <circle cx="236" cy="128" r="2.1" fill="#292524" />
          {/* 柔和順時針研磨方向弧線 */}
          <path
            d="M158 110 A56 16 0 0 1 258 106"
            fill="none"
            stroke="#0f766e"
            strokeWidth="2.4"
            strokeDasharray="5 4"
          />
          <polygon points="262,108 252,102 254,112" fill="#0f766e" />
        </g>
      )}

      {/* 沖泡模式／解題成功：溫潤青綠擂茶湯面與嫋嫋熱氣 */}
      {isBrew && (
        <g>
          <ellipse cx="210" cy="120" rx="88" ry="21" fill={`url(#${teaSurfId})`} opacity="0.94" />
          <ellipse cx="184" cy="115" rx="22" ry="5" fill="#ecfccb" opacity="0.45" />
          {/* 嫋嫋上升熱茶煙 */}
          <path
            d="M168 92 Q158 72 170 54 Q180 38 168 24"
            fill="none"
            stroke="#0f766e"
            strokeWidth="2.6"
            strokeLinecap="round"
            opacity="0.65"
          />
          <path
            d="M210 86 Q222 64 208 46 Q198 30 212 16"
            fill="none"
            stroke="#0f766e"
            strokeWidth="3"
            strokeLinecap="round"
            opacity="0.72"
          />
          <path
            d="M250 92 Q262 72 248 54 Q238 40 250 26"
            fill="none"
            stroke="#0f766e"
            strokeWidth="2.4"
            strokeLinecap="round"
            opacity="0.6"
          />
        </g>
      )}

      {/* 木製擂棒（grooves 模式斜放桌旁，grind／brew 模式斜插缽內） */}
      {viewMode === 'grooves' ? (
        <g transform="translate(274, 42) rotate(28)">
          <rect x="0" y="0" width="18" height="118" rx="9" fill={`url(#${pestleId})`} stroke="#78350f" strokeWidth="2.2" />
          <line x1="6" y1="18" x2="6" y2="96" stroke="#fef3c7" strokeWidth="1.5" opacity="0.55" />
        </g>
      ) : (
        <g transform="translate(226, 26) rotate(24)">
          <rect x="0" y="0" width="19" height="118" rx="9.5" fill={`url(#${pestleId})`} stroke="#78350f" strokeWidth="2.2" />
          <line x1="6" y1="18" x2="6" y2="96" stroke="#fef3c7" strokeWidth="1.5" opacity="0.55" />
        </g>
      )}

      {/* 陶缽外壁手工裝飾波紋 */}
      <path
        d="M114 142 Q146 154 178 144 T242 144 T306 142"
        fill="none"
        stroke="#fde68a"
        strokeWidth="2"
        opacity="0.6"
      />
    </svg>
  );
};

/**
 * 第 4 關｜阿公的祕密與客家擂茶解碼
 * - 互動客家擂茶陶缽 SVG（<defs> ID 使用 useId()，可互動切換刻紋／研磨／沖泡觀察，作答前零破梗）
 * - 每輪 3 題：懸念解碼 1 ＋ 客家擂茶解碼 1 ＋ 人物性格課文舉證 1
 */
export const Stage4SecretAndLeicha: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng: rngProp,
}) => {
  const stageMeta = MANDARIN_4B_L06_STAGES[3];
  const { markStageEnter, markMistake, markComplete } = useProgress();
  const rng = rngProp ?? Math.random;

  const [tasks, setTasks] = useState<L06Stage4Task[]>(() =>
    generateMandarin4bL06Stage4Round(rng)
  );
  const [stepIdx, setStepIdx] = useState(0);
  const [mortarView, setMortarView] = useState<MortarViewMode>('grooves');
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
    const res = evaluateL06Stage4Answer(task, selectedId);
    if (res.passed) {
      setWrongId(null);
      setSolved(true);
      setMortarView('brew');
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
      setMortarView('grooves');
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
    setTasks(generateMandarin4bL06Stage4Round(rng));
    setStepIdx(0);
    setMortarView('grooves');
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
                歡迎坐進桐花山坡的木涼亭！左方擺著阿公珍藏的{' '}
                <strong className="text-teal-700">互動客家擂茶陶缽</strong>，你可以點選觀察陶缽刻紋、研磨與沖泡，
                再一起解開 <strong className="text-violet-700">「時候未到」的故事懸念</strong>、
                <strong className="text-amber-700">客家擂茶智慧</strong>，並舉出課文證據推論{' '}
                <strong className="text-indigo-700">阿公的溫暖性格</strong>！
              </p>
              <p className="text-sm text-slate-600">
                有理有據找文本線索，選好解碼卡片後按下「送出解碼」沖出茶香！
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
              ? '茶香四溢解碼成功！點右側按鈕前往下一關卡任務！'
              : selectedId
                ? '已選好解碼卡片，按下右側「送出解碼」核對！'
                : '可先點選左側陶缽按鈕互動觀察，再從右側選出正確解碼卡片！'}
          </div>

          <div className="flex items-center gap-3">
            {!solved ? (
              <button
                id="btn-md-4b-l06-s4-submit"
                data-testid="md-4b-l06-s4-submit"
                type="button"
                onClick={handleSubmit}
                className="touch-target pit-btn px-6 py-3 rounded-2xl bg-teal-700 hover:bg-teal-600 text-white text-base xl:text-lg font-black flex items-center gap-2 cursor-pointer"
              >
                <Check className="w-5 h-5" />
                <span>送出解碼</span>
              </button>
            ) : (
              <button
                id="btn-md-4b-l06-s4-next"
                data-testid="md-4b-l06-s4-next"
                type="button"
                onClick={handleNext}
                className="touch-target pit-btn px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white text-base xl:text-lg font-black flex items-center gap-2 cursor-pointer"
              >
                <span>{stepIdx === tasks.length - 1 ? '領取客家擂茶解碼章' : '下一題'}</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            )}
          </div>
        </>
      }
    >
      <div
        data-testid="md-4b-l06-s4-root"
        data-task-kind={task.kind}
        data-mortar-view={mortarView}
        className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-3.5 xl:gap-5 items-stretch"
      >
        {/* 左側：互動客家擂茶陶缽探索區（作答前零破梗） */}
        <section className="lg:col-span-5 bg-white rounded-3xl border-2 border-teal-300 shadow-sm p-4 xl:p-5 flex flex-col justify-between gap-2.5">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1.5 text-xs xl:text-sm font-black text-white bg-teal-700 px-3 py-1 rounded-full">
              <Coffee className="w-3.5 h-3.5" />
              <span>互動客家擂茶缽</span>
            </span>
            <span className="text-xs font-black text-teal-900 bg-teal-50 border border-teal-200 px-2.5 py-1 rounded-full">
              {task.badgeLabel}
            </span>
          </div>

          <HakkaLeichaMortarSvg viewMode={mortarView} solved={solved} />

          <div className="text-xs font-bold text-slate-600 bg-amber-50/90 border border-amber-200 rounded-xl px-3 py-1.5 text-center">
            {MORTAR_VIEW_CAPTIONS[mortarView]}
          </div>

          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { id: 'grooves', label: '觀察刻紋' },
                { id: 'grind', label: '木棒研磨' },
                { id: 'brew', label: '熱水沖泡' },
              ] as const
            ).map((btn) => (
              <button
                key={btn.id}
                id={`btn-md-4b-l06-s4-view-${btn.id}`}
                data-testid={`md-4b-l06-s4-view-${btn.id}`}
                type="button"
                onClick={() => setMortarView(btn.id)}
                className={`touch-target rounded-2xl border-2 px-2 py-2 text-xs xl:text-sm font-black cursor-pointer transition-all ${
                  mortarView === btn.id
                    ? 'bg-teal-700 text-white border-teal-800 shadow-[0_2px_0_#115e59]'
                    : 'bg-teal-50 text-teal-900 border-teal-200 hover:border-teal-400'
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>
        </section>

        {/* 右側：故事線索看板 ＋ 三選一解碼卡 */}
        <section className="lg:col-span-7 flex flex-col justify-between gap-3">
          <div className="bg-white rounded-3xl border-2 border-violet-300 shadow-sm px-5 py-3 xl:py-4">
            <div className="text-xs font-black text-violet-700 mb-1">{task.contextTitle}</div>
            <div className="rounded-2xl bg-violet-50/80 border border-violet-200 px-4 py-2.5 text-sm xl:text-lg font-black text-slate-900 leading-relaxed">
              {task.contextText}
            </div>
          </div>

          <div aria-label="懸念、擂茶與人物推論選項" className="flex flex-col gap-2.5">
            {task.options.map((opt, idx) => {
              const isSelected = selectedId === opt.id;
              const isWrongMarked = wrongId === opt.id;
              const isCorrectShown = solved && opt.id === task.correctOptionId;

              return (
                <button
                  key={opt.id}
                  id={`btn-md-4b-l06-s4-opt-${idx}`}
                  data-testid={`md-4b-l06-s4-opt-${idx}`}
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
                      再核對
                    </span>
                  )}
                  {isCorrectShown && (
                    <span className="text-xs font-black text-emerald-900 bg-emerald-200 px-2.5 py-0.5 rounded-full shrink-0">
                      解碼成功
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
