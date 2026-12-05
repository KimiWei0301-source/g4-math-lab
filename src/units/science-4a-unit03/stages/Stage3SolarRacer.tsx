import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, CloudRain, Play, Sun, Trash2 } from 'lucide-react';
import { MissionCard } from '../../../components/MissionCard';
import { RuleBanner } from '../../../components/RuleBanner';
import { StageLayout } from '../../../components/StageLayout';
import { useProgress } from '../../../storage/ProgressContext';
import {
  evaluateSolarCar,
  type SolarPanelTilt,
} from '../../../utils/lightOpticsEngine';
import type { StageProps } from '../../math-4a-unit09/stages/Stage1TankFiller';
import { SolarRacerTrackSvg } from '../components/OpticsVisuals';
import { SCIENCE_UNIT03_STAGES } from '../data/stages';
import {
  generateScienceStage3Round,
  type ScienceStage3Round,
} from '../utils/scienceUnit03Generator';

const TILT_OPTIONS: { id: SolarPanelTilt; label: string }[] = [
  { id: 'left', label: '朝左傾斜' },
  { id: 'flat', label: '水平平放' },
  { id: 'right', label: '朝右傾斜' },
];

/**
 * 關卡 3【太陽能賽車充電站】（3-3 太陽的光熱與應用）：
 * 每輪 3 題：調整 F1 太陽能車頂傾角並移開遮蔽物衝線、辨識 2 種生活太陽能產品、烏雲／隧道遮光因果判斷。
 */
