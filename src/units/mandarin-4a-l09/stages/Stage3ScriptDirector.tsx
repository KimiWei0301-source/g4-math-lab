import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, Clapperboard, ScrollText, Sparkles, Theater } from 'lucide-react';
import { MissionCard } from '../../../components/MissionCard';
import { RuleBanner } from '../../../components/RuleBanner';
import { StageLayout } from '../../../components/StageLayout';
import { useProgress } from '../../../storage/ProgressContext';
import type { StageProps } from '../../math-4a-unit09/stages/Stage1TankFiller';
import { MANDARIN_L09_STAGES } from '../data/stages';
import {
  evaluateL09Stage3Direction,
  evaluateL09Stage3Identify,
  evaluateL09Stage3Rule,
  generateL09Stage3Round,
  type L09Stage3Round,
  type ScriptBlockKind,
} from '../mandarinL09Engine';

/**
 * 第 3 關｜讀懂劇本小導演（配合統整活動三「讀懂劇本好演戲」，4 步單屏互動）
 * - Step 0：在王宮小劇場劇本頁直接點選指定元件（地點人物表／旁白／括號動作提示／對白）
 * - Step 1：破解演戲黃金規則——括號（）內的文字要演出來而不是唸出來
 * - Step 2 & 3：為《王子折箭》關鍵台詞配上最傳神的（括號表情／動作提示）並即時預覽
 * - 嚴格零中文 TTS、零紅叉、零巢狀 <button>、零 SVG <title> tooltip
 */
