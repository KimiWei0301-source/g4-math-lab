import React, { useEffect, useState } from 'react';
import { ArrowRight, Check, RotateCcw, Sparkles } from 'lucide-react';
import { MissionCard } from '../../../components/MissionCard';
import { RuleBanner } from '../../../components/RuleBanner';
import { SpeakButton } from '../../../components/SpeakButton';
import { StageLayout } from '../../../components/StageLayout';
import { EnglishSpeechSpeedToggle } from '../../english-shared/EnglishSpeechSpeedToggle';
import { EnglishStorybookFrame } from '../../english-shared/EnglishStorybookFrame';
import { useProgress } from '../../../storage/ProgressContext';
import { stopEnglishSpeech } from '../../../utils/englishSpeech';
import {
  evaluateMagicOTransform,
  evaluatePhonicsOSort,
  type PhonicsOKind,
} from '../../../utils/englishUnit04Engine';
import type { StageProps } from '../../math-4a-unit09/stages/Stage1TankFiller';
import { MagicOIconSvg } from '../components/EnglishUnit04Visuals';
import { ENGLISH_UNIT04_STAGES } from '../data/stages';
import {
  generateEng4Stage1Round,
  type Eng4Stage1Round,
} from '../utils/englishUnit04Generator';

/**
 * 康軒四上英語 Unit 4・關卡 1【魔法靜音 o_e 拼讀工坊】
 * Phonics 短母音 o vs 長母音 o_e：
 * - 第 1～2 題：魔法 e 變身實驗（手動小喇叭 + 雙模態詞義圖示，絕不提前露出英文拼字或母音提示）
 * - 第 3 題：隨機 4 字分類至短母音 o 或長母音 o_e
 */
