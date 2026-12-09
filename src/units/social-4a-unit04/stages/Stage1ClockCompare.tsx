import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, Clock, MoonStar, Sun } from 'lucide-react';
import { MissionCard } from '../../../components/MissionCard';
import { RuleBanner } from '../../../components/RuleBanner';
import { StageLayout } from '../../../components/StageLayout';
import { useProgress } from '../../../storage/ProgressContext';
import type { RhythmEra } from '../../../utils/socialUnit04Engine';
import type { StageProps } from '../../math-4a-unit09/stages/Stage1TankFiller';
import { StorybookFrame } from '../../social-shared/StorybookFrame';
import { ClockRhythmCompareSvg } from '../components/CalendarVisuals';
import { SOCIAL_UNIT04_STAGES } from '../data/stages';
import {
  generateSocialU4Stage1Round,
  type SocialU4Stage1Round,
} from '../utils/socialUnit04Generator';

/**
 * 關卡 1【古今時鐘對照室】（4-1 傳統農業 vs 現代多元作息）：
 * 每輪 3 題：
 * - 題 1：判讀古今 24 小時作息圓盤對照圖
 * - 題 2：理解現代夜間輪班醫護／警消／超商運輸對生活的幫助
 * - 題 3：將隨機 4 張作息卡片分類至「傳統農業作息」或「現代多元作息」
 */
