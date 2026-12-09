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
import { evaluateSpatialBuild, type PrepId } from '../../../utils/englishUnit04Engine';
import type { StageProps } from '../../math-4a-unit09/stages/Stage1TankFiller';
import { SpatialCloseupSvg } from '../components/EnglishUnit04Visuals';
import { ENGLISH_UNIT04_STAGES } from '../data/stages';
import {
  generateEng4Stage2Round,
  type Eng4Stage2RoundData,
} from '../utils/englishUnit04Generator';

const PREP_OPTIONS: readonly PrepId[] = ['in', 'on', 'under'];

/**
 * 康軒四上英語 Unit 4・關卡 2【教室方位與防災裝備箱】
 * 每輪 3 題（雙射覆蓋 box / chair / desk 各 1 次 × in / on / under 各 1 次）：
 * - 步驟 1：看近景特寫圖，選出正確方位介系詞 in / on / under
 * - 步驟 2：點選字母／音節積木，拼出對應教室家具 box / chair / desk
 * - 預設絕不發光破梗；僅於答錯介系詞時亮起 showContactGlow 金色接觸面／箱內／底部空間！
 */
export const Stage2ClassroomPrepositions: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng = Math.random,
}) => {
  const stageMeta = ENGLISH_UNIT04_STAGES[1];
  const { markStageEnter, markMistake, markComplete } = useProgress();

  const [round, setRound] = useState<Eng4Stage2RoundData>(() => generateEng4Stage2Round(rng));
  const [stepIdx, setStepIdx] = useState(0);
  const [showMission, setShowMission] = useState(true);
  const [showRule, setShowRule] = useState(false);

  const [pickedPrep, setPickedPrep] = useState<PrepId | null>(null);
  const [pickedPartIndices, setPickedPartIndices] = useState<(number | null)[]>([null, null]);
  const [showGlow, setShowGlow] = useState(false);
  const [solved, setSolved] = useState(false);
  const [feedback, setFeedback] = useState<{
    message: React.ReactNode;
    tone: 'info' | 'hint' | 'success';
  } | null>(null);

  const task = round.tasks[stepIdx];

  useEffect(() => {
    markStageEnter(unit.id, stageMeta.id);
    return () => stopEnglishSpeech();
  }, [markStageEnter, stageMeta.id, unit.id]);

  const resetTaskState = () => {
    stopEnglishSpeech();
    setPickedPrep(null);
    setPickedPartIndices([null, null]);
    setShowGlow(false);
    setSolved(false);
    setFeedback(null);
  };

  const handlePickPart = (choiceIdx: number) => {
    if (solved) return;
    if (pickedPartIndices.includes(choiceIdx)) {
      setPickedPartIndices((prev) => prev.map((v) => (v === choiceIdx ? null : v)));
      return;
    }
    const emptySlot = pickedPartIndices.findIndex((v) => v === null);
    if (emptySlot === -1) return;
    setPickedPartIndices((prev) => prev.map((v, idx) => (idx === emptySlot ? choiceIdx : v)));
  };

  const handleClearSlot = (slotIdx: number) => {
    if (solved) return;
    setPickedPartIndices((prev) => prev.map((v, idx) => (idx === slotIdx ? null : v)));
  };

  const handleSubmit = () => {
    if (solved) return;
    const pickedParts = pickedPartIndices.map((idx) =>
      idx === null ? null : task.partChoices[idx]
    );
    const res = evaluateSpatialBuild(task.furniture, task.expectedPrep, pickedPrep, pickedParts);

    if (res.valid) {
      setSolved(true);
      setFeedback({
        message: `裝備箱建檔完成！「${res.phrase}」（${task.itemZh}在${task.furniture.zhLabel}${
          task.expectedPrep === 'in'
            ? '裡面'
            : task.expectedPrep === 'on'
              ? '上面'
              : '下面'
        }）！快點小喇叭跟讀整句片語！`,
        tone: 'success',
      });
      return;
    }

    if (res.reason === 'incomplete') {
      setFeedback({
        message: '請先選好方位詞（in / on / under），再把右側兩個拼字空格都填滿喔！',
        tone: 'hint',
      });
      return;
    }

    markMistake(unit.id, stageMeta.id, `eng4_s2_${res.reason}`);

    if (res.reason === 'wrong_prep' || res.reason === 'both_wrong') {
      setShowGlow(true);
    }

    if (res.reason === 'wrong_prep') {
      const prepGuide =
        task.expectedPrep === 'in'
          ? '注意看左圖亮起的金色區域：物品被裝在箱子「裡面」，該用哪個方位詞呢？'
          : task.expectedPrep === 'on'
            ? '注意看左圖亮起的金色接觸面：物品緊貼在表面「上方」，該用哪個方位詞呢？'
            : '注意看左圖亮起的金色底部空間：物品躲在「下方」，該用哪個方位詞呢？';
      setFeedback({
        message: `家具拼字「${task.furniture.word}」對了！但方位詞再看看：${prepGuide}`,
        tone: 'hint',
      });
    } else if (res.reason === 'wrong_spelling') {
      setFeedback({
        message: `方位詞「${pickedPrep}」答對了！但家具拼字「${res.builtWord}」怪怪的，點左側小喇叭聽聽「${task.furniture.zhLabel}」的發音再拼一次！`,
        tone: 'hint',
      });
    } else {
      setFeedback({
        message:
          '左圖已亮起金色空間位置提示！先觀察物品是在裡面（in）、表面上方（on）還是底下（under），再點小喇叭重新拼出家具單字喔！',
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
    const nextRound = generateEng4Stage2Round(rng, round.signature);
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
      title="幫教室物品貼上正確的英文方位標籤！"
      onStart={() => setShowMission(false)}
    >
      <p>
        本關共 <strong>3 題</strong>（保證練到 <strong>box、chair、desk</strong> 與 <strong>in、on、under</strong>）：
      </p>
      <p>
        先觀察左側特寫圖中物品的位置，選出正確介系詞（<strong>in / on / under</strong>），再點選字母積木拼出對應的教室家具單字！
      </p>
    </MissionCard>
  ) : showRule ? (
    <RuleBanner
      stageTitle={stageMeta.title}
      ruleSummary={stageMeta.ruleSummary}
      badge={stageMeta.badge}
      hubLabel={unit.hubLabel ?? '防災基地'}
      ruleHeading="防災基地的一句話祕訣"
      successTag="過關成功・解鎖空間介系詞！"
      onBackToHub={onBackToHub}
      onReplayNewRound={handleReplayNewRound}
      onNextStage={onNextStage}
    />
  ) : undefined;

  return (
    <StageLayout
      unit={unit}
      headerActions={<EnglishSpeechSpeedToggle variant="compact" tone="cyan" />}
      stageNumber={2}
      stageTitle={stageMeta.title}
      stepIndex={stepIdx}
      totalSteps={round.tasks.length}
      compactPrompt={`觀察「${task.itemZh}」和「${task.furniture.zhLabel}」的位置關係，選對方位詞並拼出家具單字！`}
      feedbackMessage={feedback?.message ?? null}
      feedbackTone={feedback?.tone ?? 'info'}
      onBackToHub={onBackToHub}
      onReopenMission={() => setShowMission(true)}
      overlay={overlay}
      bottomControls={
        <>
          <div className="flex items-center gap-2.5">
            <button
              id="btn-reset-eng4-stage2"
              type="button"
              disabled={solved}
              onClick={resetTaskState}
              className="pit-btn px-4 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 disabled:opacity-40 border-2 border-slate-300 text-slate-800 font-extrabold text-sm flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>重設本題</span>
            </button>
            <span className="text-sm font-bold text-slate-600 hidden sm:inline">
              點上方空格可退回字母積木
            </span>
          </div>

          <div>
            {!solved ? (
              <button
                id="btn-submit-eng4-stage2"
                data-testid="btn-submit-eng4-stage2"
                type="button"
                onClick={handleSubmit}
                className="pit-btn px-7 py-3 rounded-2xl bg-cyan-700 hover:bg-cyan-600 text-white font-black text-lg shadow-[0_4px_0_#164e63] flex items-center gap-2 cursor-pointer"
              >
                <Check className="w-5 h-5 stroke-[3]" />
                <span>貼上方位標籤</span>
              </button>
            ) : (
              <button
                id="btn-next-eng4-stage2"
                data-testid="btn-next-eng4-stage2"
                type="button"
                onClick={handleNext}
                className="pit-btn px-7 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-lg shadow-[0_4px_0_#065f46] flex items-center gap-2 cursor-pointer"
              >
                <span>{stepIdx + 1 < round.tasks.length ? '挑戰下一題' : '領取方位探索章'}</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            )}
          </div>
        </>
      }
    >
      <div
        data-testid="eng4-stage2-board"
        data-furniture={task.furniture.id}
        data-prep={task.expectedPrep}
        data-missing={JSON.stringify(task.furniture.missingParts)}
        className="w-full max-w-5xl grid grid-cols-1 md:grid-cols-[0.95fr_1.25fr] gap-4 items-stretch"
      >
        {/* 左：方位近景特寫圖 */}
        <section className="bg-white rounded-3xl border-2 border-cyan-300 p-3 xl:p-4 flex flex-col items-center justify-center gap-2 shadow-xs">
          <EnglishStorybookFrame
            testId="eng4-s2-scene-art"
            assetKey="u4ClassroomMap"
            alt="教室置物箱、課桌與椅子立體方位全景水彩繪本插畫"
            className="w-full h-[80px] xl:h-[104px] rounded-2xl border-2 border-cyan-200 shadow-2xs"
          />
          <span className="text-xs font-black bg-cyan-100 text-cyan-900 px-3 py-0.5 rounded-full">
            現場特寫：{task.itemZh}在哪裡？
          </span>

          <SpatialCloseupSvg
            spotId={task.spotId}
            item={task.item}
            colorId={task.colorId}
            showContactGlow={showGlow}
            className="w-[216px] h-[160px] xl:w-[240px] xl:h-[180px]"
          />

          <div className="flex items-center gap-2.5 flex-wrap justify-center">
            {solved ? (
              <SpeakButton
                id="eng4-s2-speak-phrase"
                testId="eng4-s2-speak-phrase"
                text={task.phraseEn}
                variant="pill"
                label={`跟讀：${task.phraseEn}`}
                tone="emerald"
              />
            ) : (
              <>
                <span className="text-sm font-black text-slate-700">
                  家具：{task.furniture.zhLabel}
                </span>
                <SpeakButton
                  id="eng4-s2-speak-word"
                  testId="eng4-s2-speak-word"
                  text={task.furniture.word}
                  variant="pill"
                  label="聽家具發音"
                  ariaLabel="聽家具英文單字發音"
                  tone="indigo"
                />
              </>
            )}
          </div>
        </section>

        {/* 右：介系詞選擇 ＋ 家具拼讀積木 */}
        <section className="bg-white rounded-3xl border-2 border-slate-300 p-5 flex flex-col justify-between gap-4 shadow-xs">
          {/* 步驟 1：選方位詞 */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black bg-sky-100 text-sky-900 px-3 py-1 rounded-full">
                步驟 1・選出正確方位詞
              </span>
              <span className="text-xs font-bold text-slate-500">可點小喇叭聽單字發音</span>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              {PREP_OPTIONS.map((prep) => {
                const isPicked = pickedPrep === prep;
                return (
                  <div
                    key={prep}
                    className={`rounded-2xl border-2 p-1.5 flex items-center gap-1.5 ${
                      isPicked
                        ? 'bg-cyan-50 border-cyan-600'
                        : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <button
                      id={`eng4-s2-prep-${prep}`}
                      data-testid={`eng4-s2-prep-${prep}`}
                      type="button"
                      disabled={solved}
                      onClick={() => setPickedPrep(prep)}
                      className={`pit-btn touch-target flex-1 min-h-[48px] rounded-xl font-mono text-xl font-black cursor-pointer transition-all ${
                        isPicked
                          ? 'bg-cyan-700 text-white shadow-[0_2px_0_#164e63]'
                          : 'bg-white hover:bg-cyan-100 text-slate-900 border border-slate-300'
                      }`}
                    >
                      {prep}
                    </button>
                    <SpeakButton
                      text={prep}
                      tone="light"
                      testId={`eng4-s2-speak-prep-${prep}`}
                    />
                  </div>
                );
              })}
            </div>
          </div>

          {/* 步驟 2：拼出家具名詞 */}
          <div className="space-y-2.5">
            <span className="inline-block text-xs font-black bg-amber-100 text-amber-950 px-3 py-1 rounded-full">
              步驟 2・點積木拼出「{task.furniture.zhLabel}」
            </span>

            {/* 片語預覽條 */}
            <div className="rounded-2xl bg-slate-50 border-2 border-dashed border-cyan-300 px-4 py-3 flex items-center justify-center gap-2 flex-wrap">
              <span
                className={`px-3 py-1.5 rounded-xl font-mono text-xl font-black border-2 ${
                  pickedPrep
                    ? 'bg-cyan-100 border-cyan-500 text-cyan-950'
                    : 'bg-white border-dashed border-slate-300 text-slate-400'
                }`}
              >
                {pickedPrep ?? '___'}
              </span>
              <span className="font-mono text-xl font-black text-slate-600">the</span>
              <div className="flex items-center gap-1.5">
                <span className="w-11 h-12 rounded-xl bg-slate-800 text-white font-mono text-2xl font-black flex items-center justify-center">
                  {task.furniture.fixedPrefix}
                </span>
                {pickedPartIndices.map((choiceIdx, slotIdx) => {
                  const text = choiceIdx === null ? null : task.partChoices[choiceIdx];
                  return (
                    <button
                      key={slotIdx}
                      id={`eng4-s2-slot-${slotIdx}`}
                      data-testid={`eng4-s2-slot-${slotIdx}`}
                      type="button"
                      disabled={solved || text === null}
                      onClick={() => handleClearSlot(slotIdx)}
                      aria-label={`拼字空格 ${slotIdx + 1}`}
                      className={`touch-target min-w-[56px] min-h-[48px] px-3 rounded-xl border-2 font-mono text-2xl font-black cursor-pointer transition-all ${
                        text
                          ? 'bg-amber-200 border-amber-600 text-slate-950 shadow-[0_2px_0_#92400e]'
                          : 'bg-white border-dashed border-amber-400 text-slate-300'
                      }`}
                    >
                      {text ?? '?'}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 4 個候選積木 */}
            <div className="grid grid-cols-4 gap-2.5">
              {task.partChoices.map((part, idx) => {
                const used = pickedPartIndices.includes(idx);
                return (
                  <button
                    key={`${part}-${idx}`}
                    id={`eng4-s2-part-${idx}`}
                    data-testid={`eng4-s2-part-${idx}`}
                    data-part={part}
                    type="button"
                    disabled={solved}
                    onClick={() => handlePickPart(idx)}
                    className={`pit-btn touch-target min-h-[52px] rounded-2xl border-2 font-mono text-xl font-black cursor-pointer transition-all ${
                      used
                        ? 'bg-slate-200 border-slate-300 text-slate-400 scale-95'
                        : 'bg-white hover:bg-amber-50 border-amber-400 text-slate-950 shadow-[0_3px_0_#d97706]'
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