export const Stage1MagicOWorkshop: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng = Math.random,
}) => {
  const stageMeta = ENGLISH_UNIT04_STAGES[0];
  const { markStageEnter, markMistake, markComplete } = useProgress();

  const [round, setRound] = useState<Eng4Stage1Round>(() => generateEng4Stage1Round(rng));
  const [stepIdx, setStepIdx] = useState(0);
  const [showMission, setShowMission] = useState(true);
  const [showRule, setShowRule] = useState(false);

  // magic_o 狀態：null 表示尚未選擇「保持原字」或「加上魔法 e」
  const [magicChoice, setMagicChoice] = useState<'keep' | 'add_e' | null>(null);

  // phonics_sort 狀態
  const [sortMap, setSortMap] = useState<Record<string, PhonicsOKind>>({});
  const [wrongWords, setWrongWords] = useState<string[]>([]);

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
    setMagicChoice(null);
    setSortMap({});
    setWrongWords([]);
    setSolved(false);
    setFeedback(null);
  };

  const handleAssignWord = (word: string, kind: PhonicsOKind) => {
    if (solved) return;
    setSortMap((prev) => ({ ...prev, [word]: kind }));
    setWrongWords((prev) => prev.filter((w) => w !== word));
  };

  const handleSubmit = () => {
    if (solved) return;

    if (task.kind === 'magic_o') {
      if (!magicChoice) {
        setFeedback({
          message:
            '請先點左側小喇叭聽目標字（也可參考圖示詞義），再選擇「保持原字」或「加上魔法 e」喔！',
          tone: 'hint',
        });
        return;
      }
      const res = evaluateMagicOTransform(task.pair, magicChoice === 'add_e', task.targetKind);
      if (res.valid) {
        setSolved(true);
        setFeedback({
          message:
            task.targetKind === 'long_oe'
              ? `魔法變身成功！加上不發音的靜音 e，${task.pair.baseWord} 變成「${task.pair.magicWord}」（${task.pair.magicZh}），中間的 o 唸出長母音啦！`
              : `判斷精準！「${task.pair.baseWord}」（${task.pair.baseZh}）是短促的短母音 o，不需要加上魔法 e！`,
          tone: 'success',
        });
      } else {
        markMistake(unit.id, stageMeta.id, `eng4_s1_${res.reason}`);
        setFeedback({
          message:
            res.reason === 'missing_magic_e'
              ? `再聽一次目標字喔！這個字的 o 唸起來像字母 O 的長母音（意思：${task.targetZh}），試著加上「✨ 魔法 e 積木」吧！`
              : `再聽一次目標字喔！這個字唸起來短促有力（意思：${task.targetZh}），是短母音 o，把字尾的魔法 e 拿掉試試！`,
          tone: 'hint',
        });
      }
      return;
    }

    // phonics_sort
    const res = evaluatePhonicsOSort(task.words, sortMap);
    if (res.incomplete) {
      setFeedback({
        message: '還有單字還沒放進籃子喔！請把 4 張字卡都選好「短母音 o」或「長母音 o_e」再送出。',
        tone: 'hint',
      });
      return;
    }
    if (res.valid) {
      setWrongWords([]);
      setSolved(true);
      setFeedback({
        message: '分類全對！有字尾靜音 e 的就是長母音 o_e，沒有靜音 e 的就是短母音 o，太棒了！',
        tone: 'success',
      });
    } else {
      setWrongWords(res.wrongWords);
      markMistake(unit.id, stageMeta.id, 'eng4_s1_sort_wrong');
      setFeedback({
        message: `有 ${res.wrongWords.length} 個字（已標記金色外框）放錯籃子囉！點點看它們的小喇叭，並檢查字尾有沒有不發音的「e」！`,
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
    const nextRound = generateEng4Stage1Round(rng, round.signature);
    setRound(nextRound);
    setStepIdx(0);
    resetTaskState();
    setShowRule(false);
    setShowMission(false);
    markStageEnter(unit.id, stageMeta.id);
  };

  const overlay = showMission ? (
    <MissionCard
      stageLabel={`關卡 1｜${stageMeta.title}`}
      stepCurrent={stepIdx + 1}
      stepTotal={round.tasks.length}
      title="點小喇叭聽聲音，召喚「o_e 魔法靜音 e」！"
      onStart={() => setShowMission(false)}
    >
      <p>
        本關共 <strong>3 題</strong>：前 2 題請點擊<strong>手動英文小喇叭</strong>（或搭配詞義插圖），決定要把單字「保持原樣」還是「加上 <strong>✨ 魔法 e</strong>」變身！
      </p>
      <p>
        第 3 題請將 4 張英文單字卡分類到「<strong>短母音 o</strong>」或「<strong>長母音 o_e</strong>」兩個籃子裡。
      </p>
    </MissionCard>
  ) : showRule ? (
    <RuleBanner
      stageTitle={stageMeta.title}
      ruleSummary={stageMeta.ruleSummary}
      badge={stageMeta.badge}
      hubLabel={unit.hubLabel ?? '防災基地'}
      ruleHeading="防災基地的一句話祕訣"
      successTag="過關成功・解鎖魔法 o_e 拼讀！"
      onBackToHub={onBackToHub}
      onReplayNewRound={handleReplayNewRound}
      onNextStage={onNextStage}
    />
  ) : undefined;

  const assignedCount = task.kind === 'phonics_sort' ? Object.keys(sortMap).length : 0;

  return (
    <StageLayout
      unit={unit}
      headerActions={<EnglishSpeechSpeedToggle variant="compact" tone="cyan" />}
      stageNumber={1}
      stageTitle={stageMeta.title}
      stepIndex={stepIdx}
      totalSteps={round.tasks.length}
      compactPrompt={
        task.kind === 'magic_o'
          ? '點左側英文小喇叭聽目標字（也可看圖示詞義），決定右側是否加上「✨ 魔法 e 積木」！'
          : '點每張字卡的小喇叭聽發音，把 4 個單字分類到「短母音 o」或「長母音 o_e」！'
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
              id="btn-reset-eng4-stage1"
              type="button"
              disabled={solved}
              onClick={resetTaskState}
              className="pit-btn px-4 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 disabled:opacity-40 border-2 border-slate-300 text-slate-800 font-extrabold text-sm flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>重設本題</span>
            </button>
            <span className="text-sm font-bold text-slate-600 hidden sm:inline">
              {task.kind === 'magic_o'
                ? 'Phonics o ∕ o_e 變身實驗（手動點小喇叭發音）'
                : `已分類 ${assignedCount} ∕ ${task.words.length} 個單字`}
            </span>
          </div>

          <div>
            {!solved ? (
              <button
                id="btn-submit-eng4-stage1"
                data-testid="btn-submit-eng4-stage1"
                type="button"
                onClick={handleSubmit}
                className="pit-btn px-7 py-3 rounded-2xl bg-cyan-700 hover:bg-cyan-600 text-white font-black text-lg shadow-[0_4px_0_#164e63] flex items-center gap-2 cursor-pointer"
              >
                <Check className="w-5 h-5 stroke-[3]" />
                <span>送出拼讀檢驗</span>
              </button>
            ) : (
              <button
                id="btn-next-eng4-stage1"
                data-testid="btn-next-eng4-stage1"
                type="button"
                onClick={handleNext}
                className="pit-btn px-7 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-lg shadow-[0_4px_0_#065f46] flex items-center gap-2 cursor-pointer"
              >
                <span>{stepIdx + 1 < round.tasks.length ? '挑戰下一題' : '領取魔法 o_e 徽章'}</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            )}
          </div>
        </>
      }
    >
      <div
        data-testid="eng4-stage1-board"
        data-kind={task.kind}
        data-needs-e={task.kind === 'magic_o' ? String(task.needsMagicE) : undefined}
        className="w-full max-w-5xl flex flex-col items-center gap-3"
      >
        {task.kind === 'magic_o' ? (
          <div className="w-full flex flex-col gap-2">
            <EnglishStorybookFrame
              testId="eng4-s1-magic-banner"
              assetKey="u3MagicEForest"
              alt="魔法 e 雙岸金色木橋與奇幻森林水彩繪本插畫"
              caption="短母音森林 ➔ 跨過魔法 e 木橋"
              objectPositionClass="object-center"
              className="w-full h-[64px] xl:h-[90px] rounded-2xl border-2 border-cyan-300 shadow-xs"
            />
            <div className="w-full grid grid-cols-1 md:grid-cols-[0.9fr_1.2fr] gap-3.5 items-stretch">
              {/* 左：目標字線索卡（圖示＋中文詞義＋手動小喇叭，絕不提前露出英文拼字！） */}
              <section className="bg-white rounded-3xl border-2 border-cyan-300 p-3.5 xl:p-4 flex flex-col items-center justify-center gap-2 shadow-xs">
                <span className="text-xs font-black bg-cyan-100 text-cyan-900 px-3 py-1 rounded-full">
                  目標謎題單字（先聽聲音！）
                </span>

                <MagicOIconSvg icon={task.targetIcon} className="w-24 h-24 xl:w-28 xl:h-28" />

                <div className="text-center">
                  <div className="text-xs font-bold text-slate-500">詞義線索</div>
                  <div className="text-xl font-black text-slate-900">{task.targetZh}</div>
                </div>

                <SpeakButton
                  id="eng4-s1-speak-target"
                  testId="eng4-s1-speak-target"
                  text={task.targetWord}
                  variant="pill"
                  label="聽目標字發音"
                  ariaLabel="聽目標英文單字發音"
                  tone="indigo"
                />

                {solved && (
                  <div className="px-4 py-1 rounded-2xl bg-emerald-100 border-2 border-emerald-400 text-emerald-950 font-mono text-base font-black">
                    正解：{task.targetWord}
                  </div>
                )}
              </section>

              {/* 右：魔法靜音 e 拼字工作台 */}
              <section className="bg-white rounded-3xl border-2 border-slate-300 p-3.5 xl:p-4 flex flex-col justify-between gap-2.5 xl:gap-3.5 shadow-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-black bg-amber-100 text-amber-950 px-3 py-1 rounded-full">
                    靜音 e 魔法變身台
                  </span>
                  <span className="text-xs font-bold text-slate-500">
                    點下方積木決定是否加上字尾 e
                  </span>
                </div>

                {/* 字母積木預覽槽 */}
                <div className="flex items-center justify-center gap-2.5 py-2.5 xl:py-3.5 bg-slate-50 rounded-2xl border-2 border-dashed border-cyan-200">
                {task.pair.baseWord.split('').map((ch, idx) => (
                  <div
                    key={`${ch}-${idx}`}
                    className={`w-16 h-20 rounded-2xl border-2 flex items-center justify-center font-mono text-4xl font-black shadow-xs ${
                      ch === 'o'
                        ? magicChoice === 'add_e'
                          ? 'bg-amber-200 border-amber-500 text-amber-950'
                          : 'bg-cyan-100 border-cyan-400 text-cyan-950'
                        : 'bg-white border-slate-300 text-slate-900'
                    }`}
                  >
                    {ch}
                  </div>
                ))}

                <div
                  className={`w-16 h-20 rounded-2xl border-2 flex flex-col items-center justify-center font-mono transition-all ${
                    magicChoice === 'add_e'
                      ? 'bg-amber-400 border-amber-700 text-slate-950 shadow-[0_3px_0_#92400e]'
                      : 'bg-white/60 border-dashed border-slate-300 text-slate-400'
                  }`}
                >
                  {magicChoice === 'add_e' ? (
                    <>
                      <span className="text-3xl font-black leading-none">e</span>
                      <span className="text-[10px] font-sans font-black mt-0.5">靜音</span>
                    </>
                  ) : (
                    <span className="text-lg font-black">+?</span>
                  )}
                </div>
              </div>

              {/* 兩顆選擇按鈕 */}
              <div className="grid grid-cols-2 gap-3">
                <button
                  id="eng4-s1-choice-keep"
                  data-testid="eng4-s1-choice-keep"
                  type="button"
                  disabled={solved}
                  onClick={() => setMagicChoice('keep')}
                  className={`pit-btn touch-target min-h-[64px] rounded-2xl border-2 px-4 py-3 text-center cursor-pointer transition-all ${
                    magicChoice === 'keep'
                      ? 'bg-cyan-700 text-white border-cyan-950 ring-2 ring-cyan-300 shadow-[0_3px_0_#164e63]'
                      : 'bg-slate-50 hover:bg-cyan-50 text-slate-900 border-slate-300'
                  }`}
                >
                  <div className="font-mono text-xl font-black">{task.pair.baseWord}</div>
                  <div
                    className={`text-xs font-bold mt-0.5 ${
                      magicChoice === 'keep' ? 'text-cyan-100' : 'text-slate-600'
                    }`}
                  >
                    保持原字（不加 e）
                  </div>
                </button>

                <button
                  id="eng4-s1-choice-add-e"
                  data-testid="eng4-s1-choice-add-e"
                  type="button"
                  disabled={solved}
                  onClick={() => setMagicChoice('add_e')}
                  className={`pit-btn touch-target min-h-[64px] rounded-2xl border-2 px-4 py-3 text-center cursor-pointer transition-all ${
                    magicChoice === 'add_e'
                      ? 'bg-amber-500 text-slate-950 border-amber-800 ring-2 ring-amber-200 shadow-[0_3px_0_#92400e]'
                      : 'bg-amber-50/70 hover:bg-amber-100 text-slate-900 border-amber-300'
                  }`}
                >
                  <div className="font-mono text-xl font-black flex items-center justify-center gap-1">
                    <Sparkles className="w-4 h-4 shrink-0" />
                    <span>{task.pair.magicWord}</span>
                  </div>
                  <div className="text-xs font-bold mt-0.5 text-slate-800">
                    加上 ✨ 魔法 e 積木
                  </div>
                </button>
              </div>

              {/* 對照區：過關後解鎖雙字發音比較，不提前破梗 */}
              <div className="rounded-2xl bg-slate-100 border border-slate-200 px-3.5 py-2 flex items-center justify-between gap-2 min-h-[56px]">
                {solved ? (
                  <>
                    <div className="flex items-center gap-2">
                      <SpeakButton
                        text={task.pair.baseWord}
                        tone="light"
                        testId="eng4-s1-compare-base"
                      />
                      <span className="text-xs font-black text-slate-800">
                        <span className="font-mono text-sm">{task.pair.baseWord}</span>（
                        {task.pair.baseZh}）
                      </span>
                    </div>
                    <span className="text-xs font-black text-slate-400">vs</span>
                    <div className="flex items-center gap-2">
                      <SpeakButton
                        text={task.pair.magicWord}
                        tone="amber"
                        testId="eng4-s1-compare-magic"
                      />
                      <span className="text-xs font-black text-slate-800">
                        <span className="font-mono text-sm">{task.pair.magicWord}</span>（
                        {task.pair.magicZh}）
                      </span>
                    </div>
                  </>
                ) : (
                  <p className="text-xs font-bold text-slate-500 w-full text-center">
                    送出答對後，將解鎖「{task.pair.baseWord} vs {task.pair.magicWord}」雙字比較發音！
                  </p>
                )}
              </div>
              </section>
            </div>
          </div>
        ) : (
          /* 第 3 題：4 字雙籃子分類 */
          <div className="w-full space-y-2.5">
            <EnglishStorybookFrame
              testId="eng4-s1-sort-banner"
              assetKey="u3MagicEForest"
              alt="魔法 e 雙岸木橋無字水彩插畫"
              caption="短母音森林 ➔ 跨過魔法 e 木橋"
              objectPositionClass="object-center"
              className="w-full h-[58px] xl:h-[78px] rounded-2xl border-2 border-cyan-300 shadow-2xs"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {task.words.map((item) => {
                const picked = sortMap[item.word];
                const isWrong = wrongWords.includes(item.word);
                return (
                  <div
                    key={item.word}
                    data-testid={`eng4-s1-word-${item.word}`}
                    data-kind={item.kind}
                    className={`bg-white rounded-3xl border-2 p-3.5 flex flex-col gap-2.5 transition-all ${
                      isWrong
                        ? 'border-amber-500 ring-2 ring-amber-200 bg-amber-50/40'
                        : solved
                          ? 'border-emerald-400 bg-emerald-50/40'
                          : 'border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-baseline gap-2">
                        <span className="font-mono text-2xl font-black text-slate-950">
                          {item.word}
                        </span>
                        <span className="text-xs font-bold text-slate-500">({item.zhHint})</span>
                      </div>
                      <SpeakButton
                        text={item.word}
                        tone="light"
                        testId={`eng4-s1-speak-${item.word}`}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        id={`eng4-s1-assign-${item.word}-short_o`}
                        data-testid={`eng4-s1-assign-${item.word}-short_o`}
                        type="button"
                        disabled={solved}
                        onClick={() => handleAssignWord(item.word, 'short_o')}
                        className={`pit-btn touch-target min-h-[48px] rounded-2xl border-2 px-3 py-2 text-sm font-black cursor-pointer ${
                          picked === 'short_o'
                            ? 'bg-cyan-700 text-white border-cyan-950 shadow-[0_2px_0_#164e63]'
                            : 'bg-slate-50 hover:bg-cyan-50 text-slate-800 border-slate-300'
                        }`}
                      >
                        短母音 o
                      </button>

                      <button
                        id={`eng4-s1-assign-${item.word}-long_oe`}
                        data-testid={`eng4-s1-assign-${item.word}-long_oe`}
                        type="button"
                        disabled={solved}
                        onClick={() => handleAssignWord(item.word, 'long_oe')}
                        className={`pit-btn touch-target min-h-[48px] rounded-2xl border-2 px-3 py-2 text-sm font-black cursor-pointer ${
                          picked === 'long_oe'
                            ? 'bg-amber-500 text-slate-950 border-amber-800 shadow-[0_2px_0_#92400e]'
                            : 'bg-amber-50/70 hover:bg-amber-100 text-slate-800 border-amber-300'
                        }`}
                      >
                        長母音 o_e
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* 底部雙籃子即時收錄概覽（純整理顯示，不代判對錯！） */}
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-cyan-50 border-2 border-cyan-200 px-4 py-2 flex items-center gap-2 flex-wrap min-h-[48px]">
                <span className="text-xs font-black bg-cyan-700 text-white px-2.5 py-0.5 rounded-full">
                  短母音 o 籃子
                </span>
                {task.words
                  .filter((w) => sortMap[w.word] === 'short_o')
                  .map((w) => (
                    <span
                      key={w.word}
                      className="font-mono text-sm font-black bg-white border border-cyan-300 text-cyan-950 px-2.5 py-0.5 rounded-lg"
                    >
                      {w.word}
                    </span>
                  ))}
              </div>
              <div className="rounded-2xl bg-amber-50 border-2 border-amber-200 px-4 py-2 flex items-center gap-2 flex-wrap min-h-[48px]">
                <span className="text-xs font-black bg-amber-600 text-white px-2.5 py-0.5 rounded-full">
                  長母音 o_e 籃子
                </span>
                {task.words
                  .filter((w) => sortMap[w.word] === 'long_oe')
                  .map((w) => (
                    <span
                      key={w.word}
                      className="font-mono text-sm font-black bg-white border border-amber-300 text-amber-950 px-2.5 py-0.5 rounded-lg"
                    >
                      {w.word}
                    </span>
                  ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </StageLayout>
  );
};
