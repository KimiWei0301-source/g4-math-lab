import React, { useEffect, useState } from 'react';
import { ArrowRight, Check, MessageCircle, RotateCcw } from 'lucide-react';
import { MissionCard } from '../../../components/MissionCard';
import { RuleBanner } from '../../../components/RuleBanner';
import { SpeakButton } from '../../../components/SpeakButton';
import { StageLayout } from '../../../components/StageLayout';
import { EnglishSpeechSpeedToggle } from '../../english-shared/EnglishSpeechSpeedToggle';
import { EnglishStorybookFrame } from '../../english-shared/EnglishStorybookFrame';
import { useProgress } from '../../../storage/ProgressContext';
import { stopEnglishSpeech } from '../../../utils/englishSpeech';
import { ITEM_COLORS, STATIONERY_MAP } from '../../../utils/englishUnit03Engine';
import type { StageProps } from '../../math-4a-unit09/stages/Stage1TankFiller';
import { ClassroomDistanceSvg, StationerySvg } from '../components/EnglishUnit03Visuals';
import { ENGLISH_UNIT03_STAGES } from '../data/stages';
import {
  generateEng3Stage4Round,
  type Eng3Stage4Round,
} from '../utils/englishUnit03Generator';

/**
 * 康軒四上英語 Unit 3・關卡 4【誠實偵探對話台】
 * 依失物特徵線索誠實回應 Yes, it is. / No, it's not.，刻意混入 Yes, it's. 不可縮寫陷阱破除迷思。
 */
