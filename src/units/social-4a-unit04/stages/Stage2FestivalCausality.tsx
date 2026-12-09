import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, Search, Sparkles } from 'lucide-react';
import { MissionCard } from '../../../components/MissionCard';
import { RuleBanner } from '../../../components/RuleBanner';
import { StageLayout } from '../../../components/StageLayout';
import { useProgress } from '../../../storage/ProgressContext';
import type { StageProps } from '../../math-4a-unit09/stages/Stage1TankFiller';
import { StorybookFrame } from '../../social-shared/StorybookFrame';
import { SOCIAL_UNIT04_STAGES } from '../data/stages';
import {
  generateSocialU4Stage2Round,
  type SocialU4Stage2Round,
} from '../utils/socialUnit04Generator';

/**
 * 關卡 2【原漢節慶因果推理館】（4-2 季節與環境推導傳統節慶）：
 * 每輪 3 題，強制同時涵蓋漢人傳統節慶與原住民族歲時祭儀。
 * 預設不給提示，答錯才高亮「環境關鍵詞」引導思考因果與生態智慧。
 */
export const Stage2FestivalCausality: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng = Math.random,
}) => {
  const stageMeta = SOCIAL_UNIT04_STAGES[1];
  const { markStageEnter, markMistake, markComplete } = useProgress();

  const [round, setRound] = useState<SocialU4Stage2Round>(() => generateSocialU4Stage2Round(rng));
  const [stepIdx, setStepIdx] = useState(0);
  const [showMission, setShowMission] = useState(true);
  const [showRule, setShowRule] = useState(false);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showKeywords, setShowKeywords] = useState(false);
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
    setShowKeywords(false);
    setSolved(false);
    setFeedback(null);
    setFeedbackTone('info');
  };

  const handleSubmit = () => {
    if (solved) return;
    if (!selectedId) {
      setFeedback('請先點選對應的節慶與生活智慧，再按下「送出因果推理」喔！');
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
      setShowKeywords(true);
      markMistake(unit.id, stageMeta.id, `soc4_s2_${task.festivalId}`);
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
    const fresh = generateSocialU4Stage2Round(rng, round.signature);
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
      compactPrompt="閱讀季節氣候與自然環境線索，推理對應的原漢傳統節慶與生態智慧！"
      feedbackMessage={feedback}
      feedbackTone={feedbackTone}
      onBackToHub={onBackToHub}
      onReopenMission={() => setShowMission(true)}
      bottomControls={
        <div className="w-full flex items-center justify-between gap-3 flex-wrap">
          <div className="text-sm font-bold text-slate-600">
            {solved
              ? '因果推理滿分！前往下一份歲時節慶檔案。'
              : selectedId
                ? '已選好對應節慶，按右側按鈕驗證！'
                : '從自然季節、洋流或農耕收成線索出發思考'}
          </div>

          <div className="flex items-center gap-3">
            {!solved ? (
              <button
                id="btn-submit-soc4-stage2"
                type="button"
                onClick={handleSubmit}
                className="pit-btn px-6 py-3 rounded-2xl bg-teal-700 hover:bg-teal-600 text-white font-black text-lg shadow-[0_4px_0_#115e59] flex items-center gap-2 cursor-pointer"
              >
                <Check className="w-5 h-5" />
                <span>送出因果推理</span>
              </button>
            ) : (
              <button
                id="btn-next-soc4-stage2"
                type="button"
                onClick={handleNext}
                className="pit-btn px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-lg shadow-[0_4px_0_#065f46] flex items-center gap-2 cursor-pointer"
              >
                <span>
                  {stepIdx < round.tasks.length - 1 ? '前往下一份節慶檔案' : '領取歲時節慶章與規律'}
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
              ruleHeading="歲時探秘師的一句話規律"
              successTag="過關成功・讀懂自然與節慶！"
              onBackToHub={onBackToHub}
              onReplayNewRound={handleReplayNewRound}
              onNextStage={onNextStage}
            />
          )}
        </>
      }
    >
      <div
        data-testid="soc4-stage2-board"
        data-group={task.group}
        data-festival={task.festivalId}
        className="w-full max-w-5xl bg-white rounded-3xl border-2 border-teal-300 p-4 shadow-sm space-y-3"
      >
        {/* 上方：復用圖鑑全景水彩繪本（依既顯露的族群題組呈現完整地圖或季節輪，絕不破梗） */}
        <div className="bg-teal-50/85 border-2 border-teal-200 rounded-2xl p-3 flex flex-col sm:flex-row items-center gap-4">
          {(() => {
            const seasonCaptions = {
              spring_bloom: '冬盡春來・氣溫回暖草木新芽',
              summer_sea: '春夏黑潮・海洋洄游生態',
              summer_harvest: '盛夏陽光・作物成熟與保健',
              autumn_moon: '秋夜月圓・收成感恩團圓時節',
              mountain_ritual: '中央山林・部落祖靈與傳承',
            } as const;
            const isIndigenous = task.group === 'indigenous';
            return (
              <StorybookFrame
                testId="soc4-s2-scene-art"
                assetKey={isIndigenous ? 'u4IndigenousMap' : 'u4SeasonalWheel'}
                alt={
                  isIndigenous
                    ? '直立朝正北的台灣原住民族歲時祭儀水彩繪本地圖'
                    : '家鄉春夏秋冬四季節慶時鐘輪水彩繪本插畫'
                }
                caption={seasonCaptions[task.seasonScene]}
                className="w-[228px] xl:w-[288px] aspect-video rounded-2xl border-2 border-teal-300 shadow-xs shrink-0"
              />
            );
          })()}

          <div className="flex-1 space-y-1.5 min-w-0">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span
                className={`inline-flex items-center gap-1 text-xs font-black text-white px-2.5 py-0.5 rounded-full ${
                  task.group === 'indigenous' ? 'bg-teal-700' : 'bg-rose-800'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{task.groupBadge}</span>
              </span>
              <span className="text-xs lg:text-sm font-black text-slate-800">{task.title}</span>
            </div>

            <p className="text-sm lg:text-base font-black text-slate-900 leading-snug">
              {task.story}
            </p>

            {/* 預設隱藏；答錯後才高亮環境關鍵詞 */}
            {showKeywords && (
              <div
                data-testid="soc4-s2-env-keywords"
                className="bg-amber-100 border-2 border-amber-500 rounded-xl px-3 py-1.5 space-y-1"
              >
                <div className="flex items-center gap-1.5 flex-wrap">
                  <Search className="w-3.5 h-3.5 text-amber-900 shrink-0" />
                  {task.envKeywords.map((kw) => (
                    <span
                      key={kw}
                      className="text-xs font-black bg-amber-300 text-amber-950 px-2 py-0.5 rounded-md"
                    >
                      {kw}
                    </span>
                  ))}
                </div>
                <div className="text-xs font-bold text-amber-950">{task.envClue}</div>
              </div>
            )}
          </div>
        </div>

        {/* 下方：三選一選項 */}
        <div className="grid grid-cols-1 gap-2.5">
          {task.options.map((opt, idx) => {
            const active = selectedId === opt.id;
            return (
              <button
                key={opt.id}
                data-testid={`soc4-s2-opt-${idx}`}
                data-correct={opt.isCorrect ? 'true' : 'false'}
                type="button"
                disabled={solved}
                onClick={() => {
                  setSelectedId(opt.id);
                  setFeedback(null);
                  setFeedbackTone('info');
                }}
                className={`pit-btn w-full text-left px-4 py-3 rounded-2xl border-2 font-black text-sm lg:text-base cursor-pointer ${
                  active
                    ? solved
                      ? 'bg-emerald-600 text-white border-emerald-800'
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
    </StageLayout>
  );
};
