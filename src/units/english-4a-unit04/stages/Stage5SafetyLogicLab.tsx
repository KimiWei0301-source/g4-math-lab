import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  EyeOff,
  PackageCheck,
  RotateCcw,
  Scale,
  Search,
  ShieldAlert,
  Sparkles,
  Trophy,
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
  evaluateDeployment,
  SUPPLY_LIST,
  SUPPLY_MAP,
  type ClassroomSpotId,
  type DeploymentPlacements,
  type SupplyItemId,
} from '../../../utils/englishUnit04Engine';
import { EnglishSpeechSpeedToggle } from '../../english-shared/EnglishSpeechSpeedToggle';
import { EnglishStorybookFrame } from '../../english-shared/EnglishStorybookFrame';
import type { StageProps } from '../../math-4a-unit09/stages/Stage1TankFiller';
import {
  InteractiveClassroomMap,
  SpatialCloseupSvg,
  SupplyItemSvg,
} from '../components/EnglishUnit04Visuals';
import { ENGLISH_UNIT04_STAGES } from '../data/stages';
import {
  generateEng4Stage5DynamicRound,
  type Eng4Stage5DynamicRound,
} from '../utils/englishUnit04Generator';

/**
 * 康軒四上英語 Unit 4・關卡 5【英語防災總監邏輯挑戰室】（動態 5 選 3 題型輪替池）
 * 每輪動態組成 3 種高階思維任務（100% 保留原有 3 種題型）：
 * 1. 新思維機制（3 問猜真相 ↔ 矛盾法庭，相鄰輪次優先切換）
 * 2. 既有經典邏輯題（菜鳥安全員抓錯法庭 或 教室尋寶線索排除法 隨機抽 1 題）
 * 3. 壓軸多解任務（防災物資開放式多解部署，>= 2 組正解，送出前絕不代檢或顯示打勾！）
 */
