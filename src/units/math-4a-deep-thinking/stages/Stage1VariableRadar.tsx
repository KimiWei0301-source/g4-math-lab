import React, { useEffect, useState } from 'react';
import { ArrowDown, ArrowRight, ArrowUp, Check, Equal, Eye, RotateCcw } from 'lucide-react';
import { Fraction } from '../../../components/Fraction';
import { MissionCard } from '../../../components/MissionCard';
import { RuleBanner } from '../../../components/RuleBanner';
import { StageLayout } from '../../../components/StageLayout';
import { useProgress } from '../../../storage/ProgressContext';
import type { PerturbDirection } from '../../../utils/deepThinkingEngine';
import type { StageProps } from '../../math-4a-unit09/stages/Stage1TankFiller';
import { DEEP_THINKING_STAGES } from '../data/stages';
import {
  generateDeepStage1Round,
  type DeepStage1Round,
  type DeepStage1Task,
  type Stage1StructureSegment,
} from '../utils/deepThinkingGenerator';

const DIRECTION_OPTIONS: {
  id: PerturbDirection;
  label: string;
  sub: string;
  Icon: typeof ArrowUp;
  activeClass: string;
}[] = [
  {
    id: 'bigger',
    label: '變大',
    sub: '新答案 ＞ 原答案',
    Icon: ArrowUp,
    activeClass: 'bg-rose-600 text-white border-rose-800 shadow-[0_3px_0_#881337]',
  },
  {
    id: 'smaller',
    label: '變小',
    sub: '新答案 ＜ 原答案',
    Icon: ArrowDown,
    activeClass: 'bg-sky-600 text-white border-sky-800 shadow-[0_3px_0_#075985]',
  },
  {
    id: 'same',
    label: '不變',
    sub: '新答案 ＝ 原答案',
    Icon: Equal,
    activeClass: 'bg-emerald-600 text-white border-emerald-800 shadow-[0_3px_0_#065f46]',
  },
];

function isExpressionTask(task: DeepStage1Task): boolean {
  const joined = task.beforeSegments.map((s) => s.text ?? '').join('');
  return /[＋－×÷]/.test(joined);
}

const SegmentLine: React.FC<{
  segments: Stage1StructureSegment[];
  showStructure: boolean;
  appendUnknown: boolean;
}> = ({ segments, showStructure, appendUnknown }) => (
  <div className="flex items-center justify-center flex-wrap gap-1 text-2xl lg:text-3xl font-black tabular-nums-mono text-slate-900 min-h-[68px]">
    {segments.map((seg, idx) => {
      const highlightClass = showStructure
        ? seg.changed
          ? 'bg-amber-200 text-amber-950 px-2 py-0.5 rounded-xl ring-2 ring-amber-500 shadow-xs'
          : 'opacity-40 grayscale'
        : '';

      if (seg.fraction) {
        return (
          <span
            key={idx}
            data-changed={seg.changed ? 'true' : 'false'}
            className={`inline-flex items-center transition-all ${highlightClass}`}
          >
            <Fraction
              whole={seg.fraction.whole}
              numerator={seg.fraction.numerator}
              denominator={seg.fraction.denominator}
              size="md"
              tone={showStructure && seg.changed ? 'amber' : 'default'}
            />
          </span>
        );
      }

      return (
        <span
          key={idx}
          data-changed={seg.changed ? 'true' : 'false'}
          className={`inline-flex items-center transition-all ${highlightClass}`}
        >
          {seg.text}
        </span>
      );
    })}
    {appendUnknown && (
      <span
        className={`inline-flex items-center text-slate-500 ml-1 ${
          showStructure ? 'opacity-50' : ''
        }`}
      >
        ＝ ？
      </span>
    )}
  </div>
);

/**
 * 數學深度思考館・關卡 1【變因推演雷達】
 * 低計算、高思考：送出前隱藏完整算式答案，預設不給提示；答錯後才展開結構對照（灰化未變區塊、高亮變動區塊）。
 */
