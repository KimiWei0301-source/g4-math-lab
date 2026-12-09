import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, Recycle } from 'lucide-react';
import { MissionCard } from '../../../components/MissionCard';
import { RuleBanner } from '../../../components/RuleBanner';
import { StageLayout } from '../../../components/StageLayout';
import { useProgress } from '../../../storage/ProgressContext';
import type { StageProps } from '../../math-4a-unit09/stages/Stage1TankFiller';
import { RecycleItemSvg, SafetyInspectionMeterSvg } from '../components/CircuitVisuals';
import { SCIENCE_UNIT04_STAGES } from '../data/stages';
import {
  generateScienceUnit04Stage4Round,
  type RecycleBinType,
  type ScienceUnit04Stage4Round,
} from '../utils/scienceUnit04Generator';

/**
 * 關卡 4【用電安全與電池回收站】（4-3 電池回收與用電安全守則）：
 * 每輪 3 題：1 題廢電池分類回收（乾電池／充電電池／鈕扣電池 vs 其他垃圾）＋ 2 題球場休息室／居家用電安全巡檢。
 */
export const Stage4SafetyRecycle: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng = Math.random,
}) => {
  const stageMeta = SCIENCE_UNIT04_STAGES[3];
  const { markStageEnter, markMistake, markComplete } = useProgress();

  const [round, setRound] = useState<ScienceUnit04Stage4Round>(() =>
    generateScienceUnit04Stage4Round(rng)
  );
  const [stepIdx, setStepIdx] = useState(0);
  const [showMission, setShowMission] = useState(true);
  const [showRule, setShowRule] = useState(false);

  const [binChoices, setBinChoices] = useState<Record<string, RecycleBinType>>({});
  const [wrongIds, setWrongIds] = useState<string[]>([]);

  const [selectedSafetyId, setSelectedSafetyId] = useState<string | null>(null);
  const [safetyScore, setSafetyScore] = useState<number | null>(null);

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
    setBinChoices({});
    setWrongIds([]);
    setSelectedSafetyId(null);
    setSafetyScore(null);
    setSolved(false);
    setFeedback(null);
    setFeedbackTone('info');
  };

  const handleAssignBin = (itemId: string, bin: RecycleBinType) => {
    if (solved) return;
    setBinChoices((prev) => ({ ...prev, [itemId]: bin }));
    setWrongIds((prev) => prev.filter((id) => id !== itemId));
    setFeedback(null);
    setFeedbackTone('info');
  };

  const handleSubmit = () => {
    if (solved) return;

    if (task.kind === 'battery_recycle') {
      const missing = task.items.filter((i) => !binChoices[i.id]);
      if (missing.length > 0) {
        setFeedback(`還有 ${missing.length} 樣物品還沒分類，請全部選好回收箱再送出！`);
        setFeedbackTone('hint');
        return;
      }

      const bad = task.items.filter((i) => binChoices[i.id] !== i.bin).map((i) => i.id);
      if (bad.length === 0) {
        setWrongIds([]);
        setSolved(true);
        setFeedback('分類滿分！各種廢乾電池、充電電池和鈕扣電池都妥善送進廢電池回收箱囉！');
        setFeedbackTone('success');
      } else {
        setWrongIds(bad);
        markMistake(unit.id, stageMeta.id, 'battery_recycle_wrong');
        setFeedback(
          '有標橘色框框的物品放錯箱子了！記住：不論大小，只要是廢電池都含重金屬，必須投入「廢電池專用回收箱」喔！'
        );
        setFeedbackTone('hint');
      }
      return;
    }

    if (!selectedSafetyId) {
      setFeedback('請先選擇你認為最安全的處理方式，再按「送出安全巡檢」！');
      setFeedbackTone('hint');
      return;
    }

    const opt = task.options.find((o) => o.id === selectedSafetyId);
    if (!opt) return;
    setSafetyScore(opt.safetyScore);

    if (opt.isSafe) {
      setSolved(true);
      setFeedback(opt.feedback);
      setFeedbackTone('success');
    } else {
      markMistake(unit.id, stageMeta.id, `safety_${task.id}`);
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
    const fresh = generateScienceUnit04Stage4Round(rng, round.signature);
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
            {task.kind === 'battery_recycle'
              ? `已完成分類：${Object.keys(binChoices).length} ∕ ${task.items.length} 樣`
              : selectedSafetyId
                ? '已選好安全守則，按右側驗證巡檢結果！'
                : '請選擇最安全正確的用電行為'}
          </div>

          <div className="flex items-center gap-3">
            {!solved ? (
              <button
                id="btn-submit-sci4-stage4"
                type="button"
                onClick={handleSubmit}
                className="pit-btn px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-lg shadow-[0_4px_0_#065f46] flex items-center gap-2 cursor-pointer"
              >
                <Check className="w-5 h-5" />
                <span>{task.kind === 'battery_recycle' ? '確認回收分類' : '送出安全巡檢'}</span>
              </button>
            ) : (
              <button
                id="btn-next-sci4-stage4"
                type="button"
                onClick={handleNext}
                className="pit-btn px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-lg shadow-[0_4px_0_#065f46] flex items-center gap-2 cursor-pointer"
              >
                <span>
                  {stepIdx < round.tasks.length - 1 ? '前往下一處安全巡檢' : '領取安全回收章與規律'}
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
              ruleHeading="首席電機師的一句話規律"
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
        data-testid="sci4-stage4-board"
        data-kind={task.kind}
        className="w-full max-w-5xl bg-white rounded-3xl border-2 border-slate-300 p-4 shadow-sm"
      >
        {task.kind === 'battery_recycle' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {task.items.map((item) => {
              const picked = binChoices[item.id];
              const isWrong = wrongIds.includes(item.id);
              return (
                <div
                  key={item.id}
                  data-testid={`sci4-s4-card-${item.id}`}
                  data-bin={item.bin}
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
                      <h3 className="text-base lg:text-lg font-black text-slate-900 flex items-center gap-2">
                        <RecycleItemSvg itemId={item.id} className="w-11 h-9 shrink-0" />
                        {item.name}
                      </h3>
                      {isWrong && (
                        <span className="text-xs font-black bg-amber-200 text-amber-950 px-2 py-0.5 rounded-full">
                          放錯箱囉
                        </span>
                      )}
                    </div>
                    <p className="text-sm font-bold text-slate-600 mt-0.5">{item.clue}</p>
                    {(isWrong || solved) && (
                      <p className="text-xs font-extrabold text-emerald-950 bg-white border border-emerald-200 rounded-xl px-2.5 py-1 mt-1.5">
                        {item.explain}
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      data-testid={`sci4-s4-pick-${item.id}-battery_bin`}
                      type="button"
                      disabled={solved}
                      onClick={() => handleAssignBin(item.id, 'battery_bin')}
                      className={`pit-btn px-2.5 py-2 rounded-xl border-2 text-xs lg:text-sm font-black cursor-pointer flex items-center justify-center gap-1 ${
                        picked === 'battery_bin'
                          ? 'bg-emerald-600 text-white border-emerald-800'
                          : 'bg-white text-slate-800 border-slate-300 hover:bg-emerald-50'
                      }`}
                    >
                      <Recycle className="w-4 h-4 shrink-0" />
                      <span>廢電池專用箱</span>
                    </button>

                    <button
                      data-testid={`sci4-s4-pick-${item.id}-general_recycle`}
                      type="button"
                      disabled={solved}
                      onClick={() => handleAssignBin(item.id, 'general_recycle')}
                      className={`pit-btn px-2.5 py-2 rounded-xl border-2 text-xs lg:text-sm font-black cursor-pointer ${
                        picked === 'general_recycle'
                          ? 'bg-slate-900 text-amber-300 border-slate-950'
                          : 'bg-white text-slate-800 border-slate-300 hover:bg-slate-100'
                      }`}
                    >
                      其他資源／一般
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
                const active = selectedSafetyId === opt.id;
                return (
                  <button
                    key={opt.id}
                    data-testid={`sci4-s4-safe-${opt.id}`}
                    data-safe={opt.isSafe ? 'true' : 'false'}
                    type="button"
                    disabled={solved}
                    onClick={() => {
                      setSelectedSafetyId(opt.id);
                      setSafetyScore(null);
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
              <SafetyInspectionMeterSvg safetyScore={safetyScore} scenarioId={task.id} />
              <span className="text-xs font-extrabold text-slate-600">
                送出巡檢後確認安全燈號
              </span>
            </div>
          </div>
        )}
      </div>
    </StageLayout>
  );
};
