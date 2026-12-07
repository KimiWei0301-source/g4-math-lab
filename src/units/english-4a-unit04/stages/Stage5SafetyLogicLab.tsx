import React, { useEffect, useState } from 'react';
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
import type { StageProps } from '../../math-4a-unit09/stages/Stage1TankFiller';
import {
  InteractiveClassroomMap,
  SpatialCloseupSvg,
  SupplyItemSvg,
} from '../components/EnglishUnit04Visuals';
import { ENGLISH_UNIT04_STAGES } from '../data/stages';
import {
  generateEng4Stage5Round,
  type Eng4Stage5Round,
} from '../utils/englishUnit04Generator';

const SUBSTAGE_LABELS = [
  '1. 抓錯法庭',
  '2. 線索排除',
  '3. 物資部署',
] as const;

/**
 * 康軒四上英語 Unit 4・關卡 5【英語防災總監邏輯挑戰室】
 * 每輪動態生成 3 種高階思維題各 1 題：
 * (a) 菜鳥安全員抓錯法庭（under_as_on / in_as_under / phonics_oe / window_shelter）
 * (b) 教室尋寶線索排除法（3 條英文否定線索＋無紅叉灰化排除，保證唯一解）
 * (c) 防災物資開放式多解部署（3 物資 × 6 格位，>= 2 組正解；送出前絕不代檢或顯示打勾！）
 */