export const Stage1VariableRadar: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng = Math.random,
}) => {
  const stageMeta = DEEP_THINKING_STAGES[0];
  const { markStageEnter, markMistake, markComplete } = useProgress();

  const [round, setRound] = useState<DeepStage1Round>(() => generateDeepStage1Round(rng));
  const [stepIdx, setStepIdx] = useState(0);
  const [showMission, setShowMission] = useState(true);
  const [showRule, setShowRule] = useState(false);

  const [selectedDir, setSelectedDir] = useState<PerturbDirection | null>(null);
  const [selectedDeltaId, setSelectedDeltaId] = useState<string | null>(null);
  const [showStructure, setShowStructure] = useState(false);
  const [solved, setSolved] = useState(false);
  const [feedback, setFeedback] = useState<{
    message: React.ReactNode;
    tone: 'info' | 'hint' | 'success';
  } | null>(null);

  const task = round.tasks[stepIdx];
  const appendUnknown = isExpressionTask(task);

  useEffect(() => {
    markStageEnter(unit.id, stageMeta.id);
  }, [markStageEnter, stageMeta.id, unit.id]);

  const resetTaskState = () => {
    setSelectedDir(null);
    setSelectedDeltaId(null);
    setShowStructure(false);
    setSolved(false);
    setFeedback(null);
  };

  const handleSubmit = () => {
    if (solved) return;
    if (!selectedDir || !selectedDeltaId) {
      setFeedback({
        message: '請先選出「變大／變小／不變」的方向，再選出「相差多少」喔！',
        tone: 'hint',
      });
      return;
    }

    const dirOk = selectedDir === task.expectedDirection;
    const deltaOk = selectedDeltaId === task.correctDeltaId;

    if (dirOk && deltaOk) {
      setSolved(true);
      setShowStructure(true);
      setFeedback({
        message: `洞察滿分！${task.causalExplain}`,
        tone: 'success',
      });
      return;
    }

    setShowStructure(true);
    if (!dirOk && !deltaOk) {
      markMistake(unit.id, stageMeta.id, `stage1_${task.domain}_both`);
      setFeedback({
        message: '已幫你把「沒變的部分淡化、有變的部分標成金色」！先比比看金色框變多還是變少，再想想它在算式裡是被加、被減還是被乘！',
        tone: 'hint',
      });
    } else if (!dirOk) {
      markMistake(unit.id, stageMeta.id, `stage1_${task.domain}_direction`);
      setFeedback({
        message: '「相差多少」猜對囉！再看一下金色變動區塊前面的運算符號（多扣掉反而會變小喔），重新確認方向！',
        tone: 'hint',
      });
    } else {
      markMistake(unit.id, stageMeta.id, `stage1_${task.domain}_delta`);
      setFeedback({
        message: '變化方向完全正確！再盯緊金色變動區塊，想想它佔了幾份或在哪一個位值上，調整「相差多少」！',
        tone: 'hint',
      });
    }
  };

  const handleNext = () => {
    if (stepIdx + 1 < round.tasks.length) {
      setStepIdx((prev) => prev + 1);
      resetTaskState();
    } else {
      markComplete(unit.id, stageMeta.id);
      setShowRule(true);
    }
  };

  const handleReplayNewRound = () => {
    const nextRound = generateDeepStage1Round(rng, round.signature);
    setRound(nextRound);
    setStepIdx(0);
    resetTaskState();
    setShowRule(false);
    setShowMission(false);
    markStageEnter(unit.id, stageMeta.id);
  };

  const overlay = showMission ? (
    <MissionCard
      stageLabel={`關卡 1｜${stageMeta.title}`}
      stepCurrent={stepIdx + 1}
      stepTotal={round.tasks.length}
      title="不硬算！用眼睛抓出「變因」"
      onStart={() => setShowMission(false)}
    >
      <p>
        這一關共有 <strong>3 題</strong>（四則、小數、分數各 1 題），算式結果都先藏成「<strong>？</strong>」。
      </p>
      <p>
        先別急著拿紙筆硬算！仔細比對「原本」和「改變後」差在哪裡，判斷答案會<strong>變大、變小還是不變</strong>，並選出<strong>相差多少</strong>！
      </p>
    </MissionCard>
  ) : showRule ? (
    <RuleBanner
      stageTitle={stageMeta.title}
      ruleSummary={stageMeta.ruleSummary}
      badge={stageMeta.badge}
      hubLabel={unit.hubLabel ?? '思考館'}
      ruleHeading="思考館館長的一句話祕訣"
      successTag="過關成功・解鎖變因雷達！"
      onBackToHub={onBackToHub}
      onReplayNewRound={handleReplayNewRound}
      onNextStage={onNextStage}
    />
  ) : undefined;

  return (
    <StageLayout
      unit={unit}
      stageNumber={1}
      stageTitle={stageMeta.title}
      stepIndex={stepIdx}
      totalSteps={round.tasks.length}
      compactPrompt={task.prompt}
      feedbackMessage={feedback?.message ?? null}
      feedbackTone={feedback?.tone ?? 'info'}
      onBackToHub={onBackToHub}
      onReopenMission={() => setShowMission(true)}
      overlay={overlay}
      bottomControls={
        <>
          <div className="flex items-center gap-2">
            <button
              id="btn-reset-dt-stage1"
              type="button"
              disabled={solved}
              onClick={() => {
                setSelectedDir(null);
                setSelectedDeltaId(null);
              }}
              className="pit-btn px-4 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 disabled:opacity-40 border-2 border-slate-300 text-slate-800 font-extrabold text-sm flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>清除選擇</span>
            </button>
            <span className="text-sm font-bold text-slate-600 hidden sm:inline">
              本題主題：<strong className="text-amber-800">{task.domainBadge}</strong>
            </span>
          </div>

          <div className="flex items-center gap-3">
            {!solved ? (
              <button
                id="btn-submit-dt-stage1"
                data-testid="btn-submit-dt-stage1"
                type="button"
                onClick={handleSubmit}
                className="pit-btn px-7 py-3 rounded-2xl bg-amber-600 hover:bg-amber-500 text-white font-black text-lg shadow-[0_4px_0_#92400e] flex items-center gap-2 cursor-pointer"
              >
                <Check className="w-5 h-5 stroke-[3]" />
                <span>送出雷達預測</span>
              </button>
            ) : (
              <button
                id="btn-next-dt-stage1"
                data-testid="btn-next-dt-stage1"
                type="button"
                onClick={handleNext}
                className="pit-btn px-7 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-lg shadow-[0_4px_0_#065f46] flex items-center gap-2 cursor-pointer"
              >
                <span>{stepIdx + 1 < round.tasks.length ? '挑戰下一題' : '領取變因雷達章'}</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            )}
          </div>
        </>
      }
    >
      <div
        data-testid="dt-stage1-board"
        data-direction={task.expectedDirection}
        data-correct-delta={task.correctDeltaId}
        data-domain={task.domain}
        className="w-full max-w-5xl flex flex-col gap-3"
      >
        {/* 1. 原式 vs 新式對照區（送出前隱藏答案，答錯或過關後才展開結構高亮） */}
        <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] items-center gap-3">
          <div className="bg-white rounded-3xl border-2 border-slate-300 px-5 py-3.5 shadow-xs text-center">
            <div className="inline-flex items-center gap-1.5 text-xs font-black bg-slate-200 text-slate-700 px-3 py-0.5 rounded-full mb-1.5">
              <span>原本</span>
              <span>・</span>
              <span>{task.domainBadge}</span>
            </div>
            <SegmentLine
              segments={task.beforeSegments}
              showStructure={showStructure}
              appendUnknown={appendUnknown}
            />
          </div>

          <div className="hidden md:flex flex-col items-center justify-center px-1">
            <div className="w-11 h-11 rounded-2xl bg-amber-500 text-white flex items-center justify-center shadow-sm">
              <ArrowRight className="w-6 h-6 stroke-[3]" />
            </div>
            <span className="text-[11px] font-black text-amber-800 mt-1">改變後</span>
          </div>

          <div className="bg-gradient-to-br from-amber-50 to-white rounded-3xl border-2 border-amber-400 px-5 py-3.5 shadow-xs text-center">
            <div className="inline-flex items-center gap-1.5 text-xs font-black bg-amber-500 text-white px-3 py-0.5 rounded-full mb-1.5">
              <span>新題目</span>
              <span>・</span>
              <span>答案先保密</span>
            </div>
            <SegmentLine
              segments={task.afterSegments}
              showStructure={showStructure}
              appendUnknown={appendUnknown}
            />
          </div>
        </div>

        {/* 結構透視提示條（預設隱藏，僅答錯或答對後展開） */}
        {showStructure && (
          <div
            data-testid="dt-s1-structure-hint"
            className="bg-amber-50 border-2 border-amber-400 rounded-2xl px-4 py-2 flex items-center gap-2.5 text-sm font-extrabold text-amber-950"
          >
            <Eye className="w-5 h-5 text-amber-700 shrink-0" />
            <span>
              {solved
                ? `結構透視解析：${task.causalExplain}`
                : '結構透視已開啟：灰色代表「完全沒變」，金色外框才是「唯一變動的地方」── 盯緊金色框推推看！'}
            </span>
          </div>
        )}

        {/* 2. 作答區：步驟 A 選方向 ＋ 步驟 B 選相差多少 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <section className="bg-white rounded-3xl border-2 border-slate-300 p-4 space-y-2.5">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-lg bg-slate-900 text-amber-300 text-xs font-black flex items-center justify-center">
                1
              </span>
              <h2 className="text-base font-black text-slate-900">新答案會怎麼變？</h2>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {DIRECTION_OPTIONS.map(({ id, label, sub, Icon, activeClass }) => {
                const isSel = selectedDir === id;
                return (
                  <button
                    key={id}
                    id={`dt-s1-dir-${id}`}
                    data-testid={`dt-s1-dir-${id}`}
                    type="button"
                    disabled={solved}
                    onClick={() => setSelectedDir(id)}
                    className={`pit-btn touch-target rounded-2xl border-2 px-2 py-3 flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-all ${
                      isSel
                        ? activeClass
                        : 'bg-slate-50 hover:bg-amber-50 border-slate-300 text-slate-900'
                    }`}
                  >
                    <Icon className="w-5 h-5 stroke-[3]" />
                    <span className="text-lg font-black">{label}</span>
                    <span className={`text-[10px] font-bold ${isSel ? 'text-white/90' : 'text-slate-500'}`}>
                      {sub}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="bg-white rounded-3xl border-2 border-slate-300 p-4 space-y-2.5">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-lg bg-slate-900 text-amber-300 text-xs font-black flex items-center justify-center">
                2
              </span>
              <h2 className="text-base font-black text-slate-900">新舊答案相差多少？</h2>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {task.deltaOptions.map((opt, idx) => {
                const isSel = selectedDeltaId === opt.id;
                return (
                  <button
                    key={opt.id}
                    id={`dt-s1-delta-${idx}`}
                    data-testid={`dt-s1-delta-${idx}`}
                    data-delta-id={opt.id}
                    data-correct={opt.isCorrect ? 'true' : 'false'}
                    type="button"
                    disabled={solved}
                    onClick={() => setSelectedDeltaId(opt.id)}
                    className={`pit-btn touch-target min-h-[58px] rounded-2xl border-2 px-3 py-2 flex items-center justify-center gap-1.5 font-black text-base cursor-pointer transition-all ${
                      isSel
                        ? 'bg-amber-500 text-white border-amber-800 shadow-[0_3px_0_#92400e]'
                        : 'bg-slate-50 hover:bg-amber-50 border-slate-300 text-slate-900'
                    }`}
                  >
                    {opt.fractionDisplay ? (
                      <>
                        <span>相差</span>
                        <Fraction
                          whole={opt.fractionDisplay.whole}
                          numerator={opt.fractionDisplay.numerator}
                          denominator={opt.fractionDisplay.denominator}
                          size="sm"
                          tone={isSel ? 'light' : 'default'}
                        />
                      </>
                    ) : (
                      <span>{opt.label}</span>
                    )}
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </StageLayout>
  );
};
