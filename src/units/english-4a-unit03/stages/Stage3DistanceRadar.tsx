import React, { useEffect, useState } from 'react';
import { ArrowRight, Check, RotateCcw } from 'lucide-react';
import { MissionCard } from '../../../components/MissionCard';
import { RuleBanner } from '../../../components/RuleBanner';
import { SpeakButton } from '../../../components/SpeakButton';
import { StageLayout } from '../../../components/StageLayout';
import { EnglishSpeechSpeedToggle } from '../../english-shared/EnglishSpeechSpeedToggle';
import { EnglishStorybookFrame } from '../../english-shared/EnglishStorybookFrame';
import { useProgress } from '../../../storage/ProgressContext';
import { stopEnglishSpeech } from '../../../utils/englishSpeech';
import {
  evaluateQuestionTokens,
  STATIONERY_MAP,
} from '../../../utils/englishUnit03Engine';
import type { StageProps } from '../../math-4a-unit09/stages/Stage1TankFiller';
import { ClassroomDistanceSvg } from '../components/EnglishUnit03Visuals';
import { ENGLISH_UNIT03_STAGES } from '../data/stages';
import {
  generateEng3Stage3Round,
  type Eng3Stage3Round,
} from '../utils/englishUnit03Generator';

/**
 * 康軒四上英語 Unit 3・關卡 3【近 this 遠 that 距離雷達】
 * 觀察教室距離圖（手上拿著＝近 this；手指遠方＝遠 that，圖上零英文洩題），點擊詞塊組出單數問句。
 */
