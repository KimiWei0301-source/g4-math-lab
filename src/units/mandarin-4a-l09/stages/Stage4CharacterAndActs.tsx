import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, Crown, Sparkles, Theater, Users } from 'lucide-react';
import { MissionCard } from '../../../components/MissionCard';
import { RuleBanner } from '../../../components/RuleBanner';
import { StageLayout } from '../../../components/StageLayout';
import { useProgress } from '../../../storage/ProgressContext';
import type { StageProps } from '../../math-4a-unit09/stages/Stage1TankFiller';
import { MANDARIN_L09_STAGES } from '../data/stages';
import {
  evaluateL09Stage4Act,
  evaluateL09Stage4Prince,
  evaluateL09Stage4Purpose,
  FOUR_PRINCES_META,
  generateL09Stage4Round,
  THREE_ACTS_META,
  type ActNumber,
  type L09Stage4Round,
} from '../mandarinL09Engine';

/**
 * 第 4 關｜四王子檔案＆三幕劇場（4 步單屏互動）
 * - Step 0 & 1：四位王子特質檔案卡（長處 vs. 盲點配對）
 * - Step 2：三幕互動折箭示範 SVG（1 枝箭輕鬆斷 vs. 10 枝箭牢不可破）＋ 三幕歸類
 * - Step 3：劇本結構安排用意深度推理
 * - 嚴格零 SVG <title> tooltip、零紅叉、零中文 TTS
 */
