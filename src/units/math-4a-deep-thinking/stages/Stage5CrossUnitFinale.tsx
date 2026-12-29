import React, { useEffect, useState } from 'react';
import { ArrowRight, Check, RotateCcw, Shield, Trophy } from 'lucide-react';
import { Fraction } from '../../../components/Fraction';
import { FractionStepper } from '../../../components/FractionStepper';
import { MissionCard } from '../../../components/MissionCard';
import { NumberPad } from '../../../components/NumberPad';
import { RuleBanner } from '../../../components/RuleBanner';
import { StageLayout } from '../../../components/StageLayout';
import { useProgress } from '../../../storage/ProgressContext';
import type { FractionValue } from '../../../types/fraction';
import { parseDecimalInputToCentis } from '../../../utils/decimalMath';
import { evaluateFinaleShield } from '../../../utils/deepThinkingEngine';
import { toTotalCells } from '../../../utils/fractionMath';
import { samePoint, type GridPoint } from '../../../utils/triangleGeometry';
import { InteractivePegboard } from '../../math-4a-unit06/components/InteractivePegboard';
import type { StageProps } from '../../math-4a-unit09/stages/Stage1TankFiller';
import { FinaleBarChartSvg } from '../components/DeepThinkingVisuals';
import { DEEP_THINKING_STAGES } from '../data/stages';
import {
  DEEP_STAGE5_SKIN_IDS,
  generateDeepStage5Round,
  type DeepStage5Round,
  type DeepStage5SkinId,
} from '../utils/deepThinkingGenerator';

const DEEP_STAGE5_LAST_SKIN_SESSION_KEY = 'g4_math_lab_dt_s5_last_skin_v1';

function readLastStage5SkinId(): DeepStage5SkinId | undefined {
  try {
    const raw = window.sessionStorage.getItem(DEEP_STAGE5_LAST_SKIN_SESSION_KEY);
    if (raw && (DEEP_STAGE5_SKIN_IDS as readonly string[]).includes(raw)) {
      return raw as DeepStage5SkinId;
    }
  } catch {
    // 忽略無痕或受限環境 sessionStorage 例外
  }
  return undefined;
}

function saveLastStage5SkinId(skinId: DeepStage5SkinId): void {
  try {
    window.sessionStorage.setItem(DEEP_STAGE5_LAST_SKIN_SESSION_KEY, skinId);
  } catch {
    // 忽略無痕或受限環境 sessionStorage 例外
  }
}

/**
 * 數學深度思考館・關卡 5【跨單元總決賽（4 套三階段連貫主題劇本）】
 * 故意「不貼單元編號標籤」！讓孩子連續整合：
 * 1. 長條表現圖 → 最小秒數冠軍 ＋ 二位小數秒差
 * 2. 同分母帶分數加總（進位） ＋ 兩步驟預算併式與心算剩餘金額
 * 3. 7×7 格點釘板冠軍徽章幾何鍛造
 * 全破解鎖【深度思考大滿貫金盃】！
 */
