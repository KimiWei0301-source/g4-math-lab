import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, RotateCcw, RotateCw, Ruler, Sparkles } from 'lucide-react';
import { MissionCard } from '../../../components/MissionCard';
import { RuleBanner } from '../../../components/RuleBanner';
import { StageLayout } from '../../../components/StageLayout';
import { useProgress } from '../../../storage/ProgressContext';
import { SIDE_TYPE_LABELS, type SideType } from '../../../utils/triangleGeometry';
import type { StageProps } from '../../math-4a-unit09/stages/Stage1TankFiller';
import { SideMeasureShieldCanvas } from '../components/VectorShieldCanvas';
import { UNIT06_STAGES } from '../data/stages';
import {
  evaluateStage1Rods,
  generateUnit06Stage1Round,
  type Unit06Stage1Question,
} from '../utils/unit06QuestionGenerator';

export const Stage1SideForge: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng = Math.random,
}) => {
  const stageMeta = UNIT06_STAGES[0];
  const { markStageEnter, markMistake, markComplete } = useProgress();
  const prevSignaturesRef = useRef<Set<string>>(new Set());

  const [tasks, setTasks] = useState<Unit06Stage1Question[]>(() =>
    generateUnit06Stage1Round(rng)
  );
  const [stepIdx, setStepIdx] = useState(0);
  const [showMission, setShowMission] = useState(true);
  const [showRule, setShowRule] = useState(false);
  const [stepSolved, setStepSolved] = useState(false);

  // 題目 1～3（以邊分類）狀態
  const [rotationOffset, setRotationOffset] = useState(0);
  const [rulerMode, setRulerMode] = useState(false);
  const [measuredEdges, setMeasuredEdges] = useState<Set<number>>(() => new Set());
  const [selectedSideType, setSelectedSideType] = useState<SideType | null>(null);

  // 題目 4（自選 3 根能量棒拼裝）狀態
  const [selectedRodIds, setSelectedRodIds] = useState<string[]>([]);
  const [rodFailVisual, setRodFailVisual] = useState<'none' | 'cannot_close' | 'wrong_type'>('none');

  const [feedback, setFeedback] = useState<{
    tone: 'info' | 'hint' | 'success';
    text: React.ReactNode;
  } | null>(null);

  useEffect(() => {
    markStageEnter(unit.id, stageMeta.id);
  }, [markStageEnter, stageMeta.id, unit.id]);

  const currentTask = tasks[stepIdx];

  const setupStep = (idx: number) => {
    setStepIdx(idx);
    setStepSolved(false);
    setRotationOffset(0);
    setRulerMode(false);
    setMeasuredEdges(new Set());
    setSelectedSideType(null);
    setSelectedRodIds([]);
    setRodFailVisual('none');
    setFeedback(null);
    setShowMission(true);
  };

  const handleReplayNewRound = () => {
    prevSignaturesRef.current = new Set(tasks.map((t) => t.signature));
    const nextRound = generateUnit06Stage1Round(rng, prevSignaturesRef.current);
    setTasks(nextRound);
    setShowRule(false);
    markStageEnter(unit.id, stageMeta.id);
    setupStep(0);
  };

  const handleMeasureEdge = (edgeIdx: 0 | 1 | 2) => {
    if (stepSolved) return;
    setRulerMode(true);
    setMeasuredEdges((prev) => {
      const next = new Set(prev);
      next.add(edgeIdx);
      return next;
    });
  };

  const handleCheckClassify = () => {
    if (currentTask.kind !== 'classify_sides' || stepSolved) return;

    if (!selectedSideType) {
      markMistake(unit.id, stageMeta.id, 'no_side_type_selected');
      setFeedback({
        tone: 'hint',
        text: <span>請先從右邊選出這面護盾屬於哪一種三角形，再按下「確認分類」喔！</span>,
      });
      return;
    }

    if (selectedSideType === currentTask.expectedSideType) {
      setStepSolved(true);
      setMeasuredEdges(new Set([0, 1, 2]));
      setFeedback({
        tone: 'success',
        text: (
          <span>
            鍛造檢驗正確！三條邊分別是 <strong>{currentTask.sides.join('、')} 公分</strong>，不管怎麼旋轉都是「
            <strong>{SIDE_TYPE_LABELS[currentTask.expectedSideType]}</strong>」！
          </span>
        ),
      });
      return;
    }

    markMistake(unit.id, stageMeta.id, `wrong_side_${currentTask.expectedSideType}`);
    if (measuredEdges.size < 3) {
      setFeedback({
        tone: 'hint',
        text: (
          <span>
            光看斜放的形狀很容易被騙喔！試著開啟「<strong>能量尺</strong>」把三條邊都量出來，數數看有幾條邊一樣長！
          </span>
        ),
      });
      return;
    }

    setFeedback({
      tone: 'hint',
      text: (
        <span>
          看看你剛量出的三條邊：<strong>{currentTask.sides.join('、')} 公分</strong>！三邊一樣長是正三角形、兩邊一樣長是等腰三角形、三邊都不同是不等邊喔！
        </span>
      ),
    });
  };

  const handleToggleRod = (rodId: string) => {
    if (stepSolved) return;
    setRodFailVisual('none');
    setSelectedRodIds((prev) => {
      if (prev.includes(rodId)) {
        return prev.filter((id) => id !== rodId);
      }
      if (prev.length >= 3) return prev;
      return [...prev, rodId];
    });
  };

  const handleCheckRods = () => {
    if (currentTask.kind !== 'forge_rods' || stepSolved) return;

    const chosenLengths = selectedRodIds
      .map((id) => currentTask.rods.find((r) => r.id === id)?.lengthCm ?? 0)
      .filter((n) => n > 0);
    const evalRes = evaluateStage1Rods(currentTask.targetSideType, chosenLengths);

    if (evalRes.passed) {
      setRodFailVisual('none');
      setStepSolved(true);
      setFeedback({
        tone: 'success',
        text: (
          <span>
            精靈護盾鍛造成功！你選的 <strong>{chosenLengths.join('、')} 公分</strong> 能量棒完美圍成「
            <strong>{SIDE_TYPE_LABELS[currentTask.targetSideType]}</strong>」！
          </span>
        ),
      });
      return;
    }

    if (evalRes.reasonKey === 'need_3_rods') {
      markMistake(unit.id, stageMeta.id, 'rods_need_3');
      setFeedback({
        tone: 'hint',
        text: <span>請先點選剛好 <strong>3 根</strong>能量棒，再按下「鍛造檢驗」喔！</span>,
      });
      return;
    }

    if (evalRes.reasonKey === 'cannot_close') {
      markMistake(unit.id, stageMeta.id, 'rods_triangle_inequality');
      setRodFailVisual('cannot_close');
      const sorted = [...chosenLengths].sort((a, b) => a - b);
      setFeedback({
        tone: 'hint',
        text: (
          <span>
            兩根短棒接不到一起！較短的 <strong>{sorted[0]} ＋ {sorted[1]} ＝ {sorted[0] + sorted[1]} 公分</strong>，沒有比最長的 <strong>{sorted[2]} 公分</strong>還長，圍不成三角形喔！
          </span>
        ),
      });
      return;
    }

    markMistake(unit.id, stageMeta.id, 'rods_wrong_type');
    setRodFailVisual('wrong_type');
    setFeedback({
      tone: 'hint',
      text: (
        <span>
          這三根能量棒能圍成「{evalRes.actualSideType ? SIDE_TYPE_LABELS[evalRes.actualSideType] : '三角形'}」，但任務要鍛造的是「
          <strong>{SIDE_TYPE_LABELS[currentTask.targetSideType]}</strong>」，換一根試試看！
        </span>
      ),
    });
  };

  const handleAdvance = () => {
    if (stepIdx < tasks.length - 1) {
      setupStep(stepIdx + 1);
    } else {
      markComplete(unit.id, stageMeta.id);
      setShowRule(true);
    }
  };

  const taskTitle =
    currentTask.kind === 'classify_sides'
      ? '以邊分類：量測旋轉中的精靈護盾'
      : `能量棒鍛造：拼出「${SIDE_TYPE_LABELS[currentTask.targetSideType]}」`;

  return (
    <StageLayout
      unit={unit}
      stageNumber={stageMeta.stageNumber}
      stageTitle={stageMeta.title}
      stepIndex={stepIdx}
      totalSteps={tasks.length}
      compactPrompt={
        currentTask.kind === 'classify_sides' ? (
          <span>
            這面護盾轉歪了！可點選旋轉或開啟「能量尺」量測三條邊，判斷它屬於哪一種三角形！
          </span>
        ) : (
          <span>
            請從 5 根能量棒中自選 <strong>3 根</strong>，鍛造出一面「
            <strong>{SIDE_TYPE_LABELS[currentTask.targetSideType]}</strong>」護盾！
          </span>
        )
      }
      feedbackMessage={feedback?.text ?? null}
      feedbackTone={feedback?.tone ?? 'info'}
      onBackToHub={onBackToHub}
      onReopenMission={() => setShowMission(true)}
      overlay={
        showMission ? (
          <MissionCard
            stageLabel={`關卡 1｜${stageMeta.title}`}
            stepCurrent={stepIdx + 1}
            stepTotal={tasks.length}
            title={taskTitle}
            onStart={() => setShowMission(false)}
          >
            {currentTask.kind === 'classify_sides' ? (
              <>
                <p>鍛造爐送出一面旋轉中的精靈護盾！光靠眼睛猜很容易受角度影響。</p>
                <p>你可以點擊「旋轉護盾」轉轉看，或開啟「能量尺」親自量出三條邊長，再選出正確的分類！</p>
              </>
            ) : (
              <>
                <p>
                  鍛造爐有 5 根不同長度的能量棒，請你挑選 <strong>3 根</strong>拼出一面「
                  <strong>{SIDE_TYPE_LABELS[currentTask.targetSideType]}</strong>」護盾。
                </p>
                <p>小心挑選喔！如果兩根短的加起來不夠長，可是會接不到一起的！</p>
              </>
            )}
          </MissionCard>
        ) : showRule ? (
          <RuleBanner
            stageTitle={`關卡 1：${stageMeta.title}`}
            ruleSummary={stageMeta.ruleSummary}
            badge={stageMeta.badge}
            hubLabel={unit.hubLabel}
            ruleHeading="道館館主的一句話祕訣"
            onBackToHub={onBackToHub}
            onReplayNewRound={handleReplayNewRound}
            onNextStage={onNextStage}
          />
        ) : null
      }
      bottomControls={
        currentTask.kind === 'classify_sides' ? (
          <>
            <div className="flex items-center gap-2">
              <button
                id="btn-u6-s1-rotate"
                data-testid="u6-s1-rotate"
                type="button"
                disabled={stepSolved}
                onClick={() => setRotationOffset((r) => (r + 30) % 360)}
                className="pit-btn px-4 py-2.5 rounded-2xl bg-indigo-100 hover:bg-indigo-200 disabled:opacity-40 text-indigo-950 border-2 border-indigo-300 font-extrabold text-sm flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <RotateCw className="w-4 h-4" />
                <span>旋轉護盾</span>
              </button>

              <button
                id="btn-u6-s1-ruler"
                data-testid="u6-s1-ruler-toggle"
                type="button"
                disabled={stepSolved}
                onClick={() => setRulerMode((v) => !v)}
                className={`pit-btn px-4 py-2.5 rounded-2xl border-2 font-extrabold text-sm flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                  rulerMode
                    ? 'bg-amber-400 text-slate-950 border-amber-500 shadow-[0_3px_0_#b45309]'
                    : 'bg-slate-200 hover:bg-slate-300 text-slate-800 border-slate-300'
                }`}
              >
                <Ruler className="w-4 h-4" />
                <span>{rulerMode ? '能量尺已開啟' : '開啟能量尺'}</span>
              </button>
            </div>

            {!stepSolved ? (
              <button
                id="btn-submit-u6-stage1"
                type="button"
                onClick={handleCheckClassify}
                className="pit-btn px-7 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-base lg:text-lg shadow-[0_4px_0_#065f46] flex items-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <Check className="w-5 h-5 stroke-[3]" />
                <span>確認分類</span>
              </button>
            ) : (
              <button
                id="btn-next-u6-stage1"
                type="button"
                onClick={handleAdvance}
                className="pit-btn px-7 py-3 rounded-2xl bg-violet-600 hover:bg-violet-500 text-white font-black text-base lg:text-lg shadow-[0_4px_0_#4c1d95] flex items-center gap-2 cursor-pointer animate-pack-pop whitespace-nowrap"
              >
                <span>下一面護盾</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            )}
          </>
        ) : (
          <>
            <button
              id="btn-u6-s1-rods-reset"
              type="button"
              disabled={stepSolved}
              onClick={() => {
                setSelectedRodIds([]);
                setRodFailVisual('none');
                setFeedback(null);
              }}
              className="pit-btn px-4 py-2.5 rounded-2xl bg-slate-200 hover:bg-slate-300 disabled:opacity-35 text-slate-800 border-2 border-slate-300 font-extrabold text-sm flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" />
              <span>重選能量棒</span>
            </button>

            {!stepSolved ? (
              <button
                id="btn-submit-u6-stage1-rods"
                type="button"
                onClick={handleCheckRods}
                className="pit-btn px-7 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-base lg:text-lg shadow-[0_4px_0_#065f46] flex items-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <Sparkles className="w-5 h-5" />
                <span>鍛造檢驗</span>
              </button>
            ) : (
              <button
                id="btn-next-u6-stage1"
                type="button"
                onClick={handleAdvance}
                className="pit-btn px-7 py-3 rounded-2xl bg-violet-600 hover:bg-violet-500 text-white font-black text-base lg:text-lg shadow-[0_4px_0_#4c1d95] flex items-center gap-2 cursor-pointer animate-pack-pop whitespace-nowrap"
              >
                <span>領取水晶盾與祕訣</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            )}
          </>
        )
      }
    >
      {/* ==================== 題目 1～3：旋轉與能量尺邊長分類 ==================== */}
      {currentTask.kind === 'classify_sides' && (
        <div
          data-question-signature={currentTask.signature}
          data-testid="u6-stage1-classify-board"
          className="w-full bg-white rounded-3xl border-2 border-slate-300 px-5 py-3.5 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center"
        >
          {/* 左側：精靈護盾畫布 ＋ 三邊量尺快捷按鈕 */}
          <div className="lg:col-span-6 flex flex-col items-center gap-2.5">
            <SideMeasureShieldCanvas
              sides={currentTask.sides}
              rotationDeg={(currentTask.initialRotationDeg + rotationOffset) % 360}
              measuredEdges={measuredEdges}
              rulerMode={rulerMode}
              onMeasureEdge={handleMeasureEdge}
            />

            <div className="flex items-center gap-2">
              {(['AB', 'BC', 'CA'] as const).map((edgeLabel, idx) => {
                const eIdx = idx as 0 | 1 | 2;
                const measured = measuredEdges.has(eIdx);
                return (
                  <button
                    key={edgeLabel}
                    id={`btn-u6-s1-edge-${eIdx}`}
                    data-testid={`u6-s1-edge-${eIdx}`}
                    type="button"
                    disabled={stepSolved}
                    onClick={() => handleMeasureEdge(eIdx)}
                    className={`touch-target px-3.5 py-2 rounded-xl border-2 text-xs font-black cursor-pointer transition-colors whitespace-nowrap ${
                      measured
                        ? 'bg-amber-100 border-amber-500 text-amber-950'
                        : 'bg-slate-100 hover:bg-sky-50 border-slate-300 text-slate-800'
                    }`}
                  >
                    {measured ? `邊 ${edgeLabel}：${currentTask.sides[eIdx]} 公分` : `量邊 ${edgeLabel}`}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 右側：三種邊長分類大選擇卡片 */}
          <div className="lg:col-span-6 bg-slate-50 rounded-2xl border-2 border-slate-200 p-4 space-y-2.5">
            <h2 className="text-sm font-black text-slate-900">
              量完邊長後，請選出這面護盾的種類：
            </h2>
            <div className="flex flex-col gap-2.5">
              {(['equilateral', 'isosceles', 'scalene'] as const).map((sideType) => {
                const selected = selectedSideType === sideType;
                return (
                  <button
                    key={sideType}
                    id={`btn-u6-s1-type-${sideType}`}
                    data-testid={`u6-s1-type-${sideType}`}
                    type="button"
                    disabled={stepSolved}
                    onClick={() => setSelectedSideType(sideType)}
                    className={`pit-btn w-full text-left rounded-2xl border-2 px-4 py-3 flex items-center justify-between cursor-pointer disabled:cursor-default ${
                      selected
                        ? 'bg-violet-100 border-violet-600 ring-2 ring-violet-300 text-violet-950 shadow-[0_3px_0_#6d28d9]'
                        : 'bg-white hover:bg-slate-100 border-slate-300 text-slate-900 shadow-[0_3px_0_#cbd5e1]'
                    }`}
                  >
                    <span className="text-lg font-black">{SIDE_TYPE_LABELS[sideType]}</span>
                    <span className="text-xs font-bold text-slate-600">
                      {sideType === 'equilateral'
                        ? '三條邊一樣長'
                        : sideType === 'isosceles'
                          ? '兩條邊一樣長'
                          : '三條邊都不一樣長'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ==================== 題目 4：自選 3 根能量棒拼裝護盾 ==================== */}
      {currentTask.kind === 'forge_rods' && (
        <div
          data-question-signature={currentTask.signature}
          data-testid="u6-stage1-rods-board"
          className="w-full bg-white rounded-3xl border-2 border-slate-300 px-5 py-4 flex flex-col gap-3"
        >
          <div className="bg-indigo-950 text-white rounded-2xl px-5 py-3 flex items-center justify-between gap-4 flex-wrap">
            <div className="text-base lg:text-lg font-black">
              鍛造目標：挑選 <strong className="text-amber-300">3 根能量棒</strong> 拼出「
              <strong className="text-amber-300">
                {SIDE_TYPE_LABELS[currentTask.targetSideType]}
              </strong>
              」
            </div>
            <span className="text-xs font-extrabold bg-indigo-900 border border-indigo-700 text-sky-200 px-3 py-1 rounded-full">
              已選擇 {selectedRodIds.length} ∕ 3 根
            </span>
          </div>

          {/* 5 根依公分比例繪製的發光能量棒 */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-2.5">
            {currentTask.rods.map((rod, idx) => {
              const selected = selectedRodIds.includes(rod.id);
              const barPct = Math.min(100, Math.max(24, Math.round((rod.lengthCm / 17) * 100)));
              return (
                <button
                  key={rod.id}
                  id={`btn-u6-s1-rod-${idx}`}
                  data-testid={`u6-s1-rod-${idx}`}
                  data-length={rod.lengthCm}
                  data-selected={selected ? 'true' : 'false'}
                  type="button"
                  disabled={stepSolved}
                  onClick={() => handleToggleRod(rod.id)}
                  className={`pit-btn rounded-2xl border-2 p-3 flex flex-col items-center justify-between gap-2.5 cursor-pointer disabled:cursor-default ${
                    selected
                      ? 'bg-violet-100 border-violet-600 ring-2 ring-violet-300 shadow-[0_4px_0_#6d28d9]'
                      : 'bg-slate-50 hover:bg-slate-100 border-slate-300 shadow-[0_3px_0_#cbd5e1]'
                  }`}
                >
                  <span className="text-xs font-extrabold text-slate-500">能量棒 #{idx + 1}</span>
                  <div className="w-full h-6 bg-slate-200 rounded-full overflow-hidden flex items-center px-1">
                    <div
                      className={`h-3.5 rounded-full transition-all ${
                        selected ? 'bg-violet-600' : 'bg-sky-500'
                      }`}
                      style={{ width: `${barPct}%` }}
                    />
                  </div>
                  <span className="text-lg font-black text-slate-950 tabular-nums-mono">
                    {rod.lengthCm} 公分
                  </span>
                </button>
              );
            })}
          </div>

          {/* 違反三角不等式時的視覺動畫提示（僅答錯時出現） */}
          {rodFailVisual === 'cannot_close' && (
            <div
              data-testid="u6-s1-rod-gap-alert"
              className="bg-amber-50 border-2 border-amber-400 rounded-2xl px-4 py-2.5 flex items-center justify-center gap-4 animate-gentle-wiggle"
            >
              <svg width="160" height="44" viewBox="0 0 160 44" aria-hidden="true" className="shrink-0">
                <line x1="12" y1="34" x2="148" y2="34" stroke="#0F172A" strokeWidth="5" strokeLinecap="round" />
                <line x1="12" y1="34" x2="54" y2="14" stroke="#7C3AED" strokeWidth="5" strokeLinecap="round" />
                <line x1="148" y1="34" x2="108" y2="14" stroke="#0284C7" strokeWidth="5" strokeLinecap="round" />
                <line x1="60" y1="14" x2="102" y2="14" stroke="#EF4444" strokeWidth="2.5" strokeDasharray="4 4" />
              </svg>
              <span className="text-sm font-black text-amber-950">
                能量棒接不到一起！兩根較短的加起來太短了，中間合不起來喔！
              </span>
            </div>
          )}
        </div>
      )}
    </StageLayout>
  );
};
