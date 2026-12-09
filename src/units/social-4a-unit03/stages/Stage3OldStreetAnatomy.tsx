import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, Landmark, MapPin } from 'lucide-react';
import { MissionCard } from '../../../components/MissionCard';
import { RuleBanner } from '../../../components/RuleBanner';
import { StageLayout } from '../../../components/StageLayout';
import { useProgress } from '../../../storage/ProgressContext';
import { STREET_HOUSE_PARTS, type StreetPartId } from '../../../utils/socialUnit03Engine';
import type { StageProps } from '../../math-4a-unit09/stages/Stage1TankFiller';
import { OldTownMapSvg, StreetHouseAnatomyPanel } from '../components/HeritageVisuals';
import { SOCIAL_UNIT03_STAGES } from '../data/stages';
import {
  generateSocialStage3Round,
  type SocialStage3Round,
} from '../utils/socialUnit03Generator';

/**
 * 關卡 3【老街選址與建築解剖室】（3-2 老街形成與街屋智慧）：
 * 每輪 3 題：
 * - 第 1 題：看「100 年前家鄉古早地形交通圖」推論老街形成於河港／廟口／交通要道的原因
 * - 第 2、3 題：依生活需求「直接在老街街屋剖面圖上點擊」對應構造（牌樓／騎樓／前店／後住）
 */
