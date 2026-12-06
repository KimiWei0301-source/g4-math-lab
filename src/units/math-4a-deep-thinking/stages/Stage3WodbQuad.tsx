import React, { useEffect, useState } from 'react';
import { ArrowRight, Check, Crown, Sparkles } from 'lucide-react';
import { Fraction } from '../../../components/Fraction';
import { MissionCard } from '../../../components/MissionCard';
import { RuleBanner } from '../../../components/RuleBanner';
import { StageLayout } from '../../../components/StageLayout';
import { useProgress } from '../../../storage/ProgressContext';
import { formatTwoStepExpression } from '../../../utils/operationsMath';
import type { StageProps } from '../../math-4a-unit09/stages/Stage1TankFiller';
import { MiniGridTriangleSvg } from '../components/DeepThinkingVisuals';
import { DEEP_THINKING_STAGES } from '../data/stages';
import {
  generateDeepStage3Round,
  type DeepStage3Round,
  type WodbCellPayload,
} from '../utils/deepThinkingGenerator';

const WodbCellVisual: React.FC<{ payload: WodbCellPayload; highlight: boolean }> = ({
  payload,
  highlight,
}) => {
  if (payload.domain === 'fraction') {
    return (
      <Fraction
        whole={payload.value.whole}
        numerator={payload.value.numerator}
        denominator={payload.value.denominator}
        size="lg"
        tone={highlight ? 'amber' : 'default'}
      />
    );
  }
  if (payload.domain === 'decimal') {
    return (
      <span className="text-4xl font-black tabular-nums-mono text-slate-900 tracking-tight">
        {payload.text}
      </span>
    );
  }
  if (payload.domain === 'triangle') {
    return <MiniGridTriangleSvg pts={payload.pts} highlight={highlight} />;
  }
  return (
    <span className="text-xl lg:text-2xl font-black tabular-nums-mono text-slate-900 leading-tight text-center px-1">
      {formatTwoStepExpression(payload.expr)}
    </span>
  );
};

/**
 * 數學深度思考館・關卡 3【四選一：誰最特別？】（WODB 無唯一解）
 * 每組四宮格 4 格皆有嚴格唯一理由；採雙回合多視角作答：
 * 任選第 1 格＋正確理由 → 鎖定加冕 → 引導「換個角度再找一個！」→ 選出另一格不同主角＋正確理由即完成！
 */
