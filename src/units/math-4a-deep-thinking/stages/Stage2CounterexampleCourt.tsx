import React, { useEffect, useState } from 'react';
import { ArrowRight, Check, RotateCcw, Scale } from 'lucide-react';
import { MissionCard } from '../../../components/MissionCard';
import { NumberPad } from '../../../components/NumberPad';
import { RuleBanner } from '../../../components/RuleBanner';
import { StageLayout } from '../../../components/StageLayout';
import { useProgress } from '../../../storage/ProgressContext';
import {
  evaluateDecimalDigitCounterexample,
  evaluateIsoscelesNonAcuteCounterexample,
  evaluateParenNoChangeCounterexample,
} from '../../../utils/deepThinkingEngine';
import { formatTwoStepExpression } from '../../../utils/operationsMath';
import { samePoint, type GridPoint } from '../../../utils/triangleGeometry';
import { InteractivePegboard } from '../../math-4a-unit06/components/InteractivePegboard';
import type { StageProps } from '../../math-4a-unit09/stages/Stage1TankFiller';
import { DEEP_THINKING_STAGES } from '../data/stages';
import {
  generateDeepStage2Round,
  type CourtVerdict,
  type DeepStage2Round,
} from '../utils/deepThinkingGenerator';

const VERDICT_BUTTONS: {
  id: CourtVerdict;
  label: string;
  desc: string;
  activeClass: string;
}[] = [
  {
    id: 'always',
    label: '永遠成立',
    desc: '怎麼舉例都一定對',
    activeClass: 'bg-emerald-600 text-white border-emerald-800 shadow-[0_3px_0_#065f46]',
  },
  {
    id: 'sometimes',
    label: '有時成立（有反例）',
    desc: '找得到 1 個例子推翻它',
    activeClass: 'bg-violet-600 text-white border-violet-800 shadow-[0_3px_0_#4c1d95]',
  },
  {
    id: 'never',
    label: '絕不成立',
    desc: '不管怎麼做都不可能對',
    activeClass: 'bg-rose-600 text-white border-rose-800 shadow-[0_3px_0_#881337]',
  },
];

/**
 * 數學深度思考館・關卡 2【反例獵人法庭】
 * 判斷命題「永遠／有時／絕不成立」；針對「有時成立」命題，點選後立即在右側打開動手造反例實驗台
 * （7×7 釘板、二位小數雙輸入框＋鍵盤、或左右括號選擇，送出前絕不提前代算或破梗）。
 */
