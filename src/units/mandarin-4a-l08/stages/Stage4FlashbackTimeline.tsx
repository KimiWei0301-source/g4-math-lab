import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, Clock, History, Sparkles } from 'lucide-react';
import { MissionCard } from '../../../components/MissionCard';
import { RuleBanner } from '../../../components/RuleBanner';
import { StageLayout } from '../../../components/StageLayout';
import { useProgress } from '../../../storage/ProgressContext';
import type { StageProps } from '../../math-4a-unit09/stages/Stage1TankFiller';
import { MANDARIN_L08_STAGES } from '../data/stages';
import {
  evaluateL08Stage4Classify,
  evaluateL08Stage4Effect,
  evaluateL08Stage4Timeline,
  generateL08Stage4Round,
  STAGE4_METHOD_OPTIONS,
  type L08Stage4Round,
} from '../mandarinL08Engine';

const UPPER_NODE_X = [195, 385, 575, 760] as const;

/**
 * 第 4 關｜倒敘法 vs. 順敘法時光機（3 步單屏互動）
 * - 任務 1：互動 SVG 雙軌時光軸（上軌真實時間順序 vs. 下軌課文寫作順序），點選被搬到第一段開頭的倒敘情節
 * - 任務 2：生活作文開頭快篩（判斷「順敘法」或「倒敘法」）
 * - 任務 3：倒敘法寫作好處與懸念作用推理
 * - 嚴格零 SVG <title> tooltip、零紅叉、零中文 TTS
 */
