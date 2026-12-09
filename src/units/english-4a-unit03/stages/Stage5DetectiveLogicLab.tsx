import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  EyeOff,
  RotateCcw,
  Scale,
  Search,
  Trophy,
  UserCheck,
} from 'lucide-react';
import { MissionCard } from '../../../components/MissionCard';
import { RuleBanner } from '../../../components/RuleBanner';
import { SpeakButton } from '../../../components/SpeakButton';
import { StageLayout } from '../../../components/StageLayout';
import {
  buildContradictionCourtFeedback,
  buildQuestionAskerFeedback,
  ContradictionCourtGame,
  evaluateContradictionCourt,
  evaluateQuestionAskerGuess,
  QuestionAskerGame,
  readLastNewThinkingKind,
  useThinkingGameState,
  writeLastNewThinkingKind,
  type ThinkingGameKind,
} from '../../../components/thinking';
import { useProgress } from '../../../storage/ProgressContext';
import { stopEnglishSpeech } from '../../../utils/englishSpeech';
import {
  evaluateReturnMission,
  ITEM_COLORS,
  STATIONERY_MAP,
} from '../../../utils/englishUnit03Engine';
import { EnglishSpeechSpeedToggle } from '../../english-shared/EnglishSpeechSpeedToggle';
import { EnglishStorybookFrame } from '../../english-shared/EnglishStorybookFrame';
import type { StageProps } from '../../math-4a-unit09/stages/Stage1TankFiller';
import { ClassroomDistanceSvg, StationerySvg } from '../components/EnglishUnit03Visuals';
import { ENGLISH_UNIT03_STAGES } from '../data/stages';
import {
  generateEng3Stage5DynamicRound,
  type Eng3Stage5DynamicRound,
} from '../utils/englishUnit03Generator';

/**
 * 康軒四上英語 Unit 3・關卡 5【英語偵探總監邏輯挑戰室】（動態 5 選 3 題型輪替池）
 * 每輪動態組成 3 種高階思維任務（100% 保留原有 3 種題型）：
 * 1. 新思維機制（3 問猜真相 ↔ 矛盾法庭，相鄰輪次優先切換）
 * 2. 既有經典邏輯題（菜鳥偵探抓錯法庭 或 英文短句排除法 隨機抽 1 題）
 * 3. 壓軸任務總監（誠實歸還任務總監，100% 保留，送出前絕不代檢）
 */
