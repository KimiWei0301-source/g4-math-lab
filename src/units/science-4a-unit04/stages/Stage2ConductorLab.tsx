import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, Zap } from 'lucide-react';
import { MissionCard } from '../../../components/MissionCard';
import { RuleBanner } from '../../../components/RuleBanner';
import { StageLayout } from '../../../components/StageLayout';
import { useProgress } from '../../../storage/ProgressContext';
import type { StageProps } from '../../math-4a-unit09/stages/Stage1TankFiller';
import { ConductorTesterSvg, MaterialItemSvg } from '../components/CircuitVisuals';
import { SCIENCE_UNIT04_STAGES } from '../data/stages';
import {
  generateScienceUnit04Stage2Round,
  type ScienceUnit04Stage2Round,
} from '../utils/scienceUnit04Generator';

/**
 * 關卡 2【材質導電測試台】（4-2 導體與不良導體）：
 * 每輪隨機抽 4 樣不重複生活物品（含高機率鉛筆芯）。
 * 孩子須「先預測分類」，再按「夾上通電驗證！」看真實燈泡亮滅，答錯高亮相對實驗結果讓孩子修正。
 */
export const Stage2ConductorLab: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng = Math.random,
}) => {
  const stageMeta = SCIENCE_UNIT04_STAGES[1];
  const { markStageEnter, markMistake, markComplete } = useProgress();

  const [round, setRound] = useState<ScienceUnit04Stage2Round>(() =>
    generateScienceUnit04Stage2Round(rng)
  );
  const [showMission, setShowMission] = useState(true);
  const [showRule, setShowRule] = useState(false);

  const [predictions, setPredictions] = useState<Record<string, boolean>>({});
  const [tested, setTested] = useState(false);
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

  const handlePredict = (itemId: string, isConductor: boolean) => {
    if (solved) return;
    setPredictions((prev) => ({ ...prev, [itemId]: isConductor }));
    setWrongIds((prev) => prev.filter((id) => id !== itemId));
    setFeedback(null);
    setFeedbackTone('info');
  };

  const handleVerify = () => {
    if (solved) return;
    const missing = round.items.filter((item) => predictions[item.id] === undefined);
    if (missing.length > 0) {
      setFeedback(`還有 ${missing.length} 樣物品還沒預測喔！先幫全部 4 樣選好「導體」或「不良導體」，再夾上通電驗證！`);
      setFeedbackTone('hint');
      return;
    }

    setTested(true);
    const mismatched = round.items
      .filter((item) => predictions[item.id] !== item.isConductor)
      .map((item) => item.id);

    if (mismatched.length === 0) {
      setWrongIds([]);
      setSolved(true);
      setFeedback('實驗驗證全部命中！你已經精準掌握導體（含神奇的鉛筆芯）與不良導體的差別！');
      setFeedbackTone('success');
    } else {
      setWrongIds(mismatched);
      markMistake(unit.id, stageMeta.id, 'conductor_prediction_mismatch');
      setFeedback(
        '上方電路台已經夾上通電囉！快對照亮燈與沒亮的實測結果，把橘色框框的物品修正為正確分類再確認！'
      );
      setFeedbackTone('hint');
    }
  };

  const handleComplete = () => {
    markComplete(unit.id, stageMeta.id);
    setShowRule(true);
  };

  const handleReplayNewRound = () => {
    const fresh = generateScienceUnit04Stage2Round(rng, round.signature);
    setRound(fresh);
    setPredictions({});
    setTested(false);
    setWrongIds([]);
    setSolved(false);
    setFeedback(null);
    setFeedbackTone('info');
    setShowRule(false);
    setShowMission(true);
    markStageEnter(unit.id, stageMeta.id);
  };

  return (
    <StageLayout
      unit={unit}
      stageNumber={stageMeta.stageNumber}
      stageTitle={stageMeta.title}
      stepIndex={0}
      totalSteps={1}
      compactPrompt="先幫這 4 樣生活物品預測「會亮（導體）」或「不會亮（不良導體）」，再按「夾上通電驗證！」看實驗結果！"
      feedbackMessage={feedback}
      feedbackTone={feedbackTone}
      onBackToHub={onBackToHub}
      onReopenMission={() => setShowMission(true)}
      bottomControls={
        <div className="w-full flex items-center justify-between gap-3 flex-wrap">
          <div className="text-sm font-bold text-slate-600">
            已完成預測：{Object.keys(predictions).length} ∕ {round.items.length} 樣物品
            {tested ? '（上方已顯示實測亮滅）' : '（按下驗證才會夾上通電）'}
          </div>

          <div className="flex items-center gap-3">
            {!solved ? (
              <button
                id="btn-submit-sci4-stage2"
                type="button"
                onClick={handleVerify}
                className="pit-btn px-7 py-3 rounded-2xl bg-sky-600 hover:bg-sky-500 text-white font-black text-lg shadow-[0_4px_0_#075985] flex items-center gap-2 cursor-pointer"
              >
                {tested ? <Check className="w-5 h-5" /> : <Zap className="w-5 h-5" />}
                <span>{tested ? '依實驗結果重新確認' : '夾上通電驗證！'}</span>
              </button>
            ) : (
              <button
                id="btn-next-sci4-stage2"
                type="button"
                onClick={handleComplete}
                className="pit-btn px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-lg shadow-[0_4px_0_#065f46] flex items-center gap-2 cursor-pointer"
              >
                <span>領取導體認證章與規律</span>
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
              stepCurrent={1}
              stepTotal={1}
              title="任務：先預測再夾上通電實驗！"
              onStart={() => setShowMission(false)}
            >
              <p>
                實驗桌上擺了 4 樣生活用品，請你像真正的科學家一樣，先預測每一樣夾進電路裡會不會讓燈泡發亮！
              </p>
              <p className="text-base text-slate-600 font-bold">
                全部預測完再按下「夾上通電驗證！」，就能親眼看見實測亮燈結果！
              </p>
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
        data-testid="sci4-stage2-board"
        data-tested={tested ? 'true' : 'false'}
        className="w-full max-w-5xl bg-white rounded-3xl border-2 border-slate-300 p-3.5 shadow-sm flex flex-col items-center gap-2.5"
      >
        <ConductorTesterSvg items={round.items} tested={tested} />

        <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {round.items.map((item) => {
            const pred = predictions[item.id];
            const isWrong = wrongIds.includes(item.id);
            return (
              <div
                key={item.id}
                data-testid={`sci4-s2-card-${item.id}`}
                data-conductor={item.isConductor ? 'true' : 'false'}
                className={`rounded-2xl border-2 px-3.5 py-2.5 flex flex-col justify-between gap-2 ${
                  isWrong
                    ? 'bg-amber-50 border-amber-500'
                    : solved
                      ? 'bg-emerald-50/60 border-emerald-300'
                      : 'bg-slate-50 border-slate-200'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-base font-black text-slate-900 flex items-center gap-2">
                      <MaterialItemSvg materialId={item.id} className="w-12 h-7 shrink-0" />
                      {item.name}
                    </span>
                    <span className="text-xs font-bold text-slate-500">{item.hintDesc}</span>
                  </div>
                  {(isWrong || solved) && (
                    <p className="text-xs font-extrabold text-blue-950 bg-white border border-blue-200 rounded-xl px-2.5 py-1 mt-1">
                      實測：{item.explain}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    data-testid={`sci4-s2-pick-${item.id}-true`}
                    type="button"
                    disabled={solved}
                    onClick={() => handlePredict(item.id, true)}
                    className={`pit-btn px-3 py-2 rounded-xl border-2 text-sm font-black cursor-pointer ${
                      pred === true
                        ? 'bg-amber-400 text-slate-950 border-amber-700'
                        : 'bg-white text-slate-800 border-slate-300 hover:bg-amber-50'
                    }`}
                  >
                    會亮（導體）
                  </button>
                  <button
                    data-testid={`sci4-s2-pick-${item.id}-false`}
                    type="button"
                    disabled={solved}
                    onClick={() => handlePredict(item.id, false)}
                    className={`pit-btn px-3 py-2 rounded-xl border-2 text-sm font-black cursor-pointer ${
                      pred === false
                        ? 'bg-slate-900 text-sky-300 border-slate-950'
                        : 'bg-white text-slate-800 border-slate-300 hover:bg-slate-100'
                    }`}
                  >
                    不會亮（不良導體）
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </StageLayout>
  );
};