export const Stage5CrossUnitFinale: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng = Math.random,
}) => {
  const stageMeta = DEEP_THINKING_STAGES[4];
  const { markStageEnter, markMistake, markComplete } = useProgress();

  const [round, setRound] = useState<DeepStage5Round>(() =>
    generateDeepStage5Round(rng, undefined, readLastStage5SkinId())
  );
  const [phaseIdx, setPhaseIdx] = useState<0 | 1 | 2>(0);
  const [showMission, setShowMission] = useState(true);
  const [showRule, setShowRule] = useState(false);

  // Phase 0: chart -> champion & decimal gap
  const [selectedChampionId, setSelectedChampionId] = useState<string | null>(null);
  const [gapInput, setGapInput] = useState('');

  // Phase 1: fraction total + two-step budget expr & remaining
  const [fuelInput, setFuelInput] = useState<FractionValue>(() => ({
    whole: 0,
    numerator: 0,
    denominator: round.phase2.fuelLap1.denominator,
  }));
  const [selectedExprId, setSelectedExprId] = useState<string | null>(null);
  const [remainingInput, setRemainingInput] = useState('');

  // Phase 2: triangle emblem on 7x7 pegboard
  const [shieldPoints, setShieldPoints] = useState<GridPoint[]>([]);

  const [phaseSolved, setPhaseSolved] = useState(false);
  const [feedback, setFeedback] = useState<{
    message: React.ReactNode;
    tone: 'info' | 'hint' | 'success';
  } | null>(null);

  useEffect(() => {
    markStageEnter(unit.id, stageMeta.id);
  }, [markStageEnter, stageMeta.id, unit.id]);

  useEffect(() => {
    saveLastStage5SkinId(round.skinId);
  }, [round.skinId]);

  const resetCurrentPhase = (targetRound: DeepStage5Round = round, targetPhase: 0 | 1 | 2 = phaseIdx) => {
    if (targetPhase === 0) {
      setSelectedChampionId(null);
      setGapInput('');
    } else if (targetPhase === 1) {
      setFuelInput({
        whole: 0,
        numerator: 0,
        denominator: targetRound.phase2.fuelLap1.denominator,
      });
      setSelectedExprId(null);
      setRemainingInput('');
    } else {
      setShieldPoints([]);
    }
    setPhaseSolved(false);
    setFeedback(null);
  };

  const handleToggleShieldPoint = (pt: GridPoint) => {
    if (phaseSolved) return;
    setShieldPoints((prev) => {
      if (prev.some((p) => samePoint(p, pt))) {
        return prev.filter((p) => !samePoint(p, pt));
      }
      if (prev.length >= 3) {
        setFeedback({
          message: '已經點滿 3 個頂點了！先點掉其中 1 個金色頂點，再換新位置喔。',
          tone: 'info',
        });
        return prev;
      }
      return [...prev, pt];
    });
  };

  const handleSubmit = () => {
    if (phaseSolved) return;

    if (phaseIdx === 0) {
      const p1 = round.phase1;
      if (!selectedChampionId || gapInput.trim() === '') {
        setFeedback({
          message: p1.emptyHint,
          tone: 'hint',
        });
        return;
      }
      const parsedGap = parseDecimalInputToCentis(gapInput);
      const champOk = selectedChampionId === p1.championId;
      const gapOk = parsedGap.valid && parsedGap.centis === p1.expectedGapCentis;

      if (champOk && gapOk) {
        setPhaseSolved(true);
        setFeedback({
          message: p1.successMessage,
          tone: 'success',
        });
      } else {
        markMistake(unit.id, stageMeta.id, `stage5_p1_${champOk ? 'gap' : 'champ'}`);
        setFeedback({
          message: !champOk ? p1.wrongChampHint : p1.wrongGapHint,
          tone: 'hint',
        });
      }
      return;
    }

    if (phaseIdx === 1) {
      const p2 = round.phase2;
      const targetCells = toTotalCells(p2.expectedFuelTotal);
      const gotCells = toTotalCells(fuelInput);
      const fuelExact =
        fuelInput.whole === p2.expectedFuelTotal.whole &&
        fuelInput.numerator === p2.expectedFuelTotal.numerator;

      const pickedExpr = p2.exprChoices.find((c) => c.id === selectedExprId);
      const exprOk = Boolean(pickedExpr?.isCorrect);
      const remVal = remainingInput.trim() === '' ? NaN : Number(remainingInput);
      const remOk = Number.isInteger(remVal) && remVal === p2.expectedRemaining;

      if (!selectedExprId || remainingInput.trim() === '') {
        setFeedback({
          message: p2.emptyHint,
          tone: 'hint',
        });
        return;
      }

      if (fuelExact && exprOk && remOk) {
        setPhaseSolved(true);
        setFeedback({
          message: p2.successMessage,
          tone: 'success',
        });
        return;
      }

      markMistake(unit.id, stageMeta.id, 'stage5_p2');
      if (gotCells === targetCells && !fuelExact) {
        setFeedback({
          message: p2.unpackedFuelHint,
          tone: 'hint',
        });
      } else if (!fuelExact) {
        setFeedback({
          message: p2.wrongFuelHint,
          tone: 'hint',
        });
      } else if (!exprOk) {
        setFeedback({
          message: p2.wrongExprHint,
          tone: 'hint',
        });
      } else {
        setFeedback({
          message: p2.wrongRemainingHint,
          tone: 'hint',
        });
      }
      return;
    }

    // Phase 2: triangle emblem
    const p3 = round.phase3;
    const res = evaluateFinaleShield(shieldPoints, p3.condition, 6);
    if (res.valid) {
      setPhaseSolved(true);
      setFeedback({
        message: p3.successMessage,
        tone: 'success',
      });
    } else {
      markMistake(unit.id, stageMeta.id, `stage5_p3_${res.reason ?? 'wrong'}`);
      const reasonKey = (res.reason ?? 'wrong_shape') as keyof typeof p3.hints;
      setFeedback({
        message: p3.hints[reasonKey] ?? p3.hints.wrong_shape,
        tone: 'hint',
      });
    }
  };

  const handleNext = () => {
    if (phaseIdx === 0) {
      setPhaseIdx(1);
      resetCurrentPhase(round, 1);
    } else if (phaseIdx === 1) {
      setPhaseIdx(2);
      resetCurrentPhase(round, 2);
    } else {
      markComplete(unit.id, stageMeta.id);
      setShowRule(true);
    }
  };

  const handleReplayNewRound = () => {
    const nextRound = generateDeepStage5Round(rng, round.signature, round.skinId);
    setRound(nextRound);
    setPhaseIdx(0);
    setSelectedChampionId(null);
    setGapInput('');
    setFuelInput({
      whole: 0,
      numerator: 0,
      denominator: nextRound.phase2.fuelLap1.denominator,
    });
    setSelectedExprId(null);
    setRemainingInput('');
    setShieldPoints([]);
    setPhaseSolved(false);
    setFeedback(null);
    setShowRule(false);
    setShowMission(false);
    markStageEnter(unit.id, stageMeta.id);
  };

  const compactPrompt =
    phaseIdx === 0
      ? round.phase1.prompt
      : phaseIdx === 1
        ? round.phase2.prompt
        : round.phase3.prompt;

  const overlay = showMission ? (
    <MissionCard
      stageLabel={`總決賽｜${round.skinTitle}`}
      stepCurrent={phaseIdx + 1}
      stepTotal={3}
      title={round.missionTitle}
      onStart={() => setShowMission(false)}
    >
      <p>
        真實世界的問題不會貼上提醒標籤！你將以全能領隊的身分，連續完成 <strong>3 個串聯任務</strong>：
      </p>
      <p>{round.missionFlowSummary}</p>
    </MissionCard>
  ) : showRule ? (
    <RuleBanner
      stageTitle={round.skinTitle}
      ruleSummary={stageMeta.ruleSummary}
      badge={stageMeta.badge}
      hubLabel={unit.hubLabel ?? '思考館'}
      ruleHeading="思考館最高榮譽講評"
      successTag="大滿貫全破・恭喜奪得金盃！"
      onBackToHub={onBackToHub}
      onReplayNewRound={handleReplayNewRound}
      onNextStage={onNextStage}
    />
  ) : undefined;

  return (
    <StageLayout
      unit={unit}
      stageNumber={5}
      stageTitle={round.skinTitle}
      stepIndex={phaseIdx}
      totalSteps={3}
      compactPrompt={compactPrompt}
      feedbackMessage={feedback?.message ?? null}
      feedbackTone={feedback?.tone ?? 'info'}
      onBackToHub={onBackToHub}
      onReopenMission={() => setShowMission(true)}
      overlay={overlay}
      bottomControls={
        <>
          <div className="flex items-center gap-2">
            <button
              id="btn-reset-dt-stage5"
              type="button"
              disabled={phaseSolved}
              onClick={() => resetCurrentPhase()}
              className="pit-btn px-4 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 disabled:opacity-40 border-2 border-slate-300 text-slate-800 font-extrabold text-sm flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>重設本階段</span>
            </button>
            <div className="hidden sm:flex items-center gap-1.5">
              {round.phaseLabels.map((label, i) => (
                <span
                  key={label}
                  className={`text-xs font-black px-2.5 py-1 rounded-full border ${
                    i === phaseIdx
                      ? 'bg-amber-400 text-slate-950 border-amber-600'
                      : i < phaseIdx
                        ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                        : 'bg-slate-100 text-slate-400 border-slate-200'
                  }`}
                >
                  {i + 1}. {label}
                </span>
              ))}
            </div>
          </div>

          <div>
            {!phaseSolved ? (
              <button
                id="btn-submit-dt-stage5"
                data-testid="btn-submit-dt-stage5"
                type="button"
                onClick={handleSubmit}
                className="pit-btn px-7 py-3 rounded-2xl bg-amber-600 hover:bg-amber-500 text-white font-black text-lg shadow-[0_4px_0_#92400e] flex items-center gap-2 cursor-pointer"
              >
                <Check className="w-5 h-5 stroke-[3]" />
                <span>
                  {phaseIdx === 0
                    ? '送出判讀結果'
                    : phaseIdx === 1
                      ? '確認整備完成'
                      : round.phase3.submitBtnLabel}
                </span>
              </button>
            ) : (
              <button
                id="btn-next-dt-stage5"
                data-testid="btn-next-dt-stage5"
                type="button"
                onClick={handleNext}
                className="pit-btn px-7 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-lg shadow-[0_4px_0_#065f46] flex items-center gap-2 cursor-pointer"
              >
                <span>
                  {phaseIdx === 0
                    ? round.phase1.nextBtnLabel
                    : phaseIdx === 1
                      ? round.phase2.nextBtnLabel
                      : '領取大滿貫金盃'}
                </span>
                {phaseIdx === 2 ? <Trophy className="w-5 h-5" /> : <ArrowRight className="w-5 h-5" />}
              </button>
            )}
          </div>
        </>
      }
    >
      <div
        data-testid="dt-stage5-board"
        data-skin-id={round.skinId}
        data-phase={phaseIdx}
        data-champion={round.phase1.championId}
        data-gap-centis={round.phase1.expectedGapCentis}
        data-fuel-total={JSON.stringify(round.phase2.expectedFuelTotal)}
        data-remaining={round.phase2.expectedRemaining}
        data-condition={JSON.stringify(round.phase3.condition)}
        className="w-full max-w-5xl flex flex-col items-center gap-2.5"
      >
        {/* 階段 0：表現圖判讀 ＋ 小數秒差 */}
        {phaseIdx === 0 && (
          <div className="w-full grid grid-cols-1 md:grid-cols-[auto_1fr] gap-4 items-center bg-white rounded-3xl border-2 border-amber-300 p-4 shadow-xs">
            <div className="flex flex-col items-center gap-1.5">
              <span className="text-xs font-black bg-amber-100 text-amber-950 px-3 py-0.5 rounded-full">
                {round.phase1.boardBadge}
              </span>
              <FinaleBarChartSvg
                players={round.phase1.players}
                selectedId={selectedChampionId}
                chartTitle={round.phase1.chartTitle}
              />
            </div>

            <div className="flex flex-col items-center gap-2.5">
              <div className="w-full space-y-1.5">
                <div className="text-xs font-black text-slate-700">
                  {round.phase1.question1Label}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {round.phase1.players.map((p) => {
                    const isSel = selectedChampionId === p.id;
                    return (
                      <button
                        key={p.id}
                        id={`dt-s5-p1-player-${p.id}`}
                        data-testid={`dt-s5-p1-player-${p.id}`}
                        type="button"
                        disabled={phaseSolved}
                        onClick={() => setSelectedChampionId(p.id)}
                        className={`pit-btn touch-target min-h-[48px] rounded-2xl border-2 px-3 py-1.5 flex items-center justify-center gap-2 text-sm font-black cursor-pointer transition-all ${
                          isSel
                            ? 'bg-amber-500 text-white border-amber-800 shadow-[0_3px_0_#92400e]'
                            : 'bg-slate-50 hover:bg-amber-50 border-slate-300 text-slate-900'
                        }`}
                      >
                        <span
                          className="w-3 h-3 rounded-full shrink-0 border border-white"
                          style={{ backgroundColor: p.teamColor }}
                        />
                        <span>{p.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="w-full flex items-center justify-between gap-2 bg-slate-900 text-white rounded-2xl px-4 py-2">
                <span className="text-xs font-black text-amber-300">
                  2. 最慢 － 最快 相差：
                </span>
                <span className="text-2xl font-black tabular-nums-mono text-white">
                  {gapInput || '＿'} <span className="text-sm text-slate-300">秒</span>
                </span>
              </div>

              <NumberPad
                idPrefix="dt-s5-p1-pad"
                value={gapInput}
                onChange={setGapInput}
                allowDecimal
                maxDecimalPlaces={2}
                maxDigits={5}
                compact
                disabled={phaseSolved}
                onEnter={handleSubmit}
              />
            </div>
          </div>
        )}

        {/* 階段 1：直式分數加總 ＋ 兩步驟預算併式與心算 */}
        {phaseIdx === 1 && (
          <div className="w-full flex flex-col gap-2">
            <div className="w-full bg-slate-900 text-amber-200 rounded-2xl px-4 py-1.5 text-xs lg:text-sm font-black flex items-center justify-between">
              <span>{round.phase2.bannerText}</span>
              <span className="text-amber-400">雙任務零代算</span>
            </div>

            <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-3 items-stretch">
              {/* 左：同分母分數加總 */}
              <section className="bg-white rounded-3xl border-2 border-amber-300 p-3.5 flex flex-col items-center justify-center gap-3 shadow-xs">
                <span className="text-xs font-black bg-amber-600 text-white px-3 py-0.5 rounded-full">
                  {round.phase2.fractionBadge}
                </span>
                <div className="flex items-center justify-center gap-2.5 bg-amber-50 border-2 border-amber-200 rounded-2xl px-5 py-2.5 w-full">
                  <Fraction
                    whole={round.phase2.fuelLap1.whole}
                    numerator={round.phase2.fuelLap1.numerator}
                    denominator={round.phase2.fuelLap1.denominator}
                    size="md"
                  />
                  <span className="text-2xl font-black text-slate-700">＋</span>
                  <Fraction
                    whole={round.phase2.fuelLap2.whole}
                    numerator={round.phase2.fuelLap2.numerator}
                    denominator={round.phase2.fuelLap2.denominator}
                    size="md"
                  />
                  <span className="text-2xl font-black text-slate-500">＝ ？</span>
                </div>
                <p className="text-xs font-bold text-slate-600 text-center">
                  {round.phase2.fractionLeadText}
                  <strong>{round.phase2.fractionCarryText}</strong>！
                </p>
                <FractionStepper
                  idPrefix="dt-s5-p2-fuel"
                  value={fuelInput}
                  onChange={setFuelInput}
                  showWhole
                  lockDenominator
                  maxWhole={7}
                  maxNumerator={round.phase2.fuelLap1.denominator * 2}
                />
              </section>

              {/* 右：裝備採購併式 ＋ 剩餘元數 */}
              <section className="bg-white rounded-3xl border-2 border-emerald-300 p-3 flex flex-col items-center justify-between gap-2 shadow-xs">
                <div className="w-full text-center space-y-0.5">
                  <span className="text-xs font-black bg-emerald-700 text-white px-3 py-0.5 rounded-full">
                    {round.phase2.budgetBadge}
                  </span>
                  <p className="text-xs lg:text-sm font-black text-slate-900">
                    {round.phase2.budgetPrompt}
                  </p>
                </div>

                <div className="w-full flex flex-col gap-1.5">
                  {round.phase2.exprChoices.map((ch, idx) => {
                    const isSel = selectedExprId === ch.id;
                    return (
                      <button
                        key={ch.id}
                        id={`dt-s5-p2-expr-${idx}`}
                        data-testid={`dt-s5-p2-expr-${idx}`}
                        data-correct={ch.isCorrect ? 'true' : 'false'}
                        type="button"
                        disabled={phaseSolved}
                        onClick={() => setSelectedExprId(ch.id)}
                        className={`pit-btn touch-target min-h-[48px] rounded-xl border-2 px-3 py-1 text-base font-black tabular-nums-mono cursor-pointer transition-all ${
                          isSel
                            ? 'bg-emerald-700 text-white border-emerald-900 shadow-[0_2px_0_#064e3b]'
                            : 'bg-slate-50 hover:bg-emerald-50 border-slate-300 text-slate-900'
                        }`}
                      >
                        {ch.text}
                      </button>
                    );
                  })}
                </div>

                <div className="w-full flex items-center justify-between bg-slate-900 text-white rounded-xl px-4 py-1.5">
                  <span className="text-xs font-black text-emerald-300">算出剩下幾元：</span>
                  <span className="text-xl font-black tabular-nums-mono">
                    {remainingInput || '＿'} <span className="text-xs text-slate-300">元</span>
                  </span>
                </div>

                <NumberPad
                  idPrefix="dt-s5-p2-pad"
                  value={remainingInput}
                  onChange={setRemainingInput}
                  maxDigits={4}
                  compact
                  disabled={phaseSolved}
                  onEnter={handleSubmit}
                />
              </section>
            </div>
          </div>
        )}

        {/* 階段 2：冠軍徽章幾何釘板 */}
        {phaseIdx === 2 && (
          <div className="w-full grid grid-cols-1 md:grid-cols-[1fr_auto] gap-5 items-center bg-white rounded-3xl border-2 border-amber-400 p-4 lg:p-5 shadow-xs">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-1.5 text-xs font-black bg-amber-500 text-white px-3 py-1 rounded-full">
                <Shield className="w-4 h-4" />
                <span>{round.phase3.forgeBadge}</span>
              </div>
              <h2 className="text-2xl font-black text-slate-900">
                {round.phase3.heading}
              </h2>
              <div className="bg-slate-900 text-amber-100 rounded-2xl p-4 border-2 border-amber-400 space-y-1.5">
                <div className="text-xs font-black text-amber-400">{round.phase3.conditionTitle}</div>
                <p className="text-base xl:text-xl font-black leading-snug">
                  {round.phase3.condition.label}
                </p>
              </div>
              {round.phase3.condition.avoidBottomRow && (
                <div className="text-xs font-black text-amber-950 bg-amber-100 border-2 border-amber-400 rounded-xl px-3.5 py-2">
                  特別限制：釘板最底排金色虛線區不可放置任何頂點！
                </div>
              )}
              <p className="text-sm font-bold text-slate-600 leading-relaxed">
                在右側 7×7 發光釘板點出 <strong>3 個頂點</strong> 圍成{round.phase3.emblemName}（送出前不會提前顯示形狀名稱），完成後按下方「<strong>{round.phase3.submitBtnLabel}</strong>」就能奪下金盃！
              </p>
            </div>

            <div className="flex justify-center">
              <InteractivePegboard
                selectedPoints={shieldPoints}
                onTogglePoint={handleToggleShieldPoint}
                disabled={phaseSolved}
                markBottomRow={round.phase3.condition.avoidBottomRow}
                idPrefix="dt-s5-p3-peg"
              />
            </div>
          </div>
        )}
      </div>
    </StageLayout>
  );
};