export const Stage3WodbQuad: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng = Math.random,
}) => {
  const stageMeta = DEEP_THINKING_STAGES[2];
  const { markStageEnter, markMistake, markComplete } = useProgress();

  const [round, setRound] = useState<DeepStage3Round>(() => generateDeepStage3Round(rng));
  const [stepIdx, setStepIdx] = useState(0);
  const [showMission, setShowMission] = useState(true);
  const [showRule, setShowRule] = useState(false);

  const [lockedItemId, setLockedItemId] = useState<string | null>(null);
  const [secondSolvedId, setSecondSolvedId] = useState<string | null>(null);
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [selectedReasonId, setSelectedReasonId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    message: React.ReactNode;
    tone: 'info' | 'hint' | 'success';
  } | null>(null);

  const quad = round.quads[stepIdx];
  const quadSolved = lockedItemId !== null && secondSolvedId !== null;
  const selectedItem = quad.items.find((it) => it.id === selectedItemId) ?? null;
  const lockedItem = quad.items.find((it) => it.id === lockedItemId) ?? null;
  const secondSolvedItem = quad.items.find((it) => it.id === secondSolvedId) ?? null;

  useEffect(() => {
    markStageEnter(unit.id, stageMeta.id);
  }, [markStageEnter, stageMeta.id, unit.id]);

  const resetQuadState = () => {
    setLockedItemId(null);
    setSecondSolvedId(null);
    setSelectedItemId(null);
    setSelectedReasonId(null);
    setFeedback(null);
  };

  const handleSelectCell = (itemId: string) => {
    if (quadSolved || itemId === lockedItemId) return;
    setSelectedItemId(itemId);
    setSelectedReasonId(null);
  };

  const handleSubmit = () => {
    if (quadSolved) return;
    if (!selectedItem) {
      setFeedback({
        message: lockedItemId
          ? '請再從剩下 3 格裡，挑一個不同的主角喔！'
          : '請先在左側四宮格任選 1 格當最特別的主角（A、B、C、D 都可以）！',
        tone: 'hint',
      });
      return;
    }
    if (!selectedReasonId) {
      setFeedback({
        message: `請從右側選出「只有 ${selectedItem.slotLabel} 格符合、其他 3 格都不符」的理由！`,
        tone: 'hint',
      });
      return;
    }

    const pickedReason = selectedItem.reasonChoices.find((c) => c.id === selectedReasonId);
    if (!pickedReason || !pickedReason.isUniqueForItem) {
      markMistake(unit.id, stageMeta.id, `stage3_${quad.id}_${selectedItem.id}`);
      setFeedback({
        message: `再檢查一次其他 3 格喔！這個理由可能不只 ${selectedItem.slotLabel} 格符合，或它其實不符合 ${selectedItem.slotLabel} 格。找找看「只有它獨一無二」的特徵！`,
        tone: 'hint',
      });
      return;
    }

    if (lockedItemId === null) {
      setLockedItemId(selectedItem.id);
      setSelectedItemId(null);
      setSelectedReasonId(null);
      setFeedback({
        message: `視角 1 成功！「${selectedItem.slotLabel} 格」確實最特別（${selectedItem.uniqueReasonText}）。現在換個角度再找一個！`,
        tone: 'success',
      });
    } else {
      setSecondSolvedId(selectedItem.id);
      setSelectedItemId(null);
      setSelectedReasonId(null);
      setFeedback({
        message: `雙視角全破！「${selectedItem.slotLabel} 格」也找到了獨一無二的理由（${selectedItem.uniqueReasonText}）！原來同一題能有這麼多看法！`,
        tone: 'success',
      });
    }
  };

  const handleNext = () => {
    if (stepIdx + 1 < round.quads.length) {
      setStepIdx((prev) => prev + 1);
      resetQuadState();
    } else {
      markComplete(unit.id, stageMeta.id);
      setShowRule(true);
    }
  };

  const handleReplayNewRound = () => {
    const nextRound = generateDeepStage3Round(rng, round.signature);
    setRound(nextRound);
    setStepIdx(0);
    resetQuadState();
    setShowRule(false);
    setShowMission(false);
    markStageEnter(unit.id, stageMeta.id);
  };

  const overlay = showMission ? (
    <MissionCard
      stageLabel={`關卡 3｜${stageMeta.title}`}
      stepCurrent={stepIdx + 1}
      stepTotal={round.quads.length}
      title="沒有唯一標準答案！四格都能當主角"
      onStart={() => setShowMission(false)}
    >
      <p>
        這一關有 <strong>2 組四宮格</strong>，而且神奇的是：<strong>A、B、C、D 每一格都能成為「最特別的那一個」</strong>！
      </p>
      <p>
        每組請找出 <strong>2 個不同視角</strong>：先任選 1 格並配對「<strong>只有它符合</strong>」的理由，完成後再<strong>換個角度找另一格</strong>！
      </p>
    </MissionCard>
  ) : showRule ? (
    <RuleBanner
      stageTitle={stageMeta.title}
      ruleSummary={stageMeta.ruleSummary}
      badge={stageMeta.badge}
      hubLabel={unit.hubLabel ?? '思考館'}
      ruleHeading="思考館館長的一句話祕訣"
      successTag="過關成功・解鎖多視角思維！"
      onBackToHub={onBackToHub}
      onReplayNewRound={handleReplayNewRound}
      onNextStage={onNextStage}
    />
  ) : undefined;

  return (
    <StageLayout
      unit={unit}
      stageNumber={3}
      stageTitle={stageMeta.title}
      stepIndex={stepIdx}
      totalSteps={round.quads.length}
      compactPrompt={
        lockedItemId && !quadSolved
          ? '換個角度再找一個！請從剩下的 3 格裡選出第二位主角，並配對只有它符合的理由。'
          : quad.prompt
      }
      feedbackMessage={feedback?.message ?? null}
      feedbackTone={feedback?.tone ?? 'info'}
      onBackToHub={onBackToHub}
      onReopenMission={() => setShowMission(true)}
      overlay={overlay}
      bottomControls={
        <>
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 text-sm font-black bg-teal-100 text-teal-900 border border-teal-300 px-3 py-1.5 rounded-xl">
              <Sparkles className="w-4 h-4" />
              <span>
                {quadSolved
                  ? '本組進度：2 ∕ 2 視角完成！'
                  : lockedItemId
                    ? '本組進度：1 ∕ 2（換個角度再找一個！）'
                    : '本組進度：0 ∕ 2（先任選 1 格）'}
              </span>
            </span>
          </div>

          <div>
            {!quadSolved ? (
              <button
                id="btn-submit-dt-stage3"
                data-testid="btn-submit-dt-stage3"
                type="button"
                onClick={handleSubmit}
                className="pit-btn px-7 py-3 rounded-2xl bg-teal-700 hover:bg-teal-600 text-white font-black text-lg shadow-[0_4px_0_#115e59] flex items-center gap-2 cursor-pointer"
              >
                <Check className="w-5 h-5 stroke-[3]" />
                <span>{lockedItemId ? '確認第 2 個視角' : '確認第 1 個視角'}</span>
              </button>
            ) : (
              <button
                id="btn-next-dt-stage3"
                data-testid="btn-next-dt-stage3"
                type="button"
                onClick={handleNext}
                className="pit-btn px-7 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-lg shadow-[0_4px_0_#065f46] flex items-center gap-2 cursor-pointer"
              >
                <span>{stepIdx + 1 < round.quads.length ? '下一組四宮格' : '領取多視角星章'}</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            )}
          </div>
        </>
      }
    >
      <div
        data-testid="dt-stage3-board"
        data-pass={quadSolved ? 'done' : lockedItemId ? '2' : '1'}
        data-domain={quad.domain}
        className="w-full max-w-5xl flex flex-col gap-2.5"
      >
        {/* 雙視角引導列 */}
        <div className="flex items-center justify-between gap-3 bg-white rounded-2xl border-2 border-teal-300 px-4 py-2">
          <div className="flex items-center gap-2">
            <span className="text-xs font-black bg-teal-700 text-white px-2.5 py-0.5 rounded-lg">
              {quad.domainBadge}
            </span>
            <h2 className="text-base lg:text-lg font-black text-slate-900">{quad.title}</h2>
          </div>
          {lockedItemId && !quadSolved ? (
            <span
              data-testid="dt-s3-pass2-banner"
              className="text-xs lg:text-sm font-black bg-amber-300 text-slate-950 px-3 py-1 rounded-full animate-pack-pop"
            >
              ★ 視角 1 完成！換個角度再找一個！
            </span>
          ) : (
            <span className="text-xs font-extrabold text-teal-800 bg-teal-50 px-3 py-1 rounded-full border border-teal-200">
              {quadSolved ? '雙視角全部解鎖！' : '4 格都能當主角・先挑 1 格'}
            </span>
          )}
        </div>

        {/* 左：2×2 四宮格；右：唯一理由配對區 */}
        <div className="grid grid-cols-1 md:grid-cols-[1.05fr_1fr] gap-4 items-stretch">
          <div className="grid grid-cols-2 gap-3">
            {quad.items.map((item) => {
              const isLocked = item.id === lockedItemId;
              const isSecond = item.id === secondSolvedId;
              const isSelected = item.id === selectedItemId;

              return (
                <button
                  key={item.id}
                  id={`dt-s3-cell-${item.id}`}
                  data-testid={`dt-s3-cell-${item.id}`}
                  data-slot={item.slotLabel}
                  data-locked={isLocked ? 'true' : 'false'}
                  type="button"
                  disabled={isLocked || quadSolved}
                  onClick={() => handleSelectCell(item.id)}
                  className={`pit-btn touch-target relative min-h-[158px] rounded-3xl border-2 p-3 flex flex-col items-center justify-center gap-2 transition-all ${
                    isLocked
                      ? 'bg-emerald-50 border-emerald-500 cursor-default shadow-[0_3px_0_#047857]'
                      : isSecond
                        ? 'bg-amber-50 border-amber-500 cursor-default shadow-[0_3px_0_#b45309]'
                        : isSelected
                          ? 'bg-amber-50 border-amber-600 ring-3 ring-amber-300 cursor-pointer shadow-[0_4px_0_#b45309]'
                          : 'bg-white hover:bg-teal-50 border-slate-300 hover:border-teal-600 cursor-pointer shadow-[0_3px_0_#cbd5e1]'
                  }`}
                >
                  {/* 左上角代號 */}
                  <span
                    className={`absolute top-2.5 left-2.5 w-7 h-7 rounded-xl text-sm font-black flex items-center justify-center ${
                      isLocked
                        ? 'bg-emerald-600 text-white'
                        : isSecond || isSelected
                          ? 'bg-amber-500 text-white'
                          : 'bg-slate-900 text-white'
                    }`}
                  >
                    {item.slotLabel}
                  </span>

                  {/* 右上角加冕徽標 */}
                  {(isLocked || isSecond) && (
                    <span
                      className={`absolute top-2.5 right-2.5 inline-flex items-center gap-1 text-[11px] font-black px-2 py-0.5 rounded-full ${
                        isLocked
                          ? 'bg-emerald-600 text-white'
                          : 'bg-amber-500 text-slate-950'
                      }`}
                    >
                      <Crown className="w-3.5 h-3.5" />
                      <span>{isLocked ? '視角 1 完成' : '視角 2 完成'}</span>
                    </span>
                  )}

                  <div className="mt-2 flex items-center justify-center">
                    <WodbCellVisual
                      payload={item.data}
                      highlight={isSelected || isLocked || isSecond}
                    />
                  </div>
                </button>
              );
            })}
          </div>

          <section className="bg-white rounded-3xl border-2 border-slate-300 p-4 flex flex-col justify-between gap-3">
            {quadSolved ? (
              <div className="space-y-3 my-auto">
                <div className="text-center">
                  <span className="inline-flex items-center gap-1.5 text-xs font-black bg-emerald-100 text-emerald-800 px-3 py-1 rounded-full">
                    <Crown className="w-4 h-4" />
                    <span>本組雙視角探索完成！</span>
                  </span>
                  <h3 className="text-xl font-black text-slate-900 mt-1.5">你成功換了兩個角度看數學！</h3>
                </div>
                {lockedItem && (
                  <div className="rounded-2xl bg-emerald-50 border-2 border-emerald-300 px-4 py-2.5 text-sm font-extrabold text-emerald-950">
                    視角 1（{lockedItem.slotLabel} 格）：{lockedItem.uniqueReasonText}
                  </div>
                )}
                {secondSolvedItem && (
                  <div className="rounded-2xl bg-amber-50 border-2 border-amber-300 px-4 py-2.5 text-sm font-extrabold text-amber-950">
                    視角 2（{secondSolvedItem.slotLabel} 格）：{secondSolvedItem.uniqueReasonText}
                  </div>
                )}
              </div>
            ) : selectedItem ? (
              <div className="space-y-2.5">
                <div className="bg-teal-50 border-2 border-teal-200 rounded-2xl px-3.5 py-2">
                  <div className="text-xs font-black text-teal-800">
                    {lockedItemId ? '第 2 個視角舉證' : '第 1 個視角舉證'}
                  </div>
                  <div className="text-base font-black text-slate-900">
                    你選了「{selectedItem.slotLabel} 格」── 哪句話<strong>只有它符合</strong>？
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  {selectedItem.reasonChoices.map((choice, idx) => {
                    const isSel = selectedReasonId === choice.id;
                    return (
                      <button
                        key={choice.id}
                        id={`dt-s3-reason-${idx}`}
                        data-testid={`dt-s3-reason-${idx}`}
                        data-unique={choice.isUniqueForItem ? 'true' : 'false'}
                        type="button"
                        onClick={() => setSelectedReasonId(choice.id)}
                        className={`pit-btn touch-target min-h-[56px] rounded-2xl border-2 px-4 py-2 text-left text-sm lg:text-base font-extrabold leading-snug cursor-pointer transition-all ${
                          isSel
                            ? 'bg-teal-700 text-white border-teal-900 shadow-[0_3px_0_#134e4a]'
                            : 'bg-slate-50 hover:bg-teal-50 border-slate-300 text-slate-900'
                        }`}
                      >
                        {choice.text}
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="text-center my-auto space-y-2 px-3">
                <div className="w-12 h-12 mx-auto rounded-2xl bg-teal-100 text-teal-700 flex items-center justify-center">
                  <Sparkles className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-black text-slate-900">
                  {lockedItemId ? '換個角度再找一個！' : '先從左邊挑 1 格主角'}
                </h3>
                <p className="text-sm font-bold text-slate-600 leading-relaxed">
                  {lockedItemId
                    ? '除了剛剛已經加冕的那一格，剩下的 3 格也都各自藏著獨一無二的祕密喔！點一格來看看吧。'
                    : 'A、B、C、D 哪一格都可以！選好之後，這裡會出現 3 個理由讓你挑出「只有它符合」的那一句。'}
                </p>
              </div>
            )}

            {/* 顯示已完成的視角 1 紀錄 */}
            {lockedItem && !quadSolved && (
              <div className="rounded-2xl bg-emerald-50 border border-emerald-300 px-3 py-2 text-xs font-extrabold text-emerald-900 flex items-center gap-1.5">
                <Crown className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>
                  已鎖定視角 1（{lockedItem.slotLabel} 格）：{lockedItem.uniqueReasonText}
                </span>
              </div>
            )}
          </section>
        </div>
      </div>
    </StageLayout>
  );
};