export const Stage4HonestDialogue: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng = Math.random,
}) => {
  const stageMeta = ENGLISH_UNIT03_STAGES[3];
  const { markStageEnter, markMistake, markComplete } = useProgress();

  const [round, setRound] = useState<Eng3Stage4Round>(() => generateEng3Stage4Round(rng));
  const [stepIdx, setStepIdx] = useState(0);
  const [showMission, setShowMission] = useState(true);
  const [showRule, setShowRule] = useState(false);

  const [selectedOptId, setSelectedOptId] = useState<string | null>(null);
  const [solved, setSolved] = useState(false);
  const [feedback, setFeedback] = useState<{
    message: React.ReactNode;
    tone: 'info' | 'hint' | 'success';
  } | null>(null);

  const task = round.tasks[stepIdx];
  const spec = STATIONERY_MAP[task.item];
  const ownColor = ITEM_COLORS[task.ownColorId];
  const foundColor = ITEM_COLORS[task.foundColorId];

  useEffect(() => {
    markStageEnter(unit.id, stageMeta.id);
    return () => stopEnglishSpeech();
  }, [markStageEnter, stageMeta.id, unit.id]);

  const resetTaskState = () => {
    stopEnglishSpeech();
    setSelectedOptId(null);
    setSolved(false);
    setFeedback(null);
  };

  const handleSubmit = () => {
    if (solved) return;
    if (!selectedOptId) {
      setFeedback({
        message: '請先從下方 4 張英文回應卡中，選出既誠實又文法正確的簡答喔！',
        tone: 'hint',
      });
      return;
    }
    const opt = task.options.find((o) => o.id === selectedOptId);
    if (!opt) return;

    if (opt.isCorrect) {
      setSolved(true);
      setFeedback({
        message:
          task.expectedAnswer === 'yes'
            ? '誠實又正確！「Yes, it is.」── 記得肯定簡答句尾的 it is 絕不縮寫喔！'
            : `誠實滿分！「No, it's not.」── 不是自己的${foundColor.zh}${spec.zhLabel}要誠實說出來，把機會留給真正的主人！`,
        tone: 'success',
      });
      return;
    }

    if (opt.isContractionTrap) {
      markMistake(unit.id, stageMeta.id, 'eng3_s4_yes_contraction_trap');
      setFeedback({
        message:
          "抓到縮寫陷阱啦！肯定簡答「Yes, it is.」的 it is 站在句尾，絕對不能縮寫成「Yes, it's.」喔！再選一張正確的卡片吧！",
        tone: 'hint',
      });
      return;
    }

    markMistake(unit.id, stageMeta.id, `eng3_s4_${opt.id}`);
    if (opt.id === 'order-trap') {
      setFeedback({
        message:
          task.expectedAnswer === 'yes'
            ? '差一點點！回答句要寫「it is」，不是問句語序「is it」喔！'
            : "注意前後一致！開頭說了 No，後面一定要搭配 not（No, it's not.）喔！",
        tone: 'hint',
      });
    } else {
      setFeedback({
        message:
          task.expectedAnswer === 'yes'
            ? `比對一下顏色喔！撿到的是${foundColor.zh}${spec.zhLabel}，和你弄丟的一模一樣，要誠實回答 Yes！`
            : `再看清楚「你的物品筆記卡」喔！你的是${ownColor.zh}，但撿到的是${foundColor.zh}，要誠實回答 No！`,
        tone: 'hint',
      });
    }
  };

  const handleNext = () => {
    if (stepIdx + 1 < round.tasks.length) {
      setStepIdx((prev) => prev + 1);
      resetTaskState();
    } else {
      stopEnglishSpeech();
      markComplete(unit.id, stageMeta.id);
      setShowRule(true);
    }
  };

  const handleReplayNewRound = () => {
    const nextRound = generateEng3Stage4Round(rng, round.signature);
    setRound(nextRound);
    setStepIdx(0);
    resetTaskState();
    setShowRule(false);
    setShowMission(false);
    markStageEnter(unit.id, stageMeta.id);
  };

  const correctReplyText = task.expectedAnswer === 'yes' ? 'Yes, it is.' : "No, it's not.";

  const overlay = showMission ? (
    <MissionCard
      stageLabel={`關卡 4｜${stageMeta.title}`}
      stepCurrent={stepIdx + 1}
      stepTotal={round.tasks.length}
      title="Be Honest！誠實回應小偵探的詢問"
      onStart={() => setShowMission(false)}
    >
      <p>
        小偵探撿到 1 樣文具來問你，請對照左側的<strong>失物圖</strong>與右側的<strong>你的物品筆記卡</strong>（可點小喇叭聽英文）。
      </p>
      <p>
        從下方選出<strong>既誠實、文法又完全正確</strong>的英文簡答 ── 小心卡片裡藏著<strong>不能縮寫的陷阱</strong>喔！
      </p>
    </MissionCard>
  ) : showRule ? (
    <RuleBanner
      stageTitle={stageMeta.title}
      ruleSummary={stageMeta.ruleSummary}
      badge={stageMeta.badge}
      hubLabel={unit.hubLabel ?? '偵探社'}
      ruleHeading="英語偵探社的一句話祕訣"
      successTag="過關成功・誠實偵探認證！"
      onBackToHub={onBackToHub}
      onReplayNewRound={handleReplayNewRound}
      onNextStage={onNextStage}
    />
  ) : undefined;

  return (
    <StageLayout
      unit={unit}
      headerActions={<EnglishSpeechSpeedToggle variant="compact" tone="indigo" />}
      stageNumber={4}
      stageTitle={stageMeta.title}
      stepIndex={stepIdx}
      totalSteps={round.tasks.length}
      compactPrompt="比對撿到的失物與「你的物品筆記卡」，選出誠實且文法正確的英文回答！"
      feedbackMessage={feedback?.message ?? null}
      feedbackTone={feedback?.tone ?? 'info'}
      onBackToHub={onBackToHub}
      onReopenMission={() => setShowMission(true)}
      overlay={overlay}
      bottomControls={
        <>
          <div className="flex items-center gap-2">
            <button
              id="btn-reset-eng3-stage4"
              type="button"
              disabled={solved}
              onClick={resetTaskState}
              className="pit-btn px-4 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 disabled:opacity-40 border-2 border-slate-300 text-slate-800 font-extrabold text-sm flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>重選回答</span>
            </button>
            {solved && (
              <SpeakButton
                testId="eng3-s4-speak-answer"
                text={correctReplyText}
                variant="pill"
                label={`跟唸：${correctReplyText}`}
                tone="emerald"
              />
            )}
          </div>

          <div>
            {!solved ? (
              <button
                id="btn-submit-eng3-stage4"
                data-testid="btn-submit-eng3-stage4"
                type="button"
                onClick={handleSubmit}
                className="pit-btn px-7 py-3 rounded-2xl bg-amber-600 hover:bg-amber-500 text-white font-black text-lg shadow-[0_4px_0_#92400e] flex items-center gap-2 cursor-pointer"
              >
                <Check className="w-5 h-5 stroke-[3]" />
                <span>送出誠實回答</span>
              </button>
            ) : (
              <button
                id="btn-next-eng3-stage4"
                data-testid="btn-next-eng3-stage4"
                type="button"
                onClick={handleNext}
                className="pit-btn px-7 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-lg shadow-[0_4px_0_#065f46] flex items-center gap-2 cursor-pointer"
              >
                <span>{stepIdx + 1 < round.tasks.length ? '下一則對話' : '領取誠實對話章'}</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            )}
          </div>
        </>
      }
    >
      <div
        data-testid="eng3-stage4-board"
        data-answer={task.expectedAnswer}
        data-correct-id={task.correctOptionId}
        className="w-full max-w-5xl flex flex-col gap-3"
      >
        {/* 上方：左（小偵探詢問＋失物圖）vs 右（你的物品筆記卡） */}
        <div className="grid grid-cols-1 md:grid-cols-[1.15fr_0.9fr] gap-3 items-stretch">
          <section className="bg-white rounded-3xl border-2 border-indigo-300 p-3.5 flex flex-col items-center justify-between gap-2.5 shadow-xs">
            <div className="w-full flex items-center justify-between gap-2 bg-indigo-950 text-white rounded-2xl px-4 py-2">
              <div className="flex items-center gap-2 min-w-0">
                <MessageCircle className="w-5 h-5 text-amber-300 shrink-0" />
                <span className="text-lg lg:text-xl font-black truncate">{task.questionText}</span>
              </div>
              <SpeakButton
                testId="eng3-s4-speak-q"
                text={task.questionText}
                variant="icon"
                tone="amber"
              />
            </div>

            <div className="w-full my-auto flex items-center justify-center gap-3">
              <ClassroomDistanceSvg
                item={task.item}
                colorId={task.foundColorId}
                distance={task.distance}
                className="w-[264px] xl:w-[292px] max-w-full h-[136px] shrink-0"
              />
              <EnglishStorybookFrame
                testId="eng3-s4-scene-art"
                assetKey="u3HonestReturn"
                alt="走廊上同學誠實歸還藍色筆袋與鉛筆的水彩繪本插畫"
                className="hidden lg:block w-[178px] xl:w-[220px] aspect-video rounded-2xl border-2 border-indigo-200 shadow-xs shrink-0"
              />
            </div>
          </section>

          <section className="bg-amber-50/90 rounded-3xl border-2 border-amber-400 p-4 flex flex-col items-center justify-center gap-2.5 shadow-xs">
            <span className="text-xs font-black bg-amber-600 text-white px-3 py-0.5 rounded-full">
              你的物品筆記卡（線索）
            </span>
            <div className="w-20 h-20 rounded-2xl bg-white border-2 border-amber-200 flex items-center justify-center">
              <StationerySvg item={task.item} colorId={task.ownColorId} className="w-16 h-16" />
            </div>
            <div className="flex items-center gap-2 bg-white border-2 border-amber-300 rounded-2xl px-3.5 py-1.5">
              <span className="text-base font-black text-slate-900">{task.noteEn}</span>
              <SpeakButton
                testId="eng3-s4-speak-note"
                text={task.noteEn}
                variant="icon"
                tone="indigo"
              />
            </div>
            <p className="text-xs lg:text-sm font-bold text-amber-950 text-center leading-snug">
              {task.noteZh}
            </p>
          </section>
        </div>

        {/* 下方：4 張英文簡答回應卡（刻意混入 Yes, it's. 不可縮寫陷阱，絕不朗讀錯誤文法） */}
        <section className="bg-white rounded-3xl border-2 border-slate-300 p-3.5 space-y-2 shadow-xs">
          <div className="text-xs font-black text-slate-600 pl-1">
            請選擇你的誠實英文回答（仔細檢查縮寫與語序！）：
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            {task.options.map((opt) => {
              const isSel = selectedOptId === opt.id;
              return (
                <button
                  key={opt.id}
                  id={`eng3-s4-opt-${opt.id}`}
                  data-testid={`eng3-s4-opt-${opt.id}`}
                  data-correct={opt.isCorrect ? 'true' : 'false'}
                  data-trap={opt.isContractionTrap ? 'true' : 'false'}
                  type="button"
                  disabled={solved}
                  onClick={() => setSelectedOptId(opt.id)}
                  className={`pit-btn touch-target min-h-[58px] rounded-2xl border-2 px-4 py-2 text-xl lg:text-2xl font-black cursor-pointer transition-all ${
                    isSel
                      ? 'bg-amber-500 text-white border-amber-800 shadow-[0_3px_0_#92400e]'
                      : 'bg-slate-50 hover:bg-amber-50 border-slate-300 text-slate-900'
                  }`}
                >
                  {opt.text}
                </button>
              );
            })}
          </div>
        </section>
      </div>
    </StageLayout>
  );
};