export const Stage3OldStreetAnatomy: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng = Math.random,
}) => {
  const stageMeta = SOCIAL_UNIT03_STAGES[2];
  const { markStageEnter, markMistake, markComplete } = useProgress();

  const [round, setRound] = useState<SocialStage3Round>(() => generateSocialStage3Round(rng));
  const [stepIdx, setStepIdx] = useState(0);
  const [showMission, setShowMission] = useState(true);
  const [showRule, setShowRule] = useState(false);

  // 題型 1：古早地圖選址
  const [selectedMapOptId, setSelectedMapOptId] = useState<string | null>(null);
  const [highlightFlow, setHighlightFlow] = useState(false);

  // 題型 2：街屋剖面點擊
  const [selectedPart, setSelectedPart] = useState<StreetPartId | null>(null);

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
    setSelectedMapOptId(null);
    setHighlightFlow(false);
    setSelectedPart(null);
    setSolved(false);
    setFeedback(null);
    setFeedbackTone('info');
  };

  const handleSubmit = () => {
    if (solved) return;

    if (task.kind === 'map_location') {
      if (!selectedMapOptId) {
        setFeedback('請先觀察古早地圖，點選老街在此形成的原因再按驗證！');
        setFeedbackTone('hint');
        return;
      }
      const opt = task.options.find((o) => o.id === selectedMapOptId);
      if (!opt) return;

      setHighlightFlow(true);
      if (opt.isCorrect) {
        setSolved(true);
        setFeedback(opt.feedback);
        setFeedbackTone('success');
      } else {
        markMistake(unit.id, stageMeta.id, `soc3_s3_map_${task.focusSite}`);
        setFeedback(opt.feedback);
        setFeedbackTone('hint');
      }
      return;
    }

    // street_anatomy
    if (!selectedPart) {
      setFeedback('請直接在街屋剖面圖上點擊「牌樓、騎樓、前店或後住」，再按「確認解剖構造」！');
      setFeedbackTone('hint');
      return;
    }

    if (selectedPart === task.targetPart) {
      const meta = STREET_HOUSE_PARTS[task.targetPart];
      setSolved(true);
      setFeedback(`解剖成功！就是「${meta.name}（${meta.alias}）」：${meta.functionSummary}`);
      setFeedbackTone('success');
    } else {
      const pickedMeta = STREET_HOUSE_PARTS[selectedPart];
      markMistake(unit.id, stageMeta.id, `soc3_s3_part_${task.targetPart}`);
      setFeedback(
        `你點的是「${pickedMeta.name}」喔！它的功能是：${pickedMeta.functionSummary} 再對照生活需求試點看看另一處！`
      );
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
    const fresh = generateSocialStage3Round(rng, round.signature);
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
            {task.kind === 'map_location'
              ? solved
                ? '選址原因完全正確！接下來進入老街街屋解剖室！'
                : '對照古早地圖的河流、廟口與道路交會，選出老街形成的關鍵理由'
              : selectedPart
                ? `已點選構造：「${STREET_HOUSE_PARTS[selectedPart].name}」，按右側確認！`
                : '直接點擊街屋剖面圖上的四處構造按鈕'}
          </div>

          <div className="flex items-center gap-3">
            {!solved ? (
              <button
                id="btn-submit-soc3-stage3"
                type="button"
                onClick={handleSubmit}
                className="pit-btn px-6 py-3 rounded-2xl bg-amber-700 hover:bg-amber-600 text-white font-black text-lg shadow-[0_4px_0_#78350f] flex items-center gap-2 cursor-pointer"
              >
                <Check className="w-5 h-5" />
                <span>{task.kind === 'map_location' ? '驗證選址推理' : '確認解剖構造'}</span>
              </button>
            ) : (
              <button
                id="btn-next-soc3-stage3"
                type="button"
                onClick={handleNext}
                className="pit-btn px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-lg shadow-[0_4px_0_#065f46] flex items-center gap-2 cursor-pointer"
              >
                <span>
                  {stepIdx < round.tasks.length - 1 ? '前往下一個解剖任務' : '領取老街建築章與規律'}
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
              ruleHeading="老街建築師的一句話規律"
              successTag="過關成功・看懂街屋智慧！"
              onBackToHub={onBackToHub}
              onReplayNewRound={handleReplayNewRound}
              onNextStage={onNextStage}
            />
          )}
        </>
      }
    >
      <div
        data-testid="soc3-stage3-board"
        data-kind={task.kind}
        data-target-part={task.kind === 'street_anatomy' ? task.targetPart : ''}
        className="w-full max-w-5xl bg-white rounded-3xl border-2 border-amber-300 p-4 shadow-sm"
      >
        {task.kind === 'map_location' ? (
          <div className="flex flex-col md:flex-row items-center gap-4">
            <div className="flex flex-col items-center gap-1.5 shrink-0">
              <OldTownMapSvg focusSite={task.focusSite} highlightFlow={highlightFlow} />
              <span className="inline-flex items-center gap-1 text-xs font-black bg-amber-100 text-amber-950 border border-amber-300 px-3 py-0.5 rounded-full">
                <MapPin className="w-3.5 h-3.5 text-amber-800" />
                <span>深褐色圓點為本次觀察的古早老街選址</span>
              </span>
            </div>

            <div className="flex-1 w-full space-y-2.5">
              <div className="text-base font-black text-slate-900">{task.title}</div>
              {task.options.map((opt, idx) => {
                const active = selectedMapOptId === opt.id;
                return (
                  <button
                    key={opt.id}
                    data-testid={`soc3-s3-map-opt-${idx}`}
                    data-correct={opt.isCorrect ? 'true' : 'false'}
                    type="button"
                    disabled={solved}
                    onClick={() => {
                      setSelectedMapOptId(opt.id);
                      setFeedback(null);
                      setFeedbackTone('info');
                    }}
                    className={`pit-btn w-full text-left px-4 py-3 rounded-2xl border-2 font-black text-sm lg:text-base cursor-pointer ${
                      active
                        ? solved
                          ? 'bg-emerald-600 text-white border-emerald-800'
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
        ) : (
          <div className="flex flex-col items-center gap-2">
            <div className="w-full flex items-center justify-between gap-2 flex-wrap bg-amber-50 border border-amber-200 rounded-2xl px-4 py-1.5">
              <span className="inline-flex items-center gap-1.5 text-sm font-black text-amber-950">
                <Landmark className="w-4 h-4 text-amber-800" />
                <span>{task.title}</span>
              </span>
              <span className="text-xs font-extrabold text-amber-900">
                直接點擊繪本剖面上的「牌樓、騎樓、前店或後住」熱點
              </span>
            </div>

            <StreetHouseAnatomyPanel
              selectedPart={selectedPart}
              locked={solved}
              onSelectPart={(part) => {
                setSelectedPart(part);
                setFeedback(null);
                setFeedbackTone('info');
              }}
            />
          </div>
        )}
      </div>
    </StageLayout>
  );
};
