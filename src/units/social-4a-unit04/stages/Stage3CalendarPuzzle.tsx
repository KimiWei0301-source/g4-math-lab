import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, CalendarDays, Check, Globe2, Moon, Sun } from 'lucide-react';
import { MissionCard } from '../../../components/MissionCard';
import { RuleBanner } from '../../../components/RuleBanner';
import { StageLayout } from '../../../components/StageLayout';
import { useProgress } from '../../../storage/ProgressContext';
import type { CalendarTrack } from '../../../utils/socialUnit04Engine';
import type { StageProps } from '../../math-4a-unit09/stages/Stage1TankFiller';
import { StorybookFrame } from '../../social-shared/StorybookFrame';
import { DualTrackCalendarSvg } from '../components/CalendarVisuals';
import { SOCIAL_UNIT04_STAGES } from '../data/stages';
import {
  generateSocialU4Stage3Round,
  type SocialU4Stage3Round,
} from '../utils/socialUnit04Generator';

/**
 * 關卡 3【國曆 vs 農曆行事曆解謎】（4-3 雙軌曆法、國定與感恩節日、原住民族日與新住民節日）：
 * 每輪 3 題：
 * - 題 1：將隨機 4 個節日分軌歸類至「依農曆（每年國曆日期變動）」或「依國曆（日期固定）」
 * - 題 2：國定紀念日與感恩／身分節日意義
 * - 題 3：8 月 1 日原住民族日與新住民潑水節／開齋節之多元文化尊重
 */
