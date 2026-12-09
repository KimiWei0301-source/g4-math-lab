import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, Leaf } from 'lucide-react';
import { MissionCard } from '../../../components/MissionCard';
import { RuleBanner } from '../../../components/RuleBanner';
import { StageLayout } from '../../../components/StageLayout';
import { useProgress } from '../../../storage/ProgressContext';
import type { StageProps } from '../../math-4a-unit09/stages/Stage1TankFiller';
import { StorybookFrame, type StorybookTone } from '../../social-shared/StorybookFrame';
import { CommunityAirHarmonyMeterSvg } from '../components/HeritageVisuals';
import { SOCIAL_UNIT03_STAGES } from '../data/stages';
import {
  generateSocialStage2Round,
  type SocialStage2Round,
} from '../utils/socialUnit03Generator';

const CATEGORY_LABELS = {
  eco_worship: '環保祭拜革新',
  multi_respect: '多元信仰尊重',
  sustainable_balance: '誠心與永續並行',
} as const;

/**
 * 關卡 2【環保與多元信仰顧問】（3-1 現代轉變與彼此尊重）：
 * 每輪 3 題，選擇方案並按下「送出顧問方案」後，由右側「社區空氣與和諧度雙儀表」即時呈現後果。
 */
export const Stage2EcoRespectAdvisor: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng = Math.random,
}) => {
  const stageMeta = SOCIAL_UNIT03_STAGES[1];
  const { markStageEnter, markMistake, markComplete } = useProgress();

  const [round, setRound] = useState<SocialStage2Round>(() => generateSocialStage2Round(rng));
  const [stepIdx, setStepIdx] = useState(0);
  const [showMission, setShowMission] = useState(true);
  const [showRule, setShowRule] = useState(false);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [airScore, setAirScore] = useState<number | null>(null);
  const [harmonyScore, setHarmonyScore] = useState<number | null>(null);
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
    setAirScore(null);
    setHarmonyScore(null);
    setSolved(false);
    setFeedback(null);
    setFeedbackTone('info');
  };

  const handleSubmit = () => {
    if (solved) return;
    if (!selectedId) {
      setFeedback('請先點選一個你建議的社區方案，再按「送出顧問方案」看社區變化！');
      setFeedbackTone('hint');
      return;
    }

    const opt = task.options.find((o) => o.id === selectedId);
    if (!opt) return;

    setAirScore(opt.airScore);
    setHarmonyScore(opt.harmonyScore);

    if (opt.isBest) {
      setSolved(true);
      setFeedback(opt.outcomeText);
      setFeedbackTone('success');
    } else {
      markMistake(unit.id, stageMeta.id, `soc3_s2_${task.category}`);
      setFeedback(opt.outcomeText);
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
    const fresh = generateSocialStage2Round(rng, round.signature);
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
      compactPrompt="選出能兼顧環境永續與彼此尊重的做法，送出後觀察社區儀表的變化！"
      feedbackMessage={feedback}
      feedbackTone={feedbackTone}
      onBackToHub={onBackToHub}
      onReopenMission={() => setShowMission(true)}
      bottomControls={
        <div className="w-full flex items-center justify-between gap-3 flex-wrap">
          <div className="text-sm font-bold text-slate-600">
            {solved
              ? '社區空氣清淨又和諧！準備處理下一個顧問提案。'
              : selectedId
                ? '已選好顧問提案，按右側送出並觀察社區空氣與和諧度儀表！'
                : '點選最能兼顧傳統誠心、環保與多元尊重的做法'}
          </div>

          <div className="flex items-center gap-3">
            {!solved ? (
              <button
                id="btn-submit-soc3-stage2"
                type="button"
                onClick={handleSubmit}
                className="pit-btn px-6 py-3 rounded-2xl bg-teal-700 hover:bg-teal-600 text-white font-black text-lg shadow-[0_4px_0_#115e59] flex items-center gap-2 cursor-pointer"
              >
                <Check className="w-5 h-5" />
                <span>送出顧問方案</span>
              </button>
            ) : (
              <button
                id="btn-next-soc3-stage2"
                type="button"
                onClick={handleNext}
                className="pit-btn px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-lg shadow-[0_4px_0_#065f46] flex items-center gap-2 cursor-pointer"
              >
                <span>
                  {stepIdx < round.tasks.length - 1 ? '前往下一件顧問提案' : '領取永續共融章與規律'}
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
              ruleHeading="永續多元顧問的一句話規律"
              successTag="過關成功・守護家鄉和諧！"
              onBackToHub={onBackToHub}
              onReplayNewRound={handleReplayNewRound}
              onNextStage={onNextStage}
            />
          )}
        </>
      }
    >
      <div
        data-testid="soc3-stage2-board"
        data-category={task.category}
        data-air-score={airScore === null ? '' : String(airScore)}
        data-harmony-score={harmonyScore === null ? '' : String(harmonyScore)}
        className="w-full max-w-5xl bg-white rounded-3xl border-2 border-teal-300 p-4 shadow-sm grid grid-cols-1 md:grid-cols-[1fr_262px] gap-4 items-center"
      >
        {/* 左側：情境題與三選一顧問方案 */}
        <div className="space-y-2.5 min-w-0">
          <div className="bg-teal-50/80 border-2 border-teal-200 rounded-2xl px-3.5 py-2.5 space-y-1">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1.5 text-xs font-black bg-teal-700 text-white px-2.5 py-0.5 rounded-full">
                <Leaf className="w-3.5 h-3.5" />
                <span>{CATEGORY_LABELS[task.category]}</span>
              </span>
              <span className="text-sm font-black text-teal-950">{task.title}</span>
            </div>
            <p className="text-sm lg:text-base font-black text-slate-900 leading-snug">
              {task.story}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-2">
            {task.options.map((opt, idx) => {
              const active = selectedId === opt.id;
              return (
                <button
                  key={opt.id}
                  data-testid={`soc3-s2-opt-${idx}`}
                  data-best={opt.isBest ? 'true' : 'false'}
                  type="button"
                  disabled={solved}
                  onClick={() => {
                    setSelectedId(opt.id);
                    setAirScore(null);
                    setHarmonyScore(null);
                    setFeedback(null);
                    setFeedbackTone('info');
                  }}
                  className={`pit-btn w-full text-left px-4 py-2.5 rounded-2xl border-2 font-black text-sm lg:text-base cursor-pointer transition-colors ${
                    active
                      ? solved
                        ? 'bg-emerald-600 text-white border-emerald-800 shadow-[0_3px_0_#065f46]'
                        : 'bg-teal-700 text-white border-teal-900 shadow-[0_3px_0_#115e59]'
                      : 'bg-slate-50 text-slate-900 border-slate-300 hover:bg-teal-50'
                  }`}
                >
                  {opt.text}
                </button>
              );
            })}
          </div>
        </div>

        {/* 右側：廟口環保敬神繪本情境（送出前中性待機）＋雙儀表 */}
        <div className="flex flex-col items-center gap-1.5 shrink-0">
          {(() => {
            const ready = airScore !== null && harmonyScore !== null;
            const tone: StorybookTone = !ready
              ? 'neutral'
              : airScore >= 75 && harmonyScore >= 75
                ? 'bright'
                : 'muted';
            return (
              <StorybookFrame
                testId="soc3-s2-scene-art"
                assetKey="u3FaithTemple"
                alt="廟口雙手合十、以鮮花白米敬神與鄰里交流的環保社區水彩插畫"
                tone={tone}
                caption={
                  !ready
                    ? '社區實景：等待顧問決策'
                    : tone === 'bright'
                      ? '暖陽清新・誠心與永續並行'
                      : '空氣或和諧受影響・再調整方案'
                }
                className="w-[244px] aspect-video rounded-2xl border-2 border-teal-300 shadow-xs"
              />
            );
          })()}
          <CommunityAirHarmonyMeterSvg
            airScore={airScore}
            harmonyScore={harmonyScore}
            className="w-full max-w-[244px] h-[168px] xl:h-[188px]"
          />
          <div className="text-[11px] font-extrabold text-slate-600 text-center">
            {airScore === null
              ? '點選方案並送出，即時查看社區變化！'
              : '雙指標皆達 75 分以上才算兼顧永續與尊重喔！'}
          </div>
        </div>
      </div>
    </StageLayout>
  );
};
