import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, History } from 'lucide-react';
import { MissionCard } from '../../../components/MissionCard';
import { RuleBanner } from '../../../components/RuleBanner';
import { StageLayout } from '../../../components/StageLayout';
import { useProgress } from '../../../storage/ProgressContext';
import type { StageProps } from '../../math-4a-unit09/stages/Stage1TankFiller';
import { StorybookFrame, type StorybookTone } from '../../social-shared/StorybookFrame';
import { SOCIAL_UNIT03_STAGES } from '../data/stages';
import {
  generateSocialStage4Round,
  type SocialStage4Round,
} from '../utils/socialUnit03Generator';

const ERA_STYLES = [
  {
    card: 'bg-amber-50/90 border-amber-300',
    badge: 'bg-amber-800 text-white',
    pill: 'bg-white border-amber-200 text-amber-950',
  },
  {
    card: 'bg-slate-100 border-slate-300',
    badge: 'bg-slate-700 text-white',
    pill: 'bg-white border-slate-300 text-slate-700',
  },
  {
    card: 'bg-emerald-50/90 border-emerald-300',
    badge: 'bg-emerald-700 text-white',
    pill: 'bg-white border-emerald-200 text-emerald-950',
  },
] as const;

/**
 * 關卡 4【老街時光變遷檔案】（3-2 沒落與活化再生）：
 * 每輪 3 題，呈現「100 年前 ➔ 30 年前沒落 ➔ 現代活化」三欄歷史檔案對照表，
 * 讓孩子依檔案證據判斷店鋪轉變、沒落主因與兼顧歷史活力的再生做法。
 */
export const Stage4TimeArchive: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng = Math.random,
}) => {
  const stageMeta = SOCIAL_UNIT03_STAGES[3];
  const { markStageEnter, markMistake, markComplete } = useProgress();

  const [round, setRound] = useState<SocialStage4Round>(() => generateSocialStage4Round(rng));
  const [stepIdx, setStepIdx] = useState(0);
  const [showMission, setShowMission] = useState(true);
  const [showRule, setShowRule] = useState(false);

  const [selectedId, setSelectedId] = useState<string | null>(null);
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
    setSelectedId(null);
    setSolved(false);
    setFeedback(null);
    setFeedbackTone('info');
  };

  const handleSubmit = () => {
    if (solved) return;
    if (!selectedId) {
      setFeedback('請先對照三個時期的老街檔案，點選你的研判結論再送出！');
      setFeedbackTone('hint');
      return;
    }
    const opt = task.options.find((o) => o.id === selectedId);
    if (!opt) return;

    if (opt.isCorrect) {
      setSolved(true);
      setFeedback(opt.feedback);
      setFeedbackTone('success');
    } else {
      markMistake(unit.id, stageMeta.id, `soc3_s4_${task.focus}`);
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
    const fresh = generateSocialStage4Round(rng, round.signature);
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
            {solved
              ? '檔案研判正確！繼續翻閱下一頁老街歷史變遷紀錄。'
              : selectedId
                ? '已選好研判結論，按右側按鈕驗證！'
                : '先比較三個時期的店鋪與人潮變化，再選出最符合證據的答案'}
          </div>

          <div className="flex items-center gap-3">
            {!solved ? (
              <button
                id="btn-submit-soc3-stage4"
                type="button"
                onClick={handleSubmit}
                className="pit-btn px-6 py-3 rounded-2xl bg-amber-800 hover:bg-amber-700 text-white font-black text-lg shadow-[0_4px_0_#451a03] flex items-center gap-2 cursor-pointer"
              >
                <Check className="w-5 h-5" />
                <span>送出檔案研判</span>
              </button>
            ) : (
              <button
                id="btn-next-soc3-stage4"
                type="button"
                onClick={handleNext}
                className="pit-btn px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-lg shadow-[0_4px_0_#065f46] flex items-center gap-2 cursor-pointer"
              >
                <span>
                  {stepIdx < round.tasks.length - 1 ? '翻開下一頁歷史檔案' : '領取古蹟再生章與規律'}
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
              ruleHeading="老街檔案師的一句話規律"
              successTag="過關成功・守護家鄉記憶！"
              onBackToHub={onBackToHub}
              onReplayNewRound={handleReplayNewRound}
              onNextStage={onNextStage}
            />
          )}
        </>
      }
    >
      <div
        data-testid="soc3-stage4-board"
        data-focus={task.focus}
        className="w-full max-w-5xl bg-white rounded-3xl border-2 border-amber-300 p-3.5 shadow-sm space-y-2.5"
      >
        {/* 上方三時期老街歷史對照檔案表（以溫和時代色調呼應繁榮 ➔ 沒落 ➔ 活化） */}
        <div
          data-testid="soc3-s4-archive-table"
          className="grid grid-cols-1 md:grid-cols-3 gap-2.5"
        >
          {task.archive.map((era, idx) => {
            const st = ERA_STYLES[idx] ?? ERA_STYLES[0];
            const eraTones: readonly StorybookTone[] = ['vintage', 'muted', 'bright'];
            const eraPositions = ['object-left', 'object-center', 'object-right'] as const;
            return (
              <div
                key={era.eraLabel}
                className={`rounded-2xl border-2 p-2.5 flex flex-col justify-between gap-1.5 ${st.card}`}
              >
                <StorybookFrame
                  testId={`soc3-s4-era-art-${idx}`}
                  assetKey="u3OldStreetRevival"
                  alt={`${era.eraLabel}時期老街街景氛圍水彩插畫`}
                  tone={eraTones[idx] ?? 'neutral'}
                  objectPositionClass={eraPositions[idx] ?? 'object-center'}
                  className="w-full h-[58px] xl:h-[82px] rounded-xl border border-amber-900/20"
                />

                <div className="flex items-center justify-between gap-1">
                  <span className={`inline-flex items-center gap-1 text-xs font-black px-2.5 py-0.5 rounded-full ${st.badge}`}>
                    <History className="w-3.5 h-3.5" />
                    <span>{era.eraLabel}</span>
                  </span>
                </div>

                <div className="flex items-center gap-1 flex-wrap">
                  {era.shops.map((shop) => (
                    <span
                      key={shop}
                      className={`text-xs font-black px-2 py-0.5 rounded-lg border ${st.pill}`}
                    >
                      {shop}
                    </span>
                  ))}
                </div>

                <p className="text-xs font-bold text-slate-700 leading-snug">{era.crowdNote}</p>
              </div>
            );
          })}
        </div>

        {/* 下方三選一研判選項 */}
        <div className="grid grid-cols-1 gap-2">
          {task.options.map((opt, idx) => {
            const active = selectedId === opt.id;
            return (
              <button
                key={opt.id}
                data-testid={`soc3-s4-opt-${idx}`}
                data-correct={opt.isCorrect ? 'true' : 'false'}
                type="button"
                disabled={solved}
                onClick={() => {
                  setSelectedId(opt.id);
                  setFeedback(null);
                  setFeedbackTone('info');
                }}
                className={`pit-btn w-full text-left px-4 py-2.5 rounded-2xl border-2 font-black text-sm lg:text-base cursor-pointer transition-colors ${
                  active
                    ? solved
                      ? 'bg-emerald-600 text-white border-emerald-800'
                      : 'bg-amber-800 text-white border-amber-950 shadow-[0_3px_0_#451a03]'
                    : 'bg-slate-50 text-slate-900 border-slate-300 hover:bg-amber-50'
                }`}
              >
                {opt.text}
              </button>
            );
          })}
        </div>
      </div>
    </StageLayout>
  );
};