export const Stage4FlashbackTimeline: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng: rngProp,
}) => {
  const stageMeta = MANDARIN_L08_STAGES[3];
  const { markStageEnter, markMistake, markComplete } = useProgress();
  const rng = rngProp ?? Math.random;

  const [round, setRound] = useState<L08Stage4Round>(() => generateL08Stage4Round(rng));
  const seenSignaturesRef = useRef<Set<string>>(new Set([round.signature]));

  const [stepIdx, setStepIdx] = useState<0 | 1 | 2>(0);
  const [showMission, setShowMission] = useState(true);
  const [showRule, setShowRule] = useState(false);

  // Step 0: 雙軌時光軸找倒敘開頭
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [wrongNodeId, setWrongNodeId] = useState<string | null>(null);

  // Step 1: 順敘法 vs. 倒敘法快篩
  const [selectedMethod, setSelectedMethod] = useState<'chronological' | 'flashback' | null>(null);
  const [wrongMethod, setWrongMethod] = useState<'chronological' | 'flashback' | null>(null);

  // Step 2: 倒敘法作用推理
  const [selectedEffectId, setSelectedEffectId] = useState<string | null>(null);
  const [wrongEffectId, setWrongEffectId] = useState<string | null>(null);

  const [solved, setSolved] = useState(false);
  const [feedback, setFeedback] = useState<React.ReactNode | null>(null);
  const [feedbackTone, setFeedbackTone] = useState<'info' | 'hint' | 'success'>('info');

  const enteredRef = useRef(false);
  useEffect(() => {
    if (!enteredRef.current) {
      enteredRef.current = true;
      markStageEnter(unit.id, stageMeta.id);
    }
  }, [markStageEnter, stageMeta.id, unit.id]);

  const resetStepState = () => {
    setSelectedNodeId(null);
    setWrongNodeId(null);
    setSelectedMethod(null);
    setWrongMethod(null);
    setSelectedEffectId(null);
    setWrongEffectId(null);
    setSolved(false);
    setFeedback(null);
    setFeedbackTone('info');
  };

  const handleSubmit = () => {
    if (solved) return;

    if (stepIdx === 0) {
      const ev = evaluateL08Stage4Timeline(round.timelineTask, selectedNodeId);
      if (ev.passed) {
        setWrongNodeId(null);
        setSolved(true);
        setFeedback(ev.feedback);
        setFeedbackTone('success');
      } else {
        if (ev.reasonKey === 'wrong_node' && selectedNodeId) {
          setWrongNodeId(selectedNodeId);
          markMistake(unit.id, stageMeta.id, `md_l08_s4_tl_${round.timelineTask.id}_${selectedNodeId}`);
        }
        setFeedback(ev.feedback);
        setFeedbackTone('hint');
      }
      return;
    }

    if (stepIdx === 1) {
      const ev = evaluateL08Stage4Classify(round.classifyTask, selectedMethod);
      if (ev.passed) {
        setWrongMethod(null);
        setSolved(true);
        setFeedback(ev.feedback);
        setFeedbackTone('success');
      } else {
        if (ev.reasonKey === 'wrong_method' && selectedMethod) {
          setWrongMethod(selectedMethod);
          markMistake(unit.id, stageMeta.id, `md_l08_s4_cls_${round.classifyTask.id}`);
        }
        setFeedback(ev.feedback);
        setFeedbackTone('hint');
      }
      return;
    }

    const ev = evaluateL08Stage4Effect(round.effectTask, selectedEffectId);
    if (ev.passed) {
      setWrongEffectId(null);
      setSolved(true);
      setFeedback(ev.feedback);
      setFeedbackTone('success');
    } else {
      if (ev.reasonKey === 'wrong_option' && selectedEffectId) {
        setWrongEffectId(selectedEffectId);
        markMistake(unit.id, stageMeta.id, `md_l08_s4_eff_${round.effectTask.id}`);
      }
      setFeedback(ev.feedback);
      setFeedbackTone('hint');
    }
  };

  const handleNext = () => {
    if (stepIdx < 2) {
      setStepIdx((prev) => (prev + 1) as 0 | 1 | 2);
      resetStepState();
      setShowMission(true);
    } else {
      markComplete(unit.id, stageMeta.id);
      setShowRule(true);
    }
  };

  const handleReplayNewRound = () => {
    const fresh = generateL08Stage4Round(rng, seenSignaturesRef.current);
    seenSignaturesRef.current.add(fresh.signature);
    setRound(fresh);
    setStepIdx(0);
    resetStepState();
    setShowRule(false);
    setShowMission(false);
    markStageEnter(unit.id, stageMeta.id);
  };

  const stepChips = ['1. 找回倒敘開頭', '2. 順敘／倒敘快篩', '3. 倒敘好處推理'] as const;
  const compactPrompt =
    stepIdx === 0
      ? round.timelineTask.prompt
      : stepIdx === 1
        ? '讀讀這篇作文的開頭，判斷作者使用的是「順敘法」還是「倒敘法」？'
        : round.effectTask.prompt;

  const missionTitle =
    stepIdx === 0
      ? `雙軌時光軸：${round.timelineTask.storyName}`
      : stepIdx === 1
        ? `作文開頭快篩：${round.classifyTask.essayTitle}`
        : '寫作策略解密：為什麼要用倒敘法？';

  const selectedChronoIndex = selectedNodeId
    ? round.timelineTask.chronologicalNodes.findIndex((n) => n.id === selectedNodeId)
    : -1;
  const selectedChronoNode =
    selectedChronoIndex >= 0 ? round.timelineTask.chronologicalNodes[selectedChronoIndex] : null;

  return (
    <StageLayout
      unit={unit}
      stageNumber={stageMeta.stageNumber}
      stageTitle={stageMeta.title}
      stepIndex={stepIdx}
      totalSteps={3}
      compactPrompt={compactPrompt}
      feedbackMessage={feedback}
      feedbackTone={feedbackTone}
      onBackToHub={onBackToHub}
      onReopenMission={() => setShowMission(true)}
      bottomControls={
        <div className="w-full flex items-center justify-between gap-2 flex-wrap">
          <div className="hidden md:flex items-center gap-1.5">
            {stepChips.map((label, idx) => (
              <span
                key={label}
                className={`text-xs font-black px-2.5 py-1 rounded-full border whitespace-nowrap ${
                  idx === stepIdx
                    ? 'bg-indigo-700 text-white border-indigo-950'
                    : idx < stepIdx
                      ? 'bg-emerald-100 text-emerald-900 border-emerald-300'
                      : 'bg-slate-100 text-slate-600 border-slate-300'
                }`}
              >
                {label}
              </span>
            ))}
          </div>

          <div className="flex items-center gap-2.5 ml-auto">
            {!solved ? (
              <button
                id="btn-md-l08-s4-submit"
                data-testid="md-l08-s4-submit"
                type="button"
                onClick={handleSubmit}
                className="pit-btn px-6 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-black text-lg shadow-[0_4px_0_#312e81] flex items-center gap-2 cursor-pointer"
              >
                <Check className="w-5 h-5 stroke-[3]" />
                <span>
                  {stepIdx === 0 ? '啟動時光機！' : stepIdx === 1 ? '送出判斷' : '送出寫作推理'}
                </span>
              </button>
            ) : (
              <button
                id="btn-md-l08-s4-next"
                data-testid="md-l08-s4-next"
                type="button"
                onClick={handleNext}
                className="pit-btn px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-lg shadow-[0_4px_0_#065f46] flex items-center gap-2 cursor-pointer"
              >
                <span>
                  {stepIdx === 0
                    ? '挑戰作文開頭快篩'
                    : stepIdx === 1
                      ? '破解倒敘法好處'
                      : '領取倒敘時光羅盤章！'}
                </span>
                <ArrowRight className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>
      }
      overlay={
        <>
          {showMission && (
            <MissionCard
              stageLabel={`關卡 ${stageMeta.stageNumber}｜${stageMeta.title}`}
              stepCurrent={stepIdx + 1}
              stepTotal={3}
              title={missionTitle}
              onStart={() => setShowMission(false)}
            >
              {stepIdx === 0 ? (
                <p>
                  觀察雙軌時光軸！上方是事情真實發生的先後時間，下方是課文段落的呈現順序。找出哪一幕其實發生在<strong>時間最後</strong>，卻被作者搬到「第一段開頭」來拋出懸念！
                </p>
              ) : stepIdx === 1 ? (
                <p>
                  仔細讀讀這段生活作文開頭：它是照時間從頭開始講的「<strong>順敘法</strong>」，還是先亮出結果／現在畫面再回想過去的「<strong>倒敘法</strong>」？
                </p>
              ) : (
                <p>
                  最後一步！想想看作者刻意把「陽臺多出紅傘」或紀念物品放在文章最開頭，對讀者有什麼寫作好處呢？
                </p>
              )}
            </MissionCard>
          )}

          {showRule && (
            <RuleBanner
              stageTitle={stageMeta.title}
              ruleSummary={stageMeta.ruleSummary}
              badge={stageMeta.badge}
              hubLabel={unit.hubLabel}
              ruleHeading="時光機篇章結構小筆記"
              successTag="過關成功・看懂倒敘法與順敘法的差異！"
              onBackToHub={onBackToHub}
              onReplayNewRound={handleReplayNewRound}
              onNextStage={onNextStage}
            />
          )}
        </>
      }
    >
      <div
        data-testid="md-l08-s4-root"
        data-round-signature={round.signature}
        data-step-idx={stepIdx}
        className="w-full max-w-5xl flex flex-col gap-2.5 xl:gap-3.5"
      >
        {/* Step 0：互動 SVG 雙軌時光軸 ＋ 4 張打亂情節卡 */}
        {stepIdx === 0 && (
          <>
            <section className="bg-white rounded-3xl border-2 border-indigo-300 p-3 xl:p-4 shadow-sm">
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <div className="flex items-center gap-2">
                  <History className="w-4 h-4 xl:w-5 xl:h-5 text-indigo-700" />
                  <h3 className="text-sm xl:text-base font-black text-slate-900">
                    {round.timelineTask.storyName}（上軌：真實時間 ➔ 下軌：課文寫作順序）
                  </h3>
                </div>
                <span className="text-xs font-black bg-indigo-50 text-indigo-900 border border-indigo-200 px-2.5 py-0.5 rounded-full">
                  點下方情節卡預覽時光跳躍
                </span>
              </div>

              <svg
                data-testid="md-l08-s4-timeline-svg"
                viewBox="0 0 860 162"
                className="w-full h-[142px] xl:h-[172px] block"
                role="img"
                aria-label="真實時間軸與課文倒敘寫作順序雙軌對照圖"
              >
                {/* 上軌底帶 */}
                <rect x="6" y="8" width="848" height="62" rx="14" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.5" />
                <rect x="14" y="24" width="96" height="30" rx="8" fill="#1E293B" />
                <text x="62" y="43" textAnchor="middle" fill="#F8FAFC" fontSize="13" fontWeight="900">
                  真實時間軸
                </text>

                {/* 上軌 4 個真實時間事件節點 */}
                {round.timelineTask.chronologicalNodes.map((node, idx) => {
                  const cx = UPPER_NODE_X[idx];
                  const isSelected = selectedNodeId === node.id;
                  const isSolvedCorrect = solved && node.isFlashbackOpening;
                  const isWrong = !solved && wrongNodeId === node.id;
                  const boxFill = isSolvedCorrect
                    ? '#DCFCE7'
                    : isWrong
                      ? '#FEF3C7'
                      : isSelected
                        ? '#FFE4E6'
                        : '#FFFFFF';
                  const boxStroke = isSolvedCorrect
                    ? '#16A34A'
                    : isWrong
                      ? '#D97706'
                      : isSelected
                        ? '#BE123C'
                        : '#94A3B8';

                  return (
                    <g key={node.id}>
                      {idx < 3 && (
                        <g>
                          <line
                            x1={cx + 76}
                            y1="39"
                            x2={UPPER_NODE_X[idx + 1] - 78}
                            y2="39"
                            stroke="#64748B"
                            strokeWidth="2.2"
                          />
                          <polygon
                            points={`${UPPER_NODE_X[idx + 1] - 78},39 ${UPPER_NODE_X[idx + 1] - 86},34 ${UPPER_NODE_X[idx + 1] - 86},44`}
                            fill="#64748B"
                          />
                        </g>
                      )}
                      <rect
                        x={cx - 74}
                        y="16"
                        width="148"
                        height="46"
                        rx="10"
                        fill={boxFill}
                        stroke={boxStroke}
                        strokeWidth={isSelected || isSolvedCorrect ? '2.8' : '1.8'}
                      />
                      <text
                        x={cx}
                        y="33"
                        textAnchor="middle"
                        fill="#475569"
                        fontSize="11.5"
                        fontWeight="800"
                      >
                        {idx + 1}. {node.orderLabel}
                      </text>
                      <text
                        x={cx}
                        y="52"
                        textAnchor="middle"
                        fill="#0F172A"
                        fontSize="13.5"
                        fontWeight="900"
                      >
                        {node.shortLabel}
                      </text>
                    </g>
                  );
                })}

                {/* 下軌底帶（課文倒敘寫作順序） */}
                <rect x="6" y="96" width="848" height="58" rx="14" fill="#EEF2FF" stroke="#A5B4FC" strokeWidth="1.5" />
                <rect x="14" y="110" width="96" height="30" rx="8" fill="#4338CA" />
                <text x="62" y="129" textAnchor="middle" fill="#FFFFFF" fontSize="13" fontWeight="900">
                  課文寫作順序
                </text>

                {/* 下軌第 1 段開頭插槽 */}
                <rect
                  x="126"
                  y="104"
                  width="216"
                  height="42"
                  rx="10"
                  fill={solved ? '#DCFCE7' : selectedChronoNode ? '#FFF1F2' : '#FFFFFF'}
                  stroke={solved ? '#16A34A' : selectedChronoNode ? '#BE123C' : '#6366F1'}
                  strokeWidth="2.4"
                  strokeDasharray={selectedChronoNode || solved ? undefined : '5 4'}
                />
                <text
                  x="234"
                  y="121"
                  textAnchor="middle"
                  fill="#4338CA"
                  fontSize="11"
                  fontWeight="800"
                >
                  第一段開頭（拋出懸念）
                </text>
                <text
                  x="234"
                  y="138"
                  textAnchor="middle"
                  fill="#0F172A"
                  fontSize="13.5"
                  fontWeight="900"
                >
                  {selectedChronoNode ? `【${selectedChronoNode.shortLabel}】` : '【？ 哪一幕搬來開頭】'}
                </text>

                {/* 下軌連接箭頭 1 ➔ 2 */}
                <line x1="346" y1="125" x2="378" y2="125" stroke="#4338CA" strokeWidth="2.2" />
                <polygon points="382,125 373,120 373,130" fill="#4338CA" />

                {/* 下軌回憶經過 */}
                <rect x="386" y="104" width="222" height="42" rx="10" fill="#FFFFFF" stroke="#818CF8" strokeWidth="1.8" />
                <text x="497" y="121" textAnchor="middle" fill="#4338CA" fontSize="11" fontWeight="800">
                  中段段落（時光倒轉）
                </text>
                <text x="497" y="138" textAnchor="middle" fill="#1E293B" fontSize="13" fontWeight="900">
                  回到過去・順著敘述經過
                </text>

                {/* 下軌連接箭頭 2 ➔ 3 */}
                <line x1="612" y1="125" x2="644" y2="125" stroke="#4338CA" strokeWidth="2.2" />
                <polygon points="648,125 639,120 639,130" fill="#4338CA" />

                {/* 下軌呼應結尾 */}
                <rect x="652" y="104" width="186" height="42" rx="10" fill="#FFFFFF" stroke="#818CF8" strokeWidth="1.8" />
                <text x="745" y="121" textAnchor="middle" fill="#4338CA" fontSize="11" fontWeight="800">
                  結尾段落
                </text>
                <text x="745" y="138" textAnchor="middle" fill="#1E293B" fontSize="13" fontWeight="900">
                  首尾呼應・表達感動
                </text>

                {/* 動態倒敘時光弧線：由目前所選上軌節點連至下軌第一段開頭 */}
                {selectedChronoIndex >= 0 && (
                  <g>
                    <path
                      d={`M ${UPPER_NODE_X[selectedChronoIndex]} 63 C ${UPPER_NODE_X[selectedChronoIndex]} 88, 234 74, 234 102`}
                      fill="none"
                      stroke={solved ? '#16A34A' : '#E11D48'}
                      strokeWidth="3"
                      strokeDasharray="6 4"
                    />
                    <polygon
                      points="234,104 228,94 240,94"
                      fill={solved ? '#16A34A' : '#E11D48'}
                    />
                  </g>
                )}
              </svg>
            </section>

            {/* 4 張打亂情節卡供孩子點選 */}
            <section
              aria-label="選擇被搬到第一段開頭的情節"
              className="grid grid-cols-1 md:grid-cols-2 gap-2.5"
            >
              {round.timelineTask.shuffledOptions.map((node, idx) => {
                const isSelected = selectedNodeId === node.id;
                const isWrongTry = !solved && wrongNodeId === node.id;
                const isSolvedCorrect = solved && node.isFlashbackOpening;

                return (
                  <button
                    key={node.id}
                    id={`btn-md-l08-s4-tl-opt-${idx}`}
                    data-testid={`md-l08-s4-tl-opt-${idx}`}
                    data-node-id={node.id}
                    data-flashback={node.isFlashbackOpening ? 'true' : 'false'}
                    data-selected={isSelected ? 'true' : 'false'}
                    type="button"
                    disabled={solved}
                    aria-pressed={isSelected}
                    onClick={() => {
                      setSelectedNodeId(node.id);
                      if (wrongNodeId && wrongNodeId !== node.id) {
                        setWrongNodeId(null);
                      }
                      setFeedback(null);
                      setFeedbackTone('info');
                    }}
                    className={`pit-btn rounded-2xl border-2 px-4 py-2.5 xl:py-3 text-left flex items-center gap-3 cursor-pointer disabled:cursor-default ${
                      isSolvedCorrect
                        ? 'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-200'
                        : isWrongTry
                          ? 'bg-amber-50 border-amber-500 ring-2 ring-amber-300'
                          : isSelected
                            ? 'bg-rose-50 border-rose-700 ring-2 ring-rose-200 shadow-[0_3px_0_#be123c]'
                            : 'bg-white hover:bg-indigo-50/60 border-slate-300 hover:border-indigo-400 shadow-[0_3px_0_#cbd5e1]'
                    }`}
                  >
                    <span
                      className={`px-2.5 py-1 rounded-xl text-xs font-black shrink-0 ${
                        isSolvedCorrect
                          ? 'bg-emerald-600 text-white'
                          : isSelected
                            ? 'bg-rose-700 text-white'
                            : 'bg-slate-800 text-indigo-200'
                      }`}
                    >
                      {node.orderLabel}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="text-sm lg:text-base font-black text-slate-950">
                        {node.shortLabel}
                      </div>
                      <p className="text-xs lg:text-sm font-bold text-slate-600 leading-snug">
                        {node.detail}
                      </p>
                    </div>
                  </button>
                );
              })}
            </section>
          </>
        )}

        {/* Step 1：生活作文開頭快篩（順敘法 vs. 倒敘法） */}
        {stepIdx === 1 && (
          <div
            data-testid="md-l08-s4-classify"
            data-expected-method={round.classifyTask.expectedMethod}
            className="w-full max-w-4xl mx-auto bg-white rounded-3xl border-2 border-indigo-300 p-4 xl:p-6 shadow-sm space-y-4"
          >
            <div className="rounded-2xl bg-indigo-50/80 border-2 border-indigo-200 p-4 xl:p-5 space-y-2">
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-indigo-700 shrink-0" />
                <span className="text-sm xl:text-base font-black text-indigo-950">
                  生活作文稿紙：{round.classifyTask.essayTitle}
                </span>
              </div>
              <p className="reading-copy font-black text-slate-900 leading-relaxed">
                {round.classifyTask.openingQuote}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 xl:gap-4">
              {STAGE4_METHOD_OPTIONS.map((opt) => {
                const isSelected = selectedMethod === opt.id;
                const isWrongTry = !solved && wrongMethod === opt.id;
                const isSolvedCorrect = solved && opt.id === round.classifyTask.expectedMethod;

                return (
                  <button
                    key={opt.id}
                    id={`btn-md-l08-s4-method-${opt.id}`}
                    data-testid={`md-l08-s4-method-${opt.id}`}
                    data-correct={opt.id === round.classifyTask.expectedMethod ? 'true' : 'false'}
                    data-selected={isSelected ? 'true' : 'false'}
                    type="button"
                    disabled={solved}
                    aria-pressed={isSelected}
                    onClick={() => {
                      setSelectedMethod(opt.id);
                      if (wrongMethod && wrongMethod !== opt.id) {
                        setWrongMethod(null);
                      }
                      setFeedback(null);
                      setFeedbackTone('info');
                    }}
                    className={`pit-btn rounded-3xl border-2 p-5 text-left flex flex-col justify-between gap-2 cursor-pointer disabled:cursor-default ${
                      isSolvedCorrect
                        ? 'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-200 shadow-[0_4px_0_#059669]'
                        : isWrongTry
                          ? 'bg-amber-50 border-amber-500 ring-2 ring-amber-300 shadow-[0_4px_0_#d97706]'
                          : isSelected
                            ? 'bg-indigo-50 border-indigo-700 ring-2 ring-indigo-200 shadow-[0_4px_0_#312e81]'
                            : 'bg-slate-50 hover:bg-indigo-50/50 border-slate-300 hover:border-indigo-400 shadow-[0_4px_0_#cbd5e1]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xl xl:text-2xl font-black text-slate-950">
                        {opt.label}
                      </span>
                      <span
                        className={`text-xs font-black px-2.5 py-1 rounded-full ${
                          opt.id === 'chronological'
                            ? 'bg-sky-100 text-sky-900'
                            : 'bg-rose-100 text-rose-900'
                        }`}
                      >
                        {opt.id === 'chronological' ? '起點 ➔ 經過 ➔ 結果' : '先寫結果 ➔ 倒轉回憶'}
                      </span>
                    </div>
                    <p className="text-sm xl:text-base font-bold text-slate-600 leading-snug">
                      {opt.sublabel}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Step 2：倒敘法作用與寫作好處推理 */}
        {stepIdx === 2 && (
          <div
            data-testid="md-l08-s4-effect"
            className="w-full max-w-4xl mx-auto bg-white rounded-3xl border-2 border-indigo-300 p-4 xl:p-6 shadow-sm space-y-3.5"
          >
            <div className="rounded-2xl bg-slate-900 text-indigo-100 px-5 py-3.5 border border-indigo-500/60 flex items-center gap-3">
              <Sparkles className="w-5 h-5 text-amber-400 shrink-0" />
              <p className="text-sm lg:text-base xl:text-lg font-black leading-snug">
                {round.effectTask.openingQuote}
              </p>
            </div>

            <div className="flex flex-col gap-2.5">
              {round.effectTask.options.map((opt, idx) => {
                const isSelected = selectedEffectId === opt.id;
                const isWrongTry = !solved && wrongEffectId === opt.id;
                const isSolvedCorrect = solved && opt.isCorrect;

                return (
                  <button
                    key={opt.id}
                    id={`btn-md-l08-s4-eff-${idx}`}
                    data-testid={`md-l08-s4-eff-${idx}`}
                    data-correct={opt.isCorrect ? 'true' : 'false'}
                    data-selected={isSelected ? 'true' : 'false'}
                    type="button"
                    disabled={solved}
                    aria-pressed={isSelected}
                    onClick={() => {
                      setSelectedEffectId(opt.id);
                      if (wrongEffectId && wrongEffectId !== opt.id) {
                        setWrongEffectId(null);
                      }
                      setFeedback(null);
                      setFeedbackTone('info');
                    }}
                    className={`pit-btn w-full rounded-2xl border-2 px-4 py-3 text-left flex items-center gap-3 cursor-pointer disabled:cursor-default ${
                      isSolvedCorrect
                        ? 'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-200 text-emerald-950'
                        : isWrongTry
                          ? 'bg-amber-50 border-amber-500 ring-2 ring-amber-300 text-slate-950'
                          : isSelected
                            ? 'bg-indigo-100/85 border-indigo-700 ring-2 ring-indigo-300 text-slate-950'
                            : 'bg-slate-50 hover:bg-indigo-50/50 border-slate-300 text-slate-900'
                    }`}
                  >
                    <span
                      className={`w-8 h-8 rounded-xl font-black text-sm flex items-center justify-center shrink-0 tabular-nums-mono ${
                        isSolvedCorrect
                          ? 'bg-emerald-600 text-white'
                          : isSelected
                            ? 'bg-indigo-700 text-white'
                            : 'bg-slate-800 text-indigo-200'
                      }`}
                    >
                      {idx + 1}
                    </span>
                    <span className="text-sm lg:text-base xl:text-lg font-bold leading-snug flex-1">
                      {opt.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </StageLayout>
  );
};