export const Stage3ScriptDirector: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng: rngProp,
}) => {
  const stageMeta = MANDARIN_L09_STAGES[2];
  const { markStageEnter, markMistake, markComplete } = useProgress();
  const rng = rngProp ?? Math.random;

  const [round, setRound] = useState<L09Stage3Round>(() => generateL09Stage3Round(rng));
  const seenSignaturesRef = useRef<Set<string>>(new Set([round.signature]));

  const [stepIdx, setStepIdx] = useState<0 | 1 | 2 | 3>(0);
  const [showMission, setShowMission] = useState(true);
  const [showRule, setShowRule] = useState(false);

  // Step 0: 劇本元件點選
  const [selectedBlock, setSelectedBlock] = useState<ScriptBlockKind | null>(null);
  const [wrongBlock, setWrongBlock] = useState<ScriptBlockKind | null>(null);

  // Step 1: 括號演出規則
  const [selectedRuleId, setSelectedRuleId] = useState<string | null>(null);
  const [wrongRuleId, setWrongRuleId] = useState<string | null>(null);

  // Step 2 & 3: 為台詞配括號表情動作
  const [selectedDirId, setSelectedDirId] = useState<string | null>(null);
  const [wrongDirId, setWrongDirId] = useState<string | null>(null);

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

  const activeDirTask = stepIdx === 2 ? round.directionTasks[0] : round.directionTasks[1];

  const resetStepState = () => {
    setSelectedBlock(null);
    setWrongBlock(null);
    setSelectedRuleId(null);
    setWrongRuleId(null);
    setSelectedDirId(null);
    setWrongDirId(null);
    setSolved(false);
    setFeedback(null);
    setFeedbackTone('info');
  };

  const handleSubmit = () => {
    if (solved) return;

    if (stepIdx === 0) {
      const ev = evaluateL09Stage3Identify(round.identifyTask, selectedBlock);
      if (ev.passed) {
        setWrongBlock(null);
        setSolved(true);
        setFeedback(ev.feedback);
        setFeedbackTone('success');
      } else {
        if (ev.reasonKey === 'wrong_block' && selectedBlock) {
          setWrongBlock(selectedBlock);
          markMistake(unit.id, stageMeta.id, `md_l09_s3_id_${round.identifyTask.id}_${selectedBlock}`);
        }
        setFeedback(ev.feedback);
        setFeedbackTone('hint');
      }
      return;
    }

    if (stepIdx === 1) {
      const ev = evaluateL09Stage3Rule(round.bracketRuleTask, selectedRuleId);
      if (ev.passed) {
        setWrongRuleId(null);
        setSolved(true);
        setFeedback(ev.feedback);
        setFeedbackTone('success');
      } else {
        if (ev.reasonKey === 'wrong_option' && selectedRuleId) {
          setWrongRuleId(selectedRuleId);
          markMistake(unit.id, stageMeta.id, `md_l09_s3_rule_${round.bracketRuleTask.id}`);
        }
        setFeedback(ev.feedback);
        setFeedbackTone('hint');
      }
      return;
    }

    const ev = evaluateL09Stage3Direction(activeDirTask, selectedDirId);
    if (ev.passed) {
      setWrongDirId(null);
      setSolved(true);
      setFeedback(ev.feedback);
      setFeedbackTone('success');
    } else {
      if (ev.reasonKey === 'wrong_option' && selectedDirId) {
        setWrongDirId(selectedDirId);
        markMistake(unit.id, stageMeta.id, `md_l09_s3_dir_${activeDirTask.id}`);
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
      if (nextStep === 1 || nextStep === 2) {
        setShowMission(true);
      }
    } else {
      markComplete(unit.id, stageMeta.id);
      setShowRule(true);
    }
  };

  const handleReplayNewRound = () => {
    const fresh = generateL09Stage3Round(rng, seenSignaturesRef.current);
    seenSignaturesRef.current.add(fresh.signature);
    setRound(fresh);
    setStepIdx(0);
    resetStepState();
    setShowRule(false);
    setShowMission(false);
    markStageEnter(unit.id, stageMeta.id);
  };

  const stepChips = ['1. 辨識劇本元件', '2. 括號演出規則', '3. 動作配對 A', '4. 動作配對 B'] as const;
  const compactPrompt =
    stepIdx === 0
      ? round.identifyTask.prompt
      : stepIdx === 1
        ? round.bracketRuleTask.prompt
        : activeDirTask.prompt;

  const missionTitle =
    stepIdx === 0
      ? round.identifyTask.scriptTitle
      : stepIdx === 1
        ? '小導演黃金考題：括號（）裡的字要唸還是演？'
        : `為角色台詞配戲劇動作（${activeDirTask.actLabel}）`;

  const chosenDirOpt = activeDirTask.options.find((o) => o.id === selectedDirId);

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
                    ? 'bg-violet-700 text-white border-violet-950'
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
                id="btn-md-l09-s3-submit"
                data-testid="md-l09-s3-submit"
                type="button"
                onClick={handleSubmit}
                className="pit-btn px-6 py-3 rounded-2xl bg-violet-600 hover:bg-violet-500 text-white font-black text-lg shadow-[0_4px_0_#4c1d95] flex items-center gap-2 cursor-pointer"
              >
                <Clapperboard className="w-5 h-5" />
                <span>{stepIdx === 0 ? '導演確認元件！' : '開拍驗證！'}</span>
              </button>
            ) : (
              <button
                id="btn-md-l09-s3-next"
                data-testid="md-l09-s3-next"
                type="button"
                onClick={handleNext}
                className="pit-btn px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-lg shadow-[0_4px_0_#065f46] flex items-center gap-2 cursor-pointer"
              >
                <span>
                  {stepIdx === 0
                    ? '考考括號演出規則'
                    : stepIdx === 1
                      ? '替台詞配戲劇動作'
                      : stepIdx === 2
                        ? '下一段劇場台詞'
                        : '領取王宮劇場導演章！'}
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
              {stepIdx === 0 ? (
                <p>
                  歡迎來到王宮小劇場！打開劇本頁，直接點選題目指定的劇本元件（<strong>地點與人物表、旁白、括號（）動作表情提示、角色對白</strong>），看看你是不是一眼就能讀懂劇本！
                </p>
              ) : stepIdx === 1 ? (
                <p>
                  上台演戲前先記住最重要的規矩：劇本裡放進括號（）的動作與表情提示，到底該大聲唸出來，還是用動作演出來呢？
                </p>
              ) : (
                <p>
                  現在換你幫《王子折箭》的經典台詞挑選最傳神的（括號表情與動作提示），點選後可以在上方劇本卡即時預覽效果喔！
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
              ruleHeading="王宮小劇場・讀懂劇本好演戲"
              successTag="過關成功・成為最專業的劇本小導演！"
              onBackToHub={onBackToHub}
              onReplayNewRound={handleReplayNewRound}
              onNextStage={onNextStage}
            />
          )}
        </>
      }
    >
      <div
        data-testid="md-l09-s3-root"
        data-round-signature={round.signature}
        data-step-idx={stepIdx}
        className="w-full max-w-5xl flex flex-col gap-3"
      >
        {/* Step 0：王宮小劇場劇本頁（直接點擊 4 個劇本區塊） */}
        {stepIdx === 0 && (
          <section
            data-testid="md-l09-s3-script-page"
            data-target-block={round.identifyTask.targetBlockId}
            className="bg-amber-50/75 rounded-3xl border-2 border-violet-400 p-4 xl:p-5 shadow-sm space-y-2.5"
          >
            <div className="flex items-center justify-between gap-2 border-b-2 border-violet-200 pb-2">
              <div className="flex items-center gap-2">
                <ScrollText className="w-5 h-5 text-violet-700 shrink-0" />
                <h3 className="text-base xl:text-lg font-black text-slate-900">
                  {round.identifyTask.scriptTitle}
                </h3>
              </div>
              <span className="text-xs font-black bg-violet-100 text-violet-900 px-3 py-0.5 rounded-full">
                點選符合題目的劇本區塊
              </span>
            </div>

            <div className="flex flex-col gap-2">
              {round.identifyTask.blocks.map((block) => {
                const isSelected = selectedBlock === block.id;
                const isWrongTry = !solved && wrongBlock === block.id;
                const isSolvedCorrect = solved && block.id === round.identifyTask.targetBlockId;

                return (
                  <button
                    key={block.id}
                    id={`btn-md-l09-s3-block-${block.id}`}
                    data-testid={`md-l09-s3-block-${block.id}`}
                    data-target={block.id === round.identifyTask.targetBlockId ? 'true' : 'false'}
                    data-selected={isSelected ? 'true' : 'false'}
                    type="button"
                    disabled={solved}
                    aria-pressed={isSelected}
                    onClick={() => {
                      setSelectedBlock(block.id);
                      if (wrongBlock && wrongBlock !== block.id) {
                        setWrongBlock(null);
                      }
                      setFeedback(null);
                      setFeedbackTone('info');
                    }}
                    className={`pit-btn w-full rounded-2xl border-2 px-4 py-2.5 xl:py-3 text-left flex items-center gap-3 cursor-pointer disabled:cursor-default ${
                      isSolvedCorrect
                        ? 'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-200 text-emerald-950'
                        : isWrongTry
                          ? 'bg-amber-100/90 border-amber-500 ring-2 ring-amber-300 text-slate-950'
                          : isSelected
                            ? 'bg-violet-100 border-violet-700 ring-2 ring-violet-200 text-slate-950'
                            : 'bg-white hover:bg-violet-50/60 border-slate-300 text-slate-900'
                    }`}
                  >
                    <span
                      className={`px-2.5 py-1 rounded-xl text-xs font-black shrink-0 ${
                        isSolvedCorrect
                          ? 'bg-emerald-600 text-white'
                          : isSelected
                            ? 'bg-violet-700 text-white'
                            : 'bg-slate-800 text-amber-300'
                      }`}
                    >
                      {block.displayLabel}
                    </span>
                    <span
                      className={`text-sm lg:text-base xl:text-lg font-bold leading-snug flex-1 ${
                        block.id === 'stage_direction' ? 'text-violet-900' : ''
                      }`}
                    >
                      {block.text}
                    </span>
                    {isSolvedCorrect && <Sparkles className="w-5 h-5 text-emerald-600 shrink-0" />}
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* Step 1：括號演出規則 */}
        {stepIdx === 1 && (
          <div
            data-testid="md-l09-s3-rule-panel"
            className="w-full max-w-4xl mx-auto bg-white rounded-3xl border-2 border-violet-300 p-4 xl:p-6 shadow-sm space-y-3.5"
          >
            <div className="rounded-2xl bg-slate-900 text-white px-5 py-3.5 border border-violet-500/60 space-y-1.5">
              <div className="flex items-center gap-2 text-xs xl:text-sm font-black text-amber-300">
                <Theater className="w-4 h-4" />
                <span>王宮劇場劇本摘錄</span>
              </div>
              <p className="text-base xl:text-lg font-black leading-relaxed">
                <span className="text-amber-300">{round.bracketRuleTask.speaker}：</span>
                <span className="mx-1 px-2 py-0.5 rounded-lg bg-violet-700 text-violet-100">
                  {round.bracketRuleTask.bracketText}
                </span>
                <span>{round.bracketRuleTask.dialogueText}</span>
              </p>
            </div>

            <div className="flex flex-col gap-2.5">
              {round.bracketRuleTask.options.map((opt, idx) => {
                const isSelected = selectedRuleId === opt.id;
                const isWrongTry = !solved && wrongRuleId === opt.id;
                const isSolvedCorrect = solved && opt.isCorrect;

                return (
                  <button
                    key={opt.id}
                    id={`btn-md-l09-s3-rule-${idx}`}
                    data-testid={`md-l09-s3-rule-${idx}`}
                    data-correct={opt.isCorrect ? 'true' : 'false'}
                    data-selected={isSelected ? 'true' : 'false'}
                    type="button"
                    disabled={solved}
                    aria-pressed={isSelected}
                    onClick={() => {
                      setSelectedRuleId(opt.id);
                      if (wrongRuleId && wrongRuleId !== opt.id) {
                        setWrongRuleId(null);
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
                            ? 'bg-violet-100/85 border-violet-700 ring-2 ring-violet-300 text-slate-950'
                            : 'bg-slate-50 hover:bg-violet-50/50 border-slate-300 text-slate-900'
                    }`}
                  >
                    <span
                      className={`w-8 h-8 rounded-xl font-black text-sm flex items-center justify-center shrink-0 tabular-nums-mono ${
                        isSolvedCorrect
                          ? 'bg-emerald-600 text-white'
                          : isSelected
                            ? 'bg-violet-700 text-white'
                            : 'bg-slate-800 text-violet-200'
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

        {/* Step 2 & 3：為角色台詞配上最貼合的括號動作提示 */}
        {(stepIdx === 2 || stepIdx === 3) && (
          <div
            data-testid="md-l09-s3-direction-panel"
            className="w-full max-w-4xl mx-auto bg-white rounded-3xl border-2 border-violet-300 p-4 xl:p-5 shadow-sm space-y-3"
          >
            <div className="rounded-2xl bg-violet-50/85 border-2 border-violet-200 px-4 py-3 space-y-1.5">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="text-xs font-black bg-violet-700 text-white px-2.5 py-0.5 rounded-lg">
                  {activeDirTask.actLabel}
                </span>
                <span className="text-xs xl:text-sm font-bold text-slate-600">
                  {activeDirTask.situation}
                </span>
              </div>
              <div className="rounded-xl bg-white border border-violet-200 px-4 py-2.5 space-y-1">
                <div className="text-sm lg:text-base xl:text-lg font-black text-slate-900">
                  <span className="text-violet-800">{activeDirTask.speaker}：</span>
                  <span
                    data-testid="md-l09-s3-live-bracket"
                    className={`mx-1 px-2 py-0.5 rounded-lg border text-sm xl:text-base ${
                      solved
                        ? 'bg-emerald-100 text-emerald-900 border-emerald-400'
                        : chosenDirOpt
                          ? 'bg-violet-100 text-violet-900 border-violet-400'
                          : 'bg-slate-100 text-slate-500 border-dashed border-slate-300'
                    }`}
                  >
                    {chosenDirOpt ? chosenDirOpt.bracketCue : '（？ 請從下方挑選動作與表情提示）'}
                  </span>
                </div>
                <p className="text-base xl:text-xl font-black text-slate-950 pl-1">
                  {activeDirTask.dialogueLine}
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              {activeDirTask.options.map((opt, idx) => {
                const isSelected = selectedDirId === opt.id;
                const isWrongTry = !solved && wrongDirId === opt.id;
                const isSolvedCorrect = solved && opt.isCorrect;

                return (
                  <button
                    key={opt.id}
                    id={`btn-md-l09-s3-dir-${idx}`}
                    data-testid={`md-l09-s3-dir-${idx}`}
                    data-correct={opt.isCorrect ? 'true' : 'false'}
                    data-selected={isSelected ? 'true' : 'false'}
                    type="button"
                    disabled={solved}
                    aria-pressed={isSelected}
                    onClick={() => {
                      setSelectedDirId(opt.id);
                      if (wrongDirId && wrongDirId !== opt.id) {
                        setWrongDirId(null);
                      }
                      setFeedback(null);
                      setFeedbackTone('info');
                    }}
                    className={`pit-btn w-full rounded-2xl border-2 px-4 py-2.5 xl:py-3 text-left flex items-center gap-3 cursor-pointer disabled:cursor-default ${
                      isSolvedCorrect
                        ? 'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-200 text-emerald-950'
                        : isWrongTry
                          ? 'bg-amber-50 border-amber-500 ring-2 ring-amber-300 text-slate-950'
                          : isSelected
                            ? 'bg-violet-100/85 border-violet-700 ring-2 ring-violet-300 text-slate-950'
                            : 'bg-slate-50 hover:bg-violet-50/50 border-slate-300 text-slate-900'
                    }`}
                  >
                    <span
                      className={`px-2.5 py-1 rounded-xl text-xs font-black shrink-0 ${
                        isSolvedCorrect
                          ? 'bg-emerald-600 text-white'
                          : isSelected
                            ? 'bg-violet-700 text-white'
                            : 'bg-slate-800 text-amber-300'
                      }`}
                    >
                      {opt.moodTag}
                    </span>
                    <span className="text-sm lg:text-base xl:text-lg font-bold leading-snug flex-1">
                      {opt.bracketCue}
                    </span>
                    {isSolvedCorrect && <Check className="w-5 h-5 text-emerald-600 shrink-0" />}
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
