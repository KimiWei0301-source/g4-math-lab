import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, HeartHandshake, History } from 'lucide-react';
import { MissionCard } from '../../../components/MissionCard';
import { RuleBanner } from '../../../components/RuleBanner';
import { StageLayout } from '../../../components/StageLayout';
import { useProgress } from '../../../storage/ProgressContext';
import type { StageProps } from '../../math-4a-unit09/stages/Stage1TankFiller';
import { StorybookFrame } from '../../social-shared/StorybookFrame';
import { SOCIAL_UNIT04_STAGES } from '../data/stages';
import {
  generateSocialU4Stage4Round,
  type SocialU4Stage4Round,
} from '../utils/socialUnit04Generator';

/**
 * 關卡 4【家鄉歲時展覽策劃台】（古今過節演變與參觀原住民族祭典禮儀）：
 * 每輪 3 題，呈現雙欄對照展板，讓孩子讀懂過節方式的永續演變與觀禮尊重規範。
 */
export const Stage4ExhibitionTable: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng = Math.random,
}) => {
  const stageMeta = SOCIAL_UNIT04_STAGES[3];
  const { markStageEnter, markMistake, markComplete } = useProgress();

  const [round, setRound] = useState<SocialU4Stage4Round>(() => generateSocialU4Stage4Round(rng));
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
      setFeedback('請先對照上方兩塊展覽看版，點選你的策展說明再送出！');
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
      markMistake(unit.id, stageMeta.id, `soc4_s4_${task.focus}`);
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
    const fresh = generateSocialU4Stage4Round(rng, round.signature);
    setRound(fresh);
    setStepIdx(0);
    resetForNext();
    setShowRule(false);
    setShowMission(true);
    markStageEnter(unit.id, stageMeta.id);
  };

  const isEtiquette = task.focus === 'ritual_etiquette';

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
              ? '展板定稿完成！繼續策劃下一區歲時展覽。'
              : selectedId
                ? '已選好展板說明，按右側按鈕驗證！'
                : '對照左右兩塊展板內容，選出最符合永續與尊重的說明'}
          </div>

          <div className="flex items-center gap-3">
            {!solved ? (
              <button
                id="btn-submit-soc4-stage4"
                type="button"
                onClick={handleSubmit}
                className="pit-btn px-6 py-3 rounded-2xl bg-amber-700 hover:bg-amber-600 text-white font-black text-lg shadow-[0_4px_0_#78350f] flex items-center gap-2 cursor-pointer"
              >
                <Check className="w-5 h-5" />
                <span>確認展板定稿</span>
              </button>
            ) : (
              <button
                id="btn-next-soc4-stage4"
                type="button"
                onClick={handleNext}
                className="pit-btn px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-lg shadow-[0_4px_0_#065f46] flex items-center gap-2 cursor-pointer"
              >
                <span>
                  {stepIdx < round.tasks.length - 1 ? '前往下一區展覽展板' : '領取文化禮儀章與規律'}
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
              ruleHeading="歲時策展人的一句話規律"
              successTag="過關成功・完成文化特展！"
              onBackToHub={onBackToHub}
              onReplayNewRound={handleReplayNewRound}
              onNextStage={onNextStage}
            />
          )}
        </>
      }
    >
      <div
        data-testid="soc4-stage4-board"
        data-focus={task.focus}
        className="w-full max-w-5xl xl:max-w-6xl bg-white rounded-3xl border-2 border-amber-300 p-3.5 shadow-sm space-y-2.5"
      >
        {/* 上方：繪本主題展圖＋雙欄古今演變／觀禮禮儀對照展板 */}
        <div className="flex flex-col lg:flex-row items-stretch gap-3">
          <StorybookFrame
            testId="soc4-s4-scene-art"
            assetKey={isEtiquette ? 'u4IndigenousMap' : 'u4MulticulturalFestivals'}
            alt={
              isEtiquette
                ? '台灣原住民族歲時祭儀分布與部落文化水彩繪本地圖'
                : '台灣新住民、原住民族與長輩孩童歡聚共融的多元文化節日水彩繪本插畫'
            }
            caption={isEtiquette ? '尊重原住民族部落祭儀文化' : '多元共融・溫暖永續的家鄉節日'}
            className="hidden lg:block w-[224px] xl:w-[276px] aspect-video self-center rounded-2xl border-2 border-amber-300 shadow-xs shrink-0"
          />

          <div
            data-testid="soc4-s4-compare-panel"
            className="flex-1 min-w-0 grid grid-cols-1 md:grid-cols-2 gap-2.5"
          >
            <div className="rounded-2xl border-2 border-amber-300 bg-amber-50/85 p-3 space-y-1.5">
              <span className="inline-flex items-center gap-1.5 text-xs font-black bg-amber-800 text-white px-2.5 py-0.5 rounded-full">
                <History className="w-3.5 h-3.5" />
                <span>{task.comparison.earlyLabel}</span>
              </span>
              <ul className="space-y-1 text-xs lg:text-sm font-bold text-slate-800">
                {task.comparison.earlyPoints.map((pt) => (
                  <li key={pt} className="flex items-start gap-1.5">
                    <span className="text-amber-800 font-black">•</span>
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border-2 border-emerald-300 bg-emerald-50/85 p-3 space-y-1.5">
              <span className="inline-flex items-center gap-1.5 text-xs font-black bg-emerald-700 text-white px-2.5 py-0.5 rounded-full">
                <HeartHandshake className="w-3.5 h-3.5" />
                <span>{task.comparison.modernLabel}</span>
              </span>
              <ul className="space-y-1 text-xs lg:text-sm font-bold text-slate-800">
                {task.comparison.modernPoints.map((pt) => (
                  <li key={pt} className="flex items-start gap-1.5">
                    <span className="text-emerald-700 font-black">•</span>
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* 下方三選一策展說明 */}
        <div className="grid grid-cols-1 gap-2">
          {task.options.map((opt, idx) => {
            const active = selectedId === opt.id;
            return (
              <button
                key={opt.id}
                data-testid={`soc4-s4-opt-${idx}`}
                data-correct={opt.isCorrect ? 'true' : 'false'}
                type="button"
                disabled={solved}
                onClick={() => {
                  setSelectedId(opt.id);
                  setFeedback(null);
                  setFeedbackTone('info');
                }}
                className={`pit-btn w-full text-left px-4 py-2.5 rounded-2xl border-2 font-black text-sm lg:text-base cursor-pointer ${
                  active
                    ? solved
                      ? 'bg-emerald-600 text-white border-emerald-800'
                      : isEtiquette
                        ? 'bg-teal-700 text-white border-teal-950 shadow-[0_3px_0_#134e4a]'
                        : 'bg-amber-700 text-white border-amber-950 shadow-[0_3px_0_#451a03]'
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
