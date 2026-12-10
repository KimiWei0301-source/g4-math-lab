import React, { useEffect, useState } from 'react';
import { ArrowRight, Check, Radar, RotateCcw } from 'lucide-react';
import { MissionCard } from '../../../components/MissionCard';
import { RuleBanner } from '../../../components/RuleBanner';
import { SpeakButton } from '../../../components/SpeakButton';
import { StageLayout } from '../../../components/StageLayout';
import { EnglishSpeechSpeedToggle } from '../../english-shared/EnglishSpeechSpeedToggle';
import { EnglishStorybookFrame } from '../../english-shared/EnglishStorybookFrame';
import { useProgress } from '../../../storage/ProgressContext';
import { stopEnglishSpeech } from '../../../utils/englishSpeech';
import {
  evaluateWhereAnswerTokens,
  evaluateWhereQuestionTokens,
  type ClassroomSpotId,
} from '../../../utils/englishUnit04Engine';
import type { StageProps } from '../../math-4a-unit09/stages/Stage1TankFiller';
import { InteractiveClassroomMap, TreasureItemSvg } from '../components/EnglishUnit04Visuals';
import { ENGLISH_UNIT04_STAGES } from '../data/stages';
import {
  generateEng4Stage3Round,
  type Eng4Stage3Round,
} from '../utils/englishUnit04Generator';

/**
 * 康軒四上英語 Unit 4・關卡 3【Where's 尋寶雷達站】
 * 每輪 3 題（嚴守單數問答 Where's the ...? -> It's in/on/under the ...）：
 * - 題 1 (build_question)：組出問句 Where's the [item] ?（含 What's 干擾詞）
 * - 題 2 (build_answer)：看教室 6 格位圖組出答句 It's [prep] the [furniture] .
 * - 題 3 (hotspot_hunt)：閱讀英文對話（附手動小喇叭），直接點擊教室 SVG 熱區找出隱藏寶物！
 */