export const Stage2CounterexampleCourt: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng = Math.random,
}) => {
  const stageMeta = DEEP_THINKING_STAGES[1];
  const { markStageEnter, markMistake, markComplete } = useProgress();

  const [round, setRound] = useState<DeepStage2Round>(() => generateDeepStage2Round(rng));
  const [stepIdx, setStepIdx] = useState(0);
  const [showMission, setShowMission] = useState(true);
  const [showRule, setShowRule] = useState(false);

  const [selectedVerdict, setSelectedVerdict] = useState<CourtVerdict | null>(null);
  const [pegPoints, setPegPoints] = useState<GridPoint[]>([]);
  const [decA, setDecA] = useState('');
  const [decB, setDecB] = useState('');
  const [activeDecBox, setActiveDecBox] = useState<'a' | 'b'>('a');
  const [parenChoice, setParenChoice] = useState<'left' | 'right' | null>(null);

  const [solved, setSolved] = useState(false);
  const [feedback, setFeedback] = useState<{
    message: React.ReactNode;
    tone: 'info' | 'hint' | 'success';
  } | null>(null);

  const task = round.tasks[stepIdx];

  useEffect(() => {
    markStageEnter(unit.id, stageMeta.id);
  }, [markStageEnter, stageMeta.id, unit.id]);

  const resetTaskState = () => {
    setSelectedVerdict(null);
    setPegPoints([]);
    setDecA('');
    setDecB('');
    setActiveDecBox('a');
    setParenChoice(null);
    setSolved(false);
    setFeedback(null);
  };

  const handleTogglePegPoint = (pt: GridPoint) => {
    if (solved) return;
    setPegPoints((prev) => {
      if (prev.some((p) => samePoint(p, pt))) {
        return prev.filter((p) => !samePoint(p, pt));
      }
      if (prev.length >= 3) {
        setFeedback({
          message: '已經選滿 3 個頂點了！先點掉其中 1 個金色頂點，再換新位置喔。',
          tone: 'info',
        });
        return prev;
      }
      return [...prev, pt];
    });
  };

  const handleSubmit = () => {
    if (solved) return;
    if (!selectedVerdict) {
      setFeedback({
        message: '請先在左側選出你的判決：「永遠成立」、「有時成立（有反例）」或「絕不成立」！',
        tone: 'hint',
      });
      return;
    }

    if (task.kind === 'static_claim') {
      if (selectedVerdict === task.expectedVerdict) {
        setSolved(true);
        setFeedback({ message: task.explanation, tone: 'success' });
      } else {
        markMistake(unit.id, stageMeta.id, `stage2_static_${task.id}`);
        setFeedback({ message: task.wrongHint, tone: 'hint' });
      }
      return;
    }

    // counterexample_build
    if (selectedVerdict !== 'sometimes') {
      markMistake(unit.id, stageMeta.id, `stage2_verdict_${task.mode}`);
      setFeedback({
        message:
          selectedVerdict === 'always'
            ? '先別急著相信它「永遠成立」喔！想想看，有沒有哪怕 1 個特別的例子會讓這句話破功？'
            : '這句話在有些例子裡是對的，不是「絕不成立」喔！選「有時成立（有反例）」來親手抓破綻吧！',
        tone: 'hint',
      });
      return;
    }

    if (task.mode === 'triangle_pegboard') {
      const res = evaluateIsoscelesNonAcuteCounterexample(pegPoints);
      if (res.valid) {
        const angleZh = res.angleType === 'right' ? '等腰直角' : '等腰鈍角';
        setSolved(true);
        setFeedback({
          message: `漂亮破案！你親手造出了一個「${angleZh}三角形」，直接推翻「等腰一定是銳角」的說法！`,
          tone: 'success',
        });
      } else {
        markMistake(unit.id, stageMeta.id, `stage2_tri_${res.reason}`);
        const msgMap: Record<typeof res.reason, string> = {
          not_enough_points: '請在右側釘板上點滿 3 個頂點，圍成一個三角形再送出喔！',
          duplicate_point: '有兩個頂點重複了，請點選 3 個不同位置的格點。',
          collinear: '這 3 個點排成一條直線，圍不成三角形喔！把其中一點拉開試試。',
          not_isosceles: '你畫出的三角形三條邊不一樣長喔！記得要有「兩條邊一樣長（等腰）」。',
          still_acute: '這是等腰沒錯，但三個角都還小於 90°（仍是銳角）！試著把頂角拉成 90° 直角或更大吧！',
        };
        setFeedback({ message: msgMap[res.reason], tone: 'hint' });
      }
      return;
    }

    if (task.mode === 'decimal_digits') {
      const res = evaluateDecimalDigitCounterexample(decA, decB);
      if (res.valid) {
        setSolved(true);
        setFeedback({
          message: `完美反例！${res.largerText}（${res.largerPlaces} 位小數）比 ${res.smallerText}（${res.smallerPlaces} 位小數）位數少，卻反而比較大！比小數要從高位往低位比，不是比字數長短！`,
          tone: 'success',
        });
      } else {
        markMistake(unit.id, stageMeta.id, `stage2_dec_${res.reason}`);
        const msgMap: Record<typeof res.reason, string> = {
          invalid_input: '請在「數 A」與「數 B」都輸入合法的整數或最多二位小數喔！',
          same_places: '這兩個數的小數位數一樣多！請讓其中一個是一位（或整數）、另一個是二位小數。',
          equal_value: '這兩個數其實一樣大（例如末尾補 0 不變）！我們要找「位數較少，卻嚴格比較大」的反例喔！',
          supports_claim: '這組例子剛好是「位數多的比較大」，還沒有推翻命題喔！試著把位數少的那個「個位或十分位」調大一點！',
        };
        setFeedback({ message: msgMap[res.reason], tone: 'hint' });
      }
      return;
    }

    // ops_parens
    if (!task.baseExpr || !parenChoice) {
      setFeedback({
        message: '請先在右側點選「括在左邊」或「括在右邊」其中一張算式卡再送出舉證！',
        tone: 'hint',
      });
      return;
    }
    const res = evaluateParenNoChangeCounterexample(task.baseExpr, parenChoice);
    if (res.valid) {
      setSolved(true);
      setFeedback({
        message: `舉證成功！原式算出 ${res.originalValue}，加上括號後還是 ${res.withParenValue}！因為括號剛好包住「本來就該先算的乘除」，答案完全沒變！`,
        tone: 'success',
      });
    } else {
      markMistake(unit.id, stageMeta.id, `stage2_ops_${res.reason}`);
      setFeedback({
        message:
          res.reason === 'value_changed'
            ? `這個括號讓答案從 ${res.originalValue} 變成 ${res.withParenValue} 了！想想看「先乘除後加減」，把括號套在原本就先算的那一邊試試！`
            : '這樣加括號會出現不能整除或不夠減的步驟喔！換套另一邊試試看！',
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
    const nextRound = generateDeepStage2Round(rng, round.signature);
    setRound(nextRound);
    setStepIdx(0);
    resetTaskState();
    setShowRule(false);
    setShowMission(false);
    markStageEnter(unit.id, stageMeta.id);
  };

  const overlay = showMission ? (
    <MissionCard
      stageLabel={`關卡 2｜${stageMeta.title}`}
      stepCurrent={stepIdx + 1}
      stepTotal={round.tasks.length}
      title="小小檢察官：抓出 1 個反例就破案！"
      onStart={() => setShowMission(false)}
    >
      <p>
        法庭上有 <strong>3 句數學說法</strong>，請你判定它是<strong>永遠成立</strong>、<strong>有時成立（有反例）</strong>，還是<strong>絕不成立</strong>。
      </p>
      <p>
        遇到「有時成立」的說法，還要親手在右側實驗台<strong>造出 1 個反例</strong>當證據喔！
      </p>
    </MissionCard>
  ) : showRule ? (
    <RuleBanner
      stageTitle={stageMeta.title}
      ruleSummary={stageMeta.ruleSummary}
      badge={stageMeta.badge}
      hubLabel={unit.hubLabel ?? '思考館'}
      ruleHeading="思考館館長的一句話祕訣"
      successTag="過關成功・反例破案達成！"
      onBackToHub={onBackToHub}
      onReplayNewRound={handleReplayNewRound}
      onNextStage={onNextStage}
    />
  ) : undefined;

  return (
    <StageLayout
      unit={unit}
      stageNumber={2}
      stageTitle={stageMeta.title}
      stepIndex={stepIdx}
      totalSteps={round.tasks.length}
      compactPrompt="先讀懂左側數學說法並做出判決；若選「有時成立（有反例）」，請在右側完成舉證！"
      feedbackMessage={feedback?.message ?? null}
      feedbackTone={feedback?.tone ?? 'info'}
      onBackToHub={onBackToHub}
      onReopenMission={() => setShowMission(true)}
      overlay={overlay}
      bottomControls={
        <>
          <div className="flex items-center gap-2">
            <button
              id="btn-reset-dt-stage2"
              type="button"
              disabled={solved}
              onClick={resetTaskState}
              className="pit-btn px-4 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 disabled:opacity-40 border-2 border-slate-300 text-slate-800 font-extrabold text-sm flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>重設本案</span>
            </button>
            <span className="text-sm font-bold text-slate-600 hidden sm:inline">
              案件類型：<strong className="text-violet-800">{task.topicBadge}</strong>
            </span>
          </div>

          <div>
            {!solved ? (
              <button
                id="btn-submit-dt-stage2"
                data-testid="btn-submit-dt-stage2"
                type="button"
                onClick={handleSubmit}
                className="pit-btn px-7 py-3 rounded-2xl bg-violet-700 hover:bg-violet-600 text-white font-black text-lg shadow-[0_4px_0_#4c1d95] flex items-center gap-2 cursor-pointer"
              >
                <Check className="w-5 h-5 stroke-[3]" />
                <span>送出判決與證據</span>
              </button>
            ) : (
              <button
                id="btn-next-dt-stage2"
                data-testid="btn-next-dt-stage2"
                type="button"
                onClick={handleNext}
                className="pit-btn px-7 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-lg shadow-[0_4px_0_#065f46] flex items-center gap-2 cursor-pointer"
              >
                <span>{stepIdx + 1 < round.tasks.length ? '審理下一案' : '領取反例獵人章'}</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            )}
          </div>
        </>
      }
    >
      <div
        data-testid="dt-stage2-board"
        data-kind={task.kind}
        data-mode={task.kind === 'counterexample_build' ? task.mode : 'static'}
        data-expected={task.expectedVerdict}
        data-valid-paren={task.kind === 'counterexample_build' ? task.validPlacement ?? '' : ''}
        className="w-full max-w-5xl grid grid-cols-1 md:grid-cols-[1fr_1.1fr] gap-4 items-center"
      >
        {/* 左側：法庭命題卡 ＋ 三選一判決鈕 */}
        <section className="bg-white rounded-3xl border-2 border-slate-300 p-4 lg:p-5 space-y-3 shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-black bg-violet-100 text-violet-900 px-3 py-1 rounded-full">
              <Scale className="w-3.5 h-3.5" />
              <span>案件 {stepIdx + 1}・{task.topicBadge}</span>
            </span>
            <span className="text-xs font-bold text-slate-500">先判真假</span>
          </div>

          <div className="bg-slate-900 text-amber-100 rounded-2xl px-4 py-4 border-2 border-amber-400/70">
            <p className="text-lg lg:text-xl font-black leading-relaxed">{task.claim}</p>
          </div>

          <div className="flex flex-col gap-2">
            {VERDICT_BUTTONS.map((btn) => {
              const isSel = selectedVerdict === btn.id;
              return (
                <button
                  key={btn.id}
                  id={`dt-s2-verdict-${btn.id}`}
                  data-testid={`dt-s2-verdict-${btn.id}`}
                  type="button"
                  disabled={solved}
                  onClick={() => {
                    setSelectedVerdict(btn.id);
                    setFeedback(null);
                  }}
                  className={`pit-btn touch-target min-h-[54px] rounded-2xl border-2 px-4 py-2 text-left flex items-center justify-between gap-2 cursor-pointer transition-all ${
                    isSel
                      ? btn.activeClass
                      : 'bg-slate-50 hover:bg-violet-50 border-slate-300 text-slate-900'
                  }`}
                >
                  <span className="text-base lg:text-lg font-black">{btn.label}</span>
                  <span className={`text-xs font-bold ${isSel ? 'text-white/90' : 'text-slate-500'}`}>
                    {btn.desc}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* 右側：動手造反例舉證實驗台 */}
        <section className="bg-white rounded-3xl border-2 border-violet-300 p-4 flex flex-col items-center justify-center min-h-[396px] shadow-xs">
          {selectedVerdict !== 'sometimes' ? (
            <div className="text-center max-w-sm space-y-2.5 px-3">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-violet-100 text-violet-700 flex items-center justify-center">
                <Scale className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-black text-slate-900">反例舉證實驗台</h3>
              <p className="text-sm font-bold text-slate-600 leading-relaxed">
                若你覺得這句話「<strong>永遠成立</strong>」或「<strong>絕不成立</strong>」，選好左側判決後直接按下方「<strong>送出判決與證據</strong>」即可。
              </p>
              <p className="text-xs font-bold text-violet-700 bg-violet-50 border border-violet-200 rounded-xl px-3 py-2">
                若你判定「有時成立（有反例）」，這裡會開啟舉證工具讓你親手造出反例！
              </p>
            </div>
          ) : task.kind === 'static_claim' ? (
            <div className="text-center max-w-sm space-y-2.5 px-3">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center">
                <Scale className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-black text-slate-900">已選擇「有時成立（有反例）」</h3>
              <p className="text-sm font-bold text-slate-600 leading-relaxed">
                請按下下方「<strong>送出判決與證據</strong>」，讓法庭檢驗這句話是不是真的存在反例！
              </p>
            </div>
          ) : task.mode === 'triangle_pegboard' ? (
            <div className="flex flex-col items-center gap-1.5">
              <p className="text-xs font-extrabold text-violet-900 bg-violet-50 border border-violet-200 rounded-xl px-3 py-1 text-center">
                {task.buildPrompt}
              </p>
              <InteractivePegboard
                selectedPoints={pegPoints}
                onTogglePoint={handleTogglePegPoint}
                disabled={solved}
                idPrefix="dt-s2-peg"
              />
            </div>
          ) : task.mode === 'decimal_digits' ? (
            <div className="flex flex-col items-center gap-3 w-full">
              <p className="text-xs lg:text-sm font-extrabold text-violet-900 bg-violet-50 border border-violet-200 rounded-xl px-3 py-1.5 text-center w-full">
                {task.buildPrompt}
              </p>

              <div className="flex items-center justify-center gap-3 w-full">
                <button
                  id="dt-s2-dec-box-a"
                  data-testid="dt-s2-dec-box-a"
                  type="button"
                  disabled={solved}
                  onClick={() => setActiveDecBox('a')}
                  className={`touch-target flex-1 max-w-[175px] h-[66px] rounded-2xl border-2 px-3 flex flex-col items-center justify-center cursor-pointer transition-all ${
                    activeDecBox === 'a'
                      ? 'bg-amber-50 border-amber-500 ring-2 ring-amber-300'
                      : 'bg-slate-50 border-slate-300 hover:bg-slate-100'
                  }`}
                >
                  <span className="text-[11px] font-black text-slate-500">數 A（點此輸入）</span>
                  <span className="text-2xl font-black tabular-nums-mono text-slate-900">
                    {decA || '＿'}
                  </span>
                </button>

                <span className="text-sm font-black text-slate-500">對比</span>

                <button
                  id="dt-s2-dec-box-b"
                  data-testid="dt-s2-dec-box-b"
                  type="button"
                  disabled={solved}
                  onClick={() => setActiveDecBox('b')}
                  className={`touch-target flex-1 max-w-[175px] h-[66px] rounded-2xl border-2 px-3 flex flex-col items-center justify-center cursor-pointer transition-all ${
                    activeDecBox === 'b'
                      ? 'bg-amber-50 border-amber-500 ring-2 ring-amber-300'
                      : 'bg-slate-50 border-slate-300 hover:bg-slate-100'
                  }`}
                >
                  <span className="text-[11px] font-black text-slate-500">數 B（點此輸入）</span>
                  <span className="text-2xl font-black tabular-nums-mono text-slate-900">
                    {decB || '＿'}
                  </span>
                </button>
              </div>

              <NumberPad
                idPrefix="dt-s2-pad"
                value={activeDecBox === 'a' ? decA : decB}
                onChange={(next) => {
                  if (activeDecBox === 'a') setDecA(next);
                  else setDecB(next);
                }}
                allowDecimal
                maxDecimalPlaces={2}
                maxDigits={5}
                compact
                disabled={solved}
                onEnter={handleSubmit}
              />
              <span className="text-xs font-bold text-slate-500">
                目前輸入中：<strong>{activeDecBox === 'a' ? '數 A' : '數 B'}</strong>（順序不限，只要位數少的數比較大就成立！）
              </span>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-3.5 w-full max-w-md">
              <p className="text-sm font-extrabold text-violet-900 bg-violet-50 border border-violet-200 rounded-xl px-3.5 py-2 text-center w-full">
                {task.buildPrompt}
              </p>

              {task.baseExpr && (
                <>
                  <div className="w-full rounded-2xl bg-slate-100 border-2 border-slate-300 px-4 py-3 text-center">
                    <div className="text-xs font-black text-slate-500 mb-0.5">原算式（答案先不公開）</div>
                    <div className="text-2xl font-black tabular-nums-mono text-slate-900">
                      {formatTwoStepExpression({ ...task.baseExpr, parens: 'none' })} ＝ ？
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-2.5 w-full">
                    {(['left', 'right'] as const).map((side) => {
                      const isSel = parenChoice === side;
                      const label = side === 'left' ? '把括號套在左邊' : '把括號套在右邊';
                      return (
                        <button
                          key={side}
                          id={`dt-s2-paren-${side}`}
                          data-testid={`dt-s2-paren-${side}`}
                          type="button"
                          disabled={solved}
                          onClick={() => setParenChoice(side)}
                          className={`pit-btn touch-target min-h-[68px] rounded-2xl border-2 px-4 py-2.5 flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-all ${
                            isSel
                              ? 'bg-amber-500 text-white border-amber-800 shadow-[0_3px_0_#92400e]'
                              : 'bg-slate-50 hover:bg-amber-50 border-slate-300 text-slate-900'
                          }`}
                        >
                          <span className={`text-xs font-black ${isSel ? 'text-amber-100' : 'text-slate-500'}`}>
                            {label}
                          </span>
                          <span className="text-2xl font-black tabular-nums-mono">
                            {formatTwoStepExpression({ ...task.baseExpr!, parens: side })} ＝ ？
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          )}
        </section>
      </div>
    </StageLayout>
  );
};
