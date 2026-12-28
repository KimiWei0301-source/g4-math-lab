import { describe, expect, it } from 'vitest';
import {
  addSameDenominator,
  compareSameDenominator,
  multiplyFractionByInt,
  subtractSameDenominator,
  toTotalCells,
} from '../../src/utils/fractionMath';
import {
  CONTROLLED_DENOMINATORS,
  evaluateStage5Strategy,
  generateStage1Round,
  generateStage2Round,
  generateStage3Round,
  generateStage4Round,
  generateStage5Round,
  generateUnit09Stage5DynamicRound,
  MAX_BARRELS_PER_BANK,
  U9_STORY_SKIN_IDS,
  type LapDriveMode,
  type RichMathSegment,
  type RngFn,
  type U9StorySkinId,
} from '../../src/units/math-4a-unit09/utils/questionGenerator';
import {
  generateUnit09ContradictionCourt,
  generateUnit09QuestionAsker,
} from '../../src/units/math-4a-unit09/utils/unit09ThinkingGenerators';

const WHITELIST = new Set<number>(CONTROLLED_DENOMINATORS);

/** 可重現之線性同餘偽亂數產生器，讓 100 輪壓力測試結果穩定可靠 */
function createSeededRng(seed: number): RngFn {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

describe('受控隨機出題引擎（100 輪連續壓力驗證：白名單分母、不超 4 桶、強制題型與不重複）', () => {
  it('關卡 1：連續生成 100 輪，每輪必含真分數、等於 1 假分數、帶分數各 1 題，且分母白名單與桶數 <= 4', () => {
    const rng = createSeededRng(1001);
    let prevSigs = new Set<string>();
    const seenDenominators = new Set<number>();

    for (let round = 0; round < 100; round++) {
      const qs = generateStage1Round(rng, prevSigs);
      expect(qs).toHaveLength(3);

      expect(qs[0].kind).toBe('proper');
      expect(qs[1].kind).toBe('improper_one');
      expect(qs[2].kind).toBe('mixed');

      // Q1 真分數：1 <= targetCells < den
      expect(WHITELIST.has(qs[0].denominator)).toBe(true);
      expect(qs[0].targetCells).toBeGreaterThanOrEqual(1);
      expect(qs[0].targetCells).toBeLessThan(qs[0].denominator);
      expect(qs[0].barrelCount).toBeLessThanOrEqual(MAX_BARRELS_PER_BANK);
      expect(toTotalCells(qs[0].expected)).toBe(qs[0].targetCells);

      // Q2 等於 1 的假分數：targetCells === den
      expect(WHITELIST.has(qs[1].denominator)).toBe(true);
      expect(qs[1].targetCells).toBe(qs[1].denominator);
      expect(qs[1].barrelCount).toBe(1);
      expect(qs[1].acceptWholeOne).toBe(true);

      // Q3 大於 1 帶分數：whole >= 1, 1 <= rem < den, barrelCount <= 4
      expect(WHITELIST.has(qs[2].denominator)).toBe(true);
      expect(qs[2].targetCells).toBeGreaterThan(qs[2].denominator);
      expect(qs[2].expected.whole).toBeGreaterThanOrEqual(1);
      expect(qs[2].expected.numerator).toBeGreaterThanOrEqual(1);
      expect(qs[2].expected.numerator).toBeLessThan(qs[2].denominator);
      expect(toTotalCells(qs[2].expected)).toBe(qs[2].targetCells);
      expect(qs[2].barrelCount).toBeLessThanOrEqual(MAX_BARRELS_PER_BANK);
      expect(Math.ceil(qs[2].targetCells / qs[2].denominator)).toBeLessThanOrEqual(
        MAX_BARRELS_PER_BANK
      );

      for (const q of qs) seenDenominators.add(q.denominator);
      prevSigs = new Set(qs.map((q) => q.signature));
    }

    // 確認白名單內 5 種分母皆有涵蓋
    expect(seenDenominators.size).toBe(CONTROLLED_DENOMINATORS.length);
  });

  it('關卡 2：連續生成 100 輪，每輪必含大於、小於、一樣多與互換各 1 題，相鄰輪次不重複且桶數 <= 4', () => {
    const rng = createSeededRng(2002);
    let prevSigs = new Set<string>();
    let overlapCount = 0;

    for (let round = 0; round < 100; round++) {
      const qs = generateStage2Round(rng, prevSigs);
      expect(qs).toHaveLength(4);

      const compares = qs.filter((q) => q.kind === 'compare');
      const converts = qs.filter((q) => q.kind === 'convert');
      expect(compares).toHaveLength(3);
      expect(converts).toHaveLength(1);

      const outcomes = new Set(compares.map((c) => c.expectedComparison));
      expect(outcomes).toEqual(new Set(['gt', 'lt', 'eq']));

      for (const c of compares) {
        expect(WHITELIST.has(c.denominator)).toBe(true);
        expect(c.redInitial.denominator).toBe(c.denominator);
        expect(c.blueInitial.denominator).toBe(c.denominator);
        // 一隊用假分數、一隊用帶分數
        expect(c.redInitial.whole === 0).not.toBe(c.blueInitial.whole === 0);
        expect(compareSameDenominator(c.redInitial, c.blueInitial)).toBe(c.expectedComparison);
        expect(c.barrelCount).toBeLessThanOrEqual(MAX_BARRELS_PER_BANK);
        expect(Math.ceil(toTotalCells(c.redInitial) / c.denominator)).toBeLessThanOrEqual(
          MAX_BARRELS_PER_BANK
        );
        expect(Math.ceil(toTotalCells(c.blueInitial) / c.denominator)).toBeLessThanOrEqual(
          MAX_BARRELS_PER_BANK
        );
      }

      const conv = converts[0];
      expect(WHITELIST.has(conv.denominator)).toBe(true);
      expect(conv.source.denominator).toBe(conv.denominator);
      expect(conv.expected.denominator).toBe(conv.denominator);
      expect(toTotalCells(conv.source)).toBe(toTotalCells(conv.expected));
      expect(conv.barrelCount).toBeLessThanOrEqual(MAX_BARRELS_PER_BANK);

      for (const q of qs) {
        if (prevSigs.has(q.signature)) overlapCount++;
      }
      prevSigs = new Set(qs.map((q) => q.signature));
    }

    // 相鄰兩輪重複數應為 0
    expect(overlapCount).toBe(0);
  });

  it('關卡 3：連續生成 100 輪，每輪強制必含「滿 1 進位加」、「不夠減借位減」與「整數減分數」，且答案精確不約分、桶數 <= 4', () => {
    const rng = createSeededRng(3003);
    let prevSigs = new Set<string>();

    for (let round = 0; round < 100; round++) {
      const qs = generateStage3Round(rng, prevSigs);
      expect(qs).toHaveLength(3);

      const q1 = qs[0];
      const q2 = qs[1];
      const q3 = qs[2];

      // 1. 強制滿 1 進位加法
      expect(q1.mode).toBe('add');
      if (q1.mode === 'add') {
        expect(WHITELIST.has(q1.denominator)).toBe(true);
        expect(q1.initial.denominator).toBe(q1.denominator);
        expect(q1.addend.denominator).toBe(q1.denominator);
        expect(q1.initial.numerator + q1.addend.numerator).toBeGreaterThan(q1.denominator);
        expect(q1.expected).toEqual(addSameDenominator(q1.initial, q1.addend));
        expect(q1.expected.denominator).toBe(q1.denominator); // 不強制約分
        expect(q1.barrelCount).toBeLessThanOrEqual(MAX_BARRELS_PER_BANK);
        expect(Math.ceil(toTotalCells(q1.expected) / q1.denominator)).toBeLessThanOrEqual(
          MAX_BARRELS_PER_BANK
        );
      }

      // 2. 強制散格不夠減借位之帶分數減法
      expect(q2.mode).toBe('subtract');
      if (q2.mode === 'subtract') {
        expect(q2.subType).toBe('borrow_sub');
        expect(WHITELIST.has(q2.denominator)).toBe(true);
        expect(q2.initial.whole).toBeGreaterThan(q2.subtrahend.whole);
        expect(q2.subtrahend.whole).toBeGreaterThanOrEqual(1);
        expect(q2.initial.numerator).toBeLessThan(q2.subtrahend.numerator);
        expect(q2.expected).toEqual(subtractSameDenominator(q2.initial, q2.subtrahend));
        expect(q2.expected.denominator).toBe(q2.denominator);
        expect(q2.barrelCount).toBeLessThanOrEqual(MAX_BARRELS_PER_BANK);
      }

      // 3. 強制整數減分數
      expect(q3.mode).toBe('subtract');
      if (q3.mode === 'subtract') {
        expect(q3.subType).toBe('whole_minus_frac');
        expect(WHITELIST.has(q3.denominator)).toBe(true);
        expect(q3.initial.numerator).toBe(0);
        expect(q3.initial.whole).toBeGreaterThanOrEqual(2);
        expect(q3.subtrahend.whole).toBe(0);
        expect(q3.subtrahend.numerator).toBeGreaterThanOrEqual(1);
        expect(q3.subtrahend.numerator).toBeLessThan(q3.denominator);
        expect(q3.expected).toEqual(subtractSameDenominator(q3.initial, q3.subtrahend));
        expect(q3.barrelCount).toBeLessThanOrEqual(MAX_BARRELS_PER_BANK);
      }

      prevSigs = new Set(qs.map((q) => q.signature));
    }
  });

  it('關卡 4：連續生成 100 輪，每輪含真分數倍、帶分數倍與動態分母陷阱對決，所有桶數 <= 4 且陷阱選項精準對應當題倍數', () => {
    const rng = createSeededRng(4004);
    let prevSigs = new Set<string>();

    for (let round = 0; round < 100; round++) {
      const qs = generateStage4Round(rng, prevSigs);
      expect(qs).toHaveLength(3);

      const q1 = qs[0];
      const q2 = qs[1];
      const q3 = qs[2];

      // Q1 真分數整數倍
      expect(q1.kind).toBe('accumulate');
      if (q1.kind === 'accumulate') {
        expect(q1.subType).toBe('proper_mult');
        expect(WHITELIST.has(q1.denominator)).toBe(true);
        expect(q1.perLap.whole).toBe(0);
        const calc = multiplyFractionByInt(q1.perLap, q1.totalLaps);
        expect(q1.expectedImproper).toEqual(calc.improper);
        expect(q1.expectedMixed).toEqual(calc.mixed);
        expect(q1.barrelCount).toBeLessThanOrEqual(MAX_BARRELS_PER_BANK);
        expect(Math.ceil(calc.improper.numerator / q1.denominator)).toBeLessThanOrEqual(
          MAX_BARRELS_PER_BANK
        );
      }

      // Q2 帶分數整數倍
      expect(q2.kind).toBe('accumulate');
      if (q2.kind === 'accumulate') {
        expect(q2.subType).toBe('mixed_mult');
        expect(WHITELIST.has(q2.denominator)).toBe(true);
        expect(q2.perLap.whole).toBeGreaterThanOrEqual(1);
        const calc = multiplyFractionByInt(q2.perLap, q2.totalLaps);
        expect(q2.expectedImproper).toEqual(calc.improper);
        expect(q2.expectedMixed).toEqual(calc.mixed);
        expect(q2.barrelCount).toBeLessThanOrEqual(MAX_BARRELS_PER_BANK);
      }

      // Q3 動態迷思陷阱對決
      expect(q3.kind).toBe('trap_choice');
      if (q3.kind === 'trap_choice') {
        expect(WHITELIST.has(q3.denominator)).toBe(true);
        expect(q3.barrelCount).toBe(1);
        expect(q3.expected.numerator).toBe(q3.perLap.numerator * q3.totalLaps);
        expect(q3.expected.denominator).toBe(q3.denominator);
        expect(q3.expected.numerator).toBeLessThan(q3.denominator);

        // 動態陷阱選項必須精準等於「分子×倍數 / 分母×倍數」
        const denomTrap = q3.options.find((o) => o.reasonKey === 'multiply_denominator');
        expect(denomTrap).toBeDefined();
        expect(denomTrap!.value).toEqual({
          whole: 0,
          numerator: q3.perLap.numerator * q3.totalLaps,
          denominator: q3.denominator * q3.totalLaps,
        });

        const correctOpt = q3.options.find((o) => o.isCorrect);
        expect(correctOpt?.value).toEqual(q3.expected);
      }

      prevSigs = new Set(qs.map((q) => q.signature));
    }
  });

  it('關卡 5【總監邏輯挑戰室】：連續生成 100 輪，驗證唯一錯誤步、逆向倒推必整除、多條件策略必有可行非唯一解且桶數 <= 4', () => {
    const rng = createSeededRng(5005);
    let prevSigs = new Set<string>();
    const seenBugTypes = new Set<string>();
    const seenReverseSubTypes = new Set<string>();
    const seenStrategyConstraints = new Set<string>();
    const seenStrategyDens = new Set<number>();

    for (let round = 0; round < 100; round++) {
      const [q1, q2, q3] = generateStage5Round(rng, prevSigs);

      // 題型 1：菜鳥工程師抓錯偵探
      expect(q1.kind).toBe('debug_detective');
      expect(WHITELIST.has(q1.denominator)).toBe(true);
      expect(q1.barrelCount).toBeLessThanOrEqual(MAX_BARRELS_PER_BANK);
      expect(q1.steps).toHaveLength(3);
      expect([1, 2]).toContain(q1.buggyStepIndex);
      expect(q1.reasons).toHaveLength(3);
      expect(q1.reasons.filter((r) => r.isCorrect)).toHaveLength(1);
      expect(q1.correctAnswer.denominator).toBe(q1.denominator);
      seenBugTypes.add(q1.bugType);

      // 題型 2：賽道逆向倒推
      expect(q2.kind).toBe('reverse_deduction');
      expect(WHITELIST.has(q2.denominator)).toBe(true);
      expect(q2.laps).toBeGreaterThanOrEqual(2);
      expect(q2.laps).toBeLessThanOrEqual(4);
      expect(q2.scratchBarrelCount).toBeLessThanOrEqual(MAX_BARRELS_PER_BANK);

      const initialCells = toTotalCells(q2.initialFuel);
      const remainingCells = toTotalCells(q2.remainingFuel);
      const perLapCells = toTotalCells(q2.perLapFuel);
      expect(initialCells).toBeLessThanOrEqual(MAX_BARRELS_PER_BANK * q2.denominator);
      expect(initialCells - remainingCells).toBe(perLapCells * q2.laps);
      expect((initialCells - remainingCells) % q2.laps).toBe(0);
      expect(q2.expected.denominator).toBe(q2.denominator);

      if (q2.subType === 'find_per_lap') {
        expect(toTotalCells(q2.expected)).toBe(perLapCells);
      } else {
        expect(toTotalCells(q2.expected)).toBe(initialCells);
      }
      seenReverseSubTypes.add(q2.subType);

      // 題型 3：進站策略總監（多條件決策，非唯一解）
      expect(q3.kind).toBe('pit_strategy');
      expect(WHITELIST.has(q3.denominator)).toBe(true);
      expect([4, 5]).toContain(q3.totalLaps);
      expect([3, 4]).toContain(q3.capacityWhole);
      expect(q3.barrelCount).toBeLessThanOrEqual(MAX_BARRELS_PER_BANK);
      expect(q3.capacityCells).toBe(q3.capacityWhole * q3.denominator);
      expect(q3.sprintCells).toBeGreaterThan(q3.ecoCells);
      expect(q3.ecoCells).toBeGreaterThanOrEqual(1);
      expect(q3.feasibleSprintCounts.length).toBeGreaterThanOrEqual(1);

      // 驗證全衝刺必定違規（確保題目需要真正策略取捨）
      const allSprint: LapDriveMode[] = Array.from({ length: q3.totalLaps }, () => 'sprint');
      const allSprintEval = evaluateStage5Strategy(q3, allSprint);
      expect(allSprintEval.passed).toBe(false);

      // 驗證每個合法衝刺圈數，前後兩種不同排列順序皆能順利通關（支援非唯一解）
      for (const s of q3.feasibleSprintCounts) {
        const frontLoaded: LapDriveMode[] = Array.from({ length: q3.totalLaps }, (_, idx) =>
          idx < s ? 'sprint' : 'eco'
        );
        const backLoaded: LapDriveMode[] = Array.from({ length: q3.totalLaps }, (_, idx) =>
          idx >= q3.totalLaps - s ? 'sprint' : 'eco'
        );
        expect(evaluateStage5Strategy(q3, frontLoaded).passed).toBe(true);
        expect(evaluateStage5Strategy(q3, backLoaded).passed).toBe(true);
      }

      seenStrategyConstraints.add(q3.constraintType);
      seenStrategyDens.add(q3.denominator);
      prevSigs = new Set([q1.signature, q2.signature, q3.signature]);
    }

    // 確認 100 輪內涵蓋全部 4 種邏輯漏洞、2 種逆向倒推題型、2 種策略限制條件與 5 種白名單分母
    expect(seenBugTypes).toEqual(
      new Set(['borrow_as_10', 'multiply_denom', 'swap_quotient_remainder', 'forgot_carry'])
    );
    expect(seenReverseSubTypes).toEqual(new Set(['find_per_lap', 'find_initial']));
    expect(seenStrategyConstraints).toEqual(new Set(['min_sprint', 'min_reserve']));
    expect(seenStrategyDens.size).toBe(CONTROLLED_DENOMINATORS.length);
  });
});

describe('第 9 單元《分數》故事皮膚池 30 輪壓力測試（4 原創主題、直式 <Fraction /> 結構、零相鄰重複、字數 <= 55、零斜線／商標）', () => {
  const TEMPLATE_LEAK_RE = /undefined|NaN|\{|\}/;
  const RED_CROSS_RE = /[❌✖✗]/;
  const TRADEMARK_RE =
    /gundam|鋼彈|lego|樂高|mario|瑪利歐|馬力歐|minecraft|tomica|多美|brawl\s*stars|荒野亂鬥|clash\s*royale|clash\s*of\s*clans|皇室戰爭|部落衝突|haikyu|排球少年|pokemon|寶可夢|神奇寶貝/i;

  function assertTextClean(text: string, label: string, maxLen?: number): void {
    expect(text.length, `${label} 不可為空`).toBeGreaterThan(4);
    if (maxLen !== undefined) {
      expect(text.length, `${label} 超過 ${maxLen} 字 (${text.length}): ${text}`).toBeLessThanOrEqual(
        maxLen
      );
    }
    expect(text, `${label} 含模板外洩`).not.toMatch(TEMPLATE_LEAK_RE);
    expect(text, `${label} 不可含斜線分數或斜線`).not.toContain('/');
    expect(text, `${label} 不可含紅叉符號`).not.toMatch(RED_CROSS_RE);
    expect(text, `${label} 不可含商標原名`).not.toMatch(TRADEMARK_RE);
  }

  function assertVerticalFractionSegments(
    segments: readonly RichMathSegment[],
    label: string,
    requireFractionSeg: boolean = true
  ): void {
    if (requireFractionSeg) {
      expect(
        segments.some((s) => s.kind === 'fraction'),
        `${label} 必須包含直式 fraction 結構段落`
      ).toBe(true);
    }
    for (const seg of segments) {
      if (seg.kind === 'fraction') {
        expect(seg.value.denominator).toBeGreaterThan(1);
      } else {
        expect(seg.text, `${label} 段落文字不可含斜線`).not.toContain('/');
        expect(seg.text, `${label} 段落文字含模板外洩`).not.toMatch(TEMPLATE_LEAK_RE);
        expect(seg.text, `${label} 段落文字不可含商標`).not.toMatch(TRADEMARK_RE);
      }
    }
  }

  it('U9 全 5 關（含動態第 5 關、QA、CC）連續 30 輪 100% 覆蓋 4 主題、相鄰零重複、全面直式分數且零斜線', () => {
    expect([...U9_STORY_SKIN_IDS]).toEqual([
      'pit_garage',
      'mushroom_bakery',
      'volleyball_hydration',
      'space_ration',
    ]);

    const rng = createSeededRng(20260909);

    const checkStageRounds = (
      name: string,
      runRound: (
        prevSkin?: U9StorySkinId
      ) => Array<{
        skinId: U9StorySkinId;
        prompts: string[];
        extras?: string[];
        segmentGroups?: Array<{ segs: readonly RichMathSegment[]; requireFrac?: boolean }>;
      }>
    ) => {
      const seen = new Set<U9StorySkinId>();
      let lastSkin: U9StorySkinId | undefined;
      for (let r = 0; r < 30; r++) {
        const items = runRound(lastSkin);
        expect(items.length).toBeGreaterThanOrEqual(1);
        for (const item of items) {
          expect(U9_STORY_SKIN_IDS).toContain(item.skinId);
          if (lastSkin !== undefined) {
            expect(item.skinId, `${name} 第 ${r + 1} 輪相鄰兩題不可重複 ${item.skinId}`).not.toBe(
              lastSkin
            );
          }
          lastSkin = item.skinId;
          seen.add(item.skinId);
          for (const p of item.prompts) assertTextClean(p, `${name} prompt`, 55);
          for (const e of item.extras ?? []) assertTextClean(e, `${name} extra`);
          for (const g of item.segmentGroups ?? []) {
            assertVerticalFractionSegments(g.segs, `${name} segments`, g.requireFrac ?? true);
          }
        }
      }
      expect(seen.size, `${name} 30 輪須 100% 覆蓋 4 組皮膚`).toBe(4);
      for (const expectedId of U9_STORY_SKIN_IDS) {
        expect(seen.has(expectedId)).toBe(true);
      }
    };

    checkStageRounds('U9-S1', (prevSkin) =>
      generateStage1Round(rng, new Set(), prevSkin).map((q) => ({
        skinId: q.skinId,
        prompts: [q.storyContext],
        extras: [q.hintLead, q.storyTheme ?? ''],
        segmentGroups: [{ segs: q.promptSegments, requireFrac: true }],
      }))
    );

    checkStageRounds('U9-S2', (prevSkin) =>
      generateStage2Round(rng, new Set(), prevSkin).map((q) => ({
        skinId: q.skinId,
        prompts: [q.storyContext],
        extras: [q.hintLead],
        segmentGroups: [{ segs: q.promptSegments, requireFrac: true }],
      }))
    );

    checkStageRounds('U9-S3', (prevSkin) =>
      generateStage3Round(rng, new Set(), prevSkin).map((q) => ({
        skinId: q.skinId,
        prompts: [q.storyContext],
        extras: [q.hintLead],
        segmentGroups: [{ segs: q.promptSegments, requireFrac: true }],
      }))
    );

    checkStageRounds('U9-S4', (prevSkin) =>
      generateStage4Round(rng, new Set(), prevSkin).map((q) => ({
        skinId: q.skinId,
        prompts: [q.storyContext],
        extras: [q.hintLead],
        segmentGroups: [{ segs: q.promptSegments, requireFrac: true }],
      }))
    );

    checkStageRounds('U9-S5-classic', (prevSkin) => {
      const [q1, q2, q3] = generateStage5Round(rng, new Set(), prevSkin);
      const allSprint: LapDriveMode[] = Array.from({ length: q3.totalLaps }, () => 'sprint');
      const stratHint = evaluateStage5Strategy(q3, allSprint).hint ?? '';
      return [
        {
          skinId: q1.skinId,
          prompts: [q1.storyContext],
          extras: [q1.hintLead],
          segmentGroups: [
            { segs: q1.problemSegments, requireFrac: true },
            ...q1.steps.map((st) => ({ segs: st.segments, requireFrac: false })),
            ...q1.reasons.map((rs) => ({ segs: rs.segments, requireFrac: false })),
          ],
        },
        {
          skinId: q2.skinId,
          prompts: [q2.storyContext],
          extras: [q2.hintLead],
          segmentGroups: [{ segs: q2.promptSegments, requireFrac: true }],
        },
        {
          skinId: q3.skinId,
          prompts: [q3.storyContext],
          extras: [q3.hintLead, stratHint],
          segmentGroups: [{ segs: q3.promptSegments, requireFrac: true }],
        },
      ];
    });

    checkStageRounds('U9-S5-dynamic', (prevSkin) =>
      generateUnit09Stage5DynamicRound(rng, { excludeFirstSkinId: prevSkin }).map((q) => ({
        skinId: q.skinId,
        prompts: [q.storyContext],
      }))
    );

    checkStageRounds('U9-QA', (prevSkin) => {
      const q = generateUnit09QuestionAsker(rng, undefined, { excludeSkinId: prevSkin });
      return [
        {
          skinId: q.skinId,
          prompts: [q.storyContext, q.themeTitle],
          extras: [q.themeBadge, q.revealSummary, ...q.questions.map((p) => p.text)],
          segmentGroups: q.revealSegments
            ? [{ segs: q.revealSegments, requireFrac: true }]
            : [],
        },
      ];
    });

    checkStageRounds('U9-CC', (prevSkin) => {
      const q = generateUnit09ContradictionCourt(rng, undefined, { excludeSkinId: prevSkin });
      const segGroups: Array<{ segs: readonly RichMathSegment[]; requireFrac?: boolean }> = [];
      for (const c of q.clues) {
        if (c.richSegments) segGroups.push({ segs: c.richSegments, requireFrac: true });
      }
      if (q.resolutionSegments) {
        segGroups.push({ segs: q.resolutionSegments, requireFrac: true });
      }
      return [
        {
          skinId: q.skinId,
          prompts: [q.storyContext, q.caseTitle],
          extras: [
            q.caseBadge,
            q.resolutionSummary,
            ...q.clues.map((c) => c.text),
            ...q.reasons.map((r) => r.text),
          ],
          segmentGroups: segGroups,
        },
      ];
    });
  });
});
