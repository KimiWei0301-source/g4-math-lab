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
  evaluateStationeryBuild,
  ITEM_COLORS,
  type ArticleWord,
} from '../../../utils/englishUnit03Engine';
import type { StageProps } from '../../math-4a-unit09/stages/Stage1TankFiller';
import { StationerySvg } from '../components/EnglishUnit03Visuals';
import { ENGLISH_UNIT03_STAGES } from '../data/stages';
import {
  generateEng3Stage2Round,
  type Eng3Stage2Round,
} from '../utils/englishUnit03Generator';

/**
 * 康軒四上英語 Unit 3・關卡 2【失物招領分類台】
 * 6 個文具單字拼讀 ＋ a / an eraser 語感（每輪必含 eraser），預設不提示 a/an 規則，答錯才引導。
 */
export const Stage2LostFoundSorter: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng = Math.random,
}) => {
  const stageMeta = ENGLISH_UNIT03_STAGES[1];
  const { markStageEnter, markMistake, markComplete } = useProgress();

  const [round, setRound] = useState<Eng3Stage2Round>(() => generateEng3Stage2Round(rng));
  const [stepIdx, setStepIdx] = useState(0);
  const [showMission, setShowMission] = useState(true);
  const [showRule, setShowRule] = useState(false);

  const [pickedArticle, setPickedArticle] = useState<ArticleWord | null>(null);
  const [slotIndices, setSlotIndices] = useState<(number | null)[]>([null, null]);
  const [activeSlot, setActiveSlot] = useState(0);

  const [solved, setSolved] = useState(false);
  const [feedback, setFeedback] = useState<{
    message: React.ReactNode;
    tone: 'info' | 'hint' | 'success';
  } | null>(null);

  const task = round.tasks[stepIdx];
  const colorMeta = ITEM_COLORS[task.colorId];

  useEffect(() => {
    markStageEnter(unit.id, stageMeta.id);
    return () => stopEnglishSpeech();
  }, [markStageEnter, stageMeta.id, unit.id]);

  const resetTaskState = () => {
    stopEnglishSpeech();
    setPickedArticle(null);
    setSlotIndices([null, null]);
    setActiveSlot(0);
    setSolved(false);
    setFeedback(null);
  };

  const handlePickPart = (choiceIdx: number) => {
    if (solved || slotIndices.includes(choiceIdx)) return;
    setSlotIndices((prev) => {
      const next = [...prev];
      const pos = next[activeSlot] === null ? activeSlot : next.findIndex((x) => x === null);
      if (pos === -1) return prev;
      next[pos] = choiceIdx;
      const nextEmpty = next.findIndex((x) => x === null);
      if (nextEmpty !== -1) setActiveSlot(nextEmpty);
      return next;
    });
  };

  const handleClickSlot = (slotPos: number) => {
    if (solved) return;
    if (slotIndices[slotPos] !== null) {
      setSlotIndices((prev) => {
        const next = [...prev];
        next[slotPos] = null;
        return next;
      });
    }
    setActiveSlot(slotPos);
  };

  const handleSubmit = () => {
    if (solved) return;
    const parts = slotIndices.map((idx) => (idx === null ? null : task.partChoices[idx]));
    const res = evaluateStationeryBuild(task.spec, pickedArticle, parts);

    if (res.valid) {
      setSolved(true);
      setFeedback({
        message:
          task.spec.id === 'eraser'
            ? `貼標成功！「an eraser」（橡皮擦）── 因為 eraser 是母音 e 開頭的聲音，所以要搭配 an！`
            : `貼標成功！「${res.fullPhrase}」（${task.spec.zhLabel}）拼讀與冠詞全部正確！`,
        tone: 'success',
      });
      return;
    }

    markMistake(unit.id, stageMeta.id, `eng3_s2_${task.spec.id}_${res.reason}`);
    const hintMap: Record<typeof res.reason, string> = {
      incomplete: '請先選好「a」或「an」，並把 2 個音節／字母積木放進空格喔！',
      wrong_article_an_eraser:
        '單字 eraser 拼對了！但是 eraser 開頭是母音「e」的聲音，要搭配「an」而不是「a」喔！',
      wrong_article_a: `單字 ${task.spec.word} 拼對了！它不是母音開頭，前面用「a」就可以了喔！`,
      wrong_spelling: `冠詞選對囉！但是拼字「${res.builtWord}」還差一點點，再點左側小喇叭聽一次音節吧！`,
      both_wrong: '冠詞和拼字都可以再檢查一下！點左側小喇叭聽聽看「開頭聲音」與「兩個音節」喔！',
    };
    setFeedback({ message: hintMap[res.reason], tone: 'hint' });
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
    const nextRound = generateEng3Stage2Round(rng, round.signature);
    setRound(nextRound);
    setStepIdx(0);
    resetTaskState();
    setShowRule(false);
    setShowMission(false);
    markStageEnter(unit.id, stageMeta.id);
  };

  const overlay = showMission ? (
    <MissionCard
      stageLabel={`關卡 2｜${stageMeta.title}`}
      stepCurrent={stepIdx + 1}
      stepTotal={round.tasks.length}
      title="幫失物貼上正確的英文標籤！"
      onStart={() => setShowMission(false)}
    >
      <p>
        失物招領箱收到 <strong>3 樣文具</strong>！請先看插圖並點擊<strong>手動英文小喇叭</strong>聽發音。
      </p>
      <p>
        幫每樣文具選出正確的 <strong>a ／ an</strong>，再點擊音節／字母積木塊拼出完整英文單字！
      </p>
    </MissionCard>
  ) : showRule ? (
    <RuleBanner
      stageTitle={stageMeta.title}
      ruleSummary={stageMeta.ruleSummary}
      badge={stageMeta.badge}
      hubLabel={unit.hubLabel ?? '偵探社'}
      ruleHeading="英語偵探社的一句話祕訣"
      successTag="過關成功・文具標籤全數完成！"
      onBackToHub={onBackToHub}
      onReplayNewRound={handleReplayNewRound}
      onNextStage={onNextStage}
    />
  ) : undefined;

  return (
    <StageLayout
      unit={unit}
      headerActions={<EnglishSpeechSpeedToggle variant="compact" tone="indigo" />}
      stageNumber={2}
      stageTitle={stageMeta.title}
      stepIndex={stepIdx}
      totalSteps={round.tasks.length}
      compactPrompt="點左側小喇叭聽英文發音，選出正確的 a ／ an，再點擊音節積木拼出完整文具名稱！"
      feedbackMessage={feedback?.message ?? null}
      feedbackTone={feedback?.tone ?? 'info'}
      onBackToHub={onBackToHub}
      onReopenMission={() => setShowMission(true)}
      overlay={overlay}
      bottomControls={
        <>
          <div className="flex items-center gap-2">
            <button
              id="btn-reset-eng3-stage2"
              type="button"
              disabled={solved}
              onClick={resetTaskState}
              className="pit-btn px-4 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 disabled:opacity-40 border-2 border-slate-300 text-slate-800 font-extrabold text-sm flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>清除標籤</span>
            </button>
            <span className="text-sm font-bold text-slate-500 hidden sm:inline">
              點已放進的格子可以退回重排
            </span>
          </div>

          <div>
            {!solved ? (
              <button
                id="btn-submit-eng3-stage2"
                data-testid="btn-submit-eng3-stage2"
                type="button"
                onClick={handleSubmit}
                className="pit-btn px-7 py-3 rounded-2xl bg-sky-700 hover:bg-sky-600 text-white font-black text-lg shadow-[0_4px_0_#075985] flex items-center gap-2 cursor-pointer"
              >
                <Check className="w-5 h-5 stroke-[3]" />
                <span>貼上失物標籤</span>
              </button>
            ) : (
              <button
                id="btn-next-eng3-stage2"
                data-testid="btn-next-eng3-stage2"
                type="button"
                onClick={handleNext}
                className="pit-btn px-7 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-lg shadow-[0_4px_0_#065f46] flex items-center gap-2 cursor-pointer"
              >
                <span>{stepIdx + 1 < round.tasks.length ? '分類下一樣失物' : '領取招領分類章'}</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            )}
          </div>
        </>
      }
    >
      <div
        data-testid="eng3-stage2-board"
        data-item={task.spec.id}
        data-article={task.expectedArticle}
        data-missing={JSON.stringify(task.spec.missingParts)}
        className="w-full max-w-5xl grid grid-cols-1 md:grid-cols-[0.88fr_1.25fr] gap-4 items-stretch"
      >
        {/* 左：失物托盤卡 */}
        <section className="bg-white rounded-3xl border-2 border-sky-300 p-3.5 xl:p-4 flex flex-col items-center justify-center gap-2 shadow-xs">
          <EnglishStorybookFrame
            testId="eng3-s2-scene-art"
            assetKey="u3HonestReturn"
            alt="走廊上同學誠實歸還筆袋鉛筆與失物招領木桌的水彩繪本插畫"
            objectPositionClass="object-[50%_36%]"
            className="w-full h-[96px] xl:h-[118px] rounded-2xl border-2 border-sky-200 shadow-2xs"
          />
          <span className="text-xs font-black bg-sky-100 text-sky-900 px-3 py-0.5 rounded-full">
            失物編號 #{stepIdx + 1}・{colorMeta.zh}
          </span>
          <div className="w-28 h-28 xl:w-32 xl:h-32 rounded-2xl bg-slate-50 border-2 border-slate-200 flex items-center justify-center">
            <StationerySvg item={task.spec.id} colorId={task.colorId} className="w-24 h-24 xl:w-28 xl:h-28" />
          </div>
          <div className="text-lg xl:text-xl font-black text-slate-900">{task.spec.zhLabel}</div>
          <SpeakButton
            id="btn-eng3-s2-speak"
            testId="eng3-s2-speak"
            text={task.speakPhrase}
            variant="pill"
            label="點我聽英文發音"
            ariaLabel="聽這項文具的英文發音"
            tone="indigo"
          />
        </section>

        {/* 右：標籤拼組工作台 */}
        <section className="bg-white rounded-3xl border-2 border-slate-300 p-5 flex flex-col items-center justify-between gap-3.5 shadow-xs">
          {/* 1. 標籤預覽槽 */}
          <div className="w-full bg-slate-900 text-white rounded-3xl px-4 py-4 border-2 border-sky-400 flex items-center justify-center gap-2 flex-wrap">
            <span
              data-testid="eng3-s2-art-preview"
              className={`min-w-[58px] h-[58px] px-3 rounded-2xl border-2 flex items-center justify-center text-2xl font-black font-mono ${
                pickedArticle
                  ? 'bg-amber-400 text-slate-950 border-white'
                  : 'bg-slate-800 text-slate-400 border-slate-500 border-dashed'
              }`}
            >
              {pickedArticle ?? 'a/an'}
            </span>

            <div className="flex items-center gap-1.5 ml-2">
              {task.spec.fixedPrefix && (
                <span className="w-[46px] h-[58px] rounded-2xl bg-slate-700 text-white border-2 border-slate-500 flex items-center justify-center text-3xl font-black font-mono">
                  {task.spec.fixedPrefix}
                </span>
              )}

              {[0, 1].map((slotPos) => {
                const chosenIdx = slotIndices[slotPos];
                const isActive = activeSlot === slotPos && chosenIdx === null && !solved;
                return (
                  <button
                    key={slotPos}
                    id={`eng3-s2-slot-${slotPos}`}
                    data-testid={`eng3-s2-slot-${slotPos}`}
                    type="button"
                    disabled={solved}
                    onClick={() => handleClickSlot(slotPos)}
                    className={`touch-target min-w-[78px] h-[58px] px-3 rounded-2xl border-2 text-2xl font-black font-mono cursor-pointer transition-all ${
                      chosenIdx !== null
                        ? 'bg-sky-300 text-slate-950 border-white shadow-[0_3px_0_#0284c7]'
                        : isActive
                          ? 'bg-slate-800 text-amber-300 border-amber-400 border-dashed ring-2 ring-amber-300'
                          : 'bg-slate-800 text-slate-400 border-slate-500 border-dashed'
                    }`}
                  >
                    {chosenIdx !== null ? task.partChoices[chosenIdx] : '＿'}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. 步驟一：選 a / an */}
          <div className="w-full space-y-1.5">
            <div className="text-xs font-black text-slate-700">1. 先選不定冠詞（1 個）：</div>
            <div className="grid grid-cols-2 gap-3">
              {(['a', 'an'] as const).map((art) => {
                const isSel = pickedArticle === art;
                return (
                  <button
                    key={art}
                    id={`eng3-s2-art-${art}`}
                    data-testid={`eng3-s2-art-${art}`}
                    type="button"
                    disabled={solved}
                    onClick={() => setPickedArticle(art)}
                    className={`pit-btn touch-target min-h-[52px] rounded-2xl border-2 text-2xl font-black font-mono cursor-pointer transition-all ${
                      isSel
                        ? 'bg-amber-500 text-white border-amber-800 shadow-[0_3px_0_#92400e]'
                        : 'bg-slate-50 hover:bg-amber-50 border-slate-300 text-slate-900'
                    }`}
                  >
                    {art}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. 步驟二：點音節／字母積木填入空格 */}
          <div className="w-full space-y-1.5">
            <div className="text-xs font-black text-slate-700">
              2. 依序點選 2 個積木塊，拼出完整單字：
            </div>
            <div className="grid grid-cols-4 gap-2.5">
              {task.partChoices.map((part, idx) => {
                const used = slotIndices.includes(idx);
                return (
                  <button
                    key={`${part}-${idx}`}
                    id={`eng3-s2-part-${idx}`}
                    data-testid={`eng3-s2-part-${idx}`}
                    data-part={part}
                    type="button"
                    disabled={used || solved}
                    onClick={() => handlePickPart(idx)}
                    className={`pit-btn touch-target min-h-[56px] rounded-2xl border-2 text-xl font-black font-mono transition-all ${
                      used
                        ? 'bg-slate-100 text-slate-300 border-slate-200 cursor-default'
                        : 'bg-sky-50 hover:bg-sky-100 text-sky-950 border-sky-400 shadow-[0_3px_0_#0369a1] cursor-pointer'
                    }`}
                  >
                    {part}
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      </div>
    </StageLayout>
  );
};