export const Stage3DistanceRadar: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng = Math.random,
}) => {
  const stageMeta = ENGLISH_UNIT03_STAGES[2];
  const { markStageEnter, markMistake, markComplete } = useProgress();

  const [round, setRound] = useState<Eng3Stage3Round>(() => generateEng3Stage3Round(rng));
  const [stepIdx, setStepIdx] = useState(0);
  const [showMission, setShowMission] = useState(true);
  const [showRule, setShowRule] = useState(false);

  const [pickedIds, setPickedIds] = useState<string[]>([]);
  const [solved, setSolved] = useState(false);
  const [feedback, setFeedback] = useState<{
    message: React.ReactNode;
    tone: 'info' | 'hint' | 'success';
  } | null>(null);

  const task = round.tasks[stepIdx];
  const spec = STATIONERY_MAP[task.item];

  useEffect(() => {
    markStageEnter(unit.id, stageMeta.id);
    return () => stopEnglishSpeech();
  }, [markStageEnter, stageMeta.id, unit.id]);

  const resetTaskState = () => {
    stopEnglishSpeech();
    setPickedIds([]);
    setSolved(false);
    setFeedback(null);
  };

  const handlePickToken = (tokenId: string) => {
    if (solved || pickedIds.includes(tokenId) || pickedIds.length >= 5) return;
    setPickedIds((prev) => [...prev, tokenId]);
  };

  const handleRemoveSlot = (slotIdx: number) => {
    if (solved || slotIdx >= pickedIds.length) return;
    setPickedIds((prev) => prev.filter((_, i) => i !== slotIdx));
  };

  const handleSubmit = () => {
    if (solved) return;
    const selectedTexts = pickedIds.map(
      (id) => task.tokenBank.find((t) => t.id === id)?.text ?? ''
    );
    const res = evaluateQuestionTokens(selectedTexts, task.distance, task.item);

    if (res.valid) {
      setSolved(true);
      setFeedback({
        message:
          task.distance === 'near'
            ? `問句滿分！「${res.sentence}」── 東西拿在手上（近距離）用 this！可以點右上小喇叭跟唸一次喔！`
            : `問句滿分！「${res.sentence}」── 手指遠方課桌（遠距離）用 that！可以點右上小喇叭跟唸一次喔！`,
        tone: 'success',
      });
      return;
    }

    markMistake(unit.id, stageMeta.id, `eng3_s3_${task.distance}_${res.reason}`);
    if (res.reason === 'incomplete') {
      setFeedback({
        message: '問句需要 5 個詞塊（含最後的問號 ?），其中會多出 1 個不需要的距離詞不用放進去喔！',
        tone: 'hint',
      });
    } else if (res.reason === 'wrong_distance') {
      setFeedback({
        message:
          task.distance === 'near'
            ? '語序完全對了！但你看圖上東西「拿在手上（很近）」，要改用「this」還是「that」呢？'
            : '語序完全對了！但你看圖上小偵探「指著遠方桌上」，遠距離要改用「that」喔！',
        tone: 'hint',
      });
    } else {
      setFeedback({
        message: '語序再調整一下喔！英語問「這是／那是你的…嗎？」要先把「Is」放最前面，最後放「?」！',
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
    const nextRound = generateEng3Stage3Round(rng, round.signature);
    setRound(nextRound);
    setStepIdx(0);
    resetTaskState();
    setShowRule(false);
    setShowMission(false);
    markStageEnter(unit.id, stageMeta.id);
  };

  const overlay = showMission ? (
    <MissionCard
      stageLabel={`關卡 3｜${stageMeta.title}`}
      stepCurrent={stepIdx + 1}
      stepTotal={round.tasks.length}
      title="看遠近，組出「這是／那是你的…嗎？」"
      onStart={() => setShowMission(false)}
    >
      <p>
        仔細觀察教室距離圖：文具是<strong>拿在手上（近）</strong>，還是<strong>指著遠方桌上（遠）</strong>？
      </p>
      <p>
        下方有 <strong>6 個英文詞塊</strong>（同時藏著 <strong>this</strong> 和 <strong>that</strong>），請依序點出正確的 <strong>5 個</strong>組成問句（會留 1 個干擾詞不用選）！
      </p>
    </MissionCard>
  ) : showRule ? (
    <RuleBanner
      stageTitle={stageMeta.title}
      ruleSummary={stageMeta.ruleSummary}
      badge={stageMeta.badge}
      hubLabel={unit.hubLabel ?? '偵探社'}
      ruleHeading="英語偵探社的一句話祕訣"
      successTag="過關成功・距離雷達鎖定！"
      onBackToHub={onBackToHub}
      onReplayNewRound={handleReplayNewRound}
      onNextStage={onNextStage}
    />
  ) : undefined;

  return (
    <StageLayout
      unit={unit}
      headerActions={<EnglishSpeechSpeedToggle variant="compact" tone="indigo" />}
      stageNumber={3}
      stageTitle={stageMeta.title}
      stepIndex={stepIdx}
      totalSteps={round.tasks.length}
      compactPrompt={task.sceneCaptionZh}
      feedbackMessage={feedback?.message ?? null}
      feedbackTone={feedback?.tone ?? 'info'}
      onBackToHub={onBackToHub}
      onReopenMission={() => setShowMission(true)}
      overlay={overlay}
      bottomControls={
        <>
          <div className="flex items-center gap-2">
            <button
              id="btn-reset-eng3-stage3"
              type="button"
              disabled={solved}
              onClick={resetTaskState}
              className="pit-btn px-4 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 disabled:opacity-40 border-2 border-slate-300 text-slate-800 font-extrabold text-sm flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>重排問句</span>
            </button>
            <span className="text-sm font-bold text-slate-500 hidden sm:inline">
              已選 {pickedIds.length} ∕ 5 個詞塊（點上方格子可退回）
            </span>
          </div>

          <div>
            {!solved ? (
              <button
                id="btn-submit-eng3-stage3"
                data-testid="btn-submit-eng3-stage3"
                type="button"
                onClick={handleSubmit}
                className="pit-btn px-7 py-3 rounded-2xl bg-teal-700 hover:bg-teal-600 text-white font-black text-lg shadow-[0_4px_0_#115e59] flex items-center gap-2 cursor-pointer"
              >
                <Check className="w-5 h-5 stroke-[3]" />
                <span>送出問句檢驗</span>
              </button>
            ) : (
              <button
                id="btn-next-eng3-stage3"
                data-testid="btn-next-eng3-stage3"
                type="button"
                onClick={handleNext}
                className="pit-btn px-7 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-lg shadow-[0_4px_0_#065f46] flex items-center gap-2 cursor-pointer"
              >
                <span>{stepIdx + 1 < round.tasks.length ? '挑戰下一題' : '領取距離雷達章'}</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            )}
          </div>
        </>
      }
    >
      <div
        data-testid="eng3-stage3-board"
        data-distance={task.distance}
        data-item={task.item}
        data-expected-tokens={JSON.stringify(task.expectedTokens)}
        className="w-full max-w-5xl bg-white rounded-3xl border-2 border-teal-300 p-4 lg:p-5 flex flex-col items-center gap-3.5 shadow-xs"
      >
        {/* 1. 教室距離示意圖 ＋ 任務說明 ＋ 繪本場景參考 */}
        <div className="w-full flex flex-col sm:flex-row items-center justify-center gap-4">
          <ClassroomDistanceSvg
            item={task.item}
            colorId={task.colorId}
            distance={task.distance}
            className="w-[310px] xl:w-[330px] max-w-full h-[150px] shrink-0"
          />

          <div className="flex flex-col items-start gap-2.5 max-w-sm min-w-0">
            <span className="text-xs font-black bg-teal-100 text-teal-900 px-3 py-1 rounded-full">
              單數物品：{spec.zhLabel}（{task.item}）
            </span>
            <p className="text-base font-black text-slate-900 leading-snug">
              {task.sceneCaptionZh}
            </p>
            <div className="flex items-center gap-2 flex-wrap">
              <SpeakButton
                testId="eng3-s3-speak-item"
                text={task.item}
                variant="pill"
                label={`聽單字：${task.item}`}
                tone="light"
              />
              {solved && (
                <SpeakButton
                  testId="eng3-s3-speak-sentence"
                  text={task.expectedSentence}
                  variant="pill"
                  label="跟唸完整問句"
                  tone="emerald"
                />
              )}
            </div>
          </div>

          <EnglishStorybookFrame
            testId="eng3-s3-scene-art"
            assetKey="u3LostFound"
            alt="教室近處課桌與遠處課桌失物招領情境水彩繪本插畫"
            objectPositionClass="object-top"
            className="hidden lg:block w-[184px] xl:w-[228px] aspect-video rounded-2xl border-2 border-teal-200 shadow-xs shrink-0"
          />
        </div>

        {/* 2. 問句組裝槽（5 格，送出前零代檢） */}
        <div className="w-full bg-slate-900 rounded-3xl px-4 py-3.5 border-2 border-teal-400 flex items-center justify-center gap-2 flex-wrap">
          {[0, 1, 2, 3, 4].map((slotIdx) => {
            const tokId = pickedIds[slotIdx];
            const tokText = tokId ? task.tokenBank.find((t) => t.id === tokId)?.text : null;
            return (
              <button
                key={slotIdx}
                id={`eng3-s3-slot-${slotIdx}`}
                data-testid={`eng3-s3-slot-${slotIdx}`}
                type="button"
                disabled={solved || !tokText}
                onClick={() => handleRemoveSlot(slotIdx)}
                className={`touch-target min-w-[74px] h-[54px] px-3.5 rounded-2xl border-2 text-xl font-black transition-all ${
                  tokText
                    ? 'bg-amber-400 text-slate-950 border-white shadow-[0_3px_0_#b45309] cursor-pointer'
                    : 'bg-slate-800 text-slate-500 border-slate-600 border-dashed cursor-default'
                }`}
              >
                {tokText ?? slotIdx + 1}
              </button>
            );
          })}
        </div>

        {/* 3. 打散詞塊庫（6 選 5，含另一距離干擾詞） */}
        <div className="flex flex-col items-center gap-1.5 w-full">
          <span className="text-xs font-bold text-slate-500">
            依序點選 5 個英文詞塊放進上方句子（會多出 1 個不需使用的詞塊）：
          </span>
          <div className="flex items-center justify-center gap-2.5 flex-wrap">
            {task.tokenBank.map((tile) => {
              const used = pickedIds.includes(tile.id);
              return (
                <button
                  key={tile.id}
                  id={`eng3-s3-tok-${tile.id}`}
                  data-testid={`eng3-s3-tok-${tile.id}`}
                  data-token={tile.text}
                  type="button"
                  disabled={used || solved || pickedIds.length >= 5}
                  onClick={() => handlePickToken(tile.id)}
                  className={`pit-btn touch-target min-w-[76px] h-[52px] px-4 rounded-2xl border-2 text-xl font-black transition-all ${
                    used
                      ? 'bg-slate-100 text-slate-300 border-slate-200 cursor-default'
                      : 'bg-teal-50 hover:bg-teal-100 text-teal-950 border-teal-400 shadow-[0_3px_0_#0f766e] cursor-pointer'
                  }`}
                >
                  {tile.text}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </StageLayout>
  );
};