export const Stage4CharacterAndActs: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng: rngProp,
}) => {
  const stageMeta = MANDARIN_L09_STAGES[3];
  const { markStageEnter, markMistake, markComplete } = useProgress();
  const rng = rngProp ?? Math.random;

  const [round, setRound] = useState<L09Stage4Round>(() => generateL09Stage4Round(rng));
  const seenSignaturesRef = useRef<Set<string>>(new Set([round.signature]));

  const [stepIdx, setStepIdx] = useState<0 | 1 | 2 | 3>(0);
  const [showMission, setShowMission] = useState(true);
  const [showRule, setShowRule] = useState(false);

  // Step 0 & 1: 四位王子特質檔案
  const [selectedPrinceOptId, setSelectedPrinceOptId] = useState<string | null>(null);
  const [wrongPrinceOptId, setWrongPrinceOptId] = useState<string | null>(null);

  // Step 2: 三幕劇場判斷
  const [selectedAct, setSelectedAct] = useState<ActNumber | null>(null);
  const [wrongAct, setWrongAct] = useState<ActNumber | null>(null);

  // Step 3: 寫作安排用意推理
  const [selectedPurposeId, setSelectedPurposeId] = useState<string | null>(null);
  const [wrongPurposeId, setWrongPurposeId] = useState<string | null>(null);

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

  const isPrinceStep = stepIdx === 0 || stepIdx === 1;
  const activePrinceTask = stepIdx === 0 ? round.princeTasks[0] : round.princeTasks[1];

  const resetStepState = () => {
    setSelectedPrinceOptId(null);
    setWrongPrinceOptId(null);
    setSelectedAct(null);
    setWrongAct(null);
    setSelectedPurposeId(null);
    setWrongPurposeId(null);
    setSolved(false);
    setFeedback(null);
    setFeedbackTone('info');
  };

  const handleSubmit = () => {
    if (solved) return;

    if (isPrinceStep) {
      const ev = evaluateL09Stage4Prince(activePrinceTask, selectedPrinceOptId);
      if (ev.passed) {
        setWrongPrinceOptId(null);
        setSolved(true);
        setFeedback(ev.feedback);
        setFeedbackTone('success');
      } else {
        if (ev.reasonKey === 'wrong_option' && selectedPrinceOptId) {
          setWrongPrinceOptId(selectedPrinceOptId);
          markMistake(unit.id, stageMeta.id, `md_l09_s4_pr_${activePrinceTask.id}`);
        }
        setFeedback(ev.feedback);
        setFeedbackTone('hint');
      }
      return;
    }

    if (stepIdx === 2) {
      const ev = evaluateL09Stage4Act(round.actTask, selectedAct);
      if (ev.passed) {
        setWrongAct(null);
        setSolved(true);
        setFeedback(ev.feedback);
        setFeedbackTone('success');
      } else {
        if (ev.reasonKey === 'wrong_act' && selectedAct) {
          setWrongAct(selectedAct);
          markMistake(unit.id, stageMeta.id, `md_l09_s4_act_${round.actTask.id}`);
        }
        setFeedback(ev.feedback);
        setFeedbackTone('hint');
      }
      return;
    }

    const ev = evaluateL09Stage4Purpose(round.purposeTask, selectedPurposeId);
    if (ev.passed) {
      setWrongPurposeId(null);
      setSolved(true);
      setFeedback(ev.feedback);
      setFeedbackTone('success');
    } else {
      if (ev.reasonKey === 'wrong_option' && selectedPurposeId) {
        setWrongPurposeId(selectedPurposeId);
        markMistake(unit.id, stageMeta.id, `md_l09_s4_purp_${round.purposeTask.id}`);
      }
      setFeedback(ev.feedback);
      setFeedbackTone('hint');
    }
  };

  const handleNext = () => {
    if (stepIdx < 3) {
      const nextStep = (stepIdx + 1) as 0 | 1 | 2 | 3;
      setStepIdx(nextStep);
      resetStepState();
      if (nextStep === 2 || nextStep === 3) {
        setShowMission(true);
      }
    } else {
      markComplete(unit.id, stageMeta.id);
      setShowRule(true);
    }
  };

  const handleReplayNewRound = () => {
    const fresh = generateL09Stage4Round(rng, seenSignaturesRef.current);
    seenSignaturesRef.current.add(fresh.signature);
    setRound(fresh);
    setStepIdx(0);
    resetStepState();
    setShowRule(false);
    setShowMission(false);
    markStageEnter(unit.id, stageMeta.id);
  };

  const stepChips = ['1. 王子檔案 A', '2. 王子檔案 B', '3. 三幕劇場', '4. 結構用意'] as const;
  const compactPrompt = isPrinceStep
    ? activePrinceTask.prompt
    : stepIdx === 2
      ? '對照上方三幕折箭劇場，判斷這件關鍵事件發生在哪一幕？'
      : round.purposeTask.prompt;

  const missionTitle = isPrinceStep
    ? '四位王子特質檔案館：長處 vs. 盲點'
    : stepIdx === 2
      ? '三幕折箭劇場：第一幕 ➔ 第二幕 ➔ 第三幕'
      : round.purposeTask.questionBadge;

  const activePrinceMeta =
    FOUR_PRINCES_META.find((p) => p.id === activePrinceTask.princeId) ?? FOUR_PRINCES_META[0];

  return (
    <StageLayout
      unit={unit}
      stageNumber={stageMeta.stageNumber}
      stageTitle={stageMeta.title}
      stepIndex={stepIdx}
      totalSteps={4}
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
                    ? 'bg-amber-700 text-white border-amber-950'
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
                id="btn-md-l09-s4-submit"
                data-testid="md-l09-s4-submit"
                type="button"
                onClick={handleSubmit}
                className="pit-btn px-6 py-3 rounded-2xl bg-amber-600 hover:bg-amber-500 text-white font-black text-lg shadow-[0_4px_0_#92400e] flex items-center gap-2 cursor-pointer"
              >
                <Check className="w-5 h-5 stroke-[3]" />
                <span>
                  {isPrinceStep ? '歸檔驗證' : stepIdx === 2 ? '送出分幕判斷' : '送出結構推理'}
                </span>
              </button>
            ) : (
              <button
                id="btn-md-l09-s4-next"
                data-testid="md-l09-s4-next"
                type="button"
                onClick={handleNext}
                className="pit-btn px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-lg shadow-[0_4px_0_#065f46] flex items-center gap-2 cursor-pointer"
              >
                <span>
                  {stepIdx === 0
                    ? '下一位王子檔案'
                    : stepIdx === 1
                      ? '進入三幕折箭劇場'
                      : stepIdx === 2
                        ? '破解劇本安排用意'
                        : '領取十箭團結皇冠章！'}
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
              stepTotal={4}
              title={missionTitle}
              onStart={() => setShowMission(false)}
            >
              {isPrinceStep ? (
                <p>
                  四位王子名字裡藏著他們的長處：<strong>可強、可忠、可仁、可智</strong>，但每人也都有一個盲點！請依課文線索把王子對應的「長處＋盲點」正確歸檔。
                </p>
              ) : stepIdx === 2 ? (
                <p>
                  觀察三幕互動折箭示範圖！看看事件是發生在<strong>第一幕（鋪陳憂慮）</strong>、<strong>第二幕（門外爭吵）</strong>還是<strong>第三幕（折箭解惑）</strong>。
                </p>
              ) : (
                <p>
                  最後一步！像小編劇一樣思考作者為什麼這樣安排三幕結構與折箭對比，看穿故事背後的巧思！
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
              ruleHeading="王宮人物檔案與三幕結構筆記"
              successTag="過關成功・看懂四王子特質與折箭對比結構！"
              onBackToHub={onBackToHub}
              onReplayNewRound={handleReplayNewRound}
              onNextStage={onNextStage}
            />
          )}
        </>
      }
    >
      <div
        data-testid="md-l09-s4-root"
        data-round-signature={round.signature}
        data-step-idx={stepIdx}
        className="w-full max-w-5xl flex flex-col gap-2.5 xl:gap-3.5"
      >
        {/* Step 0 & 1：四位王子特質檔案卡 */}
        {isPrinceStep && (
          <>
            <section className="bg-white rounded-3xl border-2 border-amber-300 shadow-sm p-3.5 xl:p-5 space-y-2.5">
              {/* 四位王子總覽條 */}
              <div className="grid grid-cols-4 gap-2">
                {FOUR_PRINCES_META.map((pr) => {
                  const isTarget = pr.id === activePrinceTask.princeId;
                  return (
                    <div
                      key={pr.id}
                      data-testid={`md-l09-s4-prince-chip-${pr.id}`}
                      data-active={isTarget ? 'true' : 'false'}
                      className={`rounded-2xl border-2 px-3 py-2 flex items-center justify-between gap-1.5 transition-all ${
                        isTarget
                          ? 'bg-amber-50 border-amber-600 ring-2 ring-amber-200 shadow-xs'
                          : 'bg-slate-50 border-slate-200 opacity-65'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="w-7 h-7 rounded-xl text-white font-black text-xs flex items-center justify-center shrink-0"
                          style={{ backgroundColor: pr.robeColor }}
                        >
                          {pr.name.slice(1)}
                        </span>
                        <div className="min-w-0">
                          <div className="text-[11px] font-bold text-slate-500 leading-none">
                            {pr.rankLabel}
                          </div>
                          <div className="text-sm xl:text-base font-black text-slate-950 truncate">
                            {pr.name}
                          </div>
                        </div>
                      </div>
                      {isTarget && (
                        <Crown className="w-4 h-4 text-amber-600 shrink-0" />
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="rounded-2xl bg-amber-50/75 border-2 border-amber-200 px-4 py-3 flex items-center gap-3">
                <span
                  className="px-3 py-1 rounded-xl text-white font-black text-sm shrink-0 flex items-center gap-1"
                  style={{ backgroundColor: activePrinceMeta.robeColor }}
                >
                  <Users className="w-4 h-4" />
                  <span>
                    {activePrinceMeta.rankLabel}・{activePrinceMeta.name}
                  </span>
                </span>
                <p className="text-sm lg:text-base xl:text-lg font-black text-slate-900 leading-snug">
                  {activePrinceTask.clueQuote}
                </p>
              </div>
            </section>

            {/* 3 張長處＋盲點檔案卡 */}
            <section
              aria-label="王子長處與盲點配對選項"
              className="grid grid-cols-1 md:grid-cols-3 gap-3"
            >
              {activePrinceTask.options.map((opt, idx) => {
                const isSelected = selectedPrinceOptId === opt.id;
                const isWrongTry = !solved && wrongPrinceOptId === opt.id;
                const isSolvedCorrect = solved && opt.isCorrect;

                return (
                  <button
                    key={opt.id}
                    id={`btn-md-l09-s4-pr-${idx}`}
                    data-testid={`md-l09-s4-pr-${idx}`}
                    data-correct={opt.isCorrect ? 'true' : 'false'}
                    data-selected={isSelected ? 'true' : 'false'}
                    type="button"
                    disabled={solved}
                    aria-pressed={isSelected}
                    onClick={() => {
                      setSelectedPrinceOptId(opt.id);
                      if (wrongPrinceOptId && wrongPrinceOptId !== opt.id) {
                        setWrongPrinceOptId(null);
                      }
                      setFeedback(null);
                      setFeedbackTone('info');
                    }}
                    className={`pit-btn rounded-3xl border-2 p-4 text-left flex flex-col justify-between gap-2.5 cursor-pointer disabled:cursor-default ${
                      isSolvedCorrect
                        ? 'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-200 shadow-[0_4px_0_#059669]'
                        : isWrongTry
                          ? 'bg-amber-50 border-amber-500 ring-2 ring-amber-300 shadow-[0_4px_0_#d97706]'
                          : isSelected
                            ? 'bg-indigo-50 border-indigo-700 ring-2 ring-indigo-200 shadow-[0_4px_0_#312e81]'
                            : 'bg-white hover:bg-amber-50/50 border-slate-300 hover:border-amber-400 shadow-[0_4px_0_#cbd5e1]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`w-8 h-8 rounded-xl font-black text-sm flex items-center justify-center shrink-0 tabular-nums-mono ${
                          isSolvedCorrect
                            ? 'bg-emerald-600 text-white'
                            : isSelected
                              ? 'bg-indigo-700 text-white'
                              : 'bg-slate-800 text-amber-300'
                        }`}
                      >
                        {idx + 1}
                      </span>
                      {isSolvedCorrect && (
                        <span className="inline-flex items-center gap-1 text-xs font-black text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full">
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>建檔正確</span>
                        </span>
                      )}
                    </div>

                    <div className="space-y-2">
                      <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2">
                        <div className="text-[11px] font-black text-emerald-800">長處（優點）</div>
                        <div className="text-lg xl:text-xl font-black text-slate-950">
                          {opt.strengthText}
                        </div>
                      </div>
                      <div className="rounded-xl bg-amber-50 border border-amber-200 px-3 py-2">
                        <div className="text-[11px] font-black text-amber-900">盲點（需改進）</div>
                        <div className="text-lg xl:text-xl font-black text-slate-950">
                          {opt.blindspotText}
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </section>
          </>
        )}

        {/* Step 2：三幕互動折箭示範 SVG ＋ 三幕歸類 */}
        {stepIdx === 2 && (
          <>
            <section
              data-testid="md-l09-s4-act-panel"
              data-expected-act={round.actTask.expectedAct}
              className="bg-white rounded-3xl border-2 border-amber-300 p-3 xl:p-4 shadow-sm space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Theater className="w-5 h-5 text-amber-700 shrink-0" />
                  <h3 className="text-sm xl:text-base font-black text-slate-900">
                    《王子折箭》三幕結構與折箭示範圖（點選下方幕次即亮燈對應場景）
                  </h3>
                </div>
              </div>

              <svg
                data-testid="md-l09-s4-arrows-svg"
                viewBox="0 0 860 136"
                className="w-full h-[120px] xl:h-[146px] block"
                role="img"
                aria-label="三幕劇本與一枝箭輕鬆斷對比十枝箭牢不可破示範圖"
              >
                {/* 第一幕面板 */}
                <rect
                  x="8"
                  y="8"
                  width="244"
                  height="120"
                  rx="14"
                  fill={selectedAct === 1 ? (solved ? '#DCFCE7' : '#EEF2FF') : '#F8FAFC'}
                  stroke={
                    selectedAct === 1
                      ? solved
                        ? '#16A34A'
                        : wrongAct === 1
                          ? '#D97706'
                          : '#4338CA'
                      : '#CBD5E1'
                  }
                  strokeWidth={selectedAct === 1 ? '3' : '1.8'}
                />
                <rect x="20" y="18" width="84" height="24" rx="7" fill="#312E81" />
                <text x="62" y="34" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="900">
                  第一幕
                </text>
                <text x="114" y="34" fill="#334155" fontSize="12" fontWeight="800">
                  國王房間
                </text>
                {/* 箭袋與皇冠示意 */}
                <path d="M52 72 L58 58 L68 66 L78 58 L84 72 Z" fill="#F59E0B" />
                <rect x="128" y="54" width="96" height="40" rx="8" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.6" />
                <text x="176" y="71" textAnchor="middle" fill="#92400E" fontSize="11.5" fontWeight="900">
                  鋪陳憂慮
                </text>
                <text x="176" y="87" textAnchor="middle" fill="#78350F" fontSize="11" fontWeight="700">
                  交代王后備箭
                </text>
                <text x="130" y="116" textAnchor="middle" fill="#475569" fontSize="11.5" fontWeight="800">
                  擔憂四兄弟如一盤散沙
                </text>

                {/* 箭頭 1 -> 2 */}
                <line x1="256" y1="68" x2="282" y2="68" stroke="#64748B" strokeWidth="2.4" />
                <polygon points="286,68 277,63 277,73" fill="#64748B" />

                {/* 第二幕面板 */}
                <rect
                  x="290"
                  y="8"
                  width="244"
                  height="120"
                  rx="14"
                  fill={selectedAct === 2 ? (solved ? '#DCFCE7' : '#FEF3C7') : '#F8FAFC'}
                  stroke={
                    selectedAct === 2
                      ? solved
                        ? '#16A34A'
                        : wrongAct === 2
                          ? '#D97706'
                          : '#B45309'
                      : '#CBD5E1'
                  }
                  strokeWidth={selectedAct === 2 ? '3' : '1.8'}
                />
                <rect x="302" y="18" width="84" height="24" rx="7" fill="#B45309" />
                <text x="344" y="34" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="900">
                  第二幕
                </text>
                <text x="396" y="34" fill="#334155" fontSize="12" fontWeight="800">
                  國王房間外
                </text>
                {/* 四位王子爭論徽點 */}
                <circle cx="330" cy="74" r="14" fill="#2563EB" />
                <text x="330" y="79" textAnchor="middle" fill="#FFFFFF" fontSize="11.5" fontWeight="900">強</text>
                <circle cx="384" cy="74" r="14" fill="#DC2626" />
                <text x="384" y="79" textAnchor="middle" fill="#FFFFFF" fontSize="11.5" fontWeight="900">忠</text>
                <circle cx="438" cy="74" r="14" fill="#16A34A" />
                <text x="438" y="79" textAnchor="middle" fill="#FFFFFF" fontSize="11.5" fontWeight="900">仁</text>
                <circle cx="492" cy="74" r="14" fill="#D97706" />
                <text x="492" y="79" textAnchor="middle" fill="#FFFFFF" fontSize="11.5" fontWeight="900">智</text>
                <text x="412" y="116" textAnchor="middle" fill="#475569" fontSize="11.5" fontWeight="800">
                  門外爭奪王位・衝突升高
                </text>

                {/* 箭頭 2 -> 3 */}
                <line x1="538" y1="68" x2="564" y2="68" stroke="#64748B" strokeWidth="2.4" />
                <polygon points="568,68 559,63 559,73" fill="#64748B" />

                {/* 第三幕面板：1 枝箭輕鬆斷 vs. 10 枝箭牢不可破 */}
                <rect
                  x="572"
                  y="8"
                  width="280"
                  height="120"
                  rx="14"
                  fill={selectedAct === 3 ? (solved ? '#DCFCE7' : '#F5F3FF') : '#F8FAFC'}
                  stroke={
                    selectedAct === 3
                      ? solved
                        ? '#16A34A'
                        : wrongAct === 3
                          ? '#D97706'
                          : '#6D28D9'
                      : '#CBD5E1'
                  }
                  strokeWidth={selectedAct === 3 ? '3' : '1.8'}
                />
                <rect x="584" y="18" width="84" height="24" rx="7" fill="#6D28D9" />
                <text x="626" y="34" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="900">
                  第三幕
                </text>
                <text x="678" y="34" fill="#334155" fontSize="12" fontWeight="800">
                  國王房間・折箭解惑
                </text>
                {/* 左側：1 枝折斷的箭 */}
                <line x1="592" y1="66" x2="634" y2="74" stroke="#B45309" strokeWidth="3" strokeLinecap="round" />
                <line x1="646" y1="74" x2="688" y2="66" stroke="#B45309" strokeWidth="3" strokeLinecap="round" />
                <polygon points="588,65 597,61 596,70" fill="#64748B" />
                <text x="640" y="96" textAnchor="middle" fill="#9A3412" fontSize="11.5" fontWeight="900">
                  1 枝箭輕鬆斷
                </text>
                {/* 分隔線 */}
                <line x1="704" y1="52" x2="704" y2="104" stroke="#CBD5E1" strokeWidth="1.5" strokeDasharray="3 3" />
                {/* 右側：10 枝緊綁羽箭 */}
                <line x1="720" y1="66" x2="834" y2="66" stroke="#D97706" strokeWidth="2.6" />
                <line x1="720" y1="72" x2="834" y2="72" stroke="#B45309" strokeWidth="2.8" />
                <line x1="720" y1="78" x2="834" y2="78" stroke="#D97706" strokeWidth="2.6" />
                <polygon points="714,72 723,66 723,78" fill="#334155" />
                <rect x="768" y="61" width="16" height="22" rx="4" fill="#DC2626" />
                <text x="776" y="96" textAnchor="middle" fill="#4C1D95" fontSize="11.5" fontWeight="900">
                  10 枝箭牢不可破
                </text>
                <text x="712" y="118" textAnchor="middle" fill="#475569" fontSize="11.5" fontWeight="800">
                  親身體驗「團結力量大」
                </text>
              </svg>

              {/* 事件描述卡 */}
              <div className="rounded-2xl bg-indigo-50/80 border-2 border-indigo-200 px-4 py-2.5">
                <div className="text-sm lg:text-base xl:text-lg font-black text-slate-950">
                  事件卡：{round.actTask.eventTitle}
                </div>
                <p className="text-xs lg:text-sm font-bold text-slate-700 leading-snug">
                  {round.actTask.eventDetail}
                </p>
              </div>
            </section>

            {/* 三張幕次點選卡 */}
            <section
              aria-label="選擇所屬幕次"
              className="grid grid-cols-1 md:grid-cols-3 gap-2.5"
            >
              {THREE_ACTS_META.map((item) => {
                const isSelected = selectedAct === item.act;
                const isWrongTry = !solved && wrongAct === item.act;
                const isSolvedCorrect = solved && item.act === round.actTask.expectedAct;

                return (
                  <button
                    key={item.act}
                    id={`btn-md-l09-s4-act-${item.act}`}
                    data-testid={`md-l09-s4-act-${item.act}`}
                    data-correct={item.act === round.actTask.expectedAct ? 'true' : 'false'}
                    data-selected={isSelected ? 'true' : 'false'}
                    type="button"
                    disabled={solved}
                    aria-pressed={isSelected}
                    onClick={() => {
                      setSelectedAct(item.act);
                      if (wrongAct && wrongAct !== item.act) {
                        setWrongAct(null);
                      }
                      setFeedback(null);
                      setFeedbackTone('info');
                    }}
                    className={`pit-btn rounded-2xl border-2 px-4 py-3 text-left flex flex-col justify-between gap-1 cursor-pointer disabled:cursor-default ${
                      isSolvedCorrect
                        ? 'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-200'
                        : isWrongTry
                          ? 'bg-amber-50 border-amber-500 ring-2 ring-amber-300'
                          : isSelected
                            ? 'bg-indigo-50 border-indigo-700 ring-2 ring-indigo-200 shadow-[0_3px_0_#312e81]'
                            : 'bg-white hover:bg-amber-50/50 border-slate-300 hover:border-amber-400 shadow-[0_3px_0_#cbd5e1]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-lg xl:text-xl font-black text-slate-950">
                        {item.title}
                      </span>
                      <span className="text-xs font-black bg-slate-900 text-amber-300 px-2.5 py-0.5 rounded-full">
                        {item.place}
                      </span>
                    </div>
                    <span className="text-xs lg:text-sm font-bold text-slate-600">{item.role}</span>
                  </button>
                );
              })}
            </section>
          </>
        )}

        {/* Step 3：劇本結構安排用意推理 */}
        {stepIdx === 3 && (
          <div
            data-testid="md-l09-s4-purpose"
            className="w-full max-w-4xl mx-auto bg-white rounded-3xl border-2 border-amber-300 p-4 xl:p-6 shadow-sm space-y-3.5"
          >
            <div className="rounded-2xl bg-slate-900 text-amber-200 px-5 py-3.5 border border-amber-500/60 flex items-center gap-3">
              <Sparkles className="w-5 h-5 text-amber-400 shrink-0" />
              <p className="text-sm lg:text-base xl:text-lg font-black leading-snug">
                {round.purposeTask.prompt}
              </p>
            </div>

            <div className="flex flex-col gap-2.5">
              {round.purposeTask.options.map((opt, idx) => {
                const isSelected = selectedPurposeId === opt.id;
                const isWrongTry = !solved && wrongPurposeId === opt.id;
                const isSolvedCorrect = solved && opt.isCorrect;

                return (
                  <button
                    key={opt.id}
                    id={`btn-md-l09-s4-purp-${idx}`}
                    data-testid={`md-l09-s4-purp-${idx}`}
                    data-correct={opt.isCorrect ? 'true' : 'false'}
                    data-selected={isSelected ? 'true' : 'false'}
                    type="button"
                    disabled={solved}
                    aria-pressed={isSelected}
                    onClick={() => {
                      setSelectedPurposeId(opt.id);
                      if (wrongPurposeId && wrongPurposeId !== opt.id) {
                        setWrongPurposeId(null);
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
                            ? 'bg-amber-100/85 border-amber-700 ring-2 ring-amber-300 text-slate-950'
                            : 'bg-slate-50 hover:bg-amber-50/50 border-slate-300 text-slate-900'
                    }`}
                  >
                    <span
                      className={`w-8 h-8 rounded-xl font-black text-sm flex items-center justify-center shrink-0 tabular-nums-mono ${
                        isSolvedCorrect
                          ? 'bg-emerald-600 text-white'
                          : isSelected
                            ? 'bg-amber-700 text-white'
                            : 'bg-slate-800 text-amber-300'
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
