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
  evaluateMagicETransform,
  evaluatePhonicsSort,
  type PhonicsKind,
} from '../../../utils/englishUnit03Engine';
import type { StageProps } from '../../math-4a-unit09/stages/Stage1TankFiller';
import { MagicEIconSvg } from '../components/EnglishUnit03Visuals';
import { ENGLISH_UNIT03_STAGES } from '../data/stages';
import {
  generateEng3Stage1Round,
  type Eng3Stage1Round,
} from '../utils/englishUnit03Generator';

/**
 * 康軒四上英語 Unit 3・關卡 1【魔法靜音 e 拼讀工坊】
 * Phonics 短母音 i vs 長母音 i_e：
 * - 第 1～2 題：魔法 e 變身實驗（手動小喇叭 + 雙模態詞義圖示，絕不提前露出英文拼字或母音提示）
 * - 第 3 題：隨機 4 字分類至短母音 i 或長母音 i_e
 */
export const Stage1MagicEWorkshop: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng = Math.random,
}) => {
  const stageMeta = ENGLISH_UNIT03_STAGES[0];
  const { markStageEnter, markMistake, markComplete } = useProgress();

  const [round, setRound] = useState<Eng3Stage1Round>(() => generateEng3Stage1Round(rng));
  const [stepIdx, setStepIdx] = useState(0);
  const [showMission, setShowMission] = useState(true);
  const [showRule, setShowRule] = useState(false);

  // magic_e 狀態：null 表示尚未選擇「保持原字」或「加上魔法 e」
  const [magicChoice, setMagicChoice] = useState<'keep' | 'add_e' | null>(null);

  // phonics_sort 狀態
  const [sortMap, setSortMap] = useState<Record<string, PhonicsKind>>({});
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

  const handleSubmit = () => {
    if (solved) return;

    if (task.kind === 'magic_e') {
      if (!magicChoice) {
        setFeedback({
          message: '請先點左側小喇叭聽目標字（也可參考圖示詞義），再選擇「保持原字」或「加上魔法 e」喔！',
          tone: 'hint',
        });
        return;
      }
      const res = evaluateMagicETransform(task.pair, magicChoice === 'add_e', task.targetKind);
      if (res.valid) {
        setSolved(true);
        setFeedback({
          message:
            task.targetKind === 'long_ie'
              ? `魔法變身成功！加上不發音的靜音 e，${task.pair.baseWord} 變成「${task.pair.magicWord}」（${task.pair.magicZh}），中間的 i 唸出長母音啦！`
              : `判斷精準！「${task.pair.baseWord}」（${task.pair.baseZh}）是短促的短母音 i，不需要加上魔法 e！`,
          tone: 'success',
        });
      } else {
        markMistake(unit.id, stageMeta.id, `eng3_s1_${res.reason}`);
        setFeedback({
          message:
            res.reason === 'missing_magic_e'
              ? `再聽一次目標字喔！這個字的 i 唸起來像字母 I 的長母音（意思：${task.targetZh}），試著加上「✨ 魔法 e 積木」吧！`
              : `再聽一次目標字喔！這個字唸起來短促有力（意思：${task.targetZh}），是短母音 i，把字尾的魔法 e 拿掉試試！`,
          tone: 'hint',
        });
      }
      return;
    }

    // phonics_sort
    const res = evaluatePhonicsSort(task.words, sortMap);
    if (res.incomplete) {
      setFeedback({
        message: '還有單字還沒放進籃子喔！請把 4 張字卡都選好「短母音 i」或「長母音 i_e」再送出。',
        tone: 'hint',
      });
      return;
    }
    if (res.valid) {
      setWrongWords([]);
      setSolved(true);
      setFeedback({
        message: '分類全對！有字尾靜音 e 的就是長母音 i_e，沒有靜音 e 的就是短母音 i，太棒了！',
        tone: 'success',
      });
    } else {
      setWrongWords(res.wrongWords);
      markMistake(unit.id, stageMeta.id, 'eng3_s1_sort_wrong');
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
    const nextRound = generateEng3Stage1Round(rng, round.signature);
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
      title="點小喇叭聽聲音，召喚「靜音魔法 e」！"
      onStart={() => setShowMission(false)}
    >
      <p>
        本關共 <strong>3 題</strong>：前 2 題請點擊<strong>手動英文小喇叭</strong>（或搭配詞義插圖），決定要把單字「保持原樣」還是「加上 <strong>✨ 魔法 e</strong>」變身！
      </p>
      <p>
        第 3 題請將 4 張英文單字卡分類到「<strong>短母音 i</strong>」或「<strong>長母音 i_e</strong>」兩個籃子裡。
      </p>
    </MissionCard>
  ) : showRule ? (
    <RuleBanner
      stageTitle={stageMeta.title}
      ruleSummary={stageMeta.ruleSummary}
      badge={stageMeta.badge}
      hubLabel={unit.hubLabel ?? '偵探社'}
      ruleHeading="英語偵探社的一句話祕訣"
      successTag="過關成功・解鎖魔法 e 拼讀！"
      onBackToHub={onBackToHub}
      onReplayNewRound={handleReplayNewRound}
      onNextStage={onNextStage}
    />
  ) : undefined;

  const assignedCount = task.kind === 'phonics_sort' ? Object.keys(sortMap).length : 0;

  return (
    <StageLayout
      unit={unit}
      headerActions={<EnglishSpeechSpeedToggle variant="compact" tone="indigo" />}
      stageNumber={1}
      stageTitle={stageMeta.title}
      stepIndex={stepIdx}
      totalSteps={round.tasks.length}
      compactPrompt={
        task.kind === 'magic_e'
          ? '點左側英文小喇叭聽目標字（也可看圖示詞義），決定右側是否加上「✨ 魔法 e 積木」！'
          : '點每張字卡的小喇叭聽發音，把 4 個單字分類到「短母音 i」或「長母音 i_e」！'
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
              id="btn-reset-eng3-stage1"
              type="button"
              disabled={solved}
              onClick={resetTaskState}
              className="pit-btn px-4 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 disabled:opacity-40 border-2 border-slate-300 text-slate-800 font-extrabold text-sm flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>重設本題</span>
            </button>
            <span className="text-sm font-bold text-slate-600 hidden sm:inline">
              {task.kind === 'magic_e'
                ? 'Phonics 變身實驗（不自動播放，請手動點小喇叭）'
                : `已分類 ${assignedCount} ∕ ${task.words.length} 個單字`}
            </span>
          </div>

          <div>
            {!solved ? (
              <button
                id="btn-submit-eng3-stage1"
                data-testid="btn-submit-eng3-stage1"
                type="button"
                onClick={handleSubmit}
                className="pit-btn px-7 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-black text-lg shadow-[0_4px_0_#312e81] flex items-center gap-2 cursor-pointer"
              >
                <Check className="w-5 h-5 stroke-[3]" />
                <span>送出拼讀檢驗</span>
              </button>
            ) : (
              <button
                id="btn-next-eng3-stage1"
                data-testid="btn-next-eng3-stage1"
                type="button"
                onClick={handleNext}
                className="pit-btn px-7 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-lg shadow-[0_4px_0_#065f46] flex items-center gap-2 cursor-pointer"
              >
                <span>{stepIdx + 1 < round.tasks.length ? '挑戰下一題' : '領取魔法 e 徽章'}</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            )}
          </div>
        </>
      }
    >
      <div
        data-testid="eng3-stage1-board"
        data-kind={task.kind}
        data-needs-e={task.kind === 'magic_e' ? String(task.needsMagicE) : undefined}
        className="w-full max-w-5xl flex flex-col items-center gap-3"
      >
        {task.kind === 'magic_e' ? (
          <div className="w-full flex flex-col gap-2.5">
            <EnglishStorybookFrame
              testId="eng3-s1-magic-banner"
              assetKey="u3MagicEForest"
              alt="魔法 e 雙岸金色木橋與奇幻森林水彩繪本插畫"
              caption="短母音森林 ➔ 跨過魔法 e 木橋"
              objectPositionClass="object-center"
              className="w-full h-[68px] xl:h-[94px] rounded-2xl border-2 border-indigo-300 shadow-xs"
            />
            <div className="w-full grid grid-cols-1 md:grid-cols-[0.9fr_1.2fr] gap-3.5 items-stretch">
              {/* 左：目標字線索卡（圖示＋中文詞義＋手動小喇叭，不提前露英文拼字！） */}
              <section className="bg-white rounded-3xl border-2 border-indigo-300 p-4 flex flex-col items-center justify-center gap-2 shadow-xs">
                <span className="text-xs font-black bg-indigo-100 text-indigo-900 px-3 py-1 rounded-full">
                  目標謎題單字（先聽聲音！）
                </span>
                <MagicEIconSvg icon={task.targetIcon} className="w-24 h-24 xl:w-28 xl:h-28" />
                <div className="text-center">
                  <div className="text-xs font-bold text-slate-500">中文詞義提示</div>
                  <div className="text-2xl font-black text-slate-900">{task.targetZh}</div>
                </div>
                <SpeakButton
                  id="btn-eng3-s1-speak-target"
                  testId="eng3-s1-speak-target"
                  text={task.targetWord}
                  variant="pill"
                  label="點我聽目標字發音"
                  ariaLabel="聽目標英文單字發音"
                  tone="indigo"
                />
              </section>

              {/* 右：字母積木變身工坊 */}
              <section className="bg-white rounded-3xl border-2 border-slate-300 p-4 flex flex-col items-center justify-center gap-3 shadow-xs">
                <span className="text-xs font-black bg-slate-900 text-amber-300 px-3 py-1 rounded-full">
                  Phonics 字母積木台
                </span>

              {/* 4 格積木展示（前 3 格固定底字 + 第 4 格魔法 e 槽） */}
              <div className="flex items-center justify-center gap-2.5 bg-slate-900 px-6 py-5 rounded-3xl border-2 border-indigo-400">
                {task.pair.baseWord.split('').map((ch, idx) => (
                  <div
                    key={idx}
                    className={`w-[64px] h-[72px] rounded-2xl border-2 flex items-center justify-center text-4xl font-black font-mono ${
                      ch === 'i'
                        ? magicChoice === 'add_e'
                          ? 'bg-amber-300 text-slate-950 border-white shadow-[0_0_16px_#fde047]'
                          : 'bg-sky-200 text-slate-950 border-white'
                        : 'bg-white text-slate-900 border-slate-300'
                    }`}
                  >
                    {ch}
                  </div>
                ))}

                <div
                  data-testid="eng3-s1-magic-slot"
                  className={`w-[64px] h-[72px] rounded-2xl border-2 flex flex-col items-center justify-center font-mono transition-all ${
                    magicChoice === 'add_e'
                      ? 'bg-violet-500 text-white border-amber-300 shadow-[0_0_18px_#a78bfa]'
                      : 'bg-slate-800 text-slate-500 border-slate-600 border-dashed'
                  }`}
                >
                  {magicChoice === 'add_e' ? (
                    <>
                      <span className="text-[10px] font-black text-amber-200 leading-none">
                        MAGIC
                      </span>
                      <span className="text-4xl font-black leading-none">e</span>
                    </>
                  ) : (
                    <span className="text-2xl font-black">
                      {magicChoice === 'keep' ? '—' : '？'}
                    </span>
                  )}
                </div>
              </div>

              {/* 兩顆清楚切換按鈕（送出前不提示長／短母音標籤） */}
              <div className="grid grid-cols-2 gap-3 w-full max-w-md">
                <button
                  id="eng3-s1-choice-keep"
                  data-testid="eng3-s1-choice-keep"
                  type="button"
                  disabled={solved}
                  onClick={() => setMagicChoice('keep')}
                  className={`pit-btn touch-target min-h-[60px] rounded-2xl border-2 px-3 py-2 flex flex-col items-center justify-center cursor-pointer transition-all ${
                    magicChoice === 'keep'
                      ? 'bg-sky-600 text-white border-sky-900 shadow-[0_3px_0_#0c4a6e]'
                      : 'bg-slate-50 hover:bg-sky-50 border-slate-300 text-slate-900'
                  }`}
                >
                  <span className="text-base font-black">保持原字（不加 e）</span>
                  <span className={`text-xs font-mono font-bold ${magicChoice === 'keep' ? 'text-sky-100' : 'text-slate-500'}`}>
                    {task.pair.baseWord}
                  </span>
                </button>

                <button
                  id="eng3-s1-choice-add-e"
                  data-testid="eng3-s1-choice-add-e"
                  type="button"
                  disabled={solved}
                  onClick={() => setMagicChoice('add_e')}
                  className={`pit-btn touch-target min-h-[60px] rounded-2xl border-2 px-3 py-2 flex flex-col items-center justify-center cursor-pointer transition-all ${
                    magicChoice === 'add_e'
                      ? 'bg-violet-600 text-white border-violet-900 shadow-[0_3px_0_#4c1d95]'
                      : 'bg-slate-50 hover:bg-violet-50 border-slate-300 text-slate-900'
                  }`}
                >
                  <span className="text-base font-black inline-flex items-center gap-1">
                    <Sparkles className="w-4 h-4" />
                    <span>加上魔法 e 積木</span>
                  </span>
                  <span className={`text-xs font-mono font-bold ${magicChoice === 'add_e' ? 'text-violet-100' : 'text-slate-500'}`}>
                    {task.pair.magicWord}
                  </span>
                </button>
              </div>

              {/* 破關後解鎖對比跟唸小喇叭 */}
              {solved && (
                <div className="flex items-center justify-center gap-3 flex-wrap bg-emerald-50 border-2 border-emerald-300 rounded-2xl px-4 py-2 w-full">
                  <span className="text-xs font-black text-emerald-900">對比聽聽看：</span>
                  <SpeakButton
                    text={task.pair.baseWord}
                    variant="pill"
                    label={`${task.pair.baseWord}（${task.pair.baseZh}）`}
                    tone="light"
                  />
                  <SpeakButton
                    text={task.pair.magicWord}
                    variant="pill"
                    label={`${task.pair.magicWord}（${task.pair.magicZh}）`}
                    tone="amber"
                  />
                </div>
              )}
            </section>
            </div>
          </div>
        ) : (
          /* 第 3 題：4 字雙籃分類 */
          <div className="w-full bg-white rounded-3xl border-2 border-indigo-300 p-3.5 lg:p-4 space-y-2.5 shadow-xs">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2">
                <span className="text-xs font-black bg-indigo-600 text-white px-3 py-1 rounded-full">
                  Phonics 雙籃分類挑戰
                </span>
                <span className="text-sm font-black text-slate-800">
                  先點小喇叭聽聲音，再幫每個單字選好籃子！
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs font-extrabold">
                <span className="bg-sky-100 text-sky-900 px-2.5 py-1 rounded-full border border-sky-300">
                  短母音 i（例：pig）
                </span>
                <span className="bg-violet-100 text-violet-900 px-2.5 py-1 rounded-full border border-violet-300">
                  長母音 i_e（例：bike）
                </span>
              </div>
            </div>

            <EnglishStorybookFrame
              testId="eng3-s1-sort-banner"
              assetKey="u3MagicEForest"
              alt="魔法 e 雙岸木橋無字水彩插畫"
              caption="短母音森林 ➔ 跨過魔法 e 木橋"
              objectPositionClass="object-center"
              className="w-full h-[54px] xl:h-[72px] rounded-2xl border-2 border-indigo-200 shadow-2xs"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {task.words.map((item) => {
                const picked = sortMap[item.word];
                const isWrong = wrongWords.includes(item.word);
                return (
                  <div
                    key={item.word}
                    data-testid={`eng3-s1-word-${item.word}`}
                    data-kind={item.kind}
                    className={`rounded-2xl border-2 p-3 flex flex-col gap-2.5 transition-all ${
                      isWrong
                        ? 'bg-amber-50 border-amber-500 ring-2 ring-amber-300'
                        : solved
                          ? 'bg-emerald-50 border-emerald-400'
                          : 'bg-slate-50 border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-baseline gap-2.5 pl-1">
                        <span className="text-3xl font-black font-mono text-slate-900 tracking-wide">
                          {item.word}
                        </span>
                        <span className="text-xs font-bold text-slate-500">({item.zhHint})</span>
                      </div>
                      <SpeakButton
                        testId={`eng3-s1-speak-${item.word}`}
                        text={item.word}
                        variant="icon"
                        tone="indigo"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        id={`eng3-s1-assign-${item.word}-short_i`}
                        data-testid={`eng3-s1-assign-${item.word}-short_i`}
                        type="button"
                        disabled={solved}
                        onClick={() => {
                          setSortMap((prev) => ({ ...prev, [item.word]: 'short_i' }));
                          setWrongWords((prev) => prev.filter((w) => w !== item.word));
                        }}
                        className={`pit-btn touch-target min-h-[48px] rounded-xl border-2 text-sm font-black cursor-pointer transition-all ${
                          picked === 'short_i'
                            ? 'bg-sky-600 text-white border-sky-900 shadow-[0_2px_0_#0c4a6e]'
                            : 'bg-white hover:bg-sky-50 border-slate-300 text-slate-800'
                        }`}
                      >
                        短母音 i
                      </button>
                      <button
                        id={`eng3-s1-assign-${item.word}-long_ie`}
                        data-testid={`eng3-s1-assign-${item.word}-long_ie`}
                        type="button"
                        disabled={solved}
                        onClick={() => {
                          setSortMap((prev) => ({ ...prev, [item.word]: 'long_ie' }));
                          setWrongWords((prev) => prev.filter((w) => w !== item.word));
                        }}
                        className={`pit-btn touch-target min-h-[48px] rounded-xl border-2 text-sm font-black cursor-pointer transition-all ${
                          picked === 'long_ie'
                            ? 'bg-violet-600 text-white border-violet-900 shadow-[0_2px_0_#4c1d95]'
                            : 'bg-white hover:bg-violet-50 border-slate-300 text-slate-800'
                        }`}
                      >
                        長母音 i_e
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </StageLayout>
  );
};