export const Stage3WhereTreasureRadar: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng = Math.random,
}) => {
  const stageMeta = ENGLISH_UNIT04_STAGES[2];
  const { markStageEnter, markMistake, markComplete } = useProgress();

  const [round, setRound] = useState<Eng4Stage3Round>(() => generateEng4Stage3Round(rng));
  const [stepIdx, setStepIdx] = useState(0);
  const [showMission, setShowMission] = useState(true);
  const [showRule, setShowRule] = useState(false);

  // build_question / build_answer 詞卡選取順序（存 token id）
  const [pickedTokenIds, setPickedTokenIds] = useState<string[]>([]);

  // hotspot_hunt 點選之格位
  const [pickedSpot, setPickedSpot] = useState<ClassroomSpotId | null>(null);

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
    setPickedTokenIds([]);
    setPickedSpot(null);
    setSolved(false);
    setFeedback(null);
  };

  const maxSlots =
    task.mode === 'build_question' ? 4 : task.mode === 'build_answer' ? 5 : 0;

  const handleToggleToken = (tokId: string) => {
    if (solved) return;
    if (pickedTokenIds.includes(tokId)) {
      setPickedTokenIds((prev) => prev.filter((id) => id !== tokId));
      return;
    }
    if (pickedTokenIds.length >= maxSlots) return;
    setPickedTokenIds((prev) => [...prev, tokId]);
  };

  const handleRemoveSlot = (slotIdx: number) => {
    if (solved || slotIdx >= pickedTokenIds.length) return;
    setPickedTokenIds((prev) => prev.filter((_, idx) => idx !== slotIdx));
  };

  const handleSubmit = () => {
    if (solved) return;

    if (task.mode === 'build_question') {
      const texts = pickedTokenIds.map(
        (id) => task.tokenBank.find((t) => t.id === id)?.text ?? ''
      );
      const res = evaluateWhereQuestionTokens(texts, task.item);
      if (res.valid) {
        setSolved(true);
        setFeedback({
          message: `雷達發射成功！「${res.sentence}」（${task.itemZh}在哪裡？）問地點一定要用 Where's 喔！`,
          tone: 'success',
        });
        return;
      }
      if (res.reason === 'incomplete') {
        setFeedback({
          message: '問句還沒組完喔！請把 4 個空格都排滿（包含最後的問號 ?）再送出。',
          tone: 'hint',
        });
        return;
      }
      markMistake(unit.id, stageMeta.id, `eng4_s3_q_${res.reason}`);
      setFeedback({
        message:
          res.reason === 'wrong_wh'
            ? "注意開頭疑問詞！What's 是問「是什麼」，問「在哪裡」要用「Where's」喔！"
            : "語序再調整一下：開頭用 Where's ➔ the ➔ 物品單字 ➔ 問號 ?！",
        tone: 'hint',
      });
      return;
    }

    if (task.mode === 'build_answer') {
      const texts = pickedTokenIds.map(
        (id) => task.tokenBank.find((t) => t.id === id)?.text ?? ''
      );
      const res = evaluateWhereAnswerTokens(texts, task.spot.prep, task.spot.furniture);
      if (res.valid) {
        setSolved(true);
        setFeedback({
          message: `回報精準！「${res.sentence}」（它在${task.spot.zhLabel}。）快點小喇叭跟讀！`,
          tone: 'success',
        });
        return;
      }
      if (res.reason === 'incomplete') {
        setFeedback({
          message: '答句還沒組完喔！請把 5 個空格都排滿（包含最後的句點 .）再送出。',
          tone: 'hint',
        });
        return;
      }
      markMistake(unit.id, stageMeta.id, `eng4_s3_a_${res.reason}`);
      setFeedback({
        message:
          res.reason === 'wrong_prep'
            ? `句型結構對了！但再看一次教室圖，${task.itemZh}是在「裡面（in）」、「表面上（on）」還是「底下（under）」呢？`
            : "語序小提醒：It's ➔ 方位詞（in/on/under）➔ the ➔ 家具 ➔ 句點 .！",
        tone: 'hint',
      });
      return;
    }

    // hotspot_hunt
    if (!pickedSpot) {
      setFeedback({
        message: '請先閱讀上方英文對話（也可點小喇叭），再直接點擊教室裡藏著寶物的熱區！',
        tone: 'hint',
      });
      return;
    }
    if (pickedSpot === task.targetSpot.id) {
      setSolved(true);
      setFeedback({
        message: `尋寶成功！你在「${task.targetSpot.zhLabel}（${task.targetSpot.phraseEn}）」找到 ${task.itemZh}（${task.item}）啦！`,
        tone: 'success',
      });
    } else {
      markMistake(unit.id, stageMeta.id, 'eng4_s3_hunt_wrong');
      setFeedback({
        message: `這裡空空的喔！再看一次線索「${task.answerEn}」，先找家具「${task.targetSpot.furniture}」，再確認方位「${task.targetSpot.prep}」！`,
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
    const nextRound = generateEng4Stage3Round(rng, round.signature);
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
      title="用 Where's 問位置，啟動教室尋寶雷達！"
      onStart={() => setShowMission(false)}
    >
      <p>
        本關共 <strong>3 題</strong>：第 1 題組出問句 <strong>Where&apos;s the ...?</strong>；第 2 題看教室圖組出答句 <strong>It&apos;s in / on / under the ...</strong>。
      </p>
      <p>
        第 3 題請讀英文對話（可點小喇叭），<strong>直接點擊教室熱區</strong>找出隱藏的文具寶物！
      </p>
    </MissionCard>
  ) : showRule ? (
    <RuleBanner
      stageTitle={stageMeta.title}
      ruleSummary={stageMeta.ruleSummary}
      badge={stageMeta.badge}
      hubLabel={unit.hubLabel ?? '防災基地'}
      ruleHeading="防災基地的一句話祕訣"
      successTag="過關成功・解鎖尋寶雷達！"
      onBackToHub={onBackToHub}
      onReplayNewRound={handleReplayNewRound}
      onNextStage={onNextStage}
    />
  ) : undefined;

  return (
    <StageLayout
      unit={unit}
      headerActions={<EnglishSpeechSpeedToggle variant="compact" tone="cyan" />}
      stageNumber={3}
      stageTitle={stageMeta.title}
      stepIndex={stepIdx}
      totalSteps={round.tasks.length}
      compactPrompt={
        task.mode === 'build_question'
          ? `你想問「${task.itemZh}在哪裡？」，請小心干擾詞，排好英文問句！`
          : task.mode === 'build_answer'
            ? `看教室裡「${task.itemZh}」的位置，排好英文答句回報！`
            : `讀英文對話（可點小喇叭），直接在教室地圖上點出「${task.itemZh}」藏在哪一格！`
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
              id="btn-reset-eng4-stage3"
              type="button"
              disabled={solved}
              onClick={resetTaskState}
              className="pit-btn px-4 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 disabled:opacity-40 border-2 border-slate-300 text-slate-800 font-extrabold text-sm flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>重設本題</span>
            </button>
            <span className="text-sm font-bold text-slate-600 hidden sm:inline">
              {task.mode === 'hotspot_hunt'
                ? '直接點擊教室裡任一格位熱區'
                : `已填入 ${pickedTokenIds.length} ∕ ${maxSlots} 張詞卡（點空格可退回）`}
            </span>
          </div>

          <div>
            {!solved ? (
              <button
                id="btn-submit-eng4-stage3"
                data-testid="btn-submit-eng4-stage3"
                type="button"
                onClick={handleSubmit}
                className="pit-btn px-7 py-3 rounded-2xl bg-cyan-700 hover:bg-cyan-600 text-white font-black text-lg shadow-[0_4px_0_#164e63] flex items-center gap-2 cursor-pointer"
              >
                <Check className="w-5 h-5 stroke-[3]" />
                <span>
                  {task.mode === 'hotspot_hunt' ? '打開這裡尋寶！' : '送出句子檢驗'}
                </span>
              </button>
            ) : (
              <button
                id="btn-next-eng4-stage3"
                data-testid="btn-next-eng4-stage3"
                type="button"
                onClick={handleNext}
                className="pit-btn px-7 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-lg shadow-[0_4px_0_#065f46] flex items-center gap-2 cursor-pointer"
              >
                <span>{stepIdx + 1 < round.tasks.length ? '挑戰下一題' : '領取尋寶雷達章'}</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            )}
          </div>
        </>
      }
    >
      <div
        data-testid="eng4-stage3-board"
        data-mode={task.mode}
        data-expected-tokens={
          task.mode === 'hotspot_hunt' ? undefined : JSON.stringify(task.expectedTokens)
        }
        data-target-spot={task.mode === 'hotspot_hunt' ? task.targetSpot.id : undefined}
        className="w-full max-w-5xl flex flex-col items-center gap-3"
      >
        {task.mode === 'build_question' && (
          <div className="w-full bg-white rounded-3xl border-2 border-cyan-300 p-5 flex flex-col items-center gap-4 shadow-xs">
            <div className="flex items-center gap-4 bg-cyan-50 border-2 border-cyan-200 rounded-2xl px-4 py-2.5">
              <EnglishStorybookFrame
                testId="eng4-s3-q-scene-art"
                assetKey="u4ClassroomMap"
                alt="教室尋寶立體方位全景水彩繪本插畫"
                className="hidden sm:block w-[176px] xl:w-[218px] aspect-video rounded-xl border-2 border-cyan-300/80 shadow-2xs shrink-0"
              />
              <TreasureItemSvg item={task.item} colorId={task.colorId} className="w-16 h-16 shrink-0" />
              <div>
                <div className="text-xs font-black text-cyan-800 flex items-center gap-1">
                  <Radar className="w-3.5 h-3.5" />
                  <span>任務 1 ∕ 3・組出英文尋寶問句</span>
                </div>
                <div className="text-xl font-black text-slate-950">
                  「我的<span className="text-cyan-800">{task.itemZh}（{task.item}）</span>在哪裡？」
                </div>
              </div>
              {solved && (
                <SpeakButton
                  text={task.expectedSentence}
                  variant="pill"
                  label="聽完整問句"
                  tone="emerald"
                  testId="eng4-s3-speak-q"
                />
              )}
            </div>

            {/* 4 個組句空格 */}
            <div className="w-full rounded-2xl bg-slate-50 border-2 border-dashed border-cyan-400 p-4 flex items-center justify-center gap-2.5 flex-wrap">
              {Array.from({ length: 4 }).map((_, slotIdx) => {
                const tokId = pickedTokenIds[slotIdx];
                const tok = task.tokenBank.find((t) => t.id === tokId);
                return (
                  <button
                    key={slotIdx}
                    id={`eng4-s3-slot-${slotIdx}`}
                    data-testid={`eng4-s3-slot-${slotIdx}`}
                    type="button"
                    disabled={solved || !tok}
                    onClick={() => handleRemoveSlot(slotIdx)}
                    aria-label={`問句空格 ${slotIdx + 1}`}
                    className={`touch-target min-w-[84px] min-h-[54px] px-4 rounded-2xl border-2 font-mono text-xl font-black cursor-pointer transition-all ${
                      tok
                        ? 'bg-cyan-700 text-white border-cyan-950 shadow-[0_3px_0_#164e63]'
                        : 'bg-white border-dashed border-slate-300 text-slate-300'
                    }`}
                  >
                    {tok ? tok.text : slotIdx + 1}
                  </button>
                );
              })}
            </div>

            {/* 5 張候選詞卡（含 What's 干擾） */}
            <div className="flex items-center justify-center gap-3 flex-wrap">
              {task.tokenBank.map((t) => {
                const used = pickedTokenIds.includes(t.id);
                return (
                  <button
                    key={t.id}
                    id={`eng4-s3-tok-${t.id}`}
                    data-testid={`eng4-s3-tok-${t.id}`}
                    data-token={t.text}
                    type="button"
                    disabled={solved}
                    onClick={() => handleToggleToken(t.id)}
                    className={`pit-btn touch-target min-w-[78px] min-h-[52px] px-4 rounded-2xl border-2 font-mono text-xl font-black cursor-pointer transition-all ${
                      used
                        ? 'bg-slate-200 border-slate-300 text-slate-400 scale-95'
                        : 'bg-white hover:bg-amber-50 border-amber-400 text-slate-950 shadow-[0_3px_0_#d97706]'
                    }`}
                  >
                    {t.text}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {task.mode === 'build_answer' && (
          <div className="w-full flex flex-col gap-2.5">
            {/* 問句橫幅 */}
            <div className="bg-white rounded-2xl border-2 border-cyan-300 px-4 py-2 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="text-xs font-black bg-cyan-700 text-white px-2.5 py-1 rounded-lg">
                  Q
                </span>
                <span className="font-mono text-lg lg:text-xl font-black text-slate-950">
                  {task.questionEn}
                </span>
                <span className="text-xs font-bold text-slate-500 hidden sm:inline">
                  （{task.itemZh}在哪裡？）
                </span>
              </div>
              <div className="flex items-center gap-2">
                <SpeakButton
                  text={task.questionEn}
                  variant="pill"
                  label="聽問句"
                  tone="indigo"
                  testId="eng4-s3-speak-ans-q"
                />
                {solved && (
                  <SpeakButton
                    text={task.expectedSentence}
                    variant="pill"
                    label="聽答句"
                    tone="emerald"
                    testId="eng4-s3-speak-ans-a"
                  />
                )}
              </div>
            </div>

            {/* 教室場景顯示圖 */}
            <InteractiveClassroomMap
              idPrefix="eng4-s3-disp"
              mode="display"
              revealedItem={{
                spotId: task.spot.id,
                item: task.item,
                colorId: task.colorId,
              }}
            />

            {/* 5 個答句空格 ＋ 7 張詞卡 */}
            <div className="bg-white rounded-2xl border-2 border-slate-300 px-4 py-2.5 flex flex-col items-center gap-2.5">
              <div className="flex items-center justify-center gap-2 flex-wrap">
                <span className="text-xs font-black bg-emerald-600 text-white px-2.5 py-1 rounded-lg">
                  A
                </span>
                {Array.from({ length: 5 }).map((_, slotIdx) => {
                  const tokId = pickedTokenIds[slotIdx];
                  const tok = task.tokenBank.find((t) => t.id === tokId);
                  return (
                    <button
                      key={slotIdx}
                      id={`eng4-s3-slot-${slotIdx}`}
                      data-testid={`eng4-s3-slot-${slotIdx}`}
                      type="button"
                      disabled={solved || !tok}
                      onClick={() => handleRemoveSlot(slotIdx)}
                      aria-label={`答句空格 ${slotIdx + 1}`}
                      className={`touch-target min-w-[70px] min-h-[48px] px-3 rounded-xl border-2 font-mono text-lg font-black cursor-pointer transition-all ${
                        tok
                          ? 'bg-cyan-700 text-white border-cyan-950 shadow-[0_2px_0_#164e63]'
                          : 'bg-slate-50 border-dashed border-slate-300 text-slate-300'
                      }`}
                    >
                      {tok ? tok.text : slotIdx + 1}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center justify-center gap-2 flex-wrap">
                {task.tokenBank.map((t) => {
                  const used = pickedTokenIds.includes(t.id);
                  return (
                    <button
                      key={t.id}
                      id={`eng4-s3-tok-${t.id}`}
                      data-testid={`eng4-s3-tok-${t.id}`}
                      data-token={t.text}
                      type="button"
                      disabled={solved}
                      onClick={() => handleToggleToken(t.id)}
                      className={`pit-btn touch-target min-w-[64px] min-h-[48px] px-3.5 rounded-xl border-2 font-mono text-lg font-black cursor-pointer transition-all ${
                        used
                          ? 'bg-slate-200 border-slate-300 text-slate-400 scale-95'
                          : 'bg-white hover:bg-amber-50 border-amber-400 text-slate-950 shadow-[0_2px_0_#d97706]'
                      }`}
                    >
                      {t.text}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {task.mode === 'hotspot_hunt' && (
          <div className="w-full flex flex-col gap-3">
            {/* 英文尋寶對話線索條 */}
            <div className="bg-white rounded-3xl border-2 border-emerald-400 px-5 py-3 flex items-center justify-between gap-4 flex-wrap shadow-xs">
              <div className="flex items-center gap-3">
                <TreasureItemSvg
                  item={task.item}
                  colorId={task.colorId}
                  className="w-14 h-14 shrink-0"
                />
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-black bg-cyan-700 text-white px-2 py-0.5 rounded-md">
                      Q
                    </span>
                    <span className="font-mono text-lg font-black text-slate-900">
                      {task.questionEn}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-black bg-emerald-600 text-white px-2 py-0.5 rounded-md">
                      A
                    </span>
                    <span className="font-mono text-xl font-black text-emerald-900">
                      {task.answerEn}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <SpeakButton
                  text={task.questionEn}
                  variant="pill"
                  label="聽問句"
                  tone="indigo"
                  testId="eng4-s3-hunt-speak-q"
                />
                <SpeakButton
                  text={task.answerEn}
                  variant="pill"
                  label="聽線索"
                  tone="amber"
                  testId="eng4-s3-hunt-speak-a"
                />
              </div>
            </div>

            {/* 教室 6 格位互動熱區（過關前絕不顯示英文標籤以防破梗！） */}
            <InteractiveClassroomMap
              idPrefix="eng4-s3-hunt"
              mode="pick"
              selectedSpotId={pickedSpot}
              revealedItem={
                solved
                  ? {
                      spotId: task.targetSpot.id,
                      item: task.item,
                      colorId: task.colorId,
                    }
                  : null
              }
              showEnglishLabels={solved}
              disabled={solved}
              onClickSpot={setPickedSpot}
            />
          </div>
        )}
      </div>
    </StageLayout>
  );
};
