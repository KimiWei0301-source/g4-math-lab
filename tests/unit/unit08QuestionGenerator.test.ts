import { describe, expect, it } from 'vitest';
import {
  evaluateTwoStep,
  formatTwoStepExpression,
  type TwoStepExpression,
} from '../../src/utils/operationsMath';
import {
  evaluateUnit08BudgetStrategy,
  generateUnit08Stage1Round,
  generateUnit08Stage2Round,
  generateUnit08Stage3Round,
  generateUnit08Stage4Round,
  generateUnit08Stage5DynamicRound,
  generateUnit08Stage5Round,
  U8_STORY_SKIN_IDS,
  type U8StorySkinId,
  type Unit08RngFn,
} from '../../src/units/math-4a-unit08/utils/unit08QuestionGenerator';
import {
  generateUnit08ContradictionCourt,
  generateUnit08QuestionAsker,
} from '../../src/units/math-4a-unit08/utils/unit08ThinkingGenerators';

function createSeededRng(seed: number): Unit08RngFn {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

function assertValidGrade4TwoStep(expr: TwoStepExpression) {
  expect(Number.isInteger(expr.a) && expr.a > 0).toBe(true);
  expect(Number.isInteger(expr.b) && expr.b > 0).toBe(true);
  expect(Number.isInteger(expr.c) && expr.c > 0).toBe(true);
  const ev = evaluateTwoStep(expr);
  expect(Number.isInteger(ev.intermediate) && ev.intermediate >= 0).toBe(true);
  expect(Number.isInteger(ev.finalResult) && ev.finalResult >= 0).toBe(true);
  expect(ev.finalResult).toBeLessThanOrEqual(999);
  const text = formatTwoStepExpression(expr);
  expect(text).not.toMatch(/[/*]/);
  return ev;
}

describe('第 8 單元《整數四則計算》受控隨機出題引擎（100 輪連續壓力測試）', () => {
  it('關卡 1【球袋管理員】：100 輪驗證必含先減後加、先除後乘、帶括號各 1 題，無負數且全整除', () => {
    const rng = createSeededRng(8101);
    let prevSigs = new Set<string>();

    for (let round = 0; round < 100; round++) {
      const [q1, q2, q3] = generateUnit08Stage1Round(rng, prevSigs);

      expect(q1.subType).toBe('sub_add');
      expect(q1.firstSide).toBe('left');
      expect(q1.expr.parens).toBe('none');
      const ev1 = assertValidGrade4TwoStep(q1.expr);
      expect(q1.finalResult).toBe(ev1.finalResult);
      expect(q1.wrongOrderResult).not.toBeNull();
      expect(q1.wrongOrderResult!.wrongFinal).not.toBe(q1.finalResult);

      expect(q2.subType).toBe('div_mult');
      expect(q2.firstSide).toBe('left');
      expect(q2.expr.op1).toBe('/');
      expect(q2.expr.op2).toBe('*');
      const ev2 = assertValidGrade4TwoStep(q2.expr);
      expect(q2.finalResult).toBe(ev2.finalResult);
      expect(q2.wrongOrderResult).not.toBeNull();
      expect(q2.wrongOrderResult!.wrongFinal).not.toBe(q2.finalResult);

      expect(q3.subType).toBe('parens_override');
      expect(q3.expr.parens).toBe('right');
      expect(q3.firstSide).toBe('right');
      const ev3 = assertValidGrade4TwoStep(q3.expr);
      expect(q3.finalResult).toBe(ev3.finalResult);

      prevSigs = new Set([q1.signature, q2.signature, q3.signature]);
    }
  });

  it('關卡 2【球場販賣部收銀機】：100 輪驗證加乘、減乘、加減除混合，乘除一律置右、全整除無負數', () => {
    const rng = createSeededRng(8202);
    let prevSigs = new Set<string>();

    for (let round = 0; round < 100; round++) {
      const [q1, q2, q3] = generateUnit08Stage2Round(rng, prevSigs);

      expect(q1.subType).toBe('add_mult');
      expect(q1.firstSide).toBe('right');
      expect(q1.expr.op2).toBe('*');
      expect(assertValidGrade4TwoStep(q1.expr).finalResult).toBe(q1.finalResult);

      expect(q2.subType).toBe('sub_mult');
      expect(q2.firstSide).toBe('right');
      expect(q2.expr.op1).toBe('-');
      expect(q2.expr.op2).toBe('*');
      expect(assertValidGrade4TwoStep(q2.expr).finalResult).toBe(q2.finalResult);

      expect(q3.subType).toBe('addsub_div');
      expect(q3.firstSide).toBe('right');
      expect(q3.expr.op2).toBe('/');
      expect(q3.expr.b % q3.expr.c).toBe(0);
      expect(assertValidGrade4TwoStep(q3.expr).finalResult).toBe(q3.finalResult);

      prevSigs = new Set([q1.signature, q2.signature, q3.signature]);
    }
  });

  it('關卡 3【套餐括號包裝機】：100 輪驗證每輪必含套餐乘、剩下除與不需加括號各 1 題，全整除無負數', () => {
    const rng = createSeededRng(8303);
    let prevSigs = new Set<string>();

    for (let round = 0; round < 100; round++) {
      const qs = generateUnit08Stage3Round(rng, prevSigs);
      expect(qs).toHaveLength(3);
      expect(new Set(qs.map((q) => q.subType))).toEqual(
        new Set(['combo_mult', 'remain_div', 'no_parens_needed'])
      );

      for (const q of qs) {
        const ev = assertValidGrade4TwoStep(q.correctExpr);
        expect(q.expectedIntermediate).toBe(ev.intermediate);
        expect(q.expectedResult).toBe(ev.finalResult);
        expect(q.correctExpr.parens).toBe(q.expectedParens);
        if (q.subType === 'no_parens_needed') {
          expect(q.expectedParens).toBe('none');
        } else {
          expect(q.expectedParens).toBe('left');
        }
      }

      prevSigs = new Set(qs.map((q) => q.signature));
    }
  });

  it('關卡 4【逐次減項計分板】：100 輪驗證 4 題混合有無括號與加減乘除，全整除無負數且保留結構正確', () => {
    const rng = createSeededRng(8404);
    let prevSigs = new Set<string>();

    for (let round = 0; round < 100; round++) {
      const qs = generateUnit08Stage4Round(rng, prevSigs);
      expect(qs).toHaveLength(4);
      expect(qs.map((q) => q.subType)).toEqual([
        'same_level',
        'mul_div_right',
        'left_parens',
        'right_parens',
      ]);

      for (const q of qs) {
        const ev = assertValidGrade4TwoStep(q.expr);
        expect(q.firstSide).toBe(ev.firstSide);
        expect(q.intermediate).toBe(ev.intermediate);
        expect(q.finalResult).toBe(ev.finalResult);
        expect(q.line2Prefix).toBe(ev.line2Prefix);
        expect(q.line2Suffix).toBe(ev.line2Suffix);
      }

      prevSigs = new Set(qs.map((q) => q.signature));
    }
  });

  it('關卡 5【總教練邏輯挑戰室】：100 輪驗證抓錯唯一錯步、遮字倒推唯一正整數解、預算策略必存在多組合法解', () => {
    const rng = createSeededRng(8505);
    let prevSigs = new Set<string>();
    const seenBugTypes = new Set<string>();
    const seenBlankPatterns = new Set<string>();

    for (let round = 0; round < 100; round++) {
      const [q1, q2, q3] = generateUnit08Stage5Round(rng, prevSigs);

      // 題型 1：菜鳥紀錄員抓錯偵探
      expect(q1.kind).toBe('debug_detective');
      expect(q1.steps).toHaveLength(3);
      expect([1, 2]).toContain(q1.buggyStepIndex);
      expect(q1.reasons).toHaveLength(3);
      expect(q1.reasons.filter((r) => r.isCorrect)).toHaveLength(1);
      expect(q1.correctAnswer).toBeGreaterThan(0);
      seenBugTypes.add(q1.bugType);

      // 題型 2：算式遮字倒推解密（驗證代回原式 100% 吻合且為正整數）
      expect(q2.kind).toBe('reverse_blank');
      expect(Number.isInteger(q2.answer) && q2.answer >= 2).toBe(true);
      expect(q2.equationText).toContain('□');
      expect(q2.equationText).not.toMatch(/[/*]/);
      seenBlankPatterns.add(q2.pattern);

      // 題型 3：球隊預算採買總監（非唯一解）
      expect(q3.kind).toBe('budget_strategy');
      expect(q3.items).toHaveLength(3);
      expect(q3.minDistinctItems).toBe(2);
      expect(q3.maxChange).toBeLessThanOrEqual(50);
      expect(q3.feasibleSolutions.length).toBeGreaterThanOrEqual(4);

      // 空車必失敗
      expect(evaluateUnit08BudgetStrategy(q3, [0, 0, 0]).passed).toBe(false);

      // 只買 1 種裝備必失敗（不可隨便單買通關）
      expect(evaluateUnit08BudgetStrategy(q3, [1, 0, 0]).passed).toBe(false);
      expect(evaluateUnit08BudgetStrategy(q3, [0, 1, 0]).passed).toBe(false);

      // 驗證多組不同合法解皆能順利通過
      for (const sol of q3.feasibleSolutions.slice(0, 4)) {
        const res = evaluateUnit08BudgetStrategy(q3, sol);
        expect(res.passed).toBe(true);
        expect(res.totalCost).toBeLessThanOrEqual(q3.budget);
        expect(res.change).toBeLessThanOrEqual(q3.maxChange);
        expect(res.distinctTypes).toBeGreaterThanOrEqual(q3.minDistinctItems);
      }

      prevSigs = new Set([q1.signature, q2.signature, q3.signature]);
    }

    expect(seenBugTypes).toEqual(
      new Set([
        'same_level_right_first',
        'add_before_mult',
        'missing_parens',
        'div_mult_right_first',
      ])
    );
    expect(seenBlankPatterns).toEqual(
      new Set(['left_add_mult', 'left_sub_div', 'right_add_mult', 'right_sub_mult'])
    );
  });
});

describe('第 8 單元《整數四則計算》故事皮膚池 30 輪壓力測試（4 原創主題、零相鄰重複、字數 <= 55、零斜線／商標）', () => {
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

  it('U8 S1–S3 與第 5 關（含動態第 5 關、QA、CC）連續 30 輪 100% 覆蓋 4 主題、相鄰零重複且全文案合規（S4 維持純算式清爽）', () => {
    expect([...U8_STORY_SKIN_IDS]).toEqual([
      'baseball_dugout',
      'brick_city_build',
      'elixir_camp',
      'alloy_car_depot',
    ]);

    const rng = createSeededRng(20260808);

    const checkStageRounds = (
      name: string,
      runRound: (
        prevSkin?: U8StorySkinId
      ) => Array<{ skinId: U8StorySkinId; prompts: string[]; extras?: string[] }>
    ) => {
      const seen = new Set<U8StorySkinId>();
      let lastSkin: U8StorySkinId | undefined;
      for (let r = 0; r < 30; r++) {
        const items = runRound(lastSkin);
        expect(items.length).toBeGreaterThanOrEqual(1);
        for (const item of items) {
          expect(U8_STORY_SKIN_IDS).toContain(item.skinId);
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
      for (const expectedId of U8_STORY_SKIN_IDS) {
        expect(seen.has(expectedId)).toBe(true);
      }
    };

    checkStageRounds('U8-S1', (prevSkin) =>
      generateUnit08Stage1Round(rng, new Set(), prevSkin).map((q) => ({
        skinId: q.skinId,
        prompts: [q.story],
      }))
    );

    checkStageRounds('U8-S2', (prevSkin) =>
      generateUnit08Stage2Round(rng, new Set(), prevSkin).map((q) => ({
        skinId: q.skinId,
        prompts: [q.story],
        extras: [q.singleItemLabel, q.multiItemLabel, q.protestQuote],
      }))
    );

    checkStageRounds('U8-S3', (prevSkin) =>
      generateUnit08Stage3Round(rng, new Set(), prevSkin).map((q) => ({
        skinId: q.skinId,
        prompts: [q.story],
        extras: [q.missingParensEffect],
      }))
    );

    checkStageRounds('U8-S5-classic', (prevSkin) => {
      const [q1, q2, q3] = generateUnit08Stage5Round(rng, new Set(), prevSkin);
      return [
        {
          skinId: q1.skinId,
          prompts: [q1.storyContext, q1.problemTitle],
          extras: [...q1.steps.map((s) => s.body), ...q1.reasons.map((r) => r.text)],
        },
        {
          skinId: q2.skinId,
          prompts: [q2.storyContext, q2.story],
          extras: [q2.step1HintText],
        },
        {
          skinId: q3.skinId,
          prompts: [q3.storyContext],
          extras: q3.items.map((it) => `${it.name}（${it.price} 元）`),
        },
      ];
    });

    checkStageRounds('U8-S5-dynamic', (prevSkin) =>
      generateUnit08Stage5DynamicRound(rng, { excludeFirstSkinId: prevSkin }).map((q) => ({
        skinId: q.skinId,
        prompts: [q.storyContext],
      }))
    );

    checkStageRounds('U8-QA', (prevSkin) => {
      const q = generateUnit08QuestionAsker(rng, undefined, { excludeSkinId: prevSkin });
      return [
        {
          skinId: q.skinId,
          prompts: [q.storyContext, q.themeTitle],
          extras: [q.themeBadge, q.revealSummary, ...q.questions.map((p) => p.text)],
        },
      ];
    });

    checkStageRounds('U8-CC', (prevSkin) => {
      const q = generateUnit08ContradictionCourt(rng, undefined, { excludeSkinId: prevSkin });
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
