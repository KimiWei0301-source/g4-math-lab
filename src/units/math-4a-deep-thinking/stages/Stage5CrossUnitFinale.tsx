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
import { formatCentis, parseDecimalInputToCentis } from '../../../utils/decimalMath';
import { evaluateFinaleShield } from '../../../utils/deepThinkingEngine';
import { toTotalCells } from '../../../utils/fractionMath';
import { samePoint, type GridPoint } from '../../../utils/triangleGeometry';
import { InteractivePegboard } from '../../math-4a-unit06/components/InteractivePegboard';
import type { StageProps } from '../../math-4a-unit09/stages/Stage1TankFiller';
import { FinaleBarChartSvg } from '../components/DeepThinkingVisuals';
import { DEEP_THINKING_STAGES } from '../data/stages';
import {
  generateDeepStage5Round,
  type DeepStage5Round,
} from '../utils/deepThinkingGenerator';

const PHASE_NAMES = [
  '表現圖與秒差判讀',
  '油料與裝備整備',
  '冠軍隊徽鍛造',
] as const;

/**
 * 數學深度思考館・關卡 5【F1 × 棒球 × 精靈：跨單元總決賽】
 * 故意「不貼單元編號標籤」！讓孩子連續整合：
 * 1. 長條表現圖 → 最小秒數冠軍 ＋ 二位小數秒差
 * 2. 同分母帶分數油量加總（進位） ＋ 兩步驟預算併式與心算剩餘金額
 * 3. 7×7 格點釘板冠軍護盾幾何鍛造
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

  const [round, setRound] = useState<DeepStage5Round>(() => generateDeepStage5Round(rng));
  const [phaseIdx, setPhaseIdx] = useState<0 | 1 | 2>(0);
  const [showMission, setShowMission] = useState(true);
  const [showRule, setShowRule] = useState(false);

  // Phase 0: chart -> champion & decimal gap
  const [selectedChampionId, setSelectedChampionId] = useState<string | null>(null);
  const [gapInput, setGapInput] = useState('');

  // Phase 1: fraction fuel total + two-step budget expr & remaining
  const [fuelInput, setFuelInput] = useState<FractionValue>(() => ({
    whole: 0,
    numerator: 0,
    denominator: round.phase2.fuelLap1.denominator,
  }));
  const [selectedExprId, setSelectedExprId] = useState<string | null>(null);
  const [remainingInput, setRemainingInput] = useState('');

  // Phase 2: triangle shield on 7x7 pegboard
  const [shieldPoints, setShieldPoints] = useState<GridPoint[]>([]);

  const [phaseSolved, setPhaseSolved] = useState(false);
  const [feedback, setFeedback] = useState<{
    message: React.ReactNode;
    tone: 'info' | 'hint' | 'success';
  } | null>(null);

  const championPlayer =
    round.phase1.players.find((p) => p.id === round.phase1.championId) ?? round.phase1.players[0];

  useEffect(() => {
    markStageEnter(unit.id, stageMeta.id);
  }, [markStageEnter, stageMeta.id, unit.id]);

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
          message: '請先點選「最快的王牌選手」，並用鍵盤輸入「最慢 − 最快」相差幾秒喔！',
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
          message: `判讀精準！${championPlayer.name} 以 ${formatCentis(championPlayer.timeCentis, { fixedTwo: true })} 秒奪冠，比最慢選手快了 ${formatCentis(p1.expectedGapCentis, { fixedTwo: true })} 秒！準備進入整備站！`,
          tone: 'success',
        });
      } else {
        markMistake(unit.id, stageMeta.id, `stage5_p1_${champOk ? 'gap' : 'champ'}`);
        if (!champOk) {
          setFeedback({
            message: '注意賽車計時規則：進站換胎「秒數越小（長條越矮）」代表動作越快喔！再找找最矮的那一根！',
            tone: 'hint',
          });
        } else {
          setFeedback({
            message: '冠軍找對了！再把圖上「最高（最慢）」減去「最矮（最快）」的秒數，注意小數點與百分位借位喔！',
            tone: 'hint',
          });
        }
      }
      return;
    }

    if (phaseIdx === 1) {
      const p2 = round.phase2;
      const d = p2.expectedFuelTotal.denominator;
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
          message: '請同時完成左側「總油量」與右側「選算式 ＋ 輸入剩餘元數」再送出整備喔！',
          tone: 'hint',
        });
        return;
      }

      if (fuelExact && exprOk && remOk) {
        setPhaseSolved(true);
        setFeedback({
          message: `整備完美過關！總油量打包正確，採購後剩下 ${p2.expectedRemaining} 元。最後一步：為 ${championPlayer.name} 鍛造冠軍隊徽！`,
          tone: 'success',
        });
        return;
      }

      markMistake(unit.id, stageMeta.id, 'stage5_p2');
      if (gotCells === targetCells && !fuelExact) {
        setFeedback({
          message: `左側總散格算對囉！但分子超過 ${d} 格，記得把每滿 ${d} 格打包進位成「1 整桶」喔！`,
          tone: 'hint',
        });
      } else if (!fuelExact) {
        setFeedback({
          message: `先檢查左側總油量：把整桶和整桶相加、分子散格和散格相加，滿 ${d} 格記得進位成 1 整桶！`,
          tone: 'hint',
        });
      } else if (!exprOk) {
        setFeedback({
          message: '左側總油量答對了！再看右側：買東西是從預算「扣掉」總花費，記得先算「單價 × 數量」再減喔！',
          tone: 'hint',
        });
      } else {
        setFeedback({
          message: `油量與併式都選對了！再仔細算一次 ${p2.unitPrice} × ${p2.itemCount}，再用 ${p2.budget} 減掉它吧！`,
          tone: 'hint',
        });
      }
      return;
    }

    // Phase 2: triangle shield
    const cond = round.phase3.condition;
    const res = evaluateFinaleShield(shieldPoints, cond, 6);
    if (res.valid) {
      setPhaseSolved(true);
      setFeedback({
        message: `大滿貫達成！${championPlayer.name} 的冠軍護盾鍛造成功，你已準備好領取【深度思考大滿貫金盃】！`,
        tone: 'success',
      });
    } else {
      markMistake(unit.id, stageMeta.id, `stage5_p3_${res.reason ?? 'wrong'}`);
      const hintMap: Record<string, string> = {
        not_enough_points: '請在右側釘板上點滿 3 個頂點，圍成冠軍護盾再送出喔！',
        duplicate_point: '有頂點重複了，請點選 3 個不同位置的格點。',
        collinear: '這 3 個點排成一條直線，圍不成三角形護盾喔！把其中一點拉開試試。',
        touched_bottom: '哎呀！有頂點踩到最底排金色虛線區了，把頂點往上移一排吧！',
        wrong_shape: `還差一點點！請確認護盾同時符合「${cond.label}」，可以數一數格點長度與對照 90° 直角喔！`,
      };
      setFeedback({
        message: hintMap[res.reason ?? 'wrong_shape'],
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
    const nextRound = generateDeepStage5Round(rng, round.signature);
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
        ? `為 ${championPlayer.name} 準備決賽：算出兩圈總油量（滿桶進位），並挑對裝備採購併式與剩餘金額！`
        : `最後一步！在 7×7 釘板為 ${championPlayer.name} 鍛造符合條件的冠軍三角護盾！`;

  const overlay = showMission ? (
    <MissionCard
      stageLabel={`總決賽｜${stageMeta.title}`}
      stepCurrent={phaseIdx + 1}
      stepTotal={3}
      title="拆掉標籤！三合一跨界聯賽總決賽"
      onStart={() => setShowMission(false)}
    >
      <p>
        真實世界的問題不會貼上提醒標籤！你將以全能領隊的身分，連續完成 <strong>3 個串聯任務</strong>：
      </p>
      <p>
        先看圖找出最快的王牌選手與秒差 ➔ 幫他加總油料並計算裝備預算 ➔ 最後親手鍛造冠軍三角護盾，搶下<strong>深度思考大滿貫金盃</strong>！
      </p>
    </MissionCard>
  ) : showRule ? (
    <RuleBanner
      stageTitle={stageMeta.title}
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
      stageTitle={stageMeta.title}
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
              {PHASE_NAMES.map((label, i) => (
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
                      : '送出隊徽檢驗'}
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
                    ? '前進整備站'
                    : phaseIdx === 1
                      ? '前進隊徽鍛造台'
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
                跨界聯賽計時板（F1 進站換胎）
              </span>
              <FinaleBarChartSvg
                players={round.phase1.players}
                selectedId={selectedChampionId}
              />
            </div>

            <div className="flex flex-col items-center gap-2.5">
              <div className="w-full space-y-1.5">
                <div className="text-xs font-black text-slate-700">
                  1. 誰是進站最快（秒數最小）的王牌選手？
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

        {/* 階段 1：油料帶分數加總 ＋ 兩步驟預算併式與心算 */}
        {phaseIdx === 1 && (
          <div className="w-full flex flex-col gap-2">
            <div className="w-full bg-slate-900 text-amber-200 rounded-2xl px-4 py-1.5 text-xs lg:text-sm font-black flex items-center justify-between">
              <span>王牌選手「{championPlayer.name}」晉級整備站！同時完成油料與裝備採購：</span>
              <span className="text-amber-400">雙任務零代算</span>
            </div>

            <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-3 items-stretch">
              {/* 左：油料加總 */}
              <section className="bg-white rounded-3xl border-2 border-amber-300 p-3.5 flex flex-col items-center justify-center gap-3 shadow-xs">
                <span className="text-xs font-black bg-amber-600 text-white px-3 py-0.5 rounded-full">
                  整備 A・賽車兩圈油料總和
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
                  請算出總油量（桶），<strong>滿 {round.phase2.fuelLap1.denominator} 格記得打包進位成整桶</strong>！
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
                    整備 B・棒球聯名裝備採購
                  </span>
                  <p className="text-xs lg:text-sm font-black text-slate-900">
                    預算 {round.phase2.budget} 元，買 {round.phase2.itemCount} 個「{round.phase2.itemName}」（每個 {round.phase2.unitPrice} 元），剩幾元？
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

        {/* 階段 2：冠軍護盾幾何釘板 */}
        {phaseIdx === 2 && (
          <div className="w-full grid grid-cols-1 md:grid-cols-[1fr_auto] gap-5 items-center bg-white rounded-3xl border-2 border-amber-400 p-4 lg:p-5 shadow-xs">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-1.5 text-xs font-black bg-amber-500 text-white px-3 py-1 rounded-full">
                <Shield className="w-4 h-4" />
                <span>精靈隊徽鍛造台・最終決戰</span>
              </div>
              <h2 className="text-2xl font-black text-slate-900">
                為「{championPlayer.name}」鍛造冠軍護盾！
              </h2>
              <div className="bg-slate-900 text-amber-100 rounded-2xl p-4 border-2 border-amber-400 space-y-1.5">
                <div className="text-xs font-black text-amber-400">指定隊徽條件：</div>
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
                在右側 7×7 發光釘板點出 <strong>3 個頂點</strong> 圍成護盾（送出前不會提前顯示形狀名稱），完成後按下方「<strong>送出隊徽檢驗</strong>」就能奪下金盃！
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