export const Stage1ClockCompare: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng = Math.random,
}) => {
  const stageMeta = SOCIAL_UNIT04_STAGES[0];
  const { markStageEnter, markMistake, markComplete } = useProgress();

  const [round, setRound] = useState<SocialU4Stage1Round>(() => generateSocialU4Stage1Round(rng));
  const [stepIdx, setStepIdx] = useState(0);
  const [showMission, setShowMission] = useState(true);
  const [showRule, setShowRule] = useState(false);

  const [selectedOptId, setSelectedOptId] = useState<string | null>(null);
  const [sortChoices, setSortChoices] = useState<Record<string, RhythmEra>>({});
  const [wrongIds, setWrongIds] = useState<string[]>([]);

  const [solved, setSolved] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [feedbackTone, setFeedbackTone] = useState<'info' | 'hint' | 'success'>('info');

  const enteredRef = useRef(false);
  useEffect(() => {
    if (!enteredRef.current) {
      enteredRef.current = true;
      markStageEnter(unit.id, stageMeta.id);
    }
  }, [markStageEnter, stageMeta.id, unit.id]);

  const task = round.tasks[stepIdx];

  const resetForNext = () => {
    setSelectedOptId(null);
    setSortChoices({});
    setWrongIds([]);
    setSolved(false);
    setFeedback(null);
    setFeedbackTone('info');
  };

  const handleAssignEra = (itemId: string, era: RhythmEra) => {
    if (solved) return;
    setSortChoices((prev) => ({ ...prev, [itemId]: era }));
    setWrongIds((prev) => prev.filter((id) => id !== itemId));
    setFeedback(null);
    setFeedbackTone('info');
  };

  const handleSubmit = () => {
    if (solved) return;

    if (task.kind === 'rhythm_sort') {
      const missing = task.items.filter((i) => !sortChoices[i.id]);
      if (missing.length > 0) {
        setFeedback(`還有 ${missing.length} 張作息卡片還沒分類，請全部選好再按確認！`);
        setFeedbackTone('hint');
        return;
      }

      const bad = task.items.filter((i) => sortChoices[i.id] !== i.era).map((i) => i.id);
      if (bad.length === 0) {
        setWrongIds([]);
        setSolved(true);
        setFeedback('分類全對！你完全掌握了傳統「看天色與農忙」和現代「看時鐘與多元輪班」的差別！');
        setFeedbackTone('success');
      } else {
        setWrongIds(bad);
        markMistake(unit.id, stageMeta.id, 'soc4_s1_rhythm_sort_wrong');
        setFeedback(
          '橘色框框的卡片放錯時期囉！想想看它是靠「太陽天色與農耕節氣」，還是靠「電燈、時鐘與週休二日」？'
        );
        setFeedbackTone('hint');
      }
      return;
    }

    if (!selectedOptId) {
      setFeedback('請先點選一個答案，再按下右側驗證按鈕喔！');
      setFeedbackTone('hint');
      return;
    }

    const opt = task.options.find((o) => o.id === selectedOptId);
    if (!opt) return;

    if (opt.isCorrect) {
      setSolved(true);
      setFeedback(opt.feedback);
      setFeedbackTone('success');
    } else {
      markMistake(unit.id, stageMeta.id, `soc4_s1_${task.kind}`);
      setFeedback(opt.feedback);
      setFeedbackTone('hint');
    }
  };

  const handleNext = () => {
    if (stepIdx < round.tasks.length - 1) {
      setStepIdx((i) => i + 1);
      resetForNext();
      setShowMission(true);
    } else {
      markComplete(unit.id, stageMeta.id);
      setShowRule(true);
    }
  };

  const handleReplayNewRound = () => {
    const fresh = generateSocialU4Stage1Round(rng, round.signature);
    setRound(fresh);
    setStepIdx(0);
    resetForNext();
    setShowRule(false);
    setShowMission(true);
    markStageEnter(unit.id, stageMeta.id);
  };

  return (
    <StageLayout
      unit={unit}
      stageNumber={stageMeta.stageNumber}
      stageTitle={stageMeta.title}
      stepIndex={stepIdx}
      totalSteps={round.tasks.length}
      compactPrompt={task.story}
      feedbackMessage={feedback}
      feedbackTone={feedbackTone}
      onBackToHub={onBackToHub}
      onReopenMission={() => setShowMission(true)}
      bottomControls={
        <div className="w-full flex items-center justify-between gap-3 flex-wrap">
          <div className="text-sm font-bold text-slate-600">
            {task.kind === 'rhythm_sort'
              ? `已完成分類：${Object.keys(sortChoices).length} ∕ ${task.items.length} 張`
              : solved
                ? '觀察正確！前往下一項古今作息任務。'
                : selectedOptId
                  ? '已選好答案，按下右側按鈕驗證！'
                  : '比較傳統與現代作息的差異，選出最合理的說法'}
          </div>

          <div className="flex items-center gap-3">
            {!solved ? (
              <button
                id="btn-submit-soc4-stage1"
                type="button"
                onClick={handleSubmit}
                className="pit-btn px-6 py-3 rounded-2xl bg-rose-800 hover:bg-rose-700 text-white font-black text-lg shadow-[0_4px_0_#4c0519] flex items-center gap-2 cursor-pointer"
              >
                <Check className="w-5 h-5" />
                <span>{task.kind === 'rhythm_sort' ? '確認作息分類' : '送出觀察結果'}</span>
              </button>
            ) : (
              <button
                id="btn-next-soc4-stage1"
                type="button"
                onClick={handleNext}
                className="pit-btn px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-lg shadow-[0_4px_0_#065f46] flex items-center gap-2 cursor-pointer"
              >
                <span>
                  {stepIdx < round.tasks.length - 1 ? '前往下一項時鐘任務' : '領取古今時鐘章與規律'}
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
              stepTotal={round.tasks.length}
              title={task.title}
              onStart={() => setShowMission(false)}
            >
              <p>{task.story}</p>
            </MissionCard>
          )}

          {showRule && (
            <RuleBanner
              stageTitle={stageMeta.title}
              ruleSummary={stageMeta.ruleSummary}
              badge={stageMeta.badge}
              hubLabel={unit.hubLabel}
              ruleHeading="時空策展人的一句話規律"
              successTag="過關成功・看懂作息演變！"
              onBackToHub={onBackToHub}
              onReplayNewRound={handleReplayNewRound}
              onNextStage={onNextStage}
            />
          )}
        </>
      }
    >
      <div
        data-testid="soc4-stage1-board"
        data-kind={task.kind}
        className="w-full max-w-5xl bg-white rounded-3xl border-2 border-rose-300 p-4 shadow-sm"
      >
        {task.kind === 'clock_read' && (
          <div className="flex flex-col md:flex-row items-center gap-4">
            <div className="flex flex-col items-center gap-1.5 shrink-0 w-full md:w-[360px] xl:w-[430px]">
              <StorybookFrame
                testId="soc4-s1-panorama-art"
                assetKey="u4PastPresentClock"
                alt="左半部傳統農耕梯田三合院與右半部現代學校捷運夜間超商診所全景水彩插畫"
                caption="左：早期農村日出而作 ↔ 右：現代 24 小時城鎮"
                className="w-full h-[116px] xl:h-[154px] rounded-2xl border-2 border-rose-300 shadow-xs"
              />
              <ClockRhythmCompareSvg
                focusHighlight={task.focusHighlight}
                className="w-full h-[178px] xl:h-[212px]"
              />
              <span className="inline-flex items-center gap-1 text-[11px] font-black bg-rose-100 text-rose-950 border border-rose-300 px-3 py-0.5 rounded-full">
                <Clock className="w-3.5 h-3.5 text-rose-800" />
                <span>左盤看太陽天色・右盤看時鐘與燈火</span>
              </span>
            </div>

            <div className="flex-1 w-full space-y-2.5">
              <div className="text-base font-black text-slate-900">{task.title}</div>
              {task.options.map((opt, idx) => {
                const active = selectedOptId === opt.id;
                return (
                  <button
                    key={opt.id}
                    data-testid={`soc4-s1-opt-${idx}`}
                    data-correct={opt.isCorrect ? 'true' : 'false'}
                    type="button"
                    disabled={solved}
                    onClick={() => {
                      setSelectedOptId(opt.id);
                      setFeedback(null);
                      setFeedbackTone('info');
                    }}
                    className={`pit-btn w-full text-left px-4 py-3 rounded-2xl border-2 font-black text-sm lg:text-base cursor-pointer ${
                      active
                        ? solved
                          ? 'bg-emerald-600 text-white border-emerald-800'
                          : 'bg-rose-800 text-white border-rose-950 shadow-[0_3px_0_#4c0519]'
                        : 'bg-slate-50 text-slate-900 border-slate-300 hover:bg-rose-50'
                    }`}
                  >
                    {opt.text}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {task.kind === 'night_shift' && (
          <div className="space-y-3">
            <div className="bg-slate-900 text-white rounded-2xl p-3.5 border-2 border-sky-400/60 flex flex-col sm:flex-row items-center gap-4">
              <div className="flex-1 min-w-0 space-y-2">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="inline-flex items-center gap-1.5 text-xs font-black bg-sky-400 text-slate-950 px-3 py-0.5 rounded-full">
                    <MoonStar className="w-3.5 h-3.5" />
                    <span>{task.workerBadge}</span>
                  </span>
                  <span className="text-sm font-black text-amber-300">{task.title}</span>
                </div>
                <p className="text-base lg:text-lg font-bold text-slate-100 leading-snug">
                  {task.story}
                </p>
              </div>
              <StorybookFrame
                testId="soc4-s1-night-art"
                assetKey="u4PastPresentClock"
                alt="現代城鎮傍晚至夜間的捷運、亮燈超商與診所護理師水彩繪本場景"
                objectPositionClass="object-right"
                caption="現代夜間燈火與輪班守護"
                className="w-[215px] xl:w-[260px] aspect-video rounded-xl border-2 border-sky-300/80 shrink-0"
              />
            </div>

            <div className="grid grid-cols-1 gap-2.5">
              {task.options.map((opt, idx) => {
                const active = selectedOptId === opt.id;
                return (
                  <button
                    key={opt.id}
                    data-testid={`soc4-s1-opt-${idx}`}
                    data-correct={opt.isCorrect ? 'true' : 'false'}
                    type="button"
                    disabled={solved}
                    onClick={() => {
                      setSelectedOptId(opt.id);
                      setFeedback(null);
                      setFeedbackTone('info');
                    }}
                    className={`pit-btn w-full text-left px-4 py-3 rounded-2xl border-2 font-black text-sm lg:text-base cursor-pointer ${
                      active
                        ? solved
                          ? 'bg-emerald-600 text-white border-emerald-800'
                          : 'bg-rose-800 text-white border-rose-950 shadow-[0_3px_0_#4c0519]'
                        : 'bg-slate-50 text-slate-900 border-slate-300 hover:bg-rose-50'
                    }`}
                  >
                    {opt.text}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {task.kind === 'rhythm_sort' && (
          <div className="space-y-2.5">
            <StorybookFrame
              testId="soc4-s1-sort-banner"
              assetKey="u4PastPresentClock"
              alt="早期傳統農村作息與現代多元城鎮作息對比橫幅水彩插畫"
              caption="傳統農業作息（左） vs. 現代多元作息（右）"
              className="w-full h-[58px] xl:h-[78px] rounded-2xl border-2 border-rose-200"
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {task.items.map((item) => {
              const picked = sortChoices[item.id];
              const isWrong = wrongIds.includes(item.id);
              return (
                <div
                  key={item.id}
                  data-testid={`soc4-s1-card-${item.id}`}
                  data-era={item.era}
                  className={`rounded-2xl border-2 p-3 flex flex-col justify-between gap-2.5 ${
                    isWrong
                      ? 'bg-amber-50 border-amber-500'
                      : solved
                        ? 'bg-emerald-50/70 border-emerald-400'
                        : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <div>
                    <h3 className="text-base font-black text-slate-900">{item.label}</h3>
                    <p className="text-xs font-bold text-slate-600 mt-0.5">{item.detail}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      data-testid={`soc4-s1-pick-${item.id}-traditional`}
                      type="button"
                      disabled={solved}
                      onClick={() => handleAssignEra(item.id, 'traditional')}
                      className={`touch-target px-2.5 py-2 rounded-xl border-2 text-xs lg:text-sm font-black flex items-center justify-center gap-1 cursor-pointer ${
                        picked === 'traditional'
                          ? 'bg-amber-700 text-white border-amber-900'
                          : 'bg-white text-amber-950 border-amber-300 hover:bg-amber-50'
                      }`}
                    >
                      <Sun className="w-4 h-4 shrink-0" />
                      <span>傳統農業作息</span>
                    </button>

                    <button
                      data-testid={`soc4-s1-pick-${item.id}-modern`}
                      type="button"
                      disabled={solved}
                      onClick={() => handleAssignEra(item.id, 'modern')}
                      className={`touch-target px-2.5 py-2 rounded-xl border-2 text-xs lg:text-sm font-black flex items-center justify-center gap-1 cursor-pointer ${
                        picked === 'modern'
                          ? 'bg-rose-800 text-white border-rose-950'
                          : 'bg-white text-rose-950 border-rose-300 hover:bg-rose-50'
                      }`}
                    >
                      <Clock className="w-4 h-4 shrink-0" />
                      <span>現代多元作息</span>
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
