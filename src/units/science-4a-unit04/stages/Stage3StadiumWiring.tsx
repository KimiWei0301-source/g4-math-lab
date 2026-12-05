import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, RefreshCw, Unplug, Zap } from 'lucide-react';
import { MissionCard } from '../../../components/MissionCard';
import { RuleBanner } from '../../../components/RuleBanner';
import { StageLayout } from '../../../components/StageLayout';
import { useProgress } from '../../../storage/ProgressContext';
import {
  evaluateLedCircuit,
  evaluateSeriesParallelCircuit,
  type BatteryWiring,
  type BulbBrightness,
  type LedCircuitEval,
  type SideDir,
} from '../../../utils/circuitEngine';
import type { StageProps } from '../../math-4a-unit09/stages/Stage1TankFiller';
import { LedFlipBenchSvg, StadiumLightingSvg } from '../components/CircuitVisuals';
import { SCIENCE_UNIT04_STAGES } from '../data/stages';
import {
  generateScienceUnit04Stage3Round,
  type ScienceUnit04Stage3Round,
} from '../utils/scienceUnit04Generator';

const BATTERY_CHOICES: { id: BatteryWiring; label: string }[] = [
  { id: 'single', label: '單顆電池' },
  { id: 'two_series', label: '雙電池串聯（正接負）' },
  { id: 'two_parallel', label: '雙電池並聯（正接正）' },
];

/**
 * 關卡 3【棒球場串並聯照明台】（4-3 串並聯與 LED 極性）：
 * 每輪 3 題：
 * 1. 電池串並聯調出指定亮度（標準亮／超強亮）
 * 2. 燈泡並聯設計＋通電後親手點擊拆掉 1 顆燈泡見證另一顆照亮
 * 3. 點擊翻轉 LED 腳位讓長腳接正極、短腳接負極發亮
 */
