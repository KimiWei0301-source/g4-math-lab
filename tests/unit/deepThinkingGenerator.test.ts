import { describe, expect, it } from 'vitest';
import { formatCentis } from '../../src/utils/decimalMath';
import {
  evaluateDecimalBorrowDesign,
  evaluateFinaleShield,
  evaluateFractionBorrowDesign,
  evaluateOpsDirectorAttempt,
  evaluateParenNoChangeCounterexample,
  verifyWodbQuad,
  type FinaleShieldCondition,
} from '../../src/utils/deepThinkingEngine';
import { packToMixed, toTotalCells } from '../../src/utils/fractionMath';
import {
  DEEP_STAGE5_SKIN_IDS,
  generateDeepStage1Round,
  generateDeepStage2Round,
  generateDeepStage3Round,
  generateDeepStage4Round,
  generateDeepStage5Round,
  type DeepStage5SkinId,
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

describe('數學深度思考館 S5《跨單元總決賽》4 套劇本皮膚池 60 輪壓力測試', () => {
  const TEMPLATE_LEAK_RE = /undefined|NaN|\{|\}/;
  const RED_CROSS_RE = /[❌✖✗]/;
  const UNIT_LABEL_RE = /第\s*(6|7|8|9|10)\s*單元/;
  const TRADEMARK_RE =
    /gundam|鋼彈|lego|樂高|mario|瑪利歐|馬力歐|minecraft|tomica|多美|brawl\s*stars|荒野亂鬥|clash\s*royale|clash\s*of\s*clans|皇室戰爭|部落衝突|haikyu|排球少年|pokemon|寶可夢|神奇寶貝/i;

  function assertTextClean(text: string, label: string, maxLen?: number): void {
    expect(text.length, `${label} 不可為空`).toBeGreaterThan(3);
    if (maxLen !== undefined) {
      expect(text.length, `${label} 超過 ${maxLen} 字 (${text.length}): ${text}`).toBeLessThanOrEqual(
        maxLen
      );
    }
    expect(text, `${label} 不可含模板外洩`).not.toMatch(TEMPLATE_LEAK_RE);
    expect(text, `${label} 不可含斜線`).not.toContain('/');
    expect(text, `${label} 不可含紅叉符號`).not.toMatch(RED_CROSS_RE);
    expect(text, `${label} 不可貼單元編號標籤`).not.toMatch(UNIT_LABEL_RE);
    expect(text, `${label} 不可含商標原名`).not.toMatch(TRADEMARK_RE);
  }

  function samplePointsForCondition(cond: FinaleShieldCondition) {
    if (cond.requiredSideType === 'isosceles' && cond.requiredAngleType === 'right') {
      return [
        { x: 1, y: 1 },
        { x: 4, y: 1 },
        { x: 1, y: 4 },
      ];
    }
    if (cond.requiredSideType === 'isosceles' && cond.requiredAngleType === 'obtuse') {
      return [
        { x: 1, y: 4 },
        { x: 5, y: 4 },
        { x: 3, y: 3 },
      ];
    }
    if (cond.requiredSideType === 'isosceles' && cond.requiredAngleType === 'acute') {
      return [
        { x: 1, y: 5 },
        { x: 5, y: 5 },
        { x: 3, y: 0 },
      ];
    }
    return [
      { x: 1, y: 5 },
      { x: 5, y: 5 },
      { x: 1, y: 2 },
    ];
  }

  it('連續 60 輪：4 套原創劇本 100% 覆蓋、相鄰 skinId 零重複、三階段數學不變量精準且全文案合規', () => {
    expect([...DEEP_STAGE5_SKIN_IDS]).toEqual([
      'classic_f1_baseball_elf',
      'mecha_space_expedition',
      'brick_city_kart_gp',
      'volleyball_dino_museum',
    ]);

    const rng = createSeededRng(20261229);
    const seenSkins = new Set<DeepStage5SkinId>();
    const seenConditions = new Set<string>();
    let prevSig: string | undefined;
    let prevSkinId: DeepStage5SkinId | undefined;

    for (let i = 0; i < 60; i++) {
      // 交替驗證「明傳 previousSkinId」與「僅傳 previousSignature」兩種相鄰去重路徑
      const round =
        i % 2 === 0
          ? generateDeepStage5Round(rng, prevSig, prevSkinId)
          : generateDeepStage5Round(rng, prevSig);

      expect(DEEP_STAGE5_SKIN_IDS).toContain(round.skinId);
      if (prevSkinId !== undefined) {
        expect(round.skinId, `第 ${i + 1} 輪相鄰兩次進入 S5 不可重複 ${round.skinId}`).not.toBe(
          prevSkinId
        );
      }
      prevSig = round.signature;
      prevSkinId = round.skinId;
      seenSkins.add(round.skinId);

      // 頂層與三階段題幹字數與合規檢查（主題幹 <= 55 字）
      assertTextClean(round.skinTitle, 'skinTitle', 24);
      assertTextClean(round.missionTitle, 'missionTitle', 30);
      assertTextClean(round.missionFlowSummary, 'missionFlowSummary');
      expect(round.phaseLabels).toHaveLength(3);
      for (const lbl of round.phaseLabels) {
        assertTextClean(lbl, 'phaseLabel', 12);
      }

      // 階段 1：統計圖 ➔ 小數秒差（整數百分位無浮點誤差）
      const p1 = round.phase1;
      expect(p1.players).toHaveLength(4);
      const times = p1.players.map((p) => p.timeCentis);
      expect(new Set(times).size).toBe(4);
      for (const p of p1.players) {
        expect(Number.isInteger(p.timeCentis)).toBe(true);
        assertTextClean(p.name, 'player.name', 8);
      }
      const minTime = Math.min(...times);
      const maxTime = Math.max(...times);
      expect(p1.players.find((p) => p.id === p1.championId)?.timeCentis).toBe(minTime);
      expect(p1.players.find((p) => p.id === p1.slowestId)?.timeCentis).toBe(maxTime);
      expect(p1.expectedGapCentis).toBe(maxTime - minTime);
      expect(p1.expectedGapCentis).toBeGreaterThan(0);
      assertTextClean(p1.prompt, 'phase1.prompt', 55);
      assertTextClean(p1.boardBadge, 'phase1.boardBadge', 24);
      assertTextClean(p1.chartTitle, 'phase1.chartTitle', 30);
      assertTextClean(p1.question1Label, 'phase1.question1Label', 32);
      assertTextClean(p1.emptyHint, 'phase1.emptyHint');
      assertTextClean(p1.wrongChampHint, 'phase1.wrongChampHint');
      assertTextClean(p1.wrongGapHint, 'phase1.wrongGapHint');
      assertTextClean(p1.successMessage, 'phase1.successMessage');
      assertTextClean(p1.nextBtnLabel, 'phase1.nextBtnLabel', 10);

      // 階段 2：直式同分母分數（強制進位、零斜線）＋ 兩步驟整數四則預算
      const p2 = round.phase2;
      const d = p2.fuelLap1.denominator;
      expect([4, 5, 6, 8]).toContain(d);
      expect(p2.fuelLap2.denominator).toBe(d);
      expect(p2.fuelLap1.numerator).toBeGreaterThan(0);
      expect(p2.fuelLap1.numerator).toBeLessThan(d);
      expect(p2.fuelLap2.numerator).toBeGreaterThan(0);
      expect(p2.fuelLap2.numerator).toBeLessThan(d);
      expect(p2.fuelLap1.numerator + p2.fuelLap2.numerator).toBeGreaterThan(d);
      const packed = packToMixed(toTotalCells(p2.fuelLap1) + toTotalCells(p2.fuelLap2), d);
      expect(p2.expectedFuelTotal).toEqual(packed);
      expect(p2.expectedFuelTotal.numerator).toBeGreaterThan(0);
      expect(p2.expectedFuelTotal.numerator).toBeLessThan(d);

      expect(p2.expectedRemaining).toBe(p2.budget - p2.unitPrice * p2.itemCount);
      expect(p2.expectedRemaining).toBeGreaterThan(0);
      expect(p2.exprChoices).toHaveLength(3);
      expect(p2.exprChoices.filter((c) => c.isCorrect)).toHaveLength(1);
      for (const ch of p2.exprChoices) {
        assertTextClean(ch.text, 'phase2.exprChoice', 30);
      }

      assertTextClean(p2.prompt, 'phase2.prompt', 55);
      assertTextClean(p2.bannerText, 'phase2.bannerText', 45);
      assertTextClean(p2.fractionBadge, 'phase2.fractionBadge', 24);
      assertTextClean(p2.fractionLeadText, 'phase2.fractionLeadText', 24);
      assertTextClean(p2.fractionCarryText, 'phase2.fractionCarryText', 24);
      assertTextClean(p2.budgetBadge, 'phase2.budgetBadge', 24);
      assertTextClean(p2.budgetPrompt, 'phase2.budgetPrompt', 55);
      assertTextClean(p2.itemName, 'phase2.itemName', 10);
      assertTextClean(p2.emptyHint, 'phase2.emptyHint');
      assertTextClean(p2.unpackedFuelHint, 'phase2.unpackedFuelHint');
      assertTextClean(p2.wrongFuelHint, 'phase2.wrongFuelHint');
      assertTextClean(p2.wrongExprHint, 'phase2.wrongExprHint');
      assertTextClean(p2.wrongRemainingHint, 'phase2.wrongRemainingHint');
      assertTextClean(p2.successMessage, 'phase2.successMessage');
      assertTextClean(p2.nextBtnLabel, 'phase2.nextBtnLabel', 12);

      // 階段 3：7×7 釘板三角形目標必可達
      const p3 = round.phase3;
      seenConditions.add(p3.condition.label);
      const evalSample = evaluateFinaleShield(samplePointsForCondition(p3.condition), p3.condition, 6);
      expect(evalSample.valid, `${p3.condition.label} 範例解必通過驗證`).toBe(true);

      assertTextClean(p3.prompt, 'phase3.prompt', 55);
      assertTextClean(p3.forgeBadge, 'phase3.forgeBadge', 24);
      assertTextClean(p3.heading, 'phase3.heading', 30);
      assertTextClean(p3.conditionTitle, 'phase3.conditionTitle', 20);
      assertTextClean(p3.emblemName, 'phase3.emblemName', 12);
      assertTextClean(p3.submitBtnLabel, 'phase3.submitBtnLabel', 12);
      for (const [k, hint] of Object.entries(p3.hints)) {
        assertTextClean(hint, `phase3.hints.${k}`);
      }
      assertTextClean(p3.successMessage, 'phase3.successMessage');
    }

    expect(seenSkins.size, '60 輪須 100% 產出 4 套劇本').toBe(4);
    for (const id of DEEP_STAGE5_SKIN_IDS) {
      expect(seenSkins.has(id)).toBe(true);
    }
    expect(seenConditions.size).toBe(4);
  });
});