export const Stage3CalendarPuzzle: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng = Math.random,
}) => {
  const stageMeta = SOCIAL_UNIT04_STAGES[2];
  const { markStageEnter, markMistake, markComplete } = useProgress();

  const [round, setRound] = useState<SocialU4Stage3Round>(() => generateSocialU4Stage3Round(rng));
  const [stepIdx, setStepIdx] = useState(0);
  const [showMission, setShowMission] = useState(true);
  const [showRule, setShowRule] = useState(false);

  const [trackChoices, setTrackChoices] = useState<Record<string, CalendarTrack>>({});
  const [wrongIds, setWrongIds] = useState<string[]>([]);
  const [selectedOptId, setSelectedOptId] = useState<string | null>(null);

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
    setTrackChoices({});
    setWrongIds([]);
    setSelectedOptId(null);
    setSolved(false);
    setFeedback(null);
    setFeedbackTone('info');
  };

  const handleAssignTrack = (itemId: string, track: CalendarTrack) => {
    if (solved) return;
    setTrackChoices((prev) => ({ ...prev, [itemId]: track }));
    setWrongIds((prev) => prev.filter((id) => id !== itemId));
    setFeedback(null);
    setFeedbackTone('info');
  };

  const handleSubmit = () => {
    if (solved) return;

    if (task.kind === 'calendar_sort') {
      const missing = task.items.filter((i) => !trackChoices[i.id]);
      if (missing.length > 0) {
        setFeedback(`還有 ${missing.length} 個節日還沒分軌歸類，請全部選好再送出！`);
        setFeedbackTone('hint');
        return;
      }

      const bad = task.items.filter((i) => trackChoices[i.id] !== i.track).map((i) => i.id);
      if (bad.length === 0) {
        setWrongIds([]);
        setSolved(true);
        setFeedback('雙軌曆法全對！傳統佳節依農曆每年國曆日期都會移動，現代紀念與感恩節日則依國曆固定日期！');
        setFeedbackTone('success');
      } else {
        setWrongIds(bad);
        markMistake(unit.id, stageMeta.id, 'soc4_s3_calendar_sort_wrong');
        setFeedback(
          '橘色框框的節日放錯軌道了！提示：春節、元宵、端午、中秋、重陽看農曆（國曆日期每年變動），國定與紀念日看國曆固定日期！'
        );
        setFeedbackTone('hint');
      }
      return;
    }

    if (!selectedOptId) {
      setFeedback('請先點選一個答案，再按「送出解謎」喔！');
      setFeedbackTone('hint');
      return;
    }

    const opt = task.options.find((o) => o.id === selectedOptId);
    if (!opt) return;

    if (opt.isCorrect) {
      setSolved(true);
      setFeedback(opt.feedback);
      setFeedbackTone('success');
    } else {
      markMistake(unit.id, stageMeta.id, `soc4_s3_${task.id}`);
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
    const fresh = generateSocialU4Stage3Round(rng, round.signature);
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
            {task.kind === 'calendar_sort'
              ? `已完成分軌：${Object.keys(trackChoices).length} ∕ ${task.items.length} 個節日`
              : solved
                ? '解謎成功！認識更多家鄉多元文化節日。'
                : selectedOptId
                  ? '已選好答案，按下右側按鈕驗證！'
                  : '思考每個現代與多元節日背後的祝福與尊重意義'}
          </div>

          <div className="flex items-center gap-3">
            {!solved ? (
              <button
                id="btn-submit-soc4-stage3"
                type="button"
                onClick={handleSubmit}
                className="pit-btn px-6 py-3 rounded-2xl bg-indigo-700 hover:bg-indigo-600 text-white font-black text-lg shadow-[0_4px_0_#312e81] flex items-center gap-2 cursor-pointer"
              >
                <Check className="w-5 h-5" />
                <span>{task.kind === 'calendar_sort' ? '確認雙軌歸類' : '送出節日解謎'}</span>
              </button>
            ) : (
              <button
                id="btn-next-soc4-stage3"
                type="button"
                onClick={handleNext}
                className="pit-btn px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-lg shadow-[0_4px_0_#065f46] flex items-center gap-2 cursor-pointer"
              >
                <span>
                  {stepIdx < round.tasks.length - 1 ? '前往下一道行事曆謎題' : '領取雙軌曆法章與規律'}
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
              ruleHeading="曆法解謎師的一句話規律"
              successTag="過關成功・破解雙軌月曆！"
              onBackToHub={onBackToHub}
              onReplayNewRound={handleReplayNewRound}
              onNextStage={onNextStage}
            />
          )}
        </>
      }
    >
      <div
        data-testid="soc4-stage3-board"
        data-kind={task.kind}
        className="w-full max-w-5xl bg-white rounded-3xl border-2 border-indigo-300 p-3.5 shadow-sm"
      >
        {task.kind === 'calendar_sort' ? (
          <div className="space-y-2.5">
            <div className="flex items-center justify-center gap-2.5">
              <StorybookFrame
                testId="soc4-s3-wheel-thumb"
                assetKey="u4SeasonalWheel"
                alt="家鄉四季節慶時鐘輪水彩繪本縮圖"
                className="hidden sm:block w-[138px] h-[78px] rounded-2xl border-2 border-indigo-200 shadow-xs shrink-0"
              />
              <DualTrackCalendarSvg />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {task.items.map((item) => {
                const picked = trackChoices[item.id];
                const isWrong = wrongIds.includes(item.id);
                return (
                  <div
                    key={item.id}
                    data-testid={`soc4-s3-card-${item.id}`}
                    data-track={item.track}
                    className={`rounded-2xl border-2 p-2.5 flex flex-col justify-between gap-2 ${
                      isWrong
                        ? 'bg-amber-50 border-amber-500'
                        : solved
                          ? 'bg-emerald-50/70 border-emerald-400'
                          : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <div>
                      <h3 className="text-base font-black text-slate-900 flex items-center gap-1.5">
                        <CalendarDays className="w-4 h-4 text-indigo-700 shrink-0" />
                        <span>{item.name}</span>
                      </h3>
                      <p className="text-xs font-bold text-slate-600">{item.dateHint}</p>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        data-testid={`soc4-s3-pick-${item.id}-lunar`}
                        type="button"
                        disabled={solved}
                        onClick={() => handleAssignTrack(item.id, 'lunar')}
                        className={`touch-target px-2 py-2 rounded-xl border-2 text-xs font-black flex items-center justify-center gap-1 cursor-pointer ${
                          picked === 'lunar'
                            ? 'bg-rose-800 text-white border-rose-950'
                            : 'bg-white text-rose-950 border-rose-300 hover:bg-rose-50'
                        }`}
                      >
                        <Moon className="w-3.5 h-3.5 shrink-0" />
                        <span>依農曆（每年變動）</span>
                      </button>

                      <button
                        data-testid={`soc4-s3-pick-${item.id}-solar`}
                        type="button"
                        disabled={solved}
                        onClick={() => handleAssignTrack(item.id, 'solar')}
                        className={`touch-target px-2 py-2 rounded-xl border-2 text-xs font-black flex items-center justify-center gap-1 cursor-pointer ${
                          picked === 'solar'
                            ? 'bg-indigo-700 text-white border-indigo-950'
                            : 'bg-white text-indigo-950 border-indigo-300 hover:bg-indigo-50'
                        }`}
                      >
                        <Sun className="w-3.5 h-3.5 shrink-0" />
                        <span>依國曆（固定日期）</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="bg-indigo-50/90 border-2 border-indigo-200 rounded-2xl p-3 flex flex-col sm:flex-row items-center gap-4">
              <StorybookFrame
                testId="soc4-s3-festival-art"
                assetKey="u4MulticulturalFestivals"
                alt="新住民奧黛與星星燈籠、原住民族共舞與孩子獻花感恩長輩的多元文化節日水彩插畫"
                caption="台灣多元族群共融與感恩節日"
                className="w-[224px] xl:w-[276px] aspect-video rounded-2xl border-2 border-indigo-300 shadow-xs shrink-0"
              />
              <div className="flex-1 min-w-0 space-y-1.5">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="inline-flex items-center gap-1.5 text-xs font-black bg-indigo-700 text-white px-3 py-0.5 rounded-full">
                    <Globe2 className="w-3.5 h-3.5" />
                    <span>{task.badgeLabel}</span>
                  </span>
                  <span className="text-sm font-black text-indigo-950">{task.title}</span>
                </div>
                <p className="text-base lg:text-lg font-black text-slate-900 leading-snug">
                  {task.story}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2.5">
              {task.options.map((opt, idx) => {
                const active = selectedOptId === opt.id;
                return (
                  <button
                    key={opt.id}
                    data-testid={`soc4-s3-opt-${idx}`}
                    data-correct={opt.isCorrect ? 'true' : 'false'}
                    type="button"
                    disabled={solved}
                    onClick={() => {
                      setSelectedOptId(opt.id);
                      setFeedback(null);
                      setFeedbackTone('info');
                    }}
                    className={`pit-btn w-full text-left px-4 py-3 rounded-2xl border-2 font-black text-sm lg:text-base cursor-pointer ${
                      active
                        ? solved
                          ? 'bg-emerald-600 text-white border-emerald-800'
                          : 'bg-indigo-700 text-white border-indigo-950 shadow-[0_3px_0_#312e81]'
                        : 'bg-slate-50 text-slate-900 border-slate-300 hover:bg-indigo-50'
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