export const Stage5SafetyLogicLab: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng = Math.random,
}) => {
  const stageMeta = ENGLISH_UNIT04_STAGES[4];
  const { markStageEnter, markMistake, markComplete } = useProgress();

  const [round, setRound] = useState<Eng4Stage5Round>(() => generateEng4Stage5Round(rng));
  const [phaseIdx, setPhaseIdx] = useState<0 | 1 | 2>(0);
  const [showMission, setShowMission] = useState(true);
  const [showRule, setShowRule] = useState(false);

  // (a) 抓錯法庭
  const [mythVerdict, setMythVerdict] = useState<'right' | 'wrong' | null>(null);
  const [mythReasonId, setMythReasonId] = useState<string | null>(null);

  // (b) 無紅叉灰化排除法
  const [eliminatedSpots, setEliminatedSpots] = useState<ClassroomSpotId[]>([]);
  const [pickedSpotId, setPickedSpotId] = useState<ClassroomSpotId | null>(null);

  // (c) 防災物資開放式多解部署（violatedRuleIds 僅於按下驗收失敗後才填入！）
  const [activeSupply, setActiveSupply] = useState<SupplyItemId>('helmet');
  const [placements, setPlacements] = useState<DeploymentPlacements>({});
  const [violatedRuleIds, setViolatedRuleIds] = useState<string[]>([]);

  const [phaseSolved, setPhaseSolved] = useState(false);
  const [feedback, setFeedback] = useState<{
    message: React.ReactNode;
    tone: 'info' | 'hint' | 'success';
  } | null>(null);

  useEffect(() => {
    markStageEnter(unit.id, stageMeta.id);
    return () => stopEnglishSpeech();
  }, [markStageEnter, stageMeta.id, unit.id]);

  const resetCurrentPhase = (target: 0 | 1 | 2 = phaseIdx) => {
    stopEnglishSpeech();
    if (target === 0) {
      setMythVerdict(null);
      setMythReasonId(null);
    } else if (target === 1) {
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

    if (phaseIdx === 0) {
      const m = round.myth;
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

    if (phaseIdx === 1) {
      const elim = round.elimination;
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

    // (c) 開放式多解物資部署（只在按下「啟動地震演練驗收」才進行規則檢核！）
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
    if (phaseIdx < 2) {
      const next = (phaseIdx + 1) as 0 | 1 | 2;
      setPhaseIdx(next);
      resetCurrentPhase(next);
    } else {
      stopEnglishSpeech();
      markComplete(unit.id, stageMeta.id);
      setShowRule(true);
    }
  };

  const handleReplayNewRound = () => {
    const nextRound = generateEng4Stage5Round(rng, round.signature);
    setRound(nextRound);
    setPhaseIdx(0);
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

  const overlay = showMission ? (
    <MissionCard
      stageLabel={`關卡 5｜${stageMeta.title}`}
      stepCurrent={phaseIdx + 1}
      stepTotal={3}
      title="完成三大防災邏輯考驗，奪下指揮官金盃！"
      onStart={() => setShowMission(false)}
    >
      <p>
        <strong>1. 抓錯法庭：</strong>抓出菜鳥安全員犯的經典方位、Phonics 或避難錯誤，選出正確理由。
      </p>
      <p>
        <strong>2. 線索排除：</strong>讀 3 條英文否定線索（It is not...），灰化排除干擾點找出唯一藏寶處。
      </p>
      <p>
        <strong>3. 物資部署（多解任務）：</strong>依 3 條英文指令將 3 件防災物資放進教室，再按「啟動地震演練驗收」！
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

  const placedCount = round.deployment.requiredItems.filter((it) => Boolean(placements[it])).length;

  return (
    <StageLayout
      unit={unit}
      stageNumber={5}
      stageTitle={stageMeta.title}
      stepIndex={phaseIdx}
      totalSteps={3}
      compactPrompt={
        phaseIdx === 0
          ? '判決菜鳥安全員說得對不對，抓到錯誤後選出最合理的中文理由！'
          : phaseIdx === 1
            ? `讀左側 3 條英文否定線索，幫不符的位置按「標記排除」，再按下「${round.elimination.itemZh}」所在的「就是這裡！」`
            : '讀左側 3 條英文指令，把 3 件物資放到教室 6 格位中，最後按「啟動地震演練驗收」！'
      }
      feedbackMessage={feedback?.message ?? null}
      feedbackTone={feedback?.tone ?? 'info'}
      onBackToHub={onBackToHub}
      onReopenMission={() => setShowMission(true)}
      overlay={overlay}
      bottomControls={
        <>
          <div className="flex items-center gap-2.5">
            <button
              id="btn-reset-eng4-stage5"
              type="button"
              disabled={phaseSolved}
              onClick={() => resetCurrentPhase()}
              className="pit-btn px-4 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 disabled:opacity-40 border-2 border-slate-300 text-slate-800 font-extrabold text-sm flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>重設本小題</span>
            </button>
            <span className="text-sm font-bold text-slate-600 hidden sm:inline">
              {phaseIdx === 0
                ? '先判對錯，再選白話理由'
                : phaseIdx === 1
                  ? `已排除 ${eliminatedSpots.length} ∕ 4 格`
                  : `已擺放 ${placedCount} ∕ 3 件物資（點已放格位可收回）`}
            </span>
          </div>

          <div>
            {!phaseSolved ? (
              <button
                id="btn-submit-eng4-stage5"
                data-testid="btn-submit-eng4-stage5"
                type="button"
                onClick={handleSubmit}
                className="pit-btn px-7 py-3 rounded-2xl bg-cyan-700 hover:bg-cyan-600 text-white font-black text-lg shadow-[0_4px_0_#164e63] flex items-center gap-2 cursor-pointer"
              >
                <Check className="w-5 h-5 stroke-[3]" />
                <span>
                  {phaseIdx === 0
                    ? '宣判結果'
                    : phaseIdx === 1
                      ? '鎖定藏寶位置'
                      : '啟動地震演練驗收'}
                </span>
              </button>
            ) : (
              <button
                id="btn-next-eng4-stage5"
                data-testid="btn-next-eng4-stage5"
                type="button"
                onClick={handleNext}
                className="pit-btn px-7 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-lg shadow-[0_4px_0_#065f46] flex items-center gap-2 cursor-pointer"
              >
                <span>
                  {phaseIdx === 0
                    ? '前進第 2 題：線索排除'
                    : phaseIdx === 1
                      ? '前進第 3 題：物資部署'
                      : '領取防災指揮官金盃'}
                </span>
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
        className="w-full max-w-6xl h-full min-h-0 flex flex-col justify-center gap-2"
      >
        {/* 頂部三階段小膠囊 */}
        <div className="flex items-center justify-center gap-2 shrink-0">
          {SUBSTAGE_LABELS.map((label, idx) => (
            <span
              key={label}
              className={`text-xs font-black px-3 py-1 rounded-full border ${
                idx === phaseIdx
                  ? 'bg-cyan-700 text-white border-cyan-900'
                  : idx < phaseIdx
                    ? 'bg-emerald-100 text-emerald-900 border-emerald-400'
                    : 'bg-white text-slate-500 border-slate-300'
              }`}
            >
              {idx < phaseIdx ? `✓ ${label}` : label}
            </span>
          ))}
        </div>

        {/* Phase 0：抓錯法庭 */}
        {phaseIdx === 0 && (
          <div
            data-testid="eng4-s5-myth"
            data-visual-type={round.myth.visualType}
            className="w-full grid grid-cols-1 md:grid-cols-[0.95fr_1.15fr] gap-4 items-stretch"
          >
            <section className="bg-white rounded-3xl border-2 border-amber-400 p-4 flex flex-col items-center justify-between gap-2.5 shadow-xs">
              <div className="flex items-center gap-1.5 text-xs font-black bg-amber-100 text-amber-950 px-3 py-1 rounded-full">
                <Scale className="w-3.5 h-3.5" />
                <span>{round.myth.rookieName} 的報告</span>
              </div>

              <p className="text-sm lg:text-base font-bold text-slate-800 text-center leading-snug">
                {round.myth.sceneZh}
              </p>

              {(round.myth.visualType === 'under_as_on' ||
                round.myth.visualType === 'in_as_under') &&
              round.myth.visualSpot &&
              round.myth.visualItem ? (
                <SpatialCloseupSvg
                  spotId={round.myth.visualSpot}
                  item={round.myth.visualItem}
                  colorId={round.myth.visualColor}
                  className="w-[210px] h-[145px]"
                />
              ) : round.myth.visualType === 'phonics_oe' ? (
                <div className="w-full max-w-[260px] rounded-2xl bg-cyan-50 border-2 border-cyan-200 p-4 text-center space-y-1.5">
                  <Sparkles className="w-8 h-8 text-amber-500 mx-auto" />
                  <div className="font-mono text-3xl font-black text-slate-950">
                    {round.myth.speakText}
                  </div>
                  <div className="text-xs font-bold text-cyan-900">
                    被放進「短母音 o（像 box）」籃子
                  </div>
                </div>
              ) : (
                <div className="w-full max-w-[260px] rounded-2xl bg-sky-50 border-2 border-sky-300 p-4 text-center space-y-1.5">
                  <ShieldAlert className="w-8 h-8 text-amber-600 mx-auto" />
                  <div className="text-base font-black text-slate-900">
                    地震警報大響 ➔ 站玻璃窗邊？
                  </div>
                  <div className="text-xs font-bold text-slate-600">請檢查這個避難口令安不安全！</div>
                </div>
              )}

              <div className="w-full rounded-2xl bg-slate-900 text-amber-300 px-4 py-2.5 text-center font-mono text-lg font-black">
                「{round.myth.wrongClaimEn}」
              </div>

              {phaseSolved && (
                <div className="w-full flex items-center justify-between gap-2 bg-emerald-50 border-2 border-emerald-400 rounded-2xl px-3 py-1.5">
                  <span className="font-mono text-sm font-black text-emerald-950">
                    正解：{round.myth.correctedEn}
                  </span>
                  <SpeakButton
                    text={round.myth.speakText}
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
                  {round.myth.reasons.map((reason, idx) => {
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

        {/* Phase 1：英文短句排除法（無紅叉灰化！） */}
        {phaseIdx === 1 && (
          <div
            data-testid="eng4-s5-elimination"
            data-correct-spot={round.elimination.correctSpotId}
            className="w-full grid grid-cols-1 md:grid-cols-[0.82fr_1.35fr] gap-3 items-stretch min-h-0"
          >
            {/* 左：3 條英文否定線索 */}
            <section className="bg-white rounded-3xl border-2 border-cyan-300 p-4 flex flex-col justify-between gap-2.5 shadow-xs">
              <div className="space-y-1">
                <span className="inline-flex items-center gap-1 text-xs font-black bg-cyan-100 text-cyan-900 px-3 py-1 rounded-full">
                  <Search className="w-3.5 h-3.5" />
                  <span>尋找：{round.elimination.itemZh}（{round.elimination.item}）</span>
                </span>
                <p className="text-xs font-bold text-slate-600">
                  逐句讀線索（not = 不是），把不可能的位置灰化排除！
                </p>
              </div>

              <div className="flex flex-col gap-2.5 flex-1 justify-center">
                {round.elimination.clues.map((clue, idx) => (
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
            </section>

            {/* 右：2×2 候選位置卡（無紅叉，僅低飽和灰化標記） */}
            <section className="grid grid-cols-2 gap-2.5 min-h-0">
              {round.elimination.cards.map((spot) => {
                const isElim = eliminatedSpots.includes(spot.id);
                const isPicked = pickedSpotId === spot.id;
                const isWinner = phaseSolved && spot.id === round.elimination.correctSpotId;
                return (
                  <div
                    key={spot.id}
                    data-testid={`eng4-s5-card-${spot.id}`}
                    data-correct={String(spot.id === round.elimination.correctSpotId)}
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
                        item={round.elimination.item}
                        colorId={round.elimination.colorId}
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

        {/* Phase 2：開放式多解防災物資部署（送出前絕不顯示即時打勾！） */}
        {phaseIdx === 2 && (
          <div
            data-testid="eng4-s5-deploy"
            data-sample={JSON.stringify(round.deployment.sampleSolution)}
            data-solution-count={round.deployment.solutionCount}
            className="w-full grid grid-cols-1 md:grid-cols-[0.86fr_1.34fr] gap-3 items-stretch"
          >
            {/* 左：3 條英文部署指令（送出前純中立外觀，絕無即時通過勾勾！） */}
            <section className="bg-white rounded-3xl border-2 border-cyan-300 p-4 flex flex-col justify-between gap-2.5 shadow-xs">
              <div className="space-y-1">
                <span className="inline-flex items-center gap-1 text-xs font-black bg-cyan-100 text-cyan-900 px-3 py-1 rounded-full">
                  <PackageCheck className="w-3.5 h-3.5" />
                  <span>總監指令（多解開放任務）</span>
                </span>
                <p className="text-xs font-bold text-slate-600">
                  全部擺好後，按下「啟動地震演練驗收」統一檢查！
                </p>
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
