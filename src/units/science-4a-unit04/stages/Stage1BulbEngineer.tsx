import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Power, RotateCcw, Zap } from 'lucide-react';
import { MissionCard } from '../../../components/MissionCard';
import { RuleBanner } from '../../../components/RuleBanner';
import { StageLayout } from '../../../components/StageLayout';
import { useProgress } from '../../../storage/ProgressContext';
import {
  evaluateBasicCircuit,
  type BasicCircuitConfig,
  type BasicCircuitEval,
  type BatteryTerminal,
  type BulbContact,
} from '../../../utils/circuitEngine';
import type { StageProps } from '../../math-4a-unit09/stages/Stage1TankFiller';
import { BasicCircuitBenchSvg, MiniDiagramSvg } from '../components/CircuitVisuals';
import { SCIENCE_UNIT04_STAGES } from '../data/stages';
import {
  generateScienceUnit04Stage1Round,
  type ScienceUnit04Stage1Round,
} from '../utils/scienceUnit04Generator';

const BATTERY_CYCLE: BatteryTerminal[] = ['positive', 'negative'];
const BULB_CYCLE: BulbContact[] = ['side_thread', 'bottom_tip', 'disconnected'];

function formatBatteryEnd(end: BatteryTerminal): string {
  if (end === 'positive') return '電池正極（＋）';
  if (end === 'negative') return '電池負極（－）';
  return '未接';
}

function formatBulbEnd(end: BulbContact): string {
  if (end === 'side_thread') return '燈泡側邊螺紋';
  if (end === 'bottom_tip') return '燈泡底部錫點';
  if (end === 'direct_other_pole') return '直連電池另一極（危險）';
  return '懸空未接';
}

function nextInCycle<T>(list: readonly T[], current: T): T {
  const idx = list.indexOf(current);
  return list[(idx + 1) % list.length];
}

/**
 * 關卡 1【燈泡點亮工程師】（4-1 通路、斷路與接點）：
 * 每輪 3 題：電線接點修復、3 選 1 接法判讀、搭配開關通斷。
 * 嚴格遵守按「通電測試！」前絕不提前亮燈偷吃步；短路立即演出電池發燙警示。
 */
