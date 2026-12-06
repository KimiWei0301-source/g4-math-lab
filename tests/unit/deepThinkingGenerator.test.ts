import { describe, expect, it } from 'vitest';
import { formatCentis } from '../../src/utils/decimalMath';
import {
  evaluateDecimalBorrowDesign,
  evaluateFractionBorrowDesign,
  evaluateOpsDirectorAttempt,
  evaluateParenNoChangeCounterexample,
  verifyWodbQuad,
} from '../../src/utils/deepThinkingEngine';
import { packToMixed, toTotalCells } from '../../src/utils/fractionMath';
import {
  generateDeepStage1Round,
  generateDeepStage2Round,
  generateDeepStage3Round,
  generateDeepStage4Round,
  generateDeepStage5Round,
} from '../../src/units/math-4a-deep-thinking/utils/deepThinkingGenerator';

function createSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

describe('deepThinkingGenerator（全 5 關受控隨機出題引擎 100 輪壓力測試）', () => {
  it('關卡 1【變因推演雷達】：連續 100 輪皆含四則／小數／分數各 1 題，選項 4 枚嚴格不重複且僅 1 正解', () => {
    const rng = createSeededRng(202601);
    let prevSig: string | undefined;
    const domainsSeen = new Set<string>();

    for (let i = 0; i < 100; i++) {
      const round = generateDeepStage1Round(rng, prevSig);
      expect(round.tasks).toHaveLength(3);
      expect(round.tasks.map((t) => t.domain)).toEqual(['ops', 'decimal', 'fraction']);
      prevSig = round.signature;

      for (const task of round.tasks) {
        domainsSeen.add(task.domain);
        expect(task.deltaOptions).toHaveLength(4);
        const correctOpts = task.deltaOptions.filter((o) => o.isCorrect);
        expect(correctOpts).toHaveLength(1);
        expect(correctOpts[0].id).toBe(task.correctDeltaId);

        // 確認 id 與視覺顯示內容皆無重複（防止如 d=4, k=3 時出現兩個 3/4）
        const ids = new Set(task.deltaOptions.map((o) => o.id));
        expect(ids.size).toBe(4);
        const displayKeys = new Set(
          task.deltaOptions.map((o) =>
            o.fractionDisplay
              ? `f:${o.fractionDisplay.whole}-${o.fractionDisplay.numerator}-${o.fractionDisplay.denominator}`
              : `t:${o.label}`
          )
        );
        expect(displayKeys.size).toBe(4);

        if (task.expectedDirection === 'same') {
          expect(task.correctDeltaId).toBe('d-0');
        }
      }
    }
    expect(domainsSeen.size).toBe(3);
  });

  it('關卡 2【反例獵人法庭】：連續 100 輪皆為 2 反例建構（不同題型）＋ 1 靜態命題，且涵蓋全部模式', () => {
    const rng = createSeededRng(202602);
    let prevSig: string | undefined;
    const ceModes = new Set<string>();
    const staticVerdicts = new Set<string>();

    for (let i = 0; i < 100; i++) {
      const round = generateDeepStage2Round(rng, prevSig);
      expect(round.tasks).toHaveLength(3);
      prevSig = round.signature;

      const ceTasks = round.tasks.filter((t) => t.kind === 'counterexample_build');
      const staticTasks = round.tasks.filter((t) => t.kind === 'static_claim');
      expect(ceTasks).toHaveLength(2);
      expect(staticTasks).toHaveLength(1);
      expect(ceTasks[0].mode).not.toBe(ceTasks[1].mode);

      staticVerdicts.add(staticTasks[0].expectedVerdict);
      for (const ce of ceTasks) {
        ceModes.add(ce.mode);
        expect(ce.expectedVerdict).toBe('sometimes');
        if (ce.mode === 'ops_parens') {
          expect(ce.baseExpr).toBeDefined();
          expect(ce.validPlacement).toBeDefined();
          const leftRes = evaluateParenNoChangeCounterexample(ce.baseExpr!, 'left');
          const rightRes = evaluateParenNoChangeCounterexample(ce.baseExpr!, 'right');
          expect(Number(leftRes.valid) + Number(rightRes.valid)).toBe(1);
          expect(ce.validPlacement === 'left' ? leftRes.valid : rightRes.valid).toBe(true);
        }
      }
    }

    expect(ceModes).toEqual(new Set(['triangle_pegboard', 'decimal_digits', 'ops_parens']));
    expect(staticVerdicts).toEqual(new Set(['always', 'never']));
  });

  it('關卡 3【WODB 四選一：誰最特別？】：連續 100 輪每組皆通過唯一性數學驗證，且同輪兩組跨主題', () => {
    const rng = createSeededRng(202603);
    let prevSig: string | undefined;
    const domains = new Set<string>();

    for (let i = 0; i < 100; i++) {
      const round = generateDeepStage3Round(rng, prevSig);
      expect(round.quads).toHaveLength(2);
      expect(round.quads[0].domain).not.toBe(round.quads[1].domain);
      prevSig = round.signature;

      for (const quad of round.quads) {
        domains.add(quad.domain);
        const check = verifyWodbQuad(quad.items);
        expect(check.valid, `${quad.id}: ${check.violations.join('; ')}`).toBe(true);
      }
    }

    expect(domains).toEqual(new Set(['fraction', 'decimal', 'triangle', 'ops']));
  });

  it('關卡 4【換你當出題總監】：連續 100 輪四則範例解必可達，且小數／分數借位題皆存在合法解', () => {
    const rng = createSeededRng(202604);
    let prevSig: string | undefined;
    const opsModes = new Set<string>();

    for (let i = 0; i < 100; i++) {
      const round = generateDeepStage4Round(rng, prevSig);
      expect(round.tasks).toHaveLength(3);
      prevSig = round.signature;

      const [tOps, tDec, tFrac] = round.tasks;
      expect(tOps.kind).toBe('ops_build');
      expect(tDec.kind).toBe('decimal_borrow');
      expect(tFrac.kind).toBe('fraction_borrow');

      if (tOps.kind === 'ops_build') {
        opsModes.add(tOps.mode);
        const ia = tOps.tiles.indexOf(tOps.sampleSolution.a);
        const ib = tOps.tiles.indexOf(tOps.sampleSolution.b);
        const ic = tOps.tiles.indexOf(tOps.sampleSolution.c);
        const evalRes = evaluateOpsDirectorAttempt(
          tOps.tiles,
          [ia, ib, ic],
          tOps.op1,
          tOps.op2,
          tOps.sampleSolution.parens,
          tOps.goalValue
        );
        expect(evalRes).toEqual({ valid: true, actualValue: tOps.goalValue });
      }

      if (tDec.kind === 'decimal_borrow') {
        // 構造性驗證：取 b = 1.09（百分位 9），a = target + 1.09 必發生百分位借位
        const bCentis = 109;
        const aCentis = tDec.targetCentis + bCentis;
        const res = evaluateDecimalBorrowDesign(
          formatCentis(aCentis, { fixedTwo: true }),
          formatCentis(bCentis, { fixedTwo: true }),
          tDec.targetCentis
        );
        expect(res.valid).toBe(true);
      }

      if (tFrac.kind === 'fraction_borrow') {
        const d = tFrac.target.denominator;
        const b = { whole: 1, numerator: d - 1, denominator: d };
        const a = { whole: tFrac.target.whole + 2, numerator: tFrac.target.numerator - 1, denominator: d };
        expect(evaluateFractionBorrowDesign(a, b, tFrac.target)).toEqual({ valid: true });
      }
    }

    expect(opsModes).toEqual(new Set(['target', 'max']));
  });

  it('關卡 5【跨單元總決賽】：連續 100 輪三階段數值連貫、無負數、油量強制進位且涵蓋全部護盾條件', () => {
    const rng = createSeededRng(202605);
    let prevSig: string | undefined;
    const shieldLabels = new Set<string>();

    for (let i = 0; i < 100; i++) {
      const round = generateDeepStage5Round(rng, prevSig);
      prevSig = round.signature;

      // Phase 1
      const { players, championId, slowestId, expectedGapCentis } = round.phase1;
      expect(players).toHaveLength(4);
      const times = players.map((p) => p.timeCentis);
      expect(new Set(times).size).toBe(4);
      const minTime = Math.min(...times);
      const maxTime = Math.max(...times);
      expect(minTime).toBeGreaterThanOrEqual(200);
      expect(maxTime).toBeLessThanOrEqual(305);
      expect(players.find((p) => p.id === championId)?.timeCentis).toBe(minTime);
      expect(players.find((p) => p.id === slowestId)?.timeCentis).toBe(maxTime);
      expect(expectedGapCentis).toBe(maxTime - minTime);

      // Phase 2
      const p2 = round.phase2;
      const d = p2.fuelLap1.denominator;
      expect(p2.fuelLap2.denominator).toBe(d);
      expect(p2.fuelLap1.numerator + p2.fuelLap2.numerator).toBeGreaterThan(d);
      const packed = packToMixed(toTotalCells(p2.fuelLap1) + toTotalCells(p2.fuelLap2), d);
      expect(p2.expectedFuelTotal).toEqual(packed);
      expect(p2.expectedRemaining).toBe(p2.budget - p2.unitPrice * p2.itemCount);
      expect(p2.expectedRemaining).toBeGreaterThan(0);
      expect(p2.exprChoices.filter((c) => c.isCorrect)).toHaveLength(1);

      // Phase 3
      shieldLabels.add(round.phase3.condition.label);
    }

    expect(shieldLabels.size).toBe(4);
  });
});
