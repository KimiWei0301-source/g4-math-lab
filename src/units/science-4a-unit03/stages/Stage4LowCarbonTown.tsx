import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, Leaf } from 'lucide-react';
import { MissionCard } from '../../../components/MissionCard';
import { RuleBanner } from '../../../components/RuleBanner';
import { StageLayout } from '../../../components/StageLayout';
import { useProgress } from '../../../storage/ProgressContext';
import type { StageProps } from '../../math-4a-unit09/stages/Stage1TankFiller';
import { EnergySourceSvg, LowCarbonTownMeterSvg } from '../components/OpticsVisuals';
import { SCIENCE_UNIT03_STAGES } from '../data/stages';
import {
  generateScienceStage4Round,
  type EnergyCategory,
  type ScienceStage4Round,
} from '../utils/scienceUnit03Generator';

/**
 * 關卡 4【低碳小鎮能源調度】（3-3 再生 vs 非再生能源與節能減碳）：
 * 每輪 3 題：1 題將 4 種能源歸類為再生／非再生能源，以及 2 題生活節能減碳決策（送出後由碳排儀表呈現後果）。
 */
export const Stage4LowCarbonTown: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng = Math.random,
}) => {
  const stageMeta = SCIENCE_UNIT03_STAGES[3];
  const { markStageEnter, markMistake, markComplete } = useProgress();

  const [round, setRound] = useState<ScienceStage4Round>(() => generateScienceStage4Round(rng));
  const [stepIdx, setStepIdx] = useState(0);
  const [showMission, setShowMission] = useState(true);
  const [showRule, setShowRule] = useState(false);

  const [assignments, setAssignments] = useState<Record<string, EnergyCategory>>({});
  const [wrongCardIds, setWrongCardIds] = useState<string[]>([]);

  const [selectedDecisionId, setSelectedDecisionId] = useState<string | null>(null);
  const [meterScore, setMeterScore] = useState<number | null>(null);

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
    setAssignments({});
    setWrongCardIds([]);
    setSelectedDecisionId(null);
    setMeterScore(null);
    setSolved(false);
    setFeedback(null);
    setFeedbackTone('info');
  };

  const handleAssign = (itemId: string, cat: EnergyCategory) => {
    if (solved) return;
    setAssignments((prev) => ({ ...prev, [itemId]: cat }));
    setWrongCardIds((prev) => prev.filter((id) => id !== itemId));
    setFeedback(null);
    setFeedbackTone('info');
  };

  const handleSubmit = () => {
    if (solved) return;

    if (task.kind === 'energy_classify') {
      const unassigned = task.items.filter((item) => !assignments[item.id]);
      if (unassigned.length > 0) {
        setFeedback(`還有 ${unassigned.length} 張能源卡片尚未分類，請幫每張卡選好「再生」或「非再生」喔！`);
        setFeedbackTone('hint');
        return;
      }

      const wrongIds = task.items
        .filter((item) => assignments[item.id] !== item.category)
        .map((item) => item.id);

      if (wrongIds.length === 0) {
        setWrongCardIds([]);
        setSolved(true);
        setFeedback('全部分類正確！再生能源能自然循環補充，非再生能源用完短時間補不回來喔！');
        setFeedbackTone('success');
      } else {
        setWrongCardIds(wrongIds);
        markMistake(unit.id, stageMeta.id, 'energy_classify_wrong');
        setFeedback(
          '有標出橘色框框的能源分錯類了！想想看：這種能源用完後，大自然能每天自然補充回來嗎？'
        );
        setFeedbackTone('hint');
      }
      return;
    }

    // carbon_decision 題型
    if (!selectedDecisionId) {
      setFeedback('請先點選一個小鎮節能行動方案，再按「執行小鎮方案」看看碳排儀表變化！');
      setFeedbackTone('hint');
      return;
    }

    const chosen = task.options.find((o) => o.id === selectedDecisionId);
    if (!chosen) return;
    setMeterScore(chosen.meterScore);

    if (chosen.isBest) {
      setSolved(true);
      setFeedback(chosen.outcomeText);
      setFeedbackTone('success');
    } else {
      markMistake(unit.id, stageMeta.id, `carbon_decision_${task.id}`);
      setFeedback(chosen.outcomeText);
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
    const fresh = generateScienceStage4Round(rng, round.signature);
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
            {task.kind === 'energy_classify'
              ? `已完成分類：${Object.keys(assignments).length} ∕ ${task.items.length} 張`
              : selectedDecisionId
                ? '已選好小鎮行動方案，按右側檢驗碳排後果！'
                : '請從左側選擇最節能減碳的行動方案'}
          </div>

          <div className="flex items-center gap-3">
            {!solved ? (
              <button
                id="btn-submit-sci3-stage4"
                type="button"
                onClick={handleSubmit}
                className="pit-btn px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-lg shadow-[0_4px_0_#065f46] flex items-center gap-2 cursor-pointer"
              >
                <Check className="w-5 h-5" />
                <span>{task.kind === 'energy_classify' ? '送出能源分類' : '執行小鎮方案'}</span>
              </button>
            ) : (
              <button
                id="btn-next-sci3-stage4"
                type="button"
                onClick={handleNext}
                className="pit-btn px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-lg shadow-[0_4px_0_#065f46] flex items-center gap-2 cursor-pointer"
              >
                <span>
                  {stepIdx < round.tasks.length - 1 ? '處理下一個小鎮決策' : '領取低碳守護章與規律'}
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
              ruleHeading="首席科學家的一句話規律"
              successTag="過關成功・發現科學規律！"
              onBackToHub={onBackToHub}
              onReplayNewRound={handleReplayNewRound}
              onNextStage={onNextStage}
            />
          )}
        </>
      }
    >
      <div
        data-testid="sci3-stage4-board"
        data-kind={task.kind}
        className="w-full max-w-5xl bg-white rounded-3xl border-2 border-slate-300 p-4 shadow-sm"
      >
        {task.kind === 'energy_classify' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {task.items.map((item) => {
              const picked = assignments[item.id];
              const isWrong = wrongCardIds.includes(item.id);
              return (
                <div
                  key={item.id}
                  data-testid={`sci3-s4-card-${item.id}`}
                  data-category={item.category}
                  className={`rounded-2xl border-2 p-3.5 flex flex-col justify-between gap-2.5 ${
                    isWrong
                      ? 'bg-amber-50 border-amber-500'
                      : solved
                        ? 'bg-emerald-50/60 border-emerald-300'
                        : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
                        <EnergySourceSvg energyId={item.id} className="w-12 h-10 shrink-0" />
                        {item.name}
                      </h3>
                      {isWrong && (
                        <span className="text-xs font-black bg-amber-200 text-amber-950 px-2 py-0.5 rounded-full">
                          再想想看
                        </span>
                      )}
                    </div>
                    <p className="text-sm font-bold text-slate-600 mt-0.5">{item.clue}</p>
                    {(isWrong || solved) && (
                      <p className="text-xs font-extrabold text-teal-900 bg-white border border-teal-200 rounded-xl px-2.5 py-1 mt-1.5">
                        {item.explain}
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      data-testid={`sci3-s4-pick-${item.id}-renewable`}
                      type="button"
                      disabled={solved}
                      onClick={() => handleAssign(item.id, 'renewable')}
                      className={`pit-btn px-3 py-2 rounded-xl border-2 text-sm font-black cursor-pointer flex items-center justify-center gap-1 ${
                        picked === 'renewable'
                          ? 'bg-emerald-600 text-white border-emerald-800'
                          : 'bg-white text-slate-800 border-slate-300 hover:bg-emerald-50'
                      }`}
                    >
                      <Leaf className="w-4 h-4 shrink-0" />
                      <span>再生能源</span>
                    </button>

                    <button
                      data-testid={`sci3-s4-pick-${item.id}-non_renewable`}
                      type="button"
                      disabled={solved}
                      onClick={() => handleAssign(item.id, 'non_renewable')}
                      className={`pit-btn px-3 py-2 rounded-xl border-2 text-sm font-black cursor-pointer ${
                        picked === 'non_renewable'
                          ? 'bg-slate-900 text-amber-300 border-slate-950'
                          : 'bg-white text-slate-800 border-slate-300 hover:bg-slate-100'
                      }`}
                    >
                      非再生能源
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="flex flex-col md:flex-row items-center justify-between gap-5">
            <div className="flex-1 w-full space-y-2.5">
              {task.options.map((opt) => {
                const active = selectedDecisionId === opt.id;
                return (
                  <button
                    key={opt.id}
                    data-testid={`sci3-s4-dec-${opt.id}`}
                    data-best={opt.isBest ? 'true' : 'false'}
                    type="button"
                    disabled={solved}
                    onClick={() => {
                      setSelectedDecisionId(opt.id);
                      setMeterScore(null);
                      setFeedback(null);
                    }}
                    className={`pit-btn w-full text-left px-5 py-3 rounded-2xl border-2 font-bold text-base cursor-pointer ${
                      active
                        ? 'bg-emerald-600 text-white border-emerald-800 shadow-[0_3px_0_#065f46]'
                        : 'bg-slate-50 text-slate-900 border-slate-300 hover:bg-emerald-50'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            <div className="shrink-0 flex flex-col items-center gap-1.5">
              <LowCarbonTownMeterSvg meterScore={meterScore} />
              <span className="text-xs font-extrabold text-slate-600">
                送出決策後即時觀察小鎮碳排變化
              </span>
            </div>
          </div>
        )}
      </div>
    </StageLayout>
  );
};