export const Stage1BulbEngineer: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng = Math.random,
}) => {
  const stageMeta = SCIENCE_UNIT04_STAGES[0];
  const { markStageEnter, markMistake, markComplete } = useProgress();

  const [round, setRound] = useState<ScienceUnit04Stage1Round>(() =>
    generateScienceUnit04Stage1Round(rng)
  );
  const [stepIdx, setStepIdx] = useState(0);
  const [showMission, setShowMission] = useState(true);
  const [showRule, setShowRule] = useState(false);

  const firstTask = round.tasks[0];
  const [config, setConfig] = useState<BasicCircuitConfig>(() =>
    firstTask.kind !== 'pick_diagram'
      ? structuredClone(firstTask.initialConfig)
      : {
          wireA: { batteryEnd: 'positive', bulbEnd: 'side_thread' },
          wireB: { batteryEnd: 'negative', bulbEnd: 'disconnected' },
        }
  );
  const [evalResult, setEvalResult] = useState<BasicCircuitEval | null>(null);

  const [selectedDiagramId, setSelectedDiagramId] = useState<string | null>(null);
  const [testedDiagramId, setTestedDiagramId] = useState<string | null>(null);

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

  const resetForTask = (nextTask: ScienceUnit04Stage1Round['tasks'][number]) => {
    if (nextTask.kind !== 'pick_diagram') {
      setConfig(structuredClone(nextTask.initialConfig));
    }
    setEvalResult(null);
    setSelectedDiagramId(null);
    setTestedDiagramId(null);
    setSolved(false);
    setFeedback(null);
    setFeedbackTone('info');
  };

  const updateConfig = (updater: (prev: BasicCircuitConfig) => BasicCircuitConfig) => {
    if (solved) return;
    setConfig(updater);
    // 調整接線時立即斷電待機，絕不偷跑亮燈
    setEvalResult(null);
    setFeedback(null);
    setFeedbackTone('info');
  };

  const handleTestPower = () => {
    if (solved) return;

    if (task.kind === 'pick_diagram') {
      if (!selectedDiagramId) {
        setFeedback('請先點選一張你認為會安全發亮的接法圖，再按「通電測試！」喔！');
        setFeedbackTone('hint');
        return;
      }
      const chosen = task.options.find((o) => o.id === selectedDiagramId);
      if (!chosen) return;
      setTestedDiagramId(chosen.id);
      if (chosen.isValid) {
        setSolved(true);
        setFeedback(chosen.feedback);
        setFeedbackTone('success');
      } else {
        markMistake(unit.id, stageMeta.id, `pick_diagram_${chosen.variant}`);
        setFeedback(chosen.feedback);
        setFeedbackTone('hint');
      }
      return;
    }

    const res = evaluateBasicCircuit(config);
    setEvalResult(res);

    if (res.isLit) {
      setSolved(true);
      setFeedback(
        '通電成功！電池正負極分別接好燈泡側邊螺紋與底部錫點，形成完整通路讓燈泡發亮！'
      );
      setFeedbackTone('success');
    } else {
      markMistake(unit.id, stageMeta.id, `basic_${res.diagnosisCode}`);
      if (res.diagnosisCode === 'short_circuit_direct') {
        setFeedback(
          '危險短路！電池正負極被導線直接短接、沒有經過燈泡，電池發燙了！快把導線改接到燈泡接點上！'
        );
      } else if (res.diagnosisCode === 'short_circuit_same_bulb_contact') {
        setFeedback(
          '發生短路了！兩條線都壓在燈泡同一個金屬接點，電流沒經過燈絲直接流回電池讓電池發燙！把其中一條改接到另一接點！'
        );
      } else if (res.diagnosisCode === 'open_switch') {
        setFeedback('電路還在斷路狀態喔！記得把「簡易開關」壓下閉合，電流才過得去！');
      } else if (res.diagnosisCode === 'open_same_battery_pole') {
        setFeedback('兩條線都接在電池同一極囉！要一條接正極（＋）、一條接負極（－）才能通電！');
      } else {
        setFeedback('還有電線懸空沒接上燈泡接點喔！檢查看看紅線和藍線的兩端是不是都接好了？');
      }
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
    const fresh = generateScienceUnit04Stage1Round(rng, round.signature);
    setRound(fresh);
    setStepIdx(0);
    resetForTask(fresh.tasks[0]);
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
          {task.kind !== 'pick_diagram' ? (
            <button
              id="btn-reset-sci4-s1"
              type="button"
              disabled={solved}
              onClick={() => resetForTask(task)}
              className="pit-btn px-4 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 border-2 border-slate-300 text-slate-800 font-extrabold text-base flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <RotateCcw className="w-4 h-4" />
              <span>重設接線</span>
            </button>
          ) : (
            <div className="text-sm font-bold text-slate-600">
              {selectedDiagramId ? '已選擇接法圖，按下右側「通電測試！」驗證' : '先點選一張接法圖'}
            </div>
          )}

          <div className="flex items-center gap-3">
            {!solved ? (
              <button
                id="btn-submit-sci4-stage1"
                type="button"
                onClick={handleTestPower}
                className="pit-btn px-7 py-3 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-black text-lg shadow-[0_4px_0_#1e3a8a] flex items-center gap-2 cursor-pointer"
              >
                <Zap className="w-5 h-5" />
                <span>通電測試！</span>
              </button>
            ) : (
              <button
                id="btn-next-sci4-stage1"
                type="button"
                onClick={handleNext}
                className="pit-btn px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-lg shadow-[0_4px_0_#065f46] flex items-center gap-2 cursor-pointer"
              >
                <span>
                  {stepIdx < round.tasks.length - 1 ? '挑戰下一組電路接線' : '領取通路工程章與規律'}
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
        data-testid="sci4-stage1-board"
        data-kind={task.kind}
        data-correct-option={task.kind === 'pick_diagram' ? task.correctOptionId : ''}
        className="w-full max-w-5xl bg-white rounded-3xl border-2 border-slate-300 p-4 shadow-sm flex flex-col items-center gap-3"
      >
        {task.kind === 'pick_diagram' ? (
          <div className="w-full grid grid-cols-1 md:grid-cols-3 gap-3.5">
            {task.options.map((opt) => {
              const selected = selectedDiagramId === opt.id;
              const revealed = testedDiagramId === opt.id ? evaluateBasicCircuit(opt.config) : null;
              return (
                <button
                  key={opt.id}
                  data-testid={`sci4-s1-diagram-${opt.id}`}
                  data-valid={opt.isValid ? 'true' : 'false'}
                  type="button"
                  disabled={solved}
                  onClick={() => {
                    setSelectedDiagramId(opt.id);
                    setTestedDiagramId(null);
                    setFeedback(null);
                  }}
                  className={`pit-btn rounded-2xl border-2 p-3 flex flex-col items-center gap-2 cursor-pointer ${
                    selected
                      ? 'bg-blue-50 border-blue-600 shadow-[0_4px_0_#1d4ed8]'
                      : 'bg-slate-50 border-slate-300 hover:bg-white'
                  }`}
                >
                  <div className="w-full flex items-center justify-between">
                    <span className="text-base font-black text-slate-900">{opt.label}</span>
                    <span
                      className={`text-xs font-black px-2.5 py-0.5 rounded-full ${
                        selected ? 'bg-blue-600 text-white' : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {selected ? '已選擇' : '點我選擇'}
                    </span>
                  </div>
                  <MiniDiagramSvg config={opt.config} revealedEval={revealed} />
                </button>
              );
            })}
          </div>
        ) : (
          <>
            <BasicCircuitBenchSvg config={config} evalResult={evalResult} />

            {/* 接點切換控制鈕（每顆皆 >= 48x48px，點擊優先防平板誤捲） */}
            <div className="w-full grid grid-cols-2 lg:grid-cols-4 gap-2">
              <button
                data-testid="sci4-s1-wireA-bat"
                type="button"
                disabled={solved}
                onClick={() =>
                  updateConfig((prev) => ({
                    ...prev,
                    wireA: {
                      ...prev.wireA,
                      batteryEnd: nextInCycle(BATTERY_CYCLE, prev.wireA.batteryEnd),
                    },
                  }))
                }
                className="pit-btn px-3 py-2 rounded-2xl border-2 border-red-300 bg-red-50 hover:bg-red-100 text-red-950 font-black text-xs lg:text-sm cursor-pointer"
              >
                紅線電池端：{formatBatteryEnd(config.wireA.batteryEnd)}
              </button>

              <button
                data-testid="sci4-s1-wireA-bulb"
                type="button"
                disabled={solved}
                onClick={() =>
                  updateConfig((prev) => ({
                    ...prev,
                    wireA: {
                      ...prev.wireA,
                      bulbEnd: nextInCycle(BULB_CYCLE, prev.wireA.bulbEnd),
                    },
                  }))
                }
                className="pit-btn px-3 py-2 rounded-2xl border-2 border-red-300 bg-red-50 hover:bg-red-100 text-red-950 font-black text-xs lg:text-sm cursor-pointer"
              >
                紅線燈泡端：{formatBulbEnd(config.wireA.bulbEnd)}
              </button>

              <button
                data-testid="sci4-s1-wireB-bat"
                type="button"
                disabled={solved}
                onClick={() =>
                  updateConfig((prev) => ({
                    ...prev,
                    wireB: {
                      ...prev.wireB,
                      batteryEnd: nextInCycle(BATTERY_CYCLE, prev.wireB.batteryEnd),
                    },
                  }))
                }
                className="pit-btn px-3 py-2 rounded-2xl border-2 border-blue-300 bg-blue-50 hover:bg-blue-100 text-blue-950 font-black text-xs lg:text-sm cursor-pointer"
              >
                藍線電池端：{formatBatteryEnd(config.wireB.batteryEnd)}
              </button>

              <button
                data-testid="sci4-s1-wireB-bulb"
                type="button"
                disabled={solved}
                onClick={() =>
                  updateConfig((prev) => ({
                    ...prev,
                    wireB: {
                      ...prev.wireB,
                      bulbEnd: nextInCycle(BULB_CYCLE, prev.wireB.bulbEnd),
                    },
                  }))
                }
                className="pit-btn px-3 py-2 rounded-2xl border-2 border-blue-300 bg-blue-50 hover:bg-blue-100 text-blue-950 font-black text-xs lg:text-sm cursor-pointer"
              >
                藍線燈泡端：{formatBulbEnd(config.wireB.bulbEnd)}
              </button>
            </div>

            {config.switchPresent && (
              <button
                data-testid="sci4-s1-switch-toggle"
                type="button"
                disabled={solved}
                onClick={() =>
                  updateConfig((prev) => ({
                    ...prev,
                    switchClosed: !prev.switchClosed,
                  }))
                }
                className={`pit-btn px-6 py-2.5 rounded-2xl border-2 font-black text-base flex items-center gap-2 cursor-pointer ${
                  config.switchClosed
                    ? 'bg-emerald-600 text-white border-emerald-800 shadow-[0_3px_0_#065f46]'
                    : 'bg-amber-400 hover:bg-amber-300 text-slate-950 border-amber-700 shadow-[0_3px_0_#b45309]'
                }`}
              >
                <Power className="w-5 h-5" />
                <span>
                  {config.switchClosed ? '簡易開關：已壓下閉合（點我打開）' : '簡易開關：目前打開（點我壓下通電）'}
                </span>
              </button>
            )}
          </>
        )}
      </div>
    </StageLayout>
  );
};
