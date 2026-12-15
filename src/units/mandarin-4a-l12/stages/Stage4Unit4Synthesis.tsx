import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, Compass } from 'lucide-react';
import { MissionCard } from '../../../components/MissionCard';
import { RuleBanner } from '../../../components/RuleBanner';
import { StageLayout } from '../../../components/StageLayout';
import { useProgress } from '../../../storage/ProgressContext';
import type { StageProps } from '../../math-4a-unit09/stages/Stage1TankFiller';
import { MANDARIN_L12_STAGES } from '../data/stages';
import {
  evaluateL12Stage4MatchAnswer,
  evaluateL12Stage4SynthAnswer,
  generateMandarinL12Stage4Round,
  UNIT4_OCEAN_LESSONS,
  type L12Stage4Task,
  type L12Unit4LessonId,
} from '../mandarinL12Engine';

const LESSON_THEME_CLASSES: Record<
  L12Unit4LessonId,
  { badge: string; selected: string; borderIdle: string }
> = {
  l10: {
    badge: 'bg-cyan-700 text-white',
    selected: 'bg-cyan-50 border-cyan-700 shadow-[0_4px_0_#0e7490]',
    borderIdle: 'border-cyan-200 hover:border-cyan-500',
  },
  l11: {
    badge: 'bg-blue-700 text-white',
    selected: 'bg-blue-50 border-blue-700 shadow-[0_4px_0_#1d4ed8]',
    borderIdle: 'border-blue-200 hover:border-blue-500',
  },
  l12: {
    badge: 'bg-violet-700 text-white',
    selected: 'bg-violet-50 border-violet-700 shadow-[0_4px_0_#6d28d9]',
    borderIdle: 'border-violet-200 hover:border-violet-500',
  },
};

/**
 * 第 4 關｜海洋三課主旨整合台（配合統整活動四）
 * - 互動第肆單元三課對照儀表板：橫向比較 L10（報導說明文）、L11（反諷童話）、L12（兒童詩歌）
 * - 任務 A（文體與手法歸位）：點選三課儀表板卡片歸位
 * - 任務 B（整合單元主旨）：對照三課精簡摘要條，選出最完整不偏頗的單元主旨與閱讀策略
 */