export const Stage5SafetyLogicLab: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng: rngProp,
}) => {
  const stageMeta = ENGLISH_UNIT04_STAGES[4];
  const { markStageEnter, markMistake, markComplete } = useProgress();
  const hasCustomRng = Boolean(rngProp);
  const rng = rngProp ?? Math.random;

  const [round, setRound] = useState<Eng4Stage5DynamicRound>(() => {
    const lastKind = hasCustomRng ? undefined : readLastNewThinkingKind(unit.id);
    const created = generateEng4Stage5DynamicRound(rng, { lastNewKind: lastKind });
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

  // 既有經典題：(a) 抓錯法庭
  const [mythVerdict, setMythVerdict] = useState<'right' | 'wrong' | null>(null);
  const [mythReasonId, setMythReasonId] = useState<string | null>(null);

  // 既有經典題：(b) 無紅叉灰化排除法
  const [eliminatedSpots, setEliminatedSpots] = useState<ClassroomSpotId[]>([]);
  const [pickedSpotId, setPickedSpotId] = useState<ClassroomSpotId | null>(null);

  // 壓軸：(c) 防災物資開放式多解部署（violatedRuleIds 僅於按下驗收失敗後才填入！）
  const [activeSupply, setActiveSupply] = useState<SupplyItemId>('helmet');
  const [placements, setPlacements] = useState<DeploymentPlacements>({});
  const [violatedRuleIds, setViolatedRuleIds] = useState<string[]>([]);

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
        thinking.clearQaMarks();
      } else {
        thinking.resetCcSelection();
      }
      setFeedback(null);
      return;
    } else if (target === 1) {
      setMythVerdict(null);
      setMythReasonId(null);
      setEliminatedSpots([]);
      setPickedSpotId(null);
    } else {
      setActiveSupply('helmet');
      setPlacements({});
      setViolatedRuleIds([]);
    }
    setPhaseSolved(false);
    setFeedback(null);
  };

  const toggleEliminateSpot = (spotId: ClassroomSpotId) => {
    if (phaseSolved) return;
    setEliminatedSpots((prev) =>
      prev.includes(spotId) ? prev.filter((id) => id !== spotId) : [...prev, spotId]
    );
    if (pickedSpotId === spotId) {
      setPickedSpotId(null);
    }
  };

  const handlePickElimSpot = (spotId: ClassroomSpotId) => {
    if (phaseSolved) return;
    setPickedSpotId(spotId);
    setEliminatedSpots((prev) => prev.filter((id) => id !== spotId));
  };

  const deployedBySpot: Partial<Record<ClassroomSpotId, SupplyItemId>> = {};
  for (const s of SUPPLY_LIST) {
    const sp = placements[s.id];
    if (sp) deployedBySpot[sp] = s.id;
  }

  const handleClickDeploySpot = (spotId: ClassroomSpotId) => {
    if (phaseSolved) return;
    setViolatedRuleIds([]);

    const occupant = deployedBySpot[spotId];
    if (occupant) {
      // 點擊已有物資的格位 -> 移回備用區，並切為目前手持物資方便重放
      setPlacements((prev) => {
        const next = { ...prev };
        delete next[occupant];
        return next;
      });
      setActiveSupply(occupant);
      return;
    }

    // 放入目前選中的物資（若該物資原本在別格則直接移動過去）
    const nextPlacements: DeploymentPlacements = {
      ...placements,
      [activeSupply]: spotId,
    };
    setPlacements(nextPlacements);

    // 貼心自動切到下一件尚未擺放的物資（不代判對錯）
    const nextUnplaced = round.deployment.requiredItems.find((it) => !nextPlacements[it]);
    if (nextUnplaced) {
      setActiveSupply(nextUnplaced);
    }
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
          markMistake(unit.id, stageMeta.id, `eng4_s5_qa_${ev.reasonKey}`);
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
        markMistake(unit.id, stageMeta.id, `eng4_s5_cc_${cc.templateId}_${ev.reasonKey}`);
      }
      setFeedback({ message: fb.text, tone: fb.tone });
      return;
    }

    // Phase 1：既有經典邏輯題（抓錯法庭 或 教室尋寶線索排除法）
    if (phaseIdx === 1) {
      if (round.classicTask.kind === 'myth') {
        const m = round.classicTask.task;
        if (!mythVerdict) {
          setFeedback({
            message: '請先判決菜鳥安全員說得「完全正確」還是「有錯，抓到了！」喔！',
            tone: 'hint',
          });
          return;
        }
        if (mythVerdict === 'right') {
          markMistake(unit.id, stageMeta.id, `eng4_s5_myth_verdict_${m.visualType}`);
          setFeedback({
            message: '再仔細檢查看看！菜鳥安全員真的犯了一個 Unit 4 很常見的小錯誤喔！',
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
            message: `破案成功！正確說法是「${m.correctedEn}」。可以點小喇叭聽聽正確發音喔！`,
            tone: 'success',
          });
        } else {
          markMistake(unit.id, stageMeta.id, `eng4_s5_myth_reason_${m.visualType}`);
          setFeedback({
            message: '這個理由跟菜鳥安全員犯的錯對不太上喔！再對照一次左側線索挑選。',
            tone: 'hint',
          });
        }
        return;
      }

      const elim = round.classicTask.task;
      if (!pickedSpotId) {
        setFeedback({
          message: '請先依照左側英文否定線索排除不符的格位，再按下唯一正解的「就是這裡！」鈕！',
          tone: 'hint',
        });
        return;
      }
      if (pickedSpotId === elim.correctSpotId) {
        const winSpot = elim.cards.find((c) => c.id === elim.correctSpotId)!;
        setPhaseSolved(true);
        setFeedback({
          message: `推理精準！唯一符合全部線索的位置就是「${winSpot.phraseEn}」（${winSpot.zhLabel}）！`,
          tone: 'success',
        });
      } else {
        markMistake(unit.id, stageMeta.id, 'eng4_s5_elim_wrong');
        const chosen = elim.cards.find((c) => c.id === pickedSpotId)!;
        const violated = elim.clues.find((c) => !c.predicate(chosen));
        setFeedback({
          message: violated
            ? `再核對一次線索「${violated.textEn}」喔！你選的「${chosen.zhLabel}」剛好被這句排除了，可以先幫它「標記排除」！`
            : '這個位置和其中一條英文線索衝突喔！逐句點小喇叭檢查「not」吧！',
          tone: 'hint',
        });
      }
      return;
    }

    // Phase 2（壓軸）：開放式多解物資部署（只在按下「啟動地震演練驗收」才進行規則檢核！）
    const dep = round.deployment;
    const res = evaluateDeployment(placements, dep.rules, dep.requiredItems);

    if (res.incomplete) {
      setViolatedRuleIds([]);
      setFeedback({
        message: '還有防災物資沒放進教室喔！請把 3 件物資（頭盔、手電筒、飲用水）都放好再按驗收！',
        tone: 'hint',
      });
      return;
    }

    if (res.duplicateSpot) {
      setViolatedRuleIds([]);
      markMistake(unit.id, stageMeta.id, 'eng4_s5_dep_dup');
      setFeedback({
        message: '每個格位只能放 1 件防災物資喔，請分開擺放！',
        tone: 'hint',
      });
      return;
    }

    if (res.valid) {
      setViolatedRuleIds([]);
      setPhaseSolved(true);
      setFeedback({
        message: `演練驗收大成功！你的部署完全符合全部 3 條英文指令（本題共有 ${dep.solutionCount} 種合法擺法，這就是其中一組完美方案）！`,
        tone: 'success',
      });
      return;
    }

    setViolatedRuleIds(res.violatedRuleIds);
    markMistake(unit.id, stageMeta.id, 'eng4_s5_dep_rule_violated');
    const firstBad = dep.rules.find((r) => r.id === res.violatedRuleIds[0]);
    setFeedback({
      message: firstBad
        ? `有 ${res.violatedRuleIds.length} 條英文指令（已標記金色外框）還沒達成喔！檢查看看：「${firstBad.textEn}」（${firstBad.textZhHint}）！`
        : '請再核對左側 3 條英文指令，點教室裡已放好的物資即可拿起來重放！',
      tone: 'hint',
    });
  };

  const handleNext = () => {
    stopEnglishSpeech();
    if (phaseIdx === 0) {
      setPhaseIdx(1);
      setMythVerdict(null);
      setMythReasonId(null);
      setEliminatedSpots([]);
      setPickedSpotId(null);
      setPhaseSolved(false);
      setFeedback(null);
    } else if (phaseIdx === 1) {
      setPhaseIdx(2);
      setActiveSupply('helmet');
      setPlacements({});
      setViolatedRuleIds([]);
      setPhaseSolved(false);
      setFeedback(null);
    } else {
      markComplete(unit.id, stageMeta.id);
      setShowRule(true);
    }
  };

  const handleReplayNewRound = () => {
    stopEnglishSpeech();
    const nextRound = generateEng4Stage5DynamicRound(rng, {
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
    setEliminatedSpots([]);
    setPickedSpotId(null);
    setActiveSupply('helmet');
    setPlacements({});
    setViolatedRuleIds([]);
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
  const substageLabels = [newStepLabel, classicStepLabel, '3. 物資部署'] as const;

  const placedCount = round.deployment.requiredItems.filter((it) => Boolean(placements[it])).length;

  const compactPrompt =
    phaseIdx === 0
      ? round.newTask.kind === 'question_asker'
        ? '任務 1（3 問猜真相）：最多問電腦 3 個英文方位問題（可點小喇叭），自己點藏寶卡標記排除，隨時可「鎖定真相」！'
        : '任務 1（矛盾法庭）：交叉比對 A、B、C、D 四張線索，找出互相打架的 2 張卡並選出正確理由！'
      : phaseIdx === 1
        ? round.classicTask.kind === 'myth'
          ? '任務 2（抓錯法庭）：判決菜鳥安全員說得對不對，抓到錯誤後選出最合理的中文理由！'
          : `任務 2（線索排除）：讀左側 3 條英文否定線索，排除不符位置，按下「${round.classicTask.task.itemZh}」所在的「就是這裡！」`
        : '壓軸任務（物資部署）：讀左側 3 條英文指令，把 3 件物資放到教室 6 格位中，最後按「啟動地震演練驗收」！';

  const submitLabel =
    phaseIdx === 0
      ? round.newTask.kind === 'question_asker'
        ? '鎖定真相'
        : '送出矛盾判決'
      : phaseIdx === 1
        ? round.classicTask.kind === 'myth'
          ? '宣判結果'
          : '鎖定藏寶位置'
        : '啟動地震演練驗收';

  const nextLabel =
    phaseIdx === 0
      ? round.classicTask.kind === 'myth'
        ? '前進第 2 題：抓錯法庭'
        : '前進第 2 題：線索排除'
      : phaseIdx === 1
        ? '前進第 3 題：物資部署'
        : '領取防災指揮官金盃';

  const resetLabel =
    phaseIdx === 0 && round.newTask.kind === 'question_asker' ? '清除排除標記' : '重設本小題';

  const overlay = showMission ? (
    <MissionCard
      stageLabel={`關卡 5｜${stageMeta.title}`}
      stepCurrent={phaseIdx + 1}
      stepTotal={3}
      title="英語防災總監・動態 5 選 3 邏輯考驗！"
      onStart={() => setShowMission(false)}
    >
      <p>
        本關從 5 種思維題型中動態抽出 <strong>3 大任務</strong>（每次重玩都會輪換新題型！）：
      </p>
      <p>
        ① <strong>{round.newTask.kind === 'question_asker' ? '3 問猜真相' : '矛盾法庭'}</strong> ➔ ②{' '}
        <strong>{round.classicTask.kind === 'myth' ? '抓錯法庭' : '線索排除'}</strong> ➔ ③{' '}
        <strong>防災物資多解部署</strong>！
      </p>
    </MissionCard>
  ) : showRule ? (
    <RuleBanner
      stageTitle={stageMeta.title}
      ruleSummary={stageMeta.ruleSummary}
      badge={stageMeta.badge}
      hubLabel={unit.hubLabel ?? '防災基地'}
      ruleHeading="防災總監的通關祕訣"
      successTag="全單元滿貫・贏得防災指揮官金盃！"
      onBackToHub={onBackToHub}
      onReplayNewRound={handleReplayNewRound}
      onNextStage={onNextStage}
    />
  ) : undefined;

  return (
    <StageLayout
      unit={unit}
      headerActions={<EnglishSpeechSpeedToggle variant="compact" tone="cyan" />}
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
              id="btn-reset-eng4-stage5"
              type="button"
              disabled={phaseSolved}
              onClick={() => resetCurrentPhase()}
              className="pit-btn px-4 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 disabled:opacity-40 border-2 border-slate-300 text-slate-800 font-extrabold text-sm flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>{resetLabel}</span>
            </button>
            <div className="hidden sm:flex items-center gap-1.5">
              {substageLabels.map((label, idx) => (
                <span
                  key={label}
                  className={`text-xs font-black px-2.5 py-1 rounded-full border whitespace-nowrap ${
                    idx === phaseIdx
                      ? 'bg-cyan-700 text-white border-cyan-900'
                      : idx < phaseIdx
                        ? 'bg-emerald-100 text-emerald-900 border-emerald-400'
                        : 'bg-slate-100 text-slate-500 border-slate-200'
                  }`}
                >
                  {idx < phaseIdx ? `✓ ${label}` : label}
                </span>
              ))}
            </div>
            {phaseIdx === 2 && (
              <span className="text-xs font-bold text-slate-600 hidden xl:inline whitespace-nowrap">
                已擺放 {placedCount} ∕ 3 件
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {phaseSolved && phaseIdx === 0 && (
              <SpeakButton
                testId="eng4-s5-new-solved-speak"
                text={round.newTask.solvedSpeakTextEn}
                variant="pill"
                label="聽正解發音"
                tone="emerald"
              />
            )}
            {!phaseSolved ? (
              <button
                id="btn-submit-eng4-stage5"
                data-testid="btn-submit-eng4-stage5"
                type="button"
                onClick={handleSubmit}
                className="pit-btn px-7 py-3 rounded-2xl bg-cyan-700 hover:bg-cyan-600 text-white font-black text-lg shadow-[0_4px_0_#164e63] flex items-center gap-2 cursor-pointer"
              >
                <Check className="w-5 h-5 stroke-[3]" />
                <span>{submitLabel}</span>
              </button>
            ) : (
              <button
                id="btn-next-eng4-stage5"
                data-testid="btn-next-eng4-stage5"
                type="button"
                onClick={handleNext}
                className="pit-btn px-7 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-lg shadow-[0_4px_0_#065f46] flex items-center gap-2 cursor-pointer"
              >
                <span>{nextLabel}</span>
                {phaseIdx === 2 ? (
                  <Trophy className="w-5 h-5" />
                ) : (
                  <ArrowRight className="w-5 h-5" />
                )}
              </button>
            )}
          </div>
        </>
      }
    >
      <div
        data-testid="eng4-stage5-board"
        data-phase={phaseIdx}
        data-new-kind={round.newKind}
        data-classic-slot={round.classicSlot}
        className="w-full max-w-6xl h-full min-h-0 flex flex-col justify-center gap-2"
      >
        {/* Phase 0：新思維機制（3 問猜真相 ↔ 矛盾法庭） */}
        {phaseIdx === 0 && round.newTask.kind === 'question_asker' && (
          <QuestionAskerGame
            question={round.newTask}
            askedLog={thinking.qaAskedLog}
            eliminatedIds={thinking.qaEliminatedIds}
            pickedCandidateId={thinking.qaPickedId}
            solved={phaseSolved}
            accentTheme="cyan"
            idPrefix="eng4-qa"
            onAskQuestion={(pid) => {
              if (round.newTask.kind === 'question_asker') {
                thinking.askQuestion(round.newTask, pid);
              }
            }}
            onToggleEliminate={thinking.toggleQaEliminate}
            onPickCandidate={thinking.pickQaCandidate}
            renderCandidate={(cand, st) => {
              const p = cand.payload;
              return (
                <div className="flex flex-col items-center justify-center gap-0.5 w-full">
                  <SpatialCloseupSvg
                    spotId={p.spotId}
                    item={p.item}
                    colorId={p.colorId}
                    className="w-[104px] h-[58px] xl:w-[126px] xl:h-[72px] shrink-0"
                  />
                  <div className="flex items-center justify-center gap-1 flex-wrap leading-tight">
                    <span
                      className={`font-mono text-[11px] xl:text-xs font-black ${
                        st.eliminated ? 'text-slate-500' : 'text-slate-900'
                      }`}
                    >
                      {p.item}
                    </span>
                    <span
                      className={`font-mono text-[10px] font-extrabold px-1.5 py-0.5 rounded-md ${
                        st.eliminated
                          ? 'bg-slate-200 text-slate-600'
                          : 'bg-cyan-100 text-cyan-950'
                      }`}
                    >
                      {p.phraseEn}
                    </span>
                  </div>
                </div>
              );
            }}
            renderCandidateAction={(cand, _st, idx) => (
              <SpeakButton
                testId={`eng4-qa-cand-speak-${idx}`}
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
                  testId={`eng4-qa-prompt-speak-${idx}`}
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
            accentTheme="cyan"
            idPrefix="eng4-cc"
            onToggleClue={thinking.toggleCcClue}
            onSelectReason={thinking.selectCcReason}
            renderClueAction={(clue) => {
              if (round.newTask.kind !== 'contradiction_court') return null;
              const en = round.newTask.clueSpeakMap[clue.id];
              if (!en) return null;
              return (
                <SpeakButton
                  testId={`eng4-cc-clue-speak-${clue.code}`}
                  text={en}
                  variant="icon"
                  tone="light"
                  ariaLabel={`聽線索 ${clue.code} 英文發音：${en}`}
                />
              );
            }}
          />
        )}

        {/* Phase 1：既有經典題 (a) 抓錯法庭 */}
        {phaseIdx === 1 && round.classicTask.kind === 'myth' && (
          <div
            data-testid="eng4-s5-myth"
            data-visual-type={round.classicTask.task.visualType}
            className="w-full grid grid-cols-1 md:grid-cols-[0.95fr_1.15fr] gap-4 items-stretch"
          >
            <section className="bg-white rounded-3xl border-2 border-amber-400 p-4 flex flex-col items-center justify-between gap-2.5 shadow-xs">
              <div className="flex items-center gap-1.5 text-xs font-black bg-amber-100 text-amber-950 px-3 py-1 rounded-full">
                <Scale className="w-3.5 h-3.5" />
                <span>{round.classicTask.task.rookieName} 的報告</span>
              </div>

              <p className="text-sm lg:text-base font-bold text-slate-800 text-center leading-snug">
                {round.classicTask.task.sceneZh}
              </p>

              {(round.classicTask.task.visualType === 'under_as_on' ||
                round.classicTask.task.visualType === 'in_as_under') &&
              round.classicTask.task.visualSpot &&
              round.classicTask.task.visualItem ? (
                <SpatialCloseupSvg
                  spotId={round.classicTask.task.visualSpot}
                  item={round.classicTask.task.visualItem}
                  colorId={round.classicTask.task.visualColor}
                  className="w-[210px] h-[145px]"
                />
              ) : round.classicTask.task.visualType === 'phonics_oe' ? (
                <div className="w-full max-w-[268px] rounded-2xl bg-cyan-50 border-2 border-cyan-200 p-3 text-center space-y-1.5">
                  <EnglishStorybookFrame
                    testId="eng4-s5-myth-art"
                    assetKey="u3MagicEForest"
                    alt="魔法 e 雙岸金色木橋無字水彩繪本插畫"
                    className="w-full h-[64px] rounded-xl border border-cyan-200"
                  />
                  <div className="font-mono text-2xl xl:text-3xl font-black text-slate-950 flex items-center justify-center gap-1.5">
                    <Sparkles className="w-5 h-5 text-amber-500 shrink-0" />
                    <span>{round.classicTask.task.speakText}</span>
                  </div>
                  <div className="text-xs font-bold text-cyan-900">
                    被放進「短母音 o（像 box）」籃子
                  </div>
                </div>
              ) : (
                <div className="w-full max-w-[268px] rounded-2xl bg-sky-50 border-2 border-sky-300 p-3 text-center space-y-1.5">
                  <EnglishStorybookFrame
                    testId="eng4-s5-myth-art"
                    assetKey="u4EarthquakeDrill"
                    alt="教室地震防災演練無字水彩繪本插畫"
                    className="w-full h-[64px] rounded-xl border border-sky-200"
                  />
                  <div className="text-sm xl:text-base font-black text-slate-900 flex items-center justify-center gap-1">
                    <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0" />
                    <span>地震警報大響 ➔ 站玻璃窗邊？</span>
                  </div>
                  <div className="text-xs font-bold text-slate-600">請檢查這個避難口令安不安全！</div>
                </div>
              )}

              <div className="w-full rounded-2xl bg-slate-900 text-amber-300 px-4 py-2.5 text-center font-mono text-lg font-black">
                「{round.classicTask.task.wrongClaimEn}」
              </div>

              {phaseSolved && (
                <div className="w-full flex items-center justify-between gap-2 bg-emerald-50 border-2 border-emerald-400 rounded-2xl px-3 py-1.5">
                  <span className="font-mono text-sm font-black text-emerald-950">
                    正解：{round.classicTask.task.correctedEn}
                  </span>
                  <SpeakButton
                    text={round.classicTask.task.speakText}
                    tone="emerald"
                    testId="eng4-s5-myth-speak-fix"
                  />
                </div>
              )}
            </section>

            <section className="bg-white rounded-3xl border-2 border-slate-300 p-4 flex flex-col justify-between gap-3 shadow-xs">
              <div className="space-y-2">
                <span className="inline-block text-xs font-black bg-cyan-100 text-cyan-900 px-3 py-1 rounded-full">
                  步驟 1・你的判決
                </span>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    id="eng4-s5-verdict-right"
                    data-testid="eng4-s5-verdict-right"
                    type="button"
                    disabled={phaseSolved}
                    onClick={() => setMythVerdict('right')}
                    className={`pit-btn touch-target min-h-[52px] rounded-2xl border-2 font-black text-sm lg:text-base cursor-pointer ${
                      mythVerdict === 'right'
                        ? 'bg-slate-800 text-white border-slate-950'
                        : 'bg-slate-50 hover:bg-slate-100 text-slate-800 border-slate-300'
                    }`}
                  >
                    完全正確
                  </button>
                  <button
                    id="eng4-s5-verdict-wrong"
                    data-testid="eng4-s5-verdict-wrong"
                    type="button"
                    disabled={phaseSolved}
                    onClick={() => setMythVerdict('wrong')}
                    className={`pit-btn touch-target min-h-[52px] rounded-2xl border-2 font-black text-sm lg:text-base cursor-pointer ${
                      mythVerdict === 'wrong'
                        ? 'bg-cyan-700 text-white border-cyan-950 shadow-[0_2px_0_#164e63]'
                        : 'bg-amber-50 hover:bg-amber-100 text-amber-950 border-amber-400'
                    }`}
                  >
                    有錯，抓到了！
                  </button>
                </div>
              </div>

              <div className="space-y-2 flex-1 flex flex-col justify-center">
                <span className="inline-block text-xs font-black bg-indigo-100 text-indigo-900 px-3 py-1 rounded-full self-start">
                  步驟 2・選出最合理的理由
                </span>
                <div className="flex flex-col gap-2">
                  {round.classicTask.task.reasons.map((reason, idx) => {
                    const isSel = mythReasonId === reason.id;
                    return (
                      <button
                        key={reason.id}
                        id={`eng4-s5-reason-${idx}`}
                        data-testid={`eng4-s5-reason-${idx}`}
                        data-correct={String(reason.isCorrect)}
                        type="button"
                        disabled={phaseSolved}
                        onClick={() => setMythReasonId(reason.id)}
                        className={`pit-btn touch-target min-h-[54px] rounded-2xl border-2 px-4 py-2.5 text-left text-sm font-extrabold leading-snug cursor-pointer transition-all ${
                          phaseSolved && reason.isCorrect
                            ? 'bg-emerald-100 border-emerald-500 text-emerald-950'
                            : isSel
                              ? 'bg-cyan-700 text-white border-cyan-950 shadow-[0_2px_0_#164e63]'
                              : 'bg-slate-50 hover:bg-cyan-50 text-slate-800 border-slate-300'
                        }`}
                      >
                        {reason.text}
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>
          </div>
        )}

        {/* Phase 1：既有經典題 (b) 英文短句排除法（無紅叉灰化！） */}
        {phaseIdx === 1 && round.classicTask.kind === 'elimination' && (
          <div
            data-testid="eng4-s5-elimination"
            data-correct-spot={round.classicTask.task.correctSpotId}
            className="w-full grid grid-cols-1 md:grid-cols-[0.82fr_1.35fr] gap-3 items-stretch min-h-0"
          >
            {/* 左：3 條英文否定線索 */}
            <section className="bg-white rounded-3xl border-2 border-cyan-300 p-4 flex flex-col justify-between gap-2.5 shadow-xs">
              <div className="flex items-start justify-between gap-2">
                <div className="space-y-1 min-w-0">
                  <span className="inline-flex items-center gap-1 text-xs font-black bg-cyan-100 text-cyan-900 px-3 py-1 rounded-full">
                    <Search className="w-3.5 h-3.5" />
                    <span>
                      尋找：{round.classicTask.task.itemZh}（{round.classicTask.task.item}）
                    </span>
                  </span>
                  <p className="text-xs font-bold text-slate-600">
                    逐句讀線索（not = 不是），把不可能的位置灰化排除！
                  </p>
                </div>
                <EnglishStorybookFrame
                  testId="eng4-s5-elim-art"
                  assetKey="u4ClassroomMap"
                  alt="教室尋寶立體方位水彩縮圖"
                  className="hidden sm:block w-[76px] aspect-video rounded-xl border border-cyan-200 shrink-0"
                />
              </div>

              <div className="flex flex-col gap-2.5 flex-1 justify-center">
                {round.classicTask.task.clues.map((clue, idx) => (
                  <div
                    key={clue.id}
                    className="rounded-2xl bg-slate-50 border-2 border-slate-200 px-3 py-2 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <span className="text-[10px] font-black text-cyan-700 block">
                        線索 {idx + 1}
                      </span>
                      <span className="font-mono text-sm lg:text-base font-black text-slate-950">
                        {clue.textEn}
                      </span>
                    </div>
                    <SpeakButton
                      text={clue.textEn}
                      tone="light"
                      testId={`eng4-s5-elim-speak-${idx}`}
                    />
                  </div>
                ))}
              </div>

              <div className="text-xs font-bold text-slate-500 bg-slate-100 rounded-xl px-3 py-1.5">
                已排除 {eliminatedSpots.length} ∕ 4 格
              </div>
            </section>

            {/* 右：2×2 候選位置卡（無紅叉，僅低飽和灰化標記） */}
            <section className="grid grid-cols-2 gap-2.5 min-h-0">
              {round.classicTask.task.cards.map((spot) => {
                const elimTask =
                  round.classicTask.kind === 'elimination' ? round.classicTask.task : null;
                if (!elimTask) return null;
                const isElim = eliminatedSpots.includes(spot.id);
                const isPicked = pickedSpotId === spot.id;
                const isWinner = phaseSolved && spot.id === elimTask.correctSpotId;
                return (
                  <div
                    key={spot.id}
                    data-testid={`eng4-s5-card-${spot.id}`}
                    data-correct={String(spot.id === elimTask.correctSpotId)}
                    data-eliminated={String(isElim)}
                    className={`rounded-2xl border-2 p-2 flex flex-col justify-between gap-1.5 transition-all ${
                      isWinner
                        ? 'bg-emerald-50 border-emerald-600 ring-2 ring-emerald-300'
                        : isElim
                          ? 'bg-slate-200/80 border-slate-300 grayscale opacity-60'
                          : isPicked
                            ? 'bg-cyan-50 border-cyan-600 ring-2 ring-cyan-300'
                            : 'bg-white border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between px-1">
                      <span className="text-xs font-black text-slate-800">{spot.zhLabel}</span>
                      {isElim && (
                        <span className="text-[10px] font-black bg-slate-600 text-white px-2 py-0.5 rounded-full">
                          已排除
                        </span>
                      )}
                      {phaseSolved && (
                        <span className="font-mono text-[10px] font-black text-emerald-800">
                          {spot.phraseEn}
                        </span>
                      )}
                    </div>

                    <div className="flex justify-center">
                      <SpatialCloseupSvg
                        spotId={spot.id}
                        item={elimTask.item}
                        colorId={elimTask.colorId}
                        className="w-[168px] h-[106px] xl:w-[190px] xl:h-[120px]"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        id={`eng4-s5-elim-${spot.id}`}
                        data-testid={`eng4-s5-elim-${spot.id}`}
                        type="button"
                        disabled={phaseSolved}
                        onClick={() => toggleEliminateSpot(spot.id)}
                        className={`touch-target min-h-[48px] rounded-xl border-2 text-xs font-black flex items-center justify-center gap-1 cursor-pointer ${
                          isElim
                            ? 'bg-slate-700 text-white border-slate-900'
                            : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-300'
                        }`}
                      >
                        <EyeOff className="w-3.5 h-3.5 shrink-0" />
                        <span>{isElim ? '取消排除' : '標記排除'}</span>
                      </button>

                      <button
                        id={`eng4-s5-pick-${spot.id}`}
                        data-testid={`eng4-s5-pick-${spot.id}`}
                        type="button"
                        disabled={phaseSolved}
                        onClick={() => handlePickElimSpot(spot.id)}
                        className={`pit-btn touch-target min-h-[48px] rounded-xl border-2 text-xs font-black cursor-pointer ${
                          isPicked
                            ? 'bg-cyan-700 text-white border-cyan-950 shadow-[0_2px_0_#164e63]'
                            : 'bg-amber-100 hover:bg-amber-200 text-amber-950 border-amber-400'
                        }`}
                      >
                        {isPicked ? '✓ 已鎖定' : '就是這裡！'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </section>
          </div>
        )}

        {/* Phase 2（壓軸）：開放式多解防災物資部署（送出前絕不顯示即時打勾！） */}
        {phaseIdx === 2 && (
          <div
            data-testid="eng4-s5-deploy"
            data-sample={JSON.stringify(round.deployment.sampleSolution)}
            data-solution-count={round.deployment.solutionCount}
            className="w-full grid grid-cols-1 md:grid-cols-[0.86fr_1.34fr] gap-3 items-stretch"
          >
            {/* 左：3 條英文部署指令（送出前純中立外觀，絕無即時通過勾勾！） */}
            <section className="bg-white rounded-3xl border-2 border-cyan-300 p-4 flex flex-col justify-between gap-2.5 shadow-xs">
              <div className="flex items-start justify-between gap-2">
                <div className="space-y-1 min-w-0">
                  <span className="inline-flex items-center gap-1 text-xs font-black bg-cyan-100 text-cyan-900 px-3 py-1 rounded-full">
                    <PackageCheck className="w-3.5 h-3.5" />
                    <span>總監指令（多解開放任務）</span>
                  </span>
                  <p className="text-xs font-bold text-slate-600">
                    全部擺好後，按下「啟動地震演練驗收」統一檢查！
                  </p>
                </div>
                <EnglishStorybookFrame
                  testId="eng4-s5-deploy-art"
                  assetKey="u4EarthquakeDrill"
                  alt="教室地震防災演練水彩縮圖"
                  className="hidden sm:block w-[76px] aspect-video rounded-xl border border-cyan-200 shrink-0"
                />
              </div>

              <div className="flex flex-col gap-2.5 flex-1 justify-center">
                {round.deployment.rules.map((rule, idx) => {
                  const isViolated = violatedRuleIds.includes(rule.id);
                  return (
                    <div
                      key={rule.id}
                      data-testid={`eng4-s5-rule-${rule.id}`}
                      data-violated={String(isViolated)}
                      className={`rounded-2xl border-2 px-3 py-2 flex items-center justify-between gap-2 transition-colors ${
                        phaseSolved
                          ? 'bg-emerald-50 border-emerald-500'
                          : isViolated
                            ? 'bg-amber-50 border-amber-500 ring-2 ring-amber-200'
                            : 'bg-slate-50 border-slate-200'
                      }`}
                    >
                      <div className="min-w-0">
                        <span className="text-[10px] font-black text-cyan-800 block">
                          指令 {idx + 1}
                          {isViolated ? '・請再檢查！' : phaseSolved ? '・通過！' : ''}
                        </span>
                        <span className="font-mono text-sm font-black text-slate-950 leading-snug block">
                          {rule.textEn}
                        </span>
                      </div>
                      <SpeakButton
                        text={rule.textEn}
                        tone="light"
                        testId={`eng4-s5-dep-speak-${idx}`}
                      />
                    </div>
                  );
                })}
              </div>
            </section>

            {/* 右：3 件防災物資選擇列 ＋ 6 格位互動教室地圖 */}
            <section className="flex flex-col justify-center gap-3">
              <div className="bg-white rounded-2xl border-2 border-slate-300 p-2.5 grid grid-cols-3 gap-2">
                {round.deployment.requiredItems.map((itemId) => {
                  const spec = SUPPLY_MAP[itemId];
                  const isActive = activeSupply === itemId;
                  const placedAt = placements[itemId];
                  return (
                    <button
                      key={itemId}
                      id={`eng4-s5-supply-${itemId}`}
                      data-testid={`eng4-s5-supply-${itemId}`}
                      data-placed={placedAt ?? ''}
                      type="button"
                      disabled={phaseSolved}
                      onClick={() => setActiveSupply(itemId)}
                      className={`pit-btn touch-target min-h-[54px] rounded-xl border-2 px-2 py-1 flex items-center gap-2 cursor-pointer transition-all ${
                        isActive
                          ? 'bg-cyan-700 text-white border-cyan-950 ring-2 ring-cyan-300 shadow-[0_2px_0_#164e63]'
                          : placedAt
                            ? 'bg-amber-50 text-slate-800 border-amber-400'
                            : 'bg-slate-50 hover:bg-cyan-50 text-slate-900 border-slate-300'
                      }`}
                    >
                      <SupplyItemSvg item={itemId} className="w-9 h-9 shrink-0" />
                      <div className="text-left leading-tight min-w-0">
                        <div className="font-mono text-xs font-black truncate">{spec.word}</div>
                        <div
                          className={`text-[10px] font-bold truncate ${
                            isActive ? 'text-cyan-100' : 'text-slate-600'
                          }`}
                        >
                          {placedAt ? '已放置' : spec.zhLabel}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              <InteractiveClassroomMap
                idPrefix="eng4-s5-dep"
                mode="deploy"
                deployedBySpot={deployedBySpot}
                showEnglishLabels
                disabled={phaseSolved}
                onClickSpot={handleClickDeploySpot}
              />
            </section>
          </div>
        )}
      </div>
    </StageLayout>
  );
};