export const Stage3StadiumWiring: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng = Math.random,
}) => {
  const stageMeta = SCIENCE_UNIT04_STAGES[2];
  const { markStageEnter, markMistake, markComplete } = useProgress();

  const [round, setRound] = useState<ScienceUnit04Stage3Round>(() =>
    generateScienceUnit04Stage3Round(rng)
  );
  const [stepIdx, setStepIdx] = useState(0);
  const [showMission, setShowMission] = useState(true);
  const [showRule, setShowRule] = useState(false);

  const t0 = round.tasks[0];
  const [batteryWiring, setBatteryWiring] = useState<BatteryWiring>(
    t0.kind === 'battery_brightness' ? t0.initialBattery : 'single'
  );
  const [bulbWiring, setBulbWiring] = useState<'two_series' | 'two_parallel'>('two_series');
  const [poweredBrightness, setPoweredBrightness] = useState<BulbBrightness[] | null>(null);
  const [awaitingRemoval, setAwaitingRemoval] = useState(false);
  const [removedIdx, setRemovedIdx] = useState<null | 0 | 1>(null);

  const [ledLongSide, setLedLongSide] = useState<SideDir>('left');
  const [ledEval, setLedEval] = useState<LedCircuitEval | null>(null);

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

  const resetForTask = (nextTask: ScienceUnit04Stage3Round['tasks'][number]) => {
    if (nextTask.kind === 'battery_brightness') {
      setBatteryWiring(nextTask.initialBattery);
    }
    if (nextTask.kind === 'bulb_parallel_remove') {
      setBulbWiring(nextTask.initialBulbWiring);
    }
    if (nextTask.kind === 'led_polarity') {
      setLedLongSide(nextTask.initialLedLongLegSide);
    }
    setPoweredBrightness(null);
    setAwaitingRemoval(false);
    setRemovedIdx(null);
    setLedEval(null);
    setSolved(false);
    setFeedback(null);
    setFeedbackTone('info');
  };

  const handleTestPower = () => {
    if (solved) return;

    if (task.kind === 'battery_brightness') {
      const res = evaluateSeriesParallelCircuit({ batteryWiring, bulbWiring: 'single' });
      setPoweredBrightness(res.bulbBrightness);

      if (res.bulbBrightness[0] === task.targetBrightness) {
        setSolved(true);
        setFeedback(
          task.targetBrightness === 'bright'
            ? '太亮眼了！兩顆電池串聯（正接負）把電力疊加，探照燈變成「超強亮」囉！'
            : '調校完成！單顆電池或雙電池並聯都會維持「標準亮」，剛剛好不刺眼！'
        );
        setFeedbackTone('success');
      } else {
        markMistake(unit.id, stageMeta.id, `battery_${task.targetBrightness}_wrong`);
        setFeedback(
          task.targetBrightness === 'bright'
            ? '現在還只是標準亮喔！想想看：兩顆電池「串聯」還是「並聯」才能讓燈泡變超強亮？'
            : '哇，兩顆電池串聯變得太刺眼了！換成單顆電池或雙電池並聯就能回到「標準亮」喔！'
        );
        setFeedbackTone('hint');
      }
      return;
    }

    if (task.kind === 'bulb_parallel_remove') {
      const res = evaluateSeriesParallelCircuit({
        batteryWiring: 'single',
        bulbWiring,
        removedBulbIndex: null,
      });
      setPoweredBrightness(res.bulbBrightness);
      setRemovedIdx(null);
      setAwaitingRemoval(true);
      setFeedback(
        '兩顆燈泡都亮了！現在請你「親手點擊拆掉 1 號或 2 號燈泡」，看看另一顆燈泡會不會繼續發亮！'
      );
      setFeedbackTone('info');
      return;
    }

    // led_polarity 題型
    const res = evaluateLedCircuit({
      batteryPositiveSide: task.batteryPositiveSide,
      ledLongLegSide: ledLongSide,
      switchClosed: true,
    });
    setLedEval(res);

    if (res.isLit) {
      setSolved(true);
      setFeedback('記分板 LED 亮起來了！長腳接電池正極（＋）、短腳接負極（－），完全正確！');
      setFeedbackTone('success');
    } else {
      markMistake(unit.id, stageMeta.id, 'led_reversed_polarity');
      setFeedback(
        'LED 還是暗的喔！LED 有方向性，看看電池正極（＋）在哪一邊，點「翻轉 LED 腳位」讓長腳對準正極！'
      );
      setFeedbackTone('hint');
    }
  };

  const handleRemoveBulb = (idx: 0 | 1) => {
    if (solved || !awaitingRemoval || task.kind !== 'bulb_parallel_remove') return;
    const afterRes = evaluateSeriesParallelCircuit({
      batteryWiring: 'single',
      bulbWiring,
      removedBulbIndex: idx,
    });
    setRemovedIdx(idx);
    setPoweredBrightness(afterRes.bulbBrightness);
    setAwaitingRemoval(false);

    if (afterRes.survivesSingleBulbRemoval) {
      setSolved(true);
      setFeedback(
        `親眼見證成功！拆掉 ${idx + 1} 號燈泡後，因為是「雙燈並聯」各自獨立通路，另一顆燈塔照樣發亮！`
      );
      setFeedbackTone('success');
    } else {
      markMistake(unit.id, stageMeta.id, 'bulb_series_went_dark');
      setFeedback(
        `哎呀！拆掉 ${idx + 1} 號燈泡後整座球場全暗了！因為「雙燈串聯」共用同一條路，快換成另一種接法再試一次！`
      );
      setFeedbackTone('hint');
    }
  };

  const handleNext = () => {
    if (stepIdx < round.tasks.length - 1) {
      const nextIdx = stepIdx + 1;
      setStepIdx(nextIdx);
      resetForTask(round.tasks[nextIdx]);
      setShowMission(true);
    } else {
      markComplete(unit.id, stageMeta.id);
      setShowRule(true);
    }
  };

  const handleReplayNewRound = () => {
    const fresh = generateScienceUnit04Stage3Round(rng, round.signature);
    setRound(fresh);
    setStepIdx(0);
    resetForTask(fresh.tasks[0]);
    setShowRule(false);
    setShowMission(true);
    markStageEnter(unit.id, stageMeta.id);
  };

  const dataExpected =
    task.kind === 'battery_brightness'
      ? task.targetBrightness
      : task.kind === 'bulb_parallel_remove'
        ? 'two_parallel'
        : task.batteryPositiveSide;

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
            {task.kind === 'battery_brightness'
              ? `目標亮度：${task.targetBrightness === 'bright' ? '超強亮' : '標準亮'}`
              : task.kind === 'bulb_parallel_remove'
                ? awaitingRemoval
                  ? '已通電！請點擊上方或中間「拆掉燈泡」按鈕實測！'
                  : '先選雙燈接法並通電，再親手拆掉 1 顆燈泡驗證！'
                : `目前 LED 長腳朝向：${ledLongSide === 'left' ? '左邊' : '右邊'}`}
          </div>

          <div className="flex items-center gap-3">
            {!solved ? (
              <button
                id="btn-submit-sci4-stage3"
                type="button"
                disabled={awaitingRemoval}
                onClick={handleTestPower}
                className="pit-btn px-7 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-black text-lg shadow-[0_4px_0_#312e81] flex items-center gap-2 cursor-pointer disabled:opacity-45"
              >
                <Zap className="w-5 h-5" />
                <span>通電測試！</span>
              </button>
            ) : (
              <button
                id="btn-next-sci4-stage3"
                type="button"
                onClick={handleNext}
                className="pit-btn px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-lg shadow-[0_4px_0_#065f46] flex items-center gap-2 cursor-pointer"
              >
                <span>
                  {stepIdx < round.tasks.length - 1 ? '進入下一個照明實驗' : '領取串並聯章與規律'}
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
        data-testid="sci4-stage3-board"
        data-kind={task.kind}
        data-expected={dataExpected}
        className="w-full max-w-4xl bg-white rounded-3xl border-2 border-slate-300 p-4 shadow-sm flex flex-col items-center gap-3"
      >
        {task.kind === 'battery_brightness' && (
          <>
            <StadiumLightingSvg
              batteryWiring={batteryWiring}
              bulbWiring="single"
              bulbBrightness={poweredBrightness}
            />
            <div className="grid grid-cols-3 gap-3 w-full">
              {BATTERY_CHOICES.map((opt) => {
                const active = batteryWiring === opt.id;
                return (
                  <button
                    key={opt.id}
                    data-testid={`sci4-s3-bat-${opt.id}`}
                    type="button"
                    disabled={solved}
                    onClick={() => {
                      setBatteryWiring(opt.id);
                      setPoweredBrightness(null);
                      setFeedback(null);
                    }}
                    className={`pit-btn px-3 py-2.5 rounded-2xl border-2 font-black text-sm lg:text-base cursor-pointer ${
                      active
                        ? 'bg-blue-600 text-white border-blue-800 shadow-[0_3px_0_#1e3a8a]'
                        : 'bg-slate-50 text-slate-800 border-slate-300 hover:bg-blue-50'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </>
        )}

        {task.kind === 'bulb_parallel_remove' && (
          <>
            <StadiumLightingSvg
              batteryWiring="single"
              bulbWiring={bulbWiring}
              bulbBrightness={poweredBrightness}
              removedBulbIndex={removedIdx}
              canClickRemoveBulb={awaitingRemoval}
              onClickRemoveBulb={handleRemoveBulb}
            />

            {!awaitingRemoval ? (
              <div className="grid grid-cols-2 gap-3 w-full max-w-xl">
                {(['two_series', 'two_parallel'] as const).map((mode) => {
                  const active = bulbWiring === mode;
                  return (
                    <button
                      key={mode}
                      data-testid={`sci4-s3-bulb-${mode}`}
                      type="button"
                      disabled={solved}
                      onClick={() => {
                        setBulbWiring(mode);
                        setPoweredBrightness(null);
                        setRemovedIdx(null);
                        setFeedback(null);
                      }}
                      className={`pit-btn px-4 py-2.5 rounded-2xl border-2 font-black text-base cursor-pointer ${
                        active
                          ? 'bg-indigo-600 text-white border-indigo-800 shadow-[0_3px_0_#312e81]'
                          : 'bg-slate-50 text-slate-800 border-slate-300 hover:bg-indigo-50'
                      }`}
                    >
                      {mode === 'two_series' ? '雙燈串聯（同一條路）' : '雙燈並聯（兩條獨立路）'}
                    </button>
                  );
                })}
              </div>
            ) : (
              <div
                data-testid="sci4-s3-remove-panel"
                className="grid grid-cols-2 gap-3 w-full max-w-xl"
              >
                <button
                  data-testid="sci4-s3-remove-0"
                  type="button"
                  onClick={() => handleRemoveBulb(0)}
                  className="pit-btn px-4 py-2.5 rounded-2xl border-2 border-amber-600 bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-base flex items-center justify-center gap-2 cursor-pointer shadow-[0_3px_0_#b45309]"
                >
                  <Unplug className="w-5 h-5" />
                  <span>親手拆掉 1 號燈泡</span>
                </button>
                <button
                  data-testid="sci4-s3-remove-1"
                  type="button"
                  onClick={() => handleRemoveBulb(1)}
                  className="pit-btn px-4 py-2.5 rounded-2xl border-2 border-amber-600 bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-base flex items-center justify-center gap-2 cursor-pointer shadow-[0_3px_0_#b45309]"
                >
                  <Unplug className="w-5 h-5" />
                  <span>親手拆掉 2 號燈泡</span>
                </button>
              </div>
            )}
          </>
        )}

        {task.kind === 'led_polarity' && (
          <>
            <LedFlipBenchSvg
              batteryPositiveSide={task.batteryPositiveSide}
              ledLongLegSide={ledLongSide}
              evalResult={ledEval}
            />
            <button
              data-testid="sci4-s3-flip-led"
              type="button"
              disabled={solved}
              onClick={() => {
                setLedLongSide((prev) => (prev === 'left' ? 'right' : 'left'));
                setLedEval(null);
                setFeedback(null);
              }}
              className="pit-btn px-7 py-3 rounded-2xl border-2 border-teal-700 bg-teal-600 hover:bg-teal-500 text-white font-black text-lg flex items-center gap-2 cursor-pointer shadow-[0_3px_0_#115e59]"
            >
              <RefreshCw className="w-5 h-5" />
              <span>翻轉 LED 腳位（長短腳對調）</span>
            </button>
          </>
        )}
      </div>
    </StageLayout>
  );
};