export const Stage3SolarRacer: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng = Math.random,
}) => {
  const stageMeta = SCIENCE_UNIT03_STAGES[2];
  const { markStageEnter, markMistake, markComplete } = useProgress();

  const [round, setRound] = useState<ScienceStage3Round>(() => generateScienceStage3Round(rng));
  const [stepIdx, setStepIdx] = useState(0);
  const [showMission, setShowMission] = useState(true);
  const [showRule, setShowRule] = useState(false);

  const firstTask = round.tasks[0];
  const [panelTilt, setPanelTilt] = useState<SolarPanelTilt>(
    firstTask.kind === 'solar_car' ? firstTask.initialTilt : 'flat'
  );
  const [shadeRemoved, setShadeRemoved] = useState(false);
  const [raceStatus, setRaceStatus] = useState<'idle' | 'stalled' | 'finished'>('idle');

  const [pickedDeviceIds, setPickedDeviceIds] = useState<string[]>([]);
  const [revealedDeviceIds, setRevealedDeviceIds] = useState<string[]>([]);

  const [selectedCauseId, setSelectedCauseId] = useState<string | null>(null);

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

  const resetForTask = (nextTask: ScienceStage3Round['tasks'][number]) => {
    setPanelTilt(nextTask.kind === 'solar_car' ? nextTask.initialTilt : 'flat');
    setShadeRemoved(false);
    setRaceStatus('idle');
    setPickedDeviceIds([]);
    setRevealedDeviceIds([]);
    setSelectedCauseId(null);
    setSolved(false);
    setFeedback(null);
    setFeedbackTone('info');
  };

  const handleToggleDevice = (id: string) => {
    if (solved) return;
    setPickedDeviceIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
    setFeedback(null);
    setFeedbackTone('info');
  };

  const handleSubmit = () => {
    if (solved) return;

    if (task.kind === 'solar_car') {
      const evalRes = evaluateSolarCar(task.sunDir, panelTilt, shadeRemoved);
      if (evalRes.canFinishRace) {
        setRaceStatus('finished');
        setSolved(true);
        setFeedback('充能 100% 衝過終點線！太陽能板正面朝向陽光又沒有陰影遮擋，動力最強！');
        setFeedbackTone('success');
      } else {
        setRaceStatus('stalled');
        markMistake(unit.id, stageMeta.id, `solar_car_${evalRes.failureReason}`);
        if (evalRes.failureReason === 'shade_blocked') {
          setFeedback(
            `太陽能板角度對了，但上方還蓋著「${task.shadeLabel}」擋住陽光！先移開遮蔽物再出發！`
          );
        } else if (evalRes.failureReason === 'wrong_angle') {
          setFeedback(
            '陰影移開囉，不過太陽能板還沒正面對準太陽！看看太陽在天空哪一邊，把面板轉向太陽！'
          );
        } else {
          setFeedback(
            `賽車沒電停在半路了！太陽能板既被「${task.shadeLabel}」擋住，角度也沒對準太陽喔！`
          );
        }
        setFeedbackTone('hint');
      }
      return;
    }

    if (task.kind === 'solar_devices') {
      if (pickedDeviceIds.length === 0) {
        setFeedback('請先點選你認為靠太陽能運作的 2 種生活用品，再按檢驗！');
        setFeedbackTone('hint');
        return;
      }
      const sortedPicked = [...pickedDeviceIds].sort();
      const isExact =
        sortedPicked.length === task.expectedIds.length &&
        sortedPicked.every((id, idx) => id === task.expectedIds[idx]);

      if (isExact) {
        setSolved(true);
        setRevealedDeviceIds(task.cards.map((c) => c.id));
        setFeedback('辨識完全正確！這 2 項科技產品都靠太陽能吸收光與熱來運作喔！');
        setFeedbackTone('success');
      } else {
        markMistake(unit.id, stageMeta.id, 'solar_device_mismatch');
        // 僅揭露已勾選但錯誤的卡片原因，不直接把未選的答案全破梗
        const wrongPicked = pickedDeviceIds.filter((id) => !task.expectedIds.includes(id));
        setRevealedDeviceIds(wrongPicked);
        if (pickedDeviceIds.length !== 2) {
          setFeedback('記得題目說共有「恰好 2 種」真正的太陽能用品喔！檢查看看是不是多選或漏選了？');
        } else {
          setFeedback(
            '其中有不是太陽能的用品喔！看看卡片下面揭露的實際電力來源，想想哪 2 種真的靠陽光運作？'
          );
        }
        setFeedbackTone('hint');
      }
      return;
    }

    // shade_cause 題型
    if (!selectedCauseId) {
      setFeedback('請先點選一個你認為最合理的科學推論，再按確認！');
      setFeedbackTone('hint');
      return;
    }
    const chosen = task.options.find((o) => o.id === selectedCauseId);
    if (chosen?.isCorrect) {
      setSolved(true);
      setFeedback(chosen.feedback);
      setFeedbackTone('success');
    } else {
      markMistake(unit.id, stageMeta.id, `solar_cause_${task.sceneKind}`);
      setFeedback(chosen?.feedback ?? '再想想看，太陽能板需要什麼才能產生電力呢？');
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
    const fresh = generateScienceStage3Round(rng, round.signature);
    setRound(fresh);
    setStepIdx(0);
    resetForTask(fresh.tasks[0]);
    setShowRule(false);
    setShowMission(true);
    markStageEnter(unit.id, stageMeta.id);
  };

  const dataExpected =
    task.kind === 'solar_car'
      ? task.expectedTilt
      : task.kind === 'solar_devices'
        ? JSON.stringify(task.expectedIds)
        : task.correctOptionId;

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
            {task.kind === 'solar_car'
              ? `太陽能板：${TILT_OPTIONS.find((t) => t.id === panelTilt)?.label} ｜ 遮蔽物：${shadeRemoved ? '已移開' : task.shadeLabel}`
              : task.kind === 'solar_devices'
                ? `目前已勾選 ${pickedDeviceIds.length} 項（須選出 2 項）`
                : selectedCauseId
                  ? '已選擇推論，按下右側按鈕驗證！'
                  : '請閱讀情境後點選一個科學推論'}
          </div>

          <div className="flex items-center gap-3">
            {!solved ? (
              <button
                id="btn-submit-sci3-stage3"
                type="button"
                onClick={handleSubmit}
                className="pit-btn px-6 py-3 rounded-2xl bg-orange-500 hover:bg-orange-400 text-white font-black text-lg shadow-[0_4px_0_#9a3412] flex items-center gap-2 cursor-pointer"
              >
                {task.kind === 'solar_car' ? (
                  <>
                    <Play className="w-5 h-5" />
                    <span>啟動充能衝線！</span>
                  </>
                ) : (
                  <>
                    <Check className="w-5 h-5" />
                    <span>{task.kind === 'solar_devices' ? '檢驗太陽能清單' : '確認科學推論'}</span>
                  </>
                )}
              </button>
            ) : (
              <button
                id="btn-next-sci3-stage3"
                type="button"
                onClick={handleNext}
                className="pit-btn px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-lg shadow-[0_4px_0_#065f46] flex items-center gap-2 cursor-pointer"
              >
                <span>
                  {stepIdx < round.tasks.length - 1 ? '進入下一站太陽能考驗' : '領取太陽能充能章與規律'}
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
        data-testid="sci3-stage3-board"
        data-kind={task.kind}
        data-expected={dataExpected}
        className="w-full max-w-4xl bg-white rounded-3xl border-2 border-slate-300 p-4 shadow-sm flex flex-col items-center gap-3"
      >
        {task.kind === 'solar_car' && (
          <>
            <SolarRacerTrackSvg
              sunDir={task.sunDir}
              panelTilt={panelTilt}
              shadeRemoved={shadeRemoved}
              shadeLabel={task.shadeLabel}
              raceStatus={raceStatus}
              onRemoveShade={() => {
                if (solved) return;
                setShadeRemoved(true);
                setRaceStatus('idle');
                setFeedback(null);
              }}
            />

            <div className="w-full flex items-center justify-between gap-3 flex-wrap">
              <div className="flex items-center gap-2 flex-wrap">
                {TILT_OPTIONS.map((opt) => {
                  const active = panelTilt === opt.id;
                  return (
                    <button
                      key={opt.id}
                      data-testid={`sci3-s3-tilt-${opt.id}`}
                      type="button"
                      disabled={solved}
                      onClick={() => {
                        setPanelTilt(opt.id);
                        setRaceStatus('idle');
                        setFeedback(null);
                      }}
                      className={`pit-btn px-4 py-2.5 rounded-2xl border-2 font-black text-base cursor-pointer ${
                        active
                          ? 'bg-sky-600 text-white border-sky-800 shadow-[0_3px_0_#075985]'
                          : 'bg-slate-50 text-slate-800 border-slate-300 hover:bg-sky-50'
                      }`}
                    >
                      面板：{opt.label}
                    </button>
                  );
                })}
              </div>

              <button
                data-testid="sci3-s3-remove-shade"
                type="button"
                disabled={solved || shadeRemoved}
                onClick={() => {
                  setShadeRemoved(true);
                  setRaceStatus('idle');
                  setFeedback(null);
                }}
                className={`pit-btn px-4 py-2.5 rounded-2xl border-2 font-black text-base flex items-center gap-1.5 cursor-pointer ${
                  shadeRemoved
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                    : 'bg-amber-400 hover:bg-amber-300 text-slate-950 border-amber-600 shadow-[0_3px_0_#b45309]'
                }`}
              >
                <Trash2 className="w-4 h-4" />
                <span>{shadeRemoved ? `已移開${task.shadeLabel}` : `移開${task.shadeLabel}`}</span>
              </button>
            </div>
          </>
        )}

        {task.kind === 'solar_devices' && (
          <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-3">
            {task.cards.map((card) => {
              const selected = pickedDeviceIds.includes(card.id);
              const showExplain = revealedDeviceIds.includes(card.id);
              return (
                <button
                  key={card.id}
                  data-testid={`sci3-s3-device-${card.id}`}
                  data-solar={card.isSolar ? 'true' : 'false'}
                  type="button"
                  disabled={solved}
                  onClick={() => handleToggleDevice(card.id)}
                  className={`pit-btn text-left rounded-2xl border-2 p-4 flex flex-col justify-between gap-2 cursor-pointer transition-colors ${
                    selected
                      ? 'bg-amber-50 border-amber-500 shadow-[0_3px_0_#d97706]'
                      : 'bg-slate-50 border-slate-300 hover:bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-lg font-black text-slate-900 flex items-center gap-2">
                      <Sun className={`w-5 h-5 ${selected ? 'text-amber-500' : 'text-slate-400'}`} />
                      {card.name}
                    </span>
                    <span
                      className={`text-xs font-black px-2.5 py-1 rounded-full ${
                        selected ? 'bg-amber-500 text-white' : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {selected ? '已選為太陽能' : '點擊選取'}
                    </span>
                  </div>
                  <p className="text-sm font-bold text-slate-600">外觀線索：{card.hintDesc}</p>
                  {showExplain && (
                    <p className="text-xs font-extrabold text-teal-900 bg-teal-50 border border-teal-200 rounded-xl px-3 py-1.5">
                      {card.actualPowerExplain}
                    </p>
                  )}
                </button>
              );
            })}
          </div>
        )}

        {task.kind === 'shade_cause' && (
          <div className="w-full space-y-3">
            <div className="rounded-2xl bg-slate-900 text-white p-4 flex items-center gap-4 border-2 border-slate-700">
              <div className="w-14 h-14 rounded-2xl bg-amber-400/20 border-2 border-amber-400 flex items-center justify-center shrink-0">
                <CloudRain className="w-8 h-8 text-amber-300" />
              </div>
              <p className="text-base lg:text-lg font-bold leading-relaxed">{task.story}</p>
            </div>

            <div className="grid grid-cols-1 gap-2.5">
              {task.options.map((opt) => {
                const active = selectedCauseId === opt.id;
                return (
                  <button
                    key={opt.id}
                    data-testid={`sci3-s3-cause-${opt.id}`}
                    data-correct={opt.isCorrect ? 'true' : 'false'}
                    type="button"
                    disabled={solved}
                    onClick={() => {
                      setSelectedCauseId(opt.id);
                      setFeedback(null);
                    }}
                    className={`pit-btn text-left px-5 py-3 rounded-2xl border-2 font-bold text-base cursor-pointer ${
                      active
                        ? 'bg-teal-600 text-white border-teal-800 shadow-[0_3px_0_#115e59]'
                        : 'bg-slate-50 text-slate-900 border-slate-300 hover:bg-teal-50'
                    }`}
                  >
                    {opt.text}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </StageLayout>
  );
};
