import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, Compass, Search } from 'lucide-react';
import { MissionCard } from '../../../components/MissionCard';
import { RuleBanner } from '../../../components/RuleBanner';
import { StageLayout } from '../../../components/StageLayout';
import { useProgress } from '../../../storage/ProgressContext';
import type { StageProps } from '../../math-4a-unit09/stages/Stage1TankFiller';
import { StorybookFrame } from '../../social-shared/StorybookFrame';
import { SOCIAL_UNIT03_STAGES } from '../data/stages';
import {
  generateSocialStage1Round,
  type SocialStage1Round,
} from '../utils/socialUnit03Generator';

/**
 * 關卡 1【時空生活偵探】（3-1 傳統信仰與生活因果）：
 * 每輪 3 題（原住民族自然祖靈信仰、漢人先民生活需求信仰、早年廟宇聚落中心功能）。
 * 預設不給提示，答錯時才點亮「環境關鍵線索」引導因果推理。
 */
export const Stage1TimeDetective: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng = Math.random,
}) => {
  const stageMeta = SOCIAL_UNIT03_STAGES[0];
  const { markStageEnter, markMistake, markComplete } = useProgress();

  const [round, setRound] = useState<SocialStage1Round>(() => generateSocialStage1Round(rng));
  const [stepIdx, setStepIdx] = useState(0);
  const [showMission, setShowMission] = useState(true);
  const [showRule, setShowRule] = useState(false);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showClue, setShowClue] = useState(false);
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
    setShowClue(false);
    setSolved(false);
    setFeedback(null);
    setFeedbackTone('info');
  };

  const handleSubmit = () => {
    if (solved) return;
    if (!selectedId) {
      setFeedback('請先點選一個你推理出的答案，再按「送出偵探推理」喔！');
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
      setShowClue(true);
      markMistake(unit.id, stageMeta.id, `soc3_s1_${task.theme}`);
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
    const fresh = generateSocialStage1Round(rng, round.signature);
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
      compactPrompt="閱讀時空檔案的生活情境，推理家鄉傳統信仰背後的真實原因！"
      feedbackMessage={feedback}
      feedbackTone={feedbackTone}
      onBackToHub={onBackToHub}
      onReopenMission={() => setShowMission(true)}
      bottomControls={
        <div className="w-full flex items-center justify-between gap-3 flex-wrap">
          <div className="text-sm font-bold text-slate-600">
            {solved
              ? '推理成功！前往下一份家鄉時空檔案。'
              : selectedId
                ? '已選好推理結論，按下右側按鈕驗證！'
                : '從情境中的生活難題出發，選出最合理的因果推理'}
          </div>

          <div className="flex items-center gap-3">
            {!solved ? (
              <button
                id="btn-submit-soc3-stage1"
                type="button"
                onClick={handleSubmit}
                className="pit-btn px-6 py-3 rounded-2xl bg-amber-700 hover:bg-amber-600 text-white font-black text-lg shadow-[0_4px_0_#78350f] flex items-center gap-2 cursor-pointer"
              >
                <Check className="w-5 h-5" />
                <span>送出偵探推理</span>
              </button>
            ) : (
              <button
                id="btn-next-soc3-stage1"
                type="button"
                onClick={handleNext}
                className="pit-btn px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-lg shadow-[0_4px_0_#065f46] flex items-center gap-2 cursor-pointer"
              >
                <span>
                  {stepIdx < round.tasks.length - 1 ? '前往下一份時空檔案' : '領取時空偵探章與規律'}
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
              ruleHeading="時空偵探的一句話規律"
              successTag="過關成功・看懂家鄉故事！"
              onBackToHub={onBackToHub}
              onReplayNewRound={handleReplayNewRound}
              onNextStage={onNextStage}
            />
          )}
        </>
      }
    >
      <div
        data-testid="soc3-stage1-board"
        data-theme={task.theme}
        className="w-full max-w-5xl bg-white rounded-3xl border-2 border-amber-300 p-4 shadow-sm space-y-3"
      >
        {/* 時空檔案繪本情境卡片 */}
        <div className="bg-amber-50/90 border-2 border-amber-200 rounded-2xl p-3 flex flex-col sm:flex-row items-center gap-4">
          <StorybookFrame
            testId="soc3-s1-scene-art"
            assetKey="u3FaithTemple"
            alt="家鄉廟口大榕樹下雙手合十、以鮮花與白米誠心敬神的水彩繪本場景"
            caption="家鄉傳統信仰與生活日常"
            className="w-[220px] xl:w-[272px] aspect-video rounded-2xl border-2 border-amber-300 shadow-xs shrink-0"
          />

          <div className="flex-1 min-w-0 space-y-2">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1.5 text-xs font-black bg-amber-800 text-white px-3 py-1 rounded-full">
                <Compass className="w-3.5 h-3.5" />
                <span>{task.themeBadge}</span>
              </span>
              <span className="text-sm font-black text-amber-950">{task.title}</span>
            </div>

            <p className="text-base lg:text-lg font-black text-slate-900 leading-snug">
              {task.story}
            </p>

            {/* 預設不顯示線索；答錯時才點亮環境關鍵線索 */}
            {showClue && (
              <div
                data-testid="soc3-s1-env-clue"
                className="flex items-center gap-2 bg-amber-200/80 border-2 border-amber-500 text-amber-950 rounded-xl px-3 py-1.5 text-sm font-black"
              >
                <Search className="w-4 h-4 shrink-0 text-amber-900" />
                <span>{task.envClue}</span>
              </div>
            )}
          </div>
        </div>

        {/* 三選一生活因果選項 */}
        <div className="grid grid-cols-1 gap-2.5">
          {task.options.map((opt, idx) => {
            const active = selectedId === opt.id;
            return (
              <button
                key={opt.id}
                data-testid={`soc3-s1-opt-${idx}`}
                data-correct={opt.isCorrect ? 'true' : 'false'}
                type="button"
                disabled={solved}
                onClick={() => {
                  setSelectedId(opt.id);
                  setFeedback(null);
                  setFeedbackTone('info');
                }}
                className={`pit-btn w-full text-left px-4 py-3 rounded-2xl border-2 font-black text-sm lg:text-base cursor-pointer transition-colors ${
                  active
                    ? solved
                      ? 'bg-emerald-600 text-white border-emerald-800 shadow-[0_3px_0_#065f46]'
                      : 'bg-amber-700 text-white border-amber-900 shadow-[0_3px_0_#78350f]'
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
