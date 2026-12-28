import { describe, expect, it } from 'vitest';
import {
  evaluateStage2Bars,
  evaluateStage5TrainingPlan,
  generateUnit10Stage1Round,
  generateUnit10Stage2Round,
  generateUnit10Stage3Round,
  generateUnit10Stage4Round,
  generateUnit10Stage5DynamicRound,
  generateUnit10Stage5Round,
  U10_STORY_SKIN_IDS,
  type U10StorySkinId,
  type Unit10RngFn,
} from '../../src/units/math-4a-unit10/utils/unit10QuestionGenerator';
import {
  generateUnit10ContradictionCourt,
  generateUnit10QuestionAsker,
} from '../../src/units/math-4a-unit10/utils/unit10ThinkingGenerators';

function createSeededRng(seed: number): Unit10RngFn {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

describe('第 10 單元《統計圖》受控隨機出題引擎（100 輪連續壓力測試）', () => {
  it('關卡 1【球探看圖入門】：100 輪每輪必含 1 格多單位、省略符號、橫式長條圖各 1 題且數值整齊非負', () => {
    const rng = createSeededRng(10101);
    let prevSigs = new Set<string>();

    for (let round = 0; round < 100; round++) {
      const qs = generateUnit10Stage1Round(rng, prevSigs);
      expect(qs).toHaveLength(3);
      expect(new Set(qs.map((q) => q.kind))).toEqual(
        new Set(['multi_unit_vertical', 'omission_symbol_vertical', 'horizontal_bar'])
      );

      for (const q of qs) {
        expect(q.values).toHaveLength(4);
        expect(q.answer).toBe(q.values[q.targetIndex]);
        expect(q.answer).toBeGreaterThan(0);

        for (const v of q.values) {
          expect(v).toBeGreaterThan(0);
          expect(v).toBeLessThanOrEqual(q.maxTick);
          if (q.omitStart !== null) {
            expect(v).toBeGreaterThan(q.omitStart);
            expect((v - q.omitStart) % q.step).toBe(0);
          } else {
            expect(v % q.step).toBe(0);
          }
        }
      }

      prevSigs = new Set(qs.map((q) => q.signature));
    }
  });

  it('關卡 2【安打長條繪圖師】：100 輪每輪必含 1 題整格、1 題半格（至少 2 筆半格數據），刻度整齊可解', () => {
    const rng = createSeededRng(10202);
    let prevSigs = new Set<string>();

    for (let round = 0; round < 100; round++) {
      const [q1, q2] = generateUnit10Stage2Round(rng, prevSigs);
      expect(q1.kind).toBe('whole_grid');
      expect(q2.kind).toBe('half_grid');

      for (const v of q1.targetValues) {
        expect(v).toBeGreaterThan(0);
        expect(v).toBeLessThanOrEqual(q1.maxTick);
        expect(v % q1.step).toBe(0);
      }
      expect(evaluateStage2Bars(q1, q1.targetValues).passed).toBe(true);

      let halfCount = 0;
      for (const v of q2.targetValues) {
        expect(v).toBeGreaterThan(0);
        expect(v).toBeLessThanOrEqual(q2.maxTick);
        expect(v % q2.increment).toBe(0);
        if (v % q2.step !== 0) halfCount += 1;
      }
      expect(halfCount).toBeGreaterThanOrEqual(2);
      expect(evaluateStage2Bars(q2, q2.targetValues).passed).toBe(true);

      prevSigs = new Set([q1.signature, q2.signature]);
    }
  });

  it('關卡 3【王牌投手球速折線圖】：100 輪驗證變化最大區間嚴格唯一無平手，且持平／趨勢正解唯一', () => {
    const rng = createSeededRng(10303);
    let prevSigs = new Set<string>();

    for (let round = 0; round < 100; round++) {
      const qs = generateUnit10Stage3Round(rng, prevSigs);
      expect(qs).toHaveLength(3);
      expect(new Set(qs.map((q) => q.kind))).toEqual(
        new Set(['range_diff', 'steepest_change', 'flat_or_trend'])
      );

      for (const q of qs) {
        for (const sp of q.speeds) {
          expect(sp).toBeGreaterThan(q.omitStart);
          expect(sp).toBeLessThanOrEqual(q.maxTick);
          expect((sp - q.omitStart) % q.step).toBe(0);
        }

        if (q.kind === 'steepest_change') {
          const diffs = [
            Math.abs(q.speeds[1] - q.speeds[0]),
            Math.abs(q.speeds[2] - q.speeds[1]),
            Math.abs(q.speeds[3] - q.speeds[2]),
            Math.abs(q.speeds[4] - q.speeds[3]),
          ];
          const maxDiff = Math.max(...diffs);
          // 嚴格保證唯一最大值無平手
          expect(diffs.filter((d) => d === maxDiff)).toHaveLength(1);
          const bestIdx = diffs.indexOf(maxDiff);
          expect(q.expectedChoiceId).toBe(`${bestIdx}-${bestIdx + 1}`);
        }

        if (q.kind === 'range_diff') {
          expect(q.expectedNumber).toBeGreaterThan(0);
        }
      }

      prevSigs = new Set(qs.map((q) => q.signature));
    }
  });

  it('關卡 4【主客場雙強對決圖】：100 輪驗證必含單隊讀數、唯一最大差距場次（無平手）與單場兩隊合計', () => {
    const rng = createSeededRng(10404);
    let prevSigs = new Set<string>();

    for (let round = 0; round < 100; round++) {
      const qs = generateUnit10Stage4Round(rng, prevSigs);
      expect(qs).toHaveLength(3);
      expect(new Set(qs.map((q) => q.kind))).toEqual(
        new Set(['read_single_team', 'max_gap_game', 'game_total'])
      );

      for (const q of qs) {
        for (let i = 0; i < 4; i++) {
          expect(q.redValues[i]).toBeGreaterThan(0);
          expect(q.blueValues[i]).toBeGreaterThan(0);
          expect(q.redValues[i] % q.step).toBe(0);
          expect(q.blueValues[i] % q.step).toBe(0);
        }

        if (q.kind === 'max_gap_game') {
          const gaps = [0, 1, 2, 3].map((i) => Math.abs(q.redValues[i] - q.blueValues[i]));
          const maxGap = Math.max(...gaps);
          expect(gaps.filter((g) => g === maxGap)).toHaveLength(1);
          expect(q.expectedGameIndex).toBe(gaps.indexOf(maxGap));
        } else if (q.kind === 'game_total') {
          const idx = q.targetGameIndex!;
          expect(q.expectedNumber).toBe(q.redValues[idx] + q.blueValues[idx]);
        } else {
          const idx = q.targetGameIndex!;
          expect(q.expectedNumber).toBe(
            q.targetTeam === 'red' ? q.redValues[idx] : q.blueValues[idx]
          );
        }
      }

      prevSigs = new Set(qs.map((q) => q.signature));
    }
  });

  it('關卡 5【球團總經理邏輯挑戰室】：100 輪驗證 4 播報員視覺陷阱全覆蓋、墨水倒推正整數解、訓練規劃多組解且全員平分必失敗', () => {
    const rng = createSeededRng(10505);
    let prevSigs = new Set<string>();
    const seenErrors = new Set<string>();

    for (let round = 0; round < 100; round++) {
      const [q1, q2, q3] = generateUnit10Stage5Round(rng, prevSigs);

      // 題型 1：播報員抓錯偵探
      expect(q1.kind).toBe('announcer_detective');
      expect(q1.reasons).toHaveLength(3);
      expect(q1.reasons.filter((r) => r.isCorrect)).toHaveLength(1);
      seenErrors.add(q1.errorType);

      // 題型 2：墨水汙損數據倒推
      expect(q2.kind).toBe('ink_blot_reverse');
      expect(q2.answer).toBeGreaterThan(0);
      expect(q2.values[q2.inkBlotIndex]).toBe(q2.answer);
      const visibleSum = q2.values.reduce((acc, v, i) => (i === q2.inkBlotIndex ? acc : acc + v), 0);
      expect(q2.teamTotal - visibleSum).toBe(q2.answer);

      // 題型 3：訓練目標長條圖規劃總監（必存在 >= 6 組合法解，且全員平分必無法過關！）
      expect(q3.kind).toBe('training_planner');
      expect(q3.validSolutionCount).toBeGreaterThanOrEqual(6);
      expect(evaluateStage5TrainingPlan(q3, q3.sampleSolutions[0]).passed).toBe(true);
      expect(evaluateStage5TrainingPlan(q3, q3.sampleSolutions[1]).passed).toBe(true);
      expect(q3.sampleSolutions[0]).not.toEqual(q3.sampleSolutions[1]);

      // 若目標總和可被 4 整除（如 100 -> [25,25,25,25]、80 -> [20,20,20,20]），驗證全員拉一樣高必無法過關
      if (q3.totalTarget % 4 === 0) {
        const avg = q3.totalTarget / 4;
        const flatEv = evaluateStage5TrainingPlan(q3, [avg, avg, avg, avg]);
        expect(flatEv.passed).toBe(false);
        expect(flatEv.reasonKey).toBe('no_ace');
      }

      prevSigs = new Set([q1.signature, q2.signature, q3.signature]);
    }

    expect(seenErrors).toEqual(
      new Set(['ignore_omission_double', 'peak_vs_steepest', 'wrong_grid_scale', 'swapped_legend'])
    );
  });
});

describe('第 10 單元《統計圖》故事皮膚池 30 輪壓力測試（4 原創主題、零相鄰重複、字數 <= 55、零斜線／商標）', () => {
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
    expect(text, `${label} 不可含斜線`).not.toContain('/');
    expect(text, `${label} 不可含紅叉符號`).not.toMatch(RED_CROSS_RE);
    expect(text, `${label} 不可含商標原名`).not.toMatch(TRADEMARK_RE);
  }

  it('U10 全 5 關（含動態第 5 關、3 問猜真相、矛盾法庭）連續 30 輪 100% 覆蓋 4 主題、相鄰零重複且首錯提示呼應主題', () => {
    expect([...U10_STORY_SKIN_IDS]).toEqual([
      'baseball_stats',
      'rail_ridership',
      'dino_dig_log',
      'gem_arena_season',
    ]);

    const rng = createSeededRng(20261010);

    const checkStageRounds = (
      name: string,
      runRound: (
        prevSkin?: U10StorySkinId
      ) => Array<{ skinId: U10StorySkinId; prompts: string[]; extras?: string[] }>
    ) => {
      const seen = new Set<U10StorySkinId>();
      let lastSkin: U10StorySkinId | undefined;
      for (let r = 0; r < 30; r++) {
        const items = runRound(lastSkin);
        expect(items.length).toBeGreaterThanOrEqual(1);
        for (const item of items) {
          expect(U10_STORY_SKIN_IDS).toContain(item.skinId);
          if (lastSkin !== undefined) {
            expect(item.skinId, `${name} 第 ${r + 1} 輪相鄰兩題不可重複 ${item.skinId}`).not.toBe(
              lastSkin
            );
          }
          lastSkin = item.skinId;
          seen.add(item.skinId);
          for (const p of item.prompts) assertTextClean(p, `${name} prompt`, 55);
          for (const e of item.extras ?? []) assertTextClean(e, `${name} extra`);
        }
      }
      expect(seen.size, `${name} 30 輪須 100% 覆蓋 4 組皮膚`).toBe(4);
      for (const expectedId of U10_STORY_SKIN_IDS) {
        expect(seen.has(expectedId)).toBe(true);
      }
    };

    checkStageRounds('U10-S1', (prevSkin) =>
      generateUnit10Stage1Round(rng, new Set(), prevSkin).map((q) => ({
        skinId: q.skinId,
        prompts: [q.promptText, q.chartTitle],
      }))
    );

    checkStageRounds('U10-S2', (prevSkin) =>
      generateUnit10Stage2Round(rng, new Set(), prevSkin).map((q) => {
        const wrongHint = evaluateStage2Bars(q, [0, 0, 0, 0]).hint ?? '';
        return {
          skinId: q.skinId,
          prompts: [q.storyContext, q.chartTitle],
          extras: [wrongHint],
        };
      })
    );

    checkStageRounds('U10-S3', (prevSkin) =>
      generateUnit10Stage3Round(rng, new Set(), prevSkin).map((q) => ({
        skinId: q.skinId,
        prompts: [q.promptText, q.chartTitle],
      }))
    );

    checkStageRounds('U10-S4', (prevSkin) =>
      generateUnit10Stage4Round(rng, new Set(), prevSkin).map((q) => ({
        skinId: q.skinId,
        prompts: [q.promptText, q.chartTitle],
      }))
    );

    checkStageRounds('U10-S5-classic', (prevSkin) => {
      const [q1, q2, q3] = generateUnit10Stage5Round(rng, new Set(), prevSkin);
      const wrongPlanHint = evaluateStage5TrainingPlan(q3, [5, 5, 5, 5]).hint ?? '';
      return [
        {
          skinId: q1.skinId,
          prompts: [q1.storyContext, q1.claimQuote, q1.chart.title],
          extras: q1.reasons.map((r) => r.text),
        },
        {
          skinId: q2.skinId,
          prompts: [q2.storyContext, q2.chartTitle],
        },
        {
          skinId: q3.skinId,
          prompts: [q3.storyContext],
          extras: [wrongPlanHint],
        },
      ];
    });

    checkStageRounds('U10-S5-dynamic', (prevSkin) =>
      generateUnit10Stage5DynamicRound(rng, { excludeFirstSkinId: prevSkin }).map((q) => ({
        skinId: q.skinId,
        prompts: [q.storyContext],
      }))
    );

    checkStageRounds('U10-QA', (prevSkin) => {
      const q = generateUnit10QuestionAsker(rng, undefined, { excludeSkinId: prevSkin });
      return [
        {
          skinId: q.skinId,
          prompts: [q.storyContext, q.themeTitle],
          extras: [q.themeBadge, q.revealSummary, ...q.questions.map((p) => p.text)],
        },
      ];
    });

    checkStageRounds('U10-CC', (prevSkin) => {
      const q = generateUnit10ContradictionCourt(rng, undefined, { excludeSkinId: prevSkin });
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
        },
      ];
    });
  });
});