export const Stage5DetectiveLogicLab: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng: rngProp,
}) => {
  const stageMeta = ENGLISH_UNIT03_STAGES[4];
  const { markStageEnter, markMistake, markComplete } = useProgress();
  const hasCustomRng = Boolean(rngProp);
  const rng = rngProp ?? Math.random;

  const [round, setRound] = useState<Eng3Stage5DynamicRound>(() => {
    const lastKind = hasCustomRng ? undefined : readLastNewThinkingKind(unit.id);
    const created = generateEng3Stage5DynamicRound(rng, { lastNewKind: lastKind });
    if (!hasCustomRng) {
      writeLastNewThinkingKind(unit.id, created.newKind);
    }
    return created;
  });
  const lastNewKindRef = useRef<ThinkingGameKind>(round.newKind);
  const seenSignaturesRef = useRef<Set<string>>(
    new Set([round.newTask.signature, round.signature])
  );

  const [phaseIdx, setPhaseIdx] = useState<0 | 1 | 2>(0);
  const [showMission, setShowMission] = useState(true);
  const [showRule, setShowRule] = useState(false);

  // 既有經典題：(a) 抓錯法庭狀態
  const [mythVerdict, setMythVerdict] = useState<'right' | 'wrong' | null>(null);
  const [mythReasonId, setMythReasonId] = useState<string | null>(null);

  // 既有經典題：(b) 英文短句排除法狀態（無紅叉灰化）
  const [eliminatedIds, setEliminatedIds] = useState<string[]>([]);
  const [pickedCardId, setPickedCardId] = useState<string | null>(null);

  // 壓軸：(c) 誠實歸還任務總監狀態
  const [selectedOwnerId, setSelectedOwnerId] = useState<string | null>(null);
  const [returnPickedIds, setReturnPickedIds] = useState<string[]>([]);

  const [phaseSolved, setPhaseSolved] = useState(false);
  const [feedback, setFeedback] = useState<{
    message: React.ReactNode;
    tone: 'info' | 'hint' | 'success';
  } | null>(null);

  // 共用高階思維遊戲狀態（3 問猜真相 / 矛盾法庭）
  const thinking = useThinkingGameState(phaseSolved);

  useEffect(() => {
    markStageEnter(unit.id, stageMeta.id);
    return () => stopEnglishSpeech();
  }, [markStageEnter, stageMeta.id, unit.id]);

  const resetCurrentPhase = (target: 0 | 1 | 2 = phaseIdx) => {
    stopEnglishSpeech();
    if (target === 0) {
      if (round.newTask.kind === 'question_asker') {
        // 僅清除手動排除標記與鎖定，絕不重設已發問紀錄與額度
        thinking.clearQaMarks();
      } else {
        thinking.resetCcSelection();
      }
      setFeedback(null);
      return;
    } else if (target === 1) {
      setMythVerdict(null);
      setMythReasonId(null);
      setEliminatedIds([]);
      setPickedCardId(null);
    } else {
      setSelectedOwnerId(null);
      setReturnPickedIds([]);
    }
    setPhaseSolved(false);
    setFeedback(null);
  };

  const toggleEliminate = (cardId: string) => {
    if (phaseSolved) return;
    setEliminatedIds((prev) =>
      prev.includes(cardId) ? prev.filter((id) => id !== cardId) : [...prev, cardId]
    );
    if (pickedCardId === cardId) {
      setPickedCardId(null);
    }
  };

  const handlePickCard = (cardId: string) => {
    if (phaseSolved) return;
    setPickedCardId(cardId);
    setEliminatedIds((prev) => prev.filter((id) => id !== cardId));
  };

  const handlePickReturnToken = (tokId: string) => {
    if (phaseSolved || returnPickedIds.includes(tokId) || returnPickedIds.length >= 5) return;
    setReturnPickedIds((prev) => [...prev, tokId]);
  };

  const handleRemoveReturnSlot = (slotIdx: number) => {
    if (phaseSolved || slotIdx >= returnPickedIds.length) return;
    setReturnPickedIds((prev) => prev.filter((_, i) => i !== slotIdx));
  };

  const handleSubmit = () => {
    if (phaseSolved) return;

    // Phase 0：新思維題（3 問猜真相 或 矛盾法庭）
    if (phaseIdx === 0) {
      if (round.newTask.kind === 'question_asker') {
        const qa = round.newTask;
        const ev = evaluateQuestionAskerGuess(qa, thinking.qaPickedId, thinking.qaAskedLog);
        const fb = buildQuestionAskerFeedback(qa, thinking.qaPickedId, ev);
        if (ev.passed) {
          setPhaseSolved(true);
        } else if (ev.reasonKey !== 'none_picked') {
          markMistake(unit.id, stageMeta.id, `eng3_s5_qa_${ev.reasonKey}`);
        }
        setFeedback({ message: fb.text, tone: fb.tone });
        return;
      }

      const cc = round.newTask;
      const ev = evaluateContradictionCourt(
        cc,
        thinking.ccSelectedClues,
        thinking.ccSelectedReasonId
      );
      const fb = buildContradictionCourtFeedback(cc, ev);
      if (ev.passed) {
        setPhaseSolved(true);
      } else if (ev.reasonKey !== 'incomplete_clues' && ev.reasonKey !== 'missing_reason') {
        markMistake(unit.id, stageMeta.id, `eng3_s5_cc_${cc.templateId}_${ev.reasonKey}`);
      }
      setFeedback({ message: fb.text, tone: fb.tone });
      return;
    }

    // Phase 1：既有經典邏輯題（抓錯法庭 或 線索排除法）
    if (phaseIdx === 1) {
      if (round.classicTask.kind === 'myth') {
        const m = round.classicTask;
        if (!mythVerdict) {
          setFeedback({
            message: '請先判決菜鳥偵探寫得「完全正確」還是「有錯，抓到了！」喔！',
            tone: 'hint',
          });
          return;
        }
        if (mythVerdict === 'right') {
          markMistake(unit.id, stageMeta.id, `eng3_s5_myth_verdict_${m.visualType}`);
          setFeedback({
            message: '再仔細用放大鏡檢查看看！菜鳥偵探真的犯了一個 Unit 3 最經典的小錯誤喔！',
            tone: 'hint',
          });
          return;
        }
        if (!mythReasonId) {
          setFeedback({
            message: '抓到錯誤了！請從右側選出講得通的中文白話理由。',
            tone: 'hint',
          });
          return;
        }
        const picked = m.reasons.find((r) => r.id === mythReasonId);
        if (picked?.isCorrect) {
          setPhaseSolved(true);
          setFeedback({
            message: `破案成功！正確寫法是「${m.correctedEn}」。可以點小喇叭聽聽正確發音喔！`,
            tone: 'success',
          });
        } else {
          markMistake(unit.id, stageMeta.id, `eng3_s5_myth_reason_${m.visualType}`);
          setFeedback({
            message: '這個理由跟菜鳥偵探犯的錯對不太上喔！再對照一次黑板上的英文線索挑選。',
            tone: 'hint',
          });
        }
        return;
      }

      const elim = round.classicTask;
      if (!pickedCardId) {
        setFeedback({
          message: '請先依照左側英文線索排除不符的卡片，並按下唯一正確失物的「就是它！」鈕！',
          tone: 'hint',
        });
        return;
      }
      if (pickedCardId === elim.correctCardId) {
        const winCard = elim.cards.find((c) => c.id === elim.correctCardId)!;
        setPhaseSolved(true);
        setFeedback({
          message: `推理精準！唯一符合全部線索的失物就是「${winCard.article} ${winCard.labelEn}」（${winCard.labelZh}）！`,
          tone: 'success',
        });
      } else {
        markMistake(unit.id, stageMeta.id, 'eng3_s5_elim_wrong');
        const chosen = elim.cards.find((c) => c.id === pickedCardId)!;
        const violated = elim.clues.find((c) => !c.predicate(chosen));
        setFeedback({
          message: violated
            ? `再核對一次線索「${violated.textEn}」喔！你選的 ${chosen.labelEn} 跟這句線索衝突，可以先幫它「標記排除」！`
            : '這張卡片和其中一條英文線索不符喔！逐句點擊小喇叭檢查「not」吧！',
          tone: 'hint',
        });
      }
      return;
    }

    // Phase 2（壓軸）：誠實歸還任務總監
    const ret = round.returnMission;
    const builtTexts = returnPickedIds.map(
      (id) => ret.tokenBank.find((t) => t.id === id)?.text ?? ''
    );
    const res = evaluateReturnMission(
      selectedOwnerId,
      builtTexts,
      ret.correctOwnerId,
      ret.distance,
      ret.item
    );

    if (res.valid) {
      const owner = ret.students.find((s) => s.id === ret.correctOwnerId)!;
      setPhaseSolved(true);
      setFeedback({
        message: `總監滿分結案！成功把失物誠實歸還給 ${owner.name}：「${res.sentence}」── 準備領取英語偵探金盃！`,
        tone: 'success',
      });
      return;
    }

    markMistake(unit.id, stageMeta.id, `eng3_s5_ret_${res.reason}`);
    const hintMap: Record<typeof res.reason, string> = {
      missing_owner: '請先從右側 3 位同學的自述中，點選「真正失主」喔！',
      incomplete_question: '請在下方點選 5 個英文詞塊，組出完整歸還問句（含問號 ?）！',
      wrong_owner: '失主好像認錯人囉！再同時核對失物的「顏色」和「文具名稱」，注意誰說了 not！',
      wrong_distance:
        ret.distance === 'near'
          ? '失主找對了！但你看圖上東西「拿在手上（近）」，問句要改用「this」喔！'
          : '失主找對了！但你看圖上小偵探「指著遠方桌上」，問句要改用「that」喔！',
      wrong_item: '失主找對了！檢查一下問句裡的文具單字有沒有放對。',
      wrong_order: '失主找對了！問句語序要先把「Is」放最前面，最後放「?」喔！',
    };
    setFeedback({ message: hintMap[res.reason], tone: 'hint' });
  };

  const handleNext = () => {
    stopEnglishSpeech();
    if (phaseIdx === 0) {
      setPhaseIdx(1);
      setMythVerdict(null);
      setMythReasonId(null);
      setEliminatedIds([]);
      setPickedCardId(null);
      setPhaseSolved(false);
      setFeedback(null);
    } else if (phaseIdx === 1) {
      setPhaseIdx(2);
      setSelectedOwnerId(null);
      setReturnPickedIds([]);
      setPhaseSolved(false);
      setFeedback(null);
    } else {
      markComplete(unit.id, stageMeta.id);
      setShowRule(true);
    }
  };

  const handleReplayNewRound = () => {
    stopEnglishSpeech();
    const nextRound = generateEng3Stage5DynamicRound(rng, {
      lastNewKind: lastNewKindRef.current,
      prevSignatures: seenSignaturesRef.current,
    });
    lastNewKindRef.current = nextRound.newKind;
    seenSignaturesRef.current.add(nextRound.newTask.signature);
    seenSignaturesRef.current.add(nextRound.signature);
    if (!hasCustomRng) {
      writeLastNewThinkingKind(unit.id, nextRound.newKind);
    }

    setRound(nextRound);
    setPhaseIdx(0);
    thinking.resetThinkingState();
    setMythVerdict(null);
    setMythReasonId(null);
    setEliminatedIds([]);
    setPickedCardId(null);
    setSelectedOwnerId(null);
    setReturnPickedIds([]);
    setPhaseSolved(false);
    setFeedback(null);
    setShowRule(false);
    setShowMission(false);
    markStageEnter(unit.id, stageMeta.id);
  };

  const newStepLabel =
    round.newTask.kind === 'question_asker' ? '1. 3 問猜真相' : '1. 矛盾法庭';
  const classicStepLabel =
    round.classicTask.kind === 'myth' ? '2. 抓錯法庭' : '2. 線索排除';
  const substageLabels = [newStepLabel, classicStepLabel, '3. 誠實歸還'] as const;

  const compactPrompt =
    phaseIdx === 0
      ? round.newTask.kind === 'question_asker'
        ? '任務 1（3 問猜真相）：最多問電腦 3 個英文問題（可點小喇叭），自己點擊卡片標記排除，隨時可「鎖定真相」！'
        : '任務 1（矛盾法庭）：交叉比對 A、B、C、D 四張線索，找出互相打架的 2 張卡並選出正確理由！'
      : phaseIdx === 1
        ? round.classicTask.kind === 'myth'
          ? '任務 2（抓錯法庭）：先判菜鳥偵探對錯，再選出講得通的中文白話理由！'
          : '任務 2（線索排除）：讀英文短句（可點小喇叭），將不符的卡片「標記排除」，找出唯一失物！'
        : '壓軸任務（誠實歸還總監）：讀同學自述選出真正失主，並依圖上遠近距離組出正確英文問句！';

  const submitLabel =
    phaseIdx === 0
      ? round.newTask.kind === 'question_asker'
        ? '鎖定真相'
        : '送出矛盾判決'
      : phaseIdx === 1
        ? round.classicTask.kind === 'myth'
          ? '送出抓錯判決'
          : '確認唯一失物'
        : '送出歸還任務';

  const nextLabel =
    phaseIdx === 0
      ? round.classicTask.kind === 'myth'
        ? '前進抓錯法庭'
        : '前進線索排除'
      : phaseIdx === 1
        ? '前進歸還總監'
        : '領取英語偵探金盃';

  const resetLabel =
    phaseIdx === 0 && round.newTask.kind === 'question_asker' ? '清除排除標記' : '重設本案';

  const overlay = showMission ? (
    <MissionCard
      stageLabel={`關卡 5｜${stageMeta.title}`}
      stepCurrent={phaseIdx + 1}
      stepTotal={3}
      title="英語偵探總監・動態 5 選 3 終極案件！"
      onStart={() => setShowMission(false)}
    >
      <p>
        本關從 5 種思維題型中動態抽出 <strong>3 大任務</strong>（每次重玩都會輪換新題型！）：
      </p>
      <p>
        ① <strong>{round.newTask.kind === 'question_asker' ? '3 問猜真相' : '矛盾法庭'}</strong> ➔ ②{' '}
        <strong>{round.classicTask.kind === 'myth' ? '菜鳥偵探抓錯法庭' : '英文短句線索排除'}</strong>{' '}
        ➔ ③ <strong>誠實歸還任務總監</strong>！
      </p>
    </MissionCard>
  ) : showRule ? (
    <RuleBanner
      stageTitle={stageMeta.title}
      ruleSummary={stageMeta.ruleSummary}
      badge={stageMeta.badge}
      hubLabel={unit.hubLabel ?? '偵探社'}
      ruleHeading="英語偵探社最高榮譽講評"
      successTag="偵探全破・恭喜奪得金盃！"
      onBackToHub={onBackToHub}
      onReplayNewRound={handleReplayNewRound}
      onNextStage={onNextStage}
    />
  ) : undefined;

  return (
    <StageLayout
      unit={unit}
      headerActions={<EnglishSpeechSpeedToggle variant="compact" tone="indigo" />}
      stageNumber={5}
      stageTitle={stageMeta.title}
      stepIndex={phaseIdx}
      totalSteps={3}
      compactPrompt={compactPrompt}
      feedbackMessage={feedback?.message ?? null}
      feedbackTone={feedback?.tone ?? 'info'}
      onBackToHub={onBackToHub}
      onReopenMission={() => setShowMission(true)}
      overlay={overlay}
      bottomControls={
        <>
          <div className="flex items-center gap-2">
            <button
              id="btn-reset-eng3-stage5"
              type="button"
              disabled={phaseSolved}
              onClick={() => resetCurrentPhase()}
              className="pit-btn px-4 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 disabled:opacity-40 border-2 border-slate-300 text-slate-800 font-extrabold text-sm flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>{resetLabel}</span>
            </button>
            <div className="hidden sm:flex items-center gap-1.5">
              {substageLabels.map((label, i) => (
                <span
                  key={label}
                  className={`text-xs font-black px-2.5 py-1 rounded-full border whitespace-nowrap ${
                    i === phaseIdx
                      ? 'bg-indigo-600 text-white border-indigo-800'
                      : i < phaseIdx
                        ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                        : 'bg-slate-100 text-slate-400 border-slate-200'
                  }`}
                >
                  {label}
                </span>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {phaseSolved && phaseIdx === 0 && (
              <SpeakButton
                testId="eng3-s5-new-solved-speak"
                text={round.newTask.solvedSpeakTextEn}
                variant="pill"
                label="聽正解發音"
                tone="emerald"
              />
            )}
            {!phaseSolved ? (
              <button
                id="btn-submit-eng3-stage5"
                data-testid="btn-submit-eng3-stage5"
                type="button"
                onClick={handleSubmit}
                className="pit-btn px-7 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-black text-lg shadow-[0_4px_0_#312e81] flex items-center gap-2 cursor-pointer"
              >
                <Check className="w-5 h-5 stroke-[3]" />
                <span>{submitLabel}</span>
              </button>
            ) : (
              <button
                id="btn-next-eng3-stage5"
                data-testid="btn-next-eng3-stage5"
                type="button"
                onClick={handleNext}
                className="pit-btn px-7 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-lg shadow-[0_4px_0_#065f46] flex items-center gap-2 cursor-pointer"
              >
                <span>{nextLabel}</span>
                {phaseIdx === 2 ? <Trophy className="w-5 h-5" /> : <ArrowRight className="w-5 h-5" />}
              </button>
            )}
          </div>
        </>
      }
    >
      <div
        data-testid="eng3-stage5-board"
        data-phase={phaseIdx}
        data-new-kind={round.newKind}
        data-classic-slot={round.classicSlot}
        className="w-full max-w-6xl flex flex-col items-center gap-2"
      >
        {/* Phase 0：新思維機制（3 問猜真相 ↔ 矛盾法庭） */}
        {phaseIdx === 0 && round.newTask.kind === 'question_asker' && (
          <QuestionAskerGame
            question={round.newTask}
            askedLog={thinking.qaAskedLog}
            eliminatedIds={thinking.qaEliminatedIds}
            pickedCandidateId={thinking.qaPickedId}
            solved={phaseSolved}
            accentTheme="indigo"
            idPrefix="eng3-qa"
            onAskQuestion={(pid) => {
              if (round.newTask.kind === 'question_asker') {
                thinking.askQuestion(round.newTask, pid);
              }
            }}
            onToggleEliminate={thinking.toggleQaEliminate}
            onPickCandidate={thinking.pickQaCandidate}
            renderCandidate={(cand, st) => {
              const p = cand.payload;
              if (p.subTheme === 'lost_item') {
                const color = ITEM_COLORS[p.colorId];
                return (
                  <div className="flex flex-col items-center justify-center gap-0.5 w-full">
                    <StationerySvg
                      item={p.item}
                      colorId={p.colorId}
                      className="w-11 h-11 xl:w-14 xl:h-14 shrink-0"
                    />
                    <div className="font-mono text-xs xl:text-sm font-black text-slate-900 leading-tight">
                      {p.phraseEn}
                    </div>
                    <div className="flex items-center justify-center gap-1 flex-wrap">
                      <span
                        className={`inline-flex items-center gap-1 text-[10px] font-black px-1.5 py-0.5 rounded-md border ${
                          st.eliminated
                            ? 'bg-slate-200 text-slate-600 border-slate-300'
                            : 'bg-slate-100 text-slate-800 border-slate-300'
                        }`}
                      >
                        <span
                          className="w-2 h-2 rounded-full shrink-0"
                          style={{ backgroundColor: color.fill }}
                        />
                        {color.en}
                      </span>
                      <span
                        className={`text-[10px] font-black px-1.5 py-0.5 rounded-md ${
                          st.eliminated
                            ? 'bg-slate-200 text-slate-600'
                            : p.distance === 'near'
                              ? 'bg-indigo-100 text-indigo-900'
                              : 'bg-amber-100 text-amber-950'
                        }`}
                      >
                        {p.distance === 'near' ? '近・this' : '遠・that'}
                      </span>
                    </div>
                  </div>
                );
              }

              return (
                <div className="flex flex-col items-center justify-center gap-1 py-1 w-full">
                  <div
                    className={`font-mono text-2xl xl:text-3xl font-black tracking-wide leading-none ${
                      st.eliminated ? 'text-slate-500' : 'text-indigo-950'
                    }`}
                  >
                    {p.word}
                  </div>
                  <span className="text-[11px] font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-full">
                    {p.zhHint}
                  </span>
                </div>
              );
            }}
            renderCandidateAction={(cand, _st, idx) => (
              <SpeakButton
                testId={`eng3-qa-cand-speak-${idx}`}
                text={cand.payload.speakTextEn}
                variant="icon"
                tone="light"
                ariaLabel={`聽 ${cand.code} 英文發音：${cand.payload.speakTextEn}`}
              />
            )}
            renderPromptAction={(prompt, idx) => {
              if (round.newTask.kind !== 'question_asker') return null;
              const en = round.newTask.promptSpeakMap[prompt.id];
              if (!en) return null;
              return (
                <SpeakButton
                  testId={`eng3-qa-prompt-speak-${idx}`}
                  text={en}
                  variant="icon"
                  tone="light"
                  ariaLabel={`聽第 ${idx + 1} 題英文問句發音：${en}`}
                />
              );
            }}
          />
        )}

        {phaseIdx === 0 && round.newTask.kind === 'contradiction_court' && (
          <ContradictionCourtGame
            question={round.newTask}
            selectedClueIds={thinking.ccSelectedClues}
            selectedReasonId={thinking.ccSelectedReasonId}
            solved={phaseSolved}
            accentTheme="indigo"
            idPrefix="eng3-cc"
            onToggleClue={thinking.toggleCcClue}
            onSelectReason={thinking.selectCcReason}
            renderClueAction={(clue) => {
              if (round.newTask.kind !== 'contradiction_court') return null;
              const en = round.newTask.clueSpeakMap[clue.id];
              if (!en) return null;
              return (
                <SpeakButton
                  testId={`eng3-cc-clue-speak-${clue.code}`}
                  text={en}
                  variant="icon"
                  tone="light"
                  ariaLabel={`聽線索 ${clue.code} 英文發音：${en}`}
                />
              );
            }}
          />
        )}

        {/* Phase 1：既有經典題 (a) 菜鳥偵探抓錯法庭 */}
        {phaseIdx === 1 && round.classicTask.kind === 'myth' && (
          <div
            data-testid="eng3-s5-myth"
            className="w-full max-w-5xl grid grid-cols-1 md:grid-cols-[1.05fr_1fr] gap-4 items-stretch"
          >
            <section className="bg-white rounded-3xl border-2 border-indigo-300 p-4 flex flex-col items-center justify-between gap-3 shadow-xs">
              <div className="w-full flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-black bg-indigo-100 text-indigo-900 px-3 py-1 rounded-full">
                  <Scale className="w-3.5 h-3.5" />
                  <span>{round.classicTask.rookieName} 的紀錄</span>
                </span>
                {(round.classicTask.visualType === 'phonics_ie' || phaseSolved) && (
                  <SpeakButton
                    testId="eng3-s5-myth-speak"
                    text={round.classicTask.speakText}
                    variant="pill"
                    label={phaseSolved ? '聽正確發音' : `聽 ${round.classicTask.speakText}`}
                    tone={phaseSolved ? 'emerald' : 'indigo'}
                  />
                )}
              </div>

              <p className="text-sm lg:text-base font-extrabold text-slate-800 text-center">
                {round.classicTask.sceneZh}
              </p>

              {round.classicTask.visualType === 'far_this' &&
                round.classicTask.visualItem &&
                round.classicTask.visualColor && (
                  <ClassroomDistanceSvg
                    item={round.classicTask.visualItem}
                    colorId={round.classicTask.visualColor}
                    distance="far"
                    className="w-[290px] max-w-full h-[132px]"
                  />
                )}
              {round.classicTask.visualType === 'article_eraser' &&
                round.classicTask.visualColor && (
                  <StationerySvg
                    item="eraser"
                    colorId={round.classicTask.visualColor}
                    className="w-24 h-24"
                  />
                )}
              {round.classicTask.visualType === 'phonics_ie' && (
                <EnglishStorybookFrame
                  testId="eng3-s5-myth-art"
                  assetKey="u3MagicEForest"
                  alt="魔法 e 雙岸金色木橋無字水彩繪本插畫"
                  className="w-full max-w-[260px] h-[96px] xl:h-[112px] rounded-2xl border-2 border-indigo-200 shadow-2xs"
                />
              )}
              {round.classicTask.visualType !== 'far_this' &&
                round.classicTask.visualType !== 'article_eraser' &&
                round.classicTask.visualType !== 'phonics_ie' && (
                  <EnglishStorybookFrame
                    testId="eng3-s5-myth-art"
                    assetKey="u3HonestReturn"
                    alt="走廊上同學誠實對話歸還筆袋的水彩繪本插畫"
                    className="w-full max-w-[260px] h-[96px] xl:h-[112px] rounded-2xl border-2 border-indigo-200 shadow-2xs"
                  />
                )}

              <div className="w-full bg-slate-900 text-amber-200 rounded-2xl px-4 py-3.5 border-2 border-amber-400 text-center">
                <div className="text-[11px] font-bold text-slate-400 mb-0.5">菜鳥寫的內容</div>
                <div className="text-2xl lg:text-3xl font-black font-mono">
                  {round.classicTask.wrongClaimEn}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5 w-full">
                <button
                  id="eng3-s5-verdict-right"
                  data-testid="eng3-s5-verdict-right"
                  type="button"
                  disabled={phaseSolved}
                  onClick={() => {
                    setMythVerdict('right');
                    setMythReasonId(null);
                  }}
                  className={`pit-btn touch-target min-h-[52px] rounded-2xl border-2 text-base font-black cursor-pointer transition-all ${
                    mythVerdict === 'right'
                      ? 'bg-emerald-600 text-white border-emerald-900 shadow-[0_3px_0_#064e3b]'
                      : 'bg-slate-50 hover:bg-emerald-50 border-slate-300 text-slate-900'
                  }`}
                >
                  完全正確
                </button>
                <button
                  id="eng3-s5-verdict-wrong"
                  data-testid="eng3-s5-verdict-wrong"
                  type="button"
                  disabled={phaseSolved}
                  onClick={() => setMythVerdict('wrong')}
                  className={`pit-btn touch-target min-h-[52px] rounded-2xl border-2 text-base font-black cursor-pointer transition-all ${
                    mythVerdict === 'wrong'
                      ? 'bg-indigo-600 text-white border-indigo-900 shadow-[0_3px_0_#312e81]'
                      : 'bg-slate-50 hover:bg-indigo-50 border-slate-300 text-slate-900'
                  }`}
                >
                  有錯，抓到了！
                </button>
              </div>
            </section>

            <section className="bg-white rounded-3xl border-2 border-slate-300 p-4 flex flex-col justify-center gap-3 shadow-xs">
              {mythVerdict === 'wrong' ? (
                <>
                  <div className="text-sm font-black text-indigo-900 bg-indigo-50 border border-indigo-200 rounded-xl px-3.5 py-2">
                    請選出「錯在哪裡」的正確中文理由：
                  </div>
                  <div className="flex flex-col gap-2.5">
                    {round.classicTask.reasons.map((r, idx) => {
                      const isSel = mythReasonId === r.id;
                      return (
                        <button
                          key={r.id}
                          id={`eng3-s5-reason-${idx}`}
                          data-testid={`eng3-s5-reason-${idx}`}
                          data-correct={r.isCorrect ? 'true' : 'false'}
                          type="button"
                          disabled={phaseSolved}
                          onClick={() => setMythReasonId(r.id)}
                          className={`pit-btn touch-target min-h-[60px] rounded-2xl border-2 px-4 py-2 text-left text-sm lg:text-base font-extrabold leading-snug cursor-pointer transition-all ${
                            isSel
                              ? 'bg-indigo-600 text-white border-indigo-900 shadow-[0_3px_0_#312e81]'
                              : 'bg-slate-50 hover:bg-indigo-50 border-slate-300 text-slate-900'
                          }`}
                        >
                          {r.text}
                        </button>
                      );
                    })}
                  </div>
                </>
              ) : (
                <div className="text-center space-y-2 px-4">
                  <div className="w-12 h-12 mx-auto rounded-2xl bg-indigo-100 text-indigo-700 flex items-center justify-center">
                    <Scale className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-black text-slate-900">先在左側做出判決</h3>
                  <p className="text-sm font-bold text-slate-600 leading-relaxed">
                    檢查發音分類、a／an、近遠距離與肯定簡答縮寫！若你選「<strong>有錯，抓到了！</strong>」，這裡會出現理由選項。
                  </p>
                </div>
              )}
            </section>
          </div>
        )}

        {/* Phase 1：既有經典題 (b) 失物歸屬線索推理（英文短句排除法，無紅叉灰化） */}
        {phaseIdx === 1 && round.classicTask.kind === 'elimination' && (
          <div
            data-testid="eng3-s5-elimination"
            data-correct-card={round.classicTask.correctCardId}
            className="w-full max-w-5xl grid grid-cols-1 md:grid-cols-[0.82fr_1.28fr] gap-4 items-stretch"
          >
            {/* 左：英文短句線索列（皆附手動小喇叭） */}
            <section className="bg-white rounded-3xl border-2 border-indigo-300 p-4 flex flex-col justify-between gap-3 shadow-xs">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-black bg-indigo-600 text-white px-3 py-1 rounded-full">
                    <Search className="w-3.5 h-3.5" />
                    <span>英文線索卡（共 {round.classicTask.clues.length} 條）</span>
                  </span>
                  <EnglishStorybookFrame
                    testId="eng3-s5-elim-art"
                    assetKey="u3LostFound"
                    alt="教室失物招領現場水彩縮圖"
                    objectPositionClass="object-top"
                    className="hidden sm:block w-[76px] aspect-video rounded-xl border border-indigo-200 shrink-0"
                  />
                </div>
                <p className="text-xs font-bold text-slate-600">
                  點小喇叭聽英文，逐條在右側灰化「標記排除」不符的失物！
                </p>

                <div className="flex flex-col gap-2.5 pt-1">
                  {round.classicTask.clues.map((clue, idx) => (
                    <div
                      key={clue.id}
                      className="rounded-2xl bg-indigo-50 border-2 border-indigo-200 px-3 py-2 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <span className="text-[10px] font-black text-indigo-700 block">
                          CLUE {idx + 1}
                        </span>
                        <span className="text-base lg:text-lg font-black text-slate-900">
                          {clue.textEn}
                        </span>
                      </div>
                      <SpeakButton
                        testId={`eng3-s5-clue-speak-${idx}`}
                        text={clue.textEn}
                        variant="icon"
                        tone="light"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="text-xs font-bold text-slate-500 bg-slate-100 rounded-xl px-3 py-2">
                已排除 {eliminatedIds.length} ∕ 4 張・最後留下唯一正解按「就是它！」
              </div>
            </section>

            {/* 右：4 張失物卡（雙按鈕：無紅叉標記排除 ＋ 就是它！） */}
            <section className="grid grid-cols-2 gap-3">
              {round.classicTask.cards.map((card) => {
                const isElim = eliminatedIds.includes(card.id);
                const isPicked = pickedCardId === card.id;
                const isCorrect =
                  round.classicTask.kind === 'elimination' &&
                  card.id === round.classicTask.correctCardId;
                return (
                  <div
                    key={card.id}
                    data-testid={`eng3-s5-card-${card.id}`}
                    data-correct={isCorrect ? 'true' : 'false'}
                    data-eliminated={isElim ? 'true' : 'false'}
                    className={`rounded-3xl border-2 p-3 flex flex-col items-center justify-between gap-2 transition-all ${
                      isElim
                        ? 'bg-slate-200/75 border-slate-300 opacity-55 grayscale'
                        : isPicked
                          ? 'bg-indigo-50 border-indigo-600 ring-3 ring-indigo-300 shadow-[0_4px_0_#4338ca]'
                          : 'bg-white border-slate-300 shadow-xs'
                    }`}
                  >
                    <div className="w-full flex items-center justify-between">
                      <span className="text-xs font-black text-slate-600">{card.labelZh}</span>
                      {isElim && (
                        <span className="text-[10px] font-black bg-slate-600 text-white px-2 py-0.5 rounded-full">
                          已排除
                        </span>
                      )}
                    </div>

                    <StationerySvg
                      item={card.item}
                      colorId={card.colorId}
                      className="w-16 h-16"
                    />

                    <div className="text-base font-black text-slate-900 font-mono">
                      {card.labelEn}
                    </div>

                    <div className="grid grid-cols-2 gap-1.5 w-full">
                      <button
                        id={`eng3-s5-elim-${card.id}`}
                        data-testid={`eng3-s5-elim-${card.id}`}
                        type="button"
                        disabled={phaseSolved}
                        onClick={() => toggleEliminate(card.id)}
                        className="touch-target min-h-[48px] rounded-xl border-2 border-slate-300 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-black inline-flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <EyeOff className="w-3.5 h-3.5 shrink-0" />
                        <span>{isElim ? '取消排除' : '標記排除'}</span>
                      </button>

                      <button
                        id={`eng3-s5-pick-${card.id}`}
                        data-testid={`eng3-s5-pick-${card.id}`}
                        type="button"
                        disabled={phaseSolved}
                        onClick={() => handlePickCard(card.id)}
                        className={`touch-target min-h-[48px] rounded-xl border-2 text-xs font-black cursor-pointer transition-all ${
                          isPicked
                            ? 'bg-indigo-600 text-white border-indigo-900'
                            : 'bg-amber-100 hover:bg-amber-200 text-amber-950 border-amber-400'
                        }`}
                      >
                        就是它！
                      </button>
                    </div>
                  </div>
                );
              })}
            </section>
          </div>
        )}

        {/* Phase 2（壓軸）：誠實歸還任務總監（送出前絕不代檢） */}
        {phaseIdx === 2 && (
          <div
            data-testid="eng3-s5-return"
            data-correct-owner={round.returnMission.correctOwnerId}
            data-expected-tokens={JSON.stringify(round.returnMission.expectedTokens)}
            className="w-full max-w-5xl flex flex-col gap-2.5"
          >
            {/* 上列：左（失物與近遠距離圖）＋ 右（3 位同學自述線索） */}
            <div className="grid grid-cols-1 md:grid-cols-[0.92fr_1.18fr] gap-3 items-stretch">
              <section className="bg-white rounded-3xl border-2 border-indigo-300 p-3 flex flex-col items-center justify-center gap-1.5 shadow-xs">
                <div className="w-full flex items-center justify-between gap-2 px-1">
                  <span className="text-xs font-black bg-indigo-100 text-indigo-900 px-3 py-0.5 rounded-full">
                    拾獲失物：{ITEM_COLORS[round.returnMission.colorId].zh}
                    {STATIONERY_MAP[round.returnMission.item].zhLabel}
                  </span>
                  <EnglishStorybookFrame
                    testId="eng3-s5-return-art"
                    assetKey="u3HonestReturn"
                    alt="走廊上誠實歸還失物水彩縮圖"
                    className="hidden sm:block w-[72px] aspect-video rounded-lg border border-indigo-200 shrink-0"
                  />
                </div>
                <ClassroomDistanceSvg
                  item={round.returnMission.item}
                  colorId={round.returnMission.colorId}
                  distance={round.returnMission.distance}
                  className="w-[292px] max-w-full h-[132px]"
                />
              </section>

              <section className="bg-white rounded-3xl border-2 border-slate-300 p-3 flex flex-col justify-center gap-1.5 shadow-xs">
                <div className="text-xs font-black text-slate-700 flex items-center gap-1.5">
                  <UserCheck className="w-4 h-4 text-indigo-600" />
                  <span>1. 讀同學的誠實自述，選出真正失主：</span>
                </div>
                {round.returnMission.students.map((stu) => {
                  const isSel = selectedOwnerId === stu.id;
                  return (
                    <div key={stu.id} className="flex items-center gap-2">
                      <button
                        id={`eng3-s5-owner-${stu.id}`}
                        data-testid={`eng3-s5-owner-${stu.id}`}
                        type="button"
                        disabled={phaseSolved}
                        onClick={() => setSelectedOwnerId(stu.id)}
                        className={`pit-btn touch-target flex-1 min-h-[48px] rounded-2xl border-2 px-3.5 py-1.5 flex items-center justify-between gap-2 text-left cursor-pointer transition-all ${
                          isSel
                            ? 'bg-indigo-600 text-white border-indigo-900 shadow-[0_2px_0_#312e81]'
                            : 'bg-slate-50 hover:bg-indigo-50 border-slate-300 text-slate-900'
                        }`}
                      >
                        <span className="inline-flex items-center gap-2 font-black text-sm shrink-0">
                          <span
                            className="w-6 h-6 rounded-full text-white text-xs font-black flex items-center justify-center"
                            style={{ backgroundColor: stu.avatarColor }}
                          >
                            {stu.name[0]}
                          </span>
                          <span>{stu.name}</span>
                        </span>
                        <span
                          className={`text-sm lg:text-base font-black ${
                            isSel ? 'text-amber-200' : 'text-slate-800'
                          }`}
                        >
                          &ldquo;{stu.speechEn}&rdquo;
                        </span>
                      </button>

                      <SpeakButton
                        testId={`eng3-s5-owner-speak-${stu.id}`}
                        text={stu.speechEn}
                        variant="icon"
                        tone="light"
                      />
                    </div>
                  );
                })}
              </section>
            </div>

            {/* 下列：2. 依近／遠距離組出歸還問句（送出前零代檢） */}
            <section className="bg-white rounded-3xl border-2 border-amber-300 px-4 py-3 flex flex-col items-center gap-2 shadow-xs">
              <div className="w-full flex items-center justify-between gap-2 flex-wrap">
                <span className="text-xs font-black text-slate-700">
                  2. 依上方圖中「遠近距離」，點選 5 個詞塊組出正確歸還問句（送出前不代檢）：
                </span>
                {phaseSolved && (
                  <SpeakButton
                    testId="eng3-s5-ret-speak"
                    text={round.returnMission.expectedSentence}
                    variant="pill"
                    label="跟唸歸還問句"
                    tone="emerald"
                  />
                )}
              </div>

              <div className="w-full bg-slate-900 rounded-2xl px-3 py-2 flex items-center justify-center gap-2 flex-wrap">
                {[0, 1, 2, 3, 4].map((slotIdx) => {
                  const tokId = returnPickedIds[slotIdx];
                  const tokText = tokId
                    ? round.returnMission.tokenBank.find((t) => t.id === tokId)?.text
                    : null;
                  return (
                    <button
                      key={slotIdx}
                      id={`eng3-s5-slot-${slotIdx}`}
                      data-testid={`eng3-s5-slot-${slotIdx}`}
                      type="button"
                      disabled={phaseSolved || !tokText}
                      onClick={() => handleRemoveReturnSlot(slotIdx)}
                      className={`touch-target min-w-[68px] h-[48px] px-3 rounded-xl border-2 text-lg font-black transition-all ${
                        tokText
                          ? 'bg-amber-400 text-slate-950 border-white cursor-pointer'
                          : 'bg-slate-800 text-slate-500 border-slate-600 border-dashed cursor-default'
                      }`}
                    >
                      {tokText ?? slotIdx + 1}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center justify-center gap-2 flex-wrap">
                {round.returnMission.tokenBank.map((tile) => {
                  const used = returnPickedIds.includes(tile.id);
                  return (
                    <button
                      key={tile.id}
                      id={`eng3-s5-tok-${tile.id}`}
                      data-testid={`eng3-s5-tok-${tile.id}`}
                      data-token={tile.text}
                      type="button"
                      disabled={used || phaseSolved || returnPickedIds.length >= 5}
                      onClick={() => handlePickReturnToken(tile.id)}
                      className={`pit-btn touch-target min-w-[68px] h-[48px] px-3.5 rounded-xl border-2 text-lg font-black transition-all ${
                        used
                          ? 'bg-slate-100 text-slate-300 border-slate-200 cursor-default'
                          : 'bg-indigo-50 hover:bg-indigo-100 text-indigo-950 border-indigo-400 shadow-[0_2px_0_#4338ca] cursor-pointer'
                      }`}
                    >
                      {tile.text}
                    </button>
                  );
                })}
              </div>
            </section>
          </div>
        )}
      </div>
    </StageLayout>
  );
};