export const Stage4Unit4Synthesis: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng: rngProp,
}) => {
  const stageMeta = MANDARIN_L12_STAGES[3];
  const { markStageEnter, markMistake, markComplete } = useProgress();
  const rng = rngProp ?? Math.random;

  const [tasks, setTasks] = useState<L12Stage4Task[]>(() => generateMandarinL12Stage4Round(rng));
  const [stepIdx, setStepIdx] = useState(0);
  const [selectedLessonId, setSelectedLessonId] = useState<L12Unit4LessonId | null>(null);
  const [wrongLessonId, setWrongLessonId] = useState<L12Unit4LessonId | null>(null);
  const [selectedOptId, setSelectedOptId] = useState<string | null>(null);
  const [wrongOptId, setWrongOptId] = useState<string | null>(null);
  const [solved, setSolved] = useState(false);
  const [feedback, setFeedback] = useState<React.ReactNode | null>(null);
  const [feedbackTone, setFeedbackTone] = useState<'info' | 'hint' | 'success'>('info');
  const [showMission, setShowMission] = useState(true);
  const [showRule, setShowRule] = useState(false);

  const enteredRef = useRef(false);
  useEffect(() => {
    if (!enteredRef.current) {
      enteredRef.current = true;
      markStageEnter(unit.id, stageMeta.id);
    }
  }, [markStageEnter, stageMeta.id, unit.id]);

  const task = tasks[stepIdx];

  const handleSelectLesson = (lessonId: L12Unit4LessonId) => {
    if (solved) return;
    setSelectedLessonId(lessonId);
    if (wrongLessonId !== lessonId) setWrongLessonId(null);
    setFeedback(null);
    setFeedbackTone('info');
  };

  const handleSelectOpt = (optId: string) => {
    if (solved) return;
    setSelectedOptId(optId);
    if (wrongOptId !== optId) setWrongOptId(null);
    setFeedback(null);
    setFeedbackTone('info');
  };

  const handleSubmit = () => {
    if (solved) return;
    if (task.kind === 'lesson_match') {
      const res = evaluateL12Stage4MatchAnswer(task, selectedLessonId);
      if (res.passed) {
        setWrongLessonId(null);
        setSolved(true);
        setFeedback(res.feedback);
        setFeedbackTone('success');
        if (stepIdx === tasks.length - 1) {
          markComplete(unit.id, stageMeta.id);
        }
      } else {
        if (selectedLessonId) {
          setWrongLessonId(selectedLessonId);
          markMistake(unit.id, stageMeta.id, `md_l12_s4_${task.id}`);
        }
        setFeedback(res.feedback);
        setFeedbackTone('hint');
      }
      return;
    }

    const res = evaluateL12Stage4SynthAnswer(task, selectedOptId);
    if (res.passed) {
      setWrongOptId(null);
      setSolved(true);
      setFeedback(res.feedback);
      setFeedbackTone('success');
      if (stepIdx === tasks.length - 1) {
        markComplete(unit.id, stageMeta.id);
      }
    } else {
      if (selectedOptId) {
        setWrongOptId(selectedOptId);
        markMistake(unit.id, stageMeta.id, `md_l12_s4_${task.id}`);
      }
      setFeedback(res.feedback);
      setFeedbackTone('hint');
    }
  };

  const handleNext = () => {
    if (stepIdx < tasks.length - 1) {
      setStepIdx((prev) => prev + 1);
      setSelectedLessonId(null);
      setWrongLessonId(null);
      setSelectedOptId(null);
      setWrongOptId(null);
      setSolved(false);
      setFeedback(null);
      setFeedbackTone('info');
    } else {
      setShowRule(true);
    }
  };

  const handleReplay = () => {
    setTasks(generateMandarinL12Stage4Round(rng));
    setStepIdx(0);
    setSelectedLessonId(null);
    setWrongLessonId(null);
    setSelectedOptId(null);
    setWrongOptId(null);
    setSolved(false);
    setFeedback(null);
    setFeedbackTone('info');
    setShowRule(false);
  };

  const hasSelection = task.kind === 'lesson_match' ? Boolean(selectedLessonId) : Boolean(selectedOptId);

  return (
    <StageLayout
      unit={unit}
      stageNumber={stageMeta.stageNumber}
      stageTitle={stageMeta.title}
      stepIndex={stepIdx}
      totalSteps={tasks.length}
      compactPrompt={task.prompt}
      feedbackMessage={feedback}
      feedbackTone={feedbackTone}
      onBackToHub={onBackToHub}
      onReopenMission={() => setShowMission(true)}
      overlay={
        <>
          {showMission && (
            <MissionCard
              stageLabel={`關卡 ${stageMeta.stageNumber}・${stageMeta.sectionCode}`}
              stepCurrent={stepIdx + 1}
              stepTotal={tasks.length}
              title={stageMeta.title}
              onStart={() => setShowMission(false)}
            >
              <p>
                進入統整活動四「海洋三課主旨整合台」！我們將橫向串聯{' '}
                <strong className="text-cyan-700">L10《海中的熱帶雨林》（報導說明文）</strong>、
                <strong className="text-blue-700">L11《美食島》（反諷童話）</strong> 與{' '}
                <strong className="text-violet-700">L12《寧靜的音樂會》（兒童詩歌）</strong>！
              </p>
              <p className="text-sm text-slate-600">
                前兩題請把文體特色歸位到對應課文，後兩題請練習「整合文章主旨」策略提煉共同核心！
              </p>
            </MissionCard>
          )}

          {showRule && (
            <RuleBanner
              stageTitle={stageMeta.title}
              ruleSummary={stageMeta.ruleSummary}
              badge={stageMeta.badge}
              hubLabel={unit.hubLabel}
              onBackToHub={onBackToHub}
              onReplayNewRound={handleReplay}
              onNextStage={onNextStage}
            />
          )}
        </>
      }
      bottomControls={
        <>
          <div className="text-sm xl:text-base font-bold text-slate-600">
            {solved
              ? '跨課統整成功！按下右側按鈕進入下一題！'
              : hasSelection
                ? task.kind === 'lesson_match'
                  ? '已選好對應課文，按下右側「送出歸位」驗證！'
                  : '已選好整合主旨，按下右側「送出整合」驗證！'
                : task.kind === 'lesson_match'
                  ? '點選 L10、L11 或 L12 其中一張課文卡！'
                  : '對照三課摘要，點選最完整的整合主旨卡片！'}
          </div>

          <div className="flex items-center gap-3">
            {!solved ? (
              <button
                id="btn-md-l12-s4-submit"
                data-testid="md-l12-s4-submit"
                type="button"
                onClick={handleSubmit}
                className="touch-target pit-btn px-6 py-3 rounded-2xl bg-sky-700 hover:bg-sky-600 text-white text-base xl:text-lg font-black flex items-center gap-2 cursor-pointer"
              >
                <Check className="w-5 h-5" />
                <span>{task.kind === 'lesson_match' ? '送出歸位' : '送出整合'}</span>
              </button>
            ) : (
              <button
                id="btn-md-l12-s4-next"
                data-testid="md-l12-s4-next"
                type="button"
                onClick={handleNext}
                className="touch-target pit-btn px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white text-base xl:text-lg font-black flex items-center gap-2 cursor-pointer"
              >
                <span>{stepIdx === tasks.length - 1 ? '領取海洋三課統整章' : '下一題'}</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            )}
          </div>
        </>
      }
    >
      <div
        data-testid="md-l12-s4-root"
        data-task-kind={task.kind}
        className="w-full max-w-6xl flex flex-col gap-3 xl:gap-4"
      >
        {task.kind === 'lesson_match' ? (
          <>
            {/* 寫作特色線索卡 */}
            <section className="bg-white rounded-3xl border-2 border-sky-300 shadow-sm px-6 py-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="inline-flex items-center gap-1.5 text-xs xl:text-sm font-black text-white bg-sky-700 px-3 py-1 rounded-full">
                  <Compass className="w-3.5 h-3.5" />
                  <span>{task.badgeLabel}</span>
                </span>
                <span className="text-xs xl:text-sm font-black text-sky-900 bg-sky-50 border border-sky-200 px-3 py-1 rounded-full">
                  第肆單元《海洋世界》跨課比較
                </span>
              </div>
              <div className="rounded-2xl bg-sky-50/75 border border-sky-200 px-5 py-3.5 xl:py-4 text-lg xl:text-xl font-black text-slate-900 leading-relaxed">
                {task.clueText}
              </div>
            </section>

            {/* 互動三課對照儀表板（直接點選歸位） */}
            <section
              data-testid="md-l12-s4-dashboard"
              aria-label="第肆單元三課對照儀表板"
              className="grid grid-cols-1 md:grid-cols-3 gap-3.5 xl:gap-4"
            >
              {UNIT4_OCEAN_LESSONS.map((lesson) => {
                const isSelected = selectedLessonId === lesson.id;
                const isWrongMarked = wrongLessonId === lesson.id;
                const isCorrectShown = solved && lesson.id === task.correctLessonId;
                const theme = LESSON_THEME_CLASSES[lesson.id];

                return (
                  <button
                    key={lesson.id}
                    id={`btn-md-l12-s4-lesson-${lesson.id}`}
                    data-testid={`md-l12-s4-lesson-${lesson.id}`}
                    data-lesson-id={lesson.id}
                    type="button"
                    disabled={solved}
                    onClick={() => handleSelectLesson(lesson.id)}
                    className={`touch-target pit-btn rounded-3xl border-2 p-4 xl:p-5 flex flex-col justify-between gap-2.5 text-left cursor-pointer transition-all ${
                      isCorrectShown
                        ? 'bg-emerald-50 border-emerald-600 shadow-[0_4px_0_#059669]'
                        : isWrongMarked
                          ? 'bg-amber-50 border-amber-500 shadow-[0_4px_0_#d97706]'
                          : isSelected
                            ? theme.selected
                            : `bg-white ${theme.borderIdle} shadow-[0_4px_0_#cbd5e1]`
                    }`}
                  >
                    <div className="w-full flex items-center justify-between gap-2">
                      <span className={`text-xs font-black px-2.5 py-1 rounded-full ${theme.badge}`}>
                        {solved ? `${lesson.code}・${lesson.genre}` : lesson.code}
                      </span>
                      {isWrongMarked && (
                        <span className="text-xs font-black text-amber-900 bg-amber-200 px-2 py-0.5 rounded-full">
                          再比對
                        </span>
                      )}
                      {isCorrectShown && (
                        <span className="text-xs font-black text-emerald-900 bg-emerald-200 px-2 py-0.5 rounded-full">
                          歸位成功
                        </span>
                      )}
                    </div>

                    <div className="text-xl xl:text-2xl font-black text-slate-950 leading-snug">
                      {lesson.title}
                    </div>

                    <div className="text-xs xl:text-sm font-bold text-slate-600 leading-snug">
                      {solved ? lesson.keyFeature : '點選這張課文卡進行歸位'}
                    </div>
                  </button>
                );
              })}
            </section>
          </>
        ) : (
          <>
            {/* 精簡三課對照摘要條 ＋ 統整任務看板 */}
            <section
              data-testid="md-l12-s4-dashboard"
              className="grid grid-cols-1 md:grid-cols-3 gap-2.5"
            >
              {UNIT4_OCEAN_LESSONS.map((lesson) => {
                const theme = LESSON_THEME_CLASSES[lesson.id];
                return (
                  <div
                    key={lesson.id}
                    className="rounded-2xl bg-white border-2 border-slate-200 px-3.5 py-2 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="text-xs xl:text-sm font-black text-slate-900 truncate">
                        {lesson.code} {lesson.title}
                      </div>
                      <div className="text-[11px] xl:text-xs font-bold text-slate-600 truncate">
                        {lesson.keyFeature}
                      </div>
                    </div>
                    <span className={`text-[11px] font-black px-2 py-0.5 rounded-full shrink-0 ${theme.badge}`}>
                      {lesson.genre}
                    </span>
                  </div>
                );
              })}
            </section>

            <section className="bg-white rounded-2xl border-2 border-violet-300 shadow-sm px-5 py-2.5 flex items-center justify-between gap-3 flex-wrap">
              <span className="inline-flex items-center gap-1.5 text-xs xl:text-sm font-black text-white bg-violet-700 px-3 py-1 rounded-full shrink-0">
                <Compass className="w-3.5 h-3.5" />
                <span>{task.badgeLabel}</span>
              </span>
              <span className="text-sm xl:text-base font-black text-slate-900 flex-1 min-w-[260px]">
                {task.contextText}
              </span>
            </section>

            <section aria-label="統整主旨選項" className="flex flex-col gap-2.5">
              {task.options.map((opt, idx) => {
                const isSelected = selectedOptId === opt.id;
                const isWrongMarked = wrongOptId === opt.id;
                const isCorrectShown = solved && opt.id === task.correctOptionId;

                return (
                  <button
                    key={opt.id}
                    id={`btn-md-l12-s4-opt-${idx}`}
                    data-testid={`md-l12-s4-opt-${idx}`}
                    data-option-id={opt.id}
                    type="button"
                    disabled={solved}
                    onClick={() => handleSelectOpt(opt.id)}
                    className={`touch-target pit-btn rounded-2xl border-2 px-5 py-2.5 xl:py-3.5 flex items-center justify-between gap-4 text-left cursor-pointer transition-all ${
                      isCorrectShown
                        ? 'bg-emerald-50 border-emerald-600 shadow-[0_3px_0_#059669]'
                        : isWrongMarked
                          ? 'bg-amber-50 border-amber-500 shadow-[0_3px_0_#d97706]'
                          : isSelected
                            ? 'bg-violet-50 border-violet-700 shadow-[0_3px_0_#6d28d9]'
                            : 'bg-white border-slate-300 hover:border-violet-500 shadow-[0_3px_0_#cbd5e1]'
                    }`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <span
                        className={`w-8 h-8 rounded-xl text-sm font-black flex items-center justify-center shrink-0 ${
                          isCorrectShown
                            ? 'bg-emerald-600 text-white'
                            : isSelected
                              ? 'bg-violet-700 text-white'
                              : 'bg-slate-900 text-white'
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <div className="min-w-0">
                        <div className="text-sm xl:text-lg font-black text-slate-950 leading-snug">
                          {opt.label}
                        </div>
                        <div className="text-xs xl:text-sm font-bold text-slate-600 leading-snug">
                          {opt.detail}
                        </div>
                      </div>
                    </div>
                    {isWrongMarked && (
                      <span className="text-xs font-black text-amber-900 bg-amber-200 px-2.5 py-0.5 rounded-full shrink-0">
                        再整合
                      </span>
                    )}
                    {isCorrectShown && (
                      <span className="text-xs font-black text-emerald-900 bg-emerald-200 px-2.5 py-0.5 rounded-full shrink-0">
                        主旨滿分
                      </span>
                    )}
                  </button>
                );
              })}
            </section>
          </>
        )}
      </div>
    </StageLayout>
  );
};
