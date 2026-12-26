import { describe, expect, it } from 'vitest';
import {
  evaluateMayorPlan,
  findValidMayorPlans,
  solveDistrictClues,
  STREET_HOUSE_PARTS,
  verifyMayorSpecInvariants,
} from '../../src/utils/socialUnit03Engine';
import {
  generateSocialStage1Round,
  generateSocialStage2Round,
  generateSocialStage3Round,
  generateSocialStage4Round,
  generateSocialStage5Round,
  type GuideMythKind,
} from '../../src/units/social-4a-unit03/utils/socialUnit03Generator';

function createSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

describe('康軒四上社會第 3 單元《家鄉的傳統信仰與老街》純引擎與 100 輪連續出題壓力測試', () => {
  it('老街街屋四大構造（牌樓、騎樓、前店、後住）資料完整且含台灣白話功能說明', () => {
    const keys = Object.keys(STREET_HOUSE_PARTS);
    expect(keys).toEqual(['archway', 'arcade', 'front_shop', 'back_home']);
    for (const part of Object.values(STREET_HOUSE_PARTS)) {
      expect(part.name.length).toBeGreaterThanOrEqual(2);
      expect(part.functionSummary.length).toBeGreaterThan(10);
    }
  });

  it('關卡 1【時空生活偵探】連續生成 100 輪：皆涵蓋原住民族、先民生活因果與早年廟口，且每題唯一正解與環境線索', () => {
    const rng = createSeededRng(20260301);
    let prevSig: string | undefined;
    const seenSigs = new Set<string>();

    for (let i = 0; i < 100; i++) {
      const round = generateSocialStage1Round(rng, prevSig);
      expect(round.tasks).toHaveLength(3);
      expect(round.tasks.map((t) => t.theme)).toEqual([
        'indigenous',
        'han_livelihood',
        'temple_center',
      ]);

      for (const task of round.tasks) {
        expect(task.envClue.trim().length).toBeGreaterThan(8);
        const correctOpts = task.options.filter((o) => o.isCorrect);
        expect(correctOpts).toHaveLength(1);
        expect(correctOpts[0].id).toBe(task.correctOptionId);
      }

      if (prevSig) {
        expect(round.signature).not.toBe(prevSig);
      }
      seenSigs.add(round.signature);
      prevSig = round.signature;
    }

    expect(seenSigs.size).toBeGreaterThanOrEqual(4);
  });

  it('關卡 2【環保與多元信仰顧問】連續生成 100 輪：最佳解必達高空氣與高和諧分，不當方案必降分', () => {
    const rng = createSeededRng(20260302);
    let prevSig: string | undefined;

    for (let i = 0; i < 100; i++) {
      const round = generateSocialStage2Round(rng, prevSig);
      expect(round.tasks).toHaveLength(3);
      expect(round.tasks.map((t) => t.category)).toEqual([
        'eco_worship',
        'multi_respect',
        'sustainable_balance',
      ]);

      for (const task of round.tasks) {
        const bestOpts = task.options.filter((o) => o.isBest);
        expect(bestOpts).toHaveLength(1);
        expect(bestOpts[0].id).toBe(task.bestOptionId);
        expect(bestOpts[0].airScore).toBeGreaterThanOrEqual(85);
        expect(bestOpts[0].harmonyScore).toBeGreaterThanOrEqual(85);

        for (const bad of task.options.filter((o) => !o.isBest)) {
          expect(bad.airScore < 75 || bad.harmonyScore < 75).toBe(true);
        }
      }

      if (prevSig) {
        expect(round.signature).not.toBe(prevSig);
      }
      prevSig = round.signature;
    }
  });

  it('關卡 3【老街選址與建築解剖室】連續生成 100 輪：1 題古早地圖選址＋2 題不重複街屋構造點擊', () => {
    const rng = createSeededRng(20260303);
    let prevSig: string | undefined;
    const seenSites = new Set<string>();
    const seenParts = new Set<string>();

    for (let i = 0; i < 100; i++) {
      const round = generateSocialStage3Round(rng, prevSig);
      expect(round.tasks).toHaveLength(3);
      const [t0, t1, t2] = round.tasks;

      expect(t0.kind).toBe('map_location');
      expect(t1.kind).toBe('street_anatomy');
      expect(t2.kind).toBe('street_anatomy');

      if (t0.kind === 'map_location') {
        seenSites.add(t0.focusSite);
        expect(t0.options.filter((o) => o.isCorrect)).toHaveLength(1);
      }
      if (t1.kind === 'street_anatomy' && t2.kind === 'street_anatomy') {
        expect(t1.targetPart).not.toBe(t2.targetPart);
        expect(STREET_HOUSE_PARTS[t1.targetPart]).toBeDefined();
        expect(STREET_HOUSE_PARTS[t2.targetPart]).toBeDefined();
        seenParts.add(t1.targetPart);
        seenParts.add(t2.targetPart);
      }

      prevSig = round.signature;
    }

    expect(seenSites.size).toBe(3);
    expect(seenParts.size).toBe(4);
  });

  it('關卡 4【老街時光變遷檔案】連續生成 100 輪：完整涵蓋三時期對照、沒落主因與永續活化', () => {
    const rng = createSeededRng(20260304);
    let prevSig: string | undefined;

    for (let i = 0; i < 100; i++) {
      const round = generateSocialStage4Round(rng, prevSig);
      expect(round.tasks).toHaveLength(3);
      expect(round.tasks.map((t) => t.focus)).toEqual([
        'era_compare',
        'decline_cause',
        'revival_action',
      ]);

      for (const task of round.tasks) {
        expect(task.archive).toHaveLength(3);
        expect(task.archive[0].eraLabel).toContain('100 年前');
        expect(task.archive[1].eraLabel).toContain('30 年前');
        expect(task.archive[2].eraLabel).toContain('現代');
        expect(task.options.filter((o) => o.isCorrect)).toHaveLength(1);
      }

      if (prevSig) {
        expect(round.signature).not.toBe(prevSig);
      }
      prevSig = round.signature;
    }
  });

  it('關卡 5【家鄉文化總監邏輯挑戰室】連續生成 100 輪：涵蓋 4 迷思、排除法嚴格唯一解、小鎮長多解 (>=3) 且拆老屋陷阱必失敗', () => {
    const rng = createSeededRng(20260305);
    let prevSig: string | undefined;
    const seenMyths = new Set<GuideMythKind>();
    const seenElims = new Set<string>();
    const seenMayors = new Set<string>();

    for (let i = 0; i < 100; i++) {
      const round = generateSocialStage5Round(rng, prevSig);

      // (a) 菜鳥導覽員抓錯偵探
      seenMyths.add(round.mythTask.mythKind);
      expect(round.mythTask.expectedVerdict).toBe('wrong');
      const correctReasons = round.mythTask.reasons.filter((r) => r.isCorrect);
      expect(correctReasons).toHaveLength(1);
      expect(correctReasons[0].id).toBe(round.mythTask.correctReasonId);

      // (b) 老街地圖線索推理（排除法唯一解）
      seenElims.add(round.eliminationTask.id);
      expect(round.eliminationTask.districts).toHaveLength(4);
      const matches = solveDistrictClues(
        round.eliminationTask.districts,
        round.eliminationTask.clues
      );
      expect(matches).toHaveLength(1);
      expect(matches[0].id).toBe(round.eliminationTask.correctDistrictId);

      // (c) 老街復興小鎮長（多解、紅線陷阱必敗、超預算必敗）
      const spec = round.mayorTask.spec;
      seenMayors.add(spec.id);
      const inv = verifyMayorSpecInvariants(spec);
      expect(inv.validPlans.length).toBeGreaterThanOrEqual(3);
      expect(inv.trapAlwaysFails).toBe(true);
      expect(inv.allPositiveExceedsBudget).toBe(true);
      expect(round.mayorTask.validPlanCount).toBe(inv.validPlans.length);

      // 實測：選入合法方案必過關，加入拆老屋陷阱或全選超預算必失敗
      const validPlans = findValidMayorPlans(spec);
      expect(evaluateMayorPlan(validPlans[0], spec).isValid).toBe(true);
      expect(evaluateMayorPlan(validPlans[1], spec).isValid).toBe(true);

      const trapEval = evaluateMayorPlan(['demolish_parking', 'restore_archway'], spec);
      expect(trapEval.hitHeritageTrap).toBe(true);
      expect(trapEval.isValid).toBe(false);

      const allPositives = spec.proposals
        .filter((p) => !p.isHeritageTrap)
        .map((p) => p.id);
      const overBudgetEval = evaluateMayorPlan(allPositives, spec);
      expect(overBudgetEval.meetsBudget).toBe(false);
      expect(overBudgetEval.isValid).toBe(false);

      if (prevSig) {
        expect(round.signature).not.toBe(prevSig);
      }
      prevSig = round.signature;
    }

    expect(seenMyths.size).toBe(4);
    expect(seenElims.size).toBeGreaterThanOrEqual(6);
    expect(seenMayors.size).toBeGreaterThanOrEqual(6);
  });
});
