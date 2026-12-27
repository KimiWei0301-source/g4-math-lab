import { describe, expect, it } from 'vitest';
import {
  canDistinguishTargetInKQuestions,
  canSolveAllInKQuestions,
  composeStage5DynamicRound,
  evaluateContradictionCourt,
  evaluateQuestionAnswer,
  evaluateQuestionAskerGuess,
  findTargetQuestionWitness,
  getMatchingCandidateIds,
  getMinQuestionsForTarget,
  pickNextPoolKinds,
  toggleContradictionClueSelection,
  validateContradictionCourtQuestion,
  validateQuestionAskerQuestion,
  verifyUniqueContradictionWitness,
  type QuestionAskerPrompt,
  type ThinkingGameKind,
  type ThinkingRngFn,
} from '../../src/components/thinking';
import {
  generateUnit06Stage5DynamicRound,
} from '../../src/units/math-4a-unit06/utils/unit06QuestionGenerator';
import {
  generateUnit06ContradictionCourt,
  generateUnit06QuestionAsker,
} from '../../src/units/math-4a-unit06/utils/unit06ThinkingGenerators';
import {
  generateUnit07Stage5DynamicRound,
} from '../../src/units/math-4a-unit07/utils/unit07QuestionGenerator';
import {
  generateUnit07ContradictionCourt,
  generateUnit07QuestionAsker,
} from '../../src/units/math-4a-unit07/utils/unit07ThinkingGenerators';
import {
  generateUnit08Stage5DynamicRound,
} from '../../src/units/math-4a-unit08/utils/unit08QuestionGenerator';
import {
  generateUnit08ContradictionCourt,
  generateUnit08QuestionAsker,
} from '../../src/units/math-4a-unit08/utils/unit08ThinkingGenerators';
import {
  generateUnit09Stage5DynamicRound,
} from '../../src/units/math-4a-unit09/utils/questionGenerator';
import {
  generateUnit09ContradictionCourt,
  generateUnit09QuestionAsker,
} from '../../src/units/math-4a-unit09/utils/unit09ThinkingGenerators';
import {
  generateUnit10Stage5DynamicRound,
} from '../../src/units/math-4a-unit10/utils/unit10QuestionGenerator';
import {
  generateUnit10ContradictionCourt,
  generateUnit10QuestionAsker,
} from '../../src/units/math-4a-unit10/utils/unit10ThinkingGenerators';
import { ALLOWED_DENOMINATORS } from '../../src/utils/fractionMath';
import { evaluateTwoStep } from '../../src/utils/operationsMath';

function createSeededRng(seed: number): ThinkingRngFn {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

const SLASH_FRACTION_REGEX = /(?<![a-zA-Z0-9_-])\d+\s*\/\s*\d+(?![a-zA-Z0-9_-])/;
const RED_CROSS_REGEX = /[❌✖✗]/;

function assertCleanCopy(text: string, label: string) {
  expect(text, `${label} 不可含斜線分數: ${text}`).not.toMatch(SLASH_FRACTION_REGEX);
  expect(text, `${label} 不可含紅叉字元: ${text}`).not.toMatch(RED_CROSS_REGEX);
}

describe('thinkingGamesEngine 純邏輯核心單元測試', () => {
  it('canSolveAllInKQuestions 與 findTargetQuestionWitness 能精準區分可解與不可解候選池', () => {
    const ids = ['c0', 'c1', 'c2', 'c3', 'c4', 'c5'];
    // 3 個標準二進位位元可唯一區分 6 個候選
    const prompts: QuestionAskerPrompt[] = [
      {
        id: 'b2',
        text: 'bit2',
        truthByCandidateId: { c0: false, c1: false, c2: false, c3: false, c4: true, c5: true },
      },
      {
        id: 'b1',
        text: 'bit1',
        truthByCandidateId: { c0: false, c1: false, c2: true, c3: true, c4: false, c5: false },
      },
      {
        id: 'b0',
        text: 'bit0',
        truthByCandidateId: { c0: false, c1: true, c2: false, c3: true, c4: false, c5: true },
      },
    ];

    expect(canSolveAllInKQuestions(ids, prompts, 3)).toBe(true);
    expect(canSolveAllInKQuestions(ids, prompts, 2)).toBe(false);
    for (const id of ids) {
      expect(canDistinguishTargetInKQuestions(ids, prompts, id, 3)).toBe(true);
      expect(getMinQuestionsForTarget(ids, prompts, id)).toBeGreaterThanOrEqual(2);
      const w = findTargetQuestionWitness(ids, prompts, id, 3);
      expect(w).not.toBeNull();
      expect(w!.length).toBeLessThanOrEqual(3);
    }

    // 拿掉 b0 後 c0 與 c1 完全同向量，必無法區分
    expect(canSolveAllInKQuestions(ids, prompts.slice(0, 2), 3)).toBe(false);
    expect(canDistinguishTargetInKQuestions(ids, prompts.slice(0, 2), 'c0', 3)).toBe(false);
  });

  it('verifyUniqueContradictionWitness 拒絕同時滿足衝突對或破壞中性線索的模型', () => {
    interface W {
      x: number;
    }
    const ok = verifyUniqueContradictionWitness<W>(
      [
        { id: 'a', satisfies: (w) => w.x < 5 },
        { id: 'b', satisfies: (w) => w.x > 10 },
        { id: 'n1', satisfies: (w) => w.x > 0 },
        { id: 'n2', satisfies: (w) => w.x < 100 },
      ],
      ['a', 'b'],
      { x: 3 },
      { x: 15 },
      [{ x: 3 }, { x: 7 }, { x: 15 }]
    );
    expect(ok.valid).toBe(true);

    // 若樣本世界同時滿足 a 與 b，則必判無效
    const bad = verifyUniqueContradictionWitness<W>(
      [
        { id: 'a', satisfies: (w) => w.x < 12 },
        { id: 'b', satisfies: (w) => w.x > 8 },
        { id: 'n1', satisfies: (w) => w.x > 0 },
        { id: 'n2', satisfies: (w) => w.x < 100 },
      ],
      ['a', 'b'],
      { x: 3 },
      { x: 15 },
      [{ x: 10 }]
    );
    expect(bad.valid).toBe(false);
  });

  it('toggleContradictionClueSelection 支援取消與 FIFO 滑動替換', () => {
    let sel: string[] = [];
    sel = toggleContradictionClueSelection(sel, 'A');
    expect(sel).toEqual(['A']);
    sel = toggleContradictionClueSelection(sel, 'B');
    expect(sel).toEqual(['A', 'B']);
    sel = toggleContradictionClueSelection(sel, 'C');
    expect(sel).toEqual(['B', 'C']);
    sel = toggleContradictionClueSelection(sel, 'B');
    expect(sel).toEqual(['C']);
  });

  it('pickNextPoolKinds 與 composeStage5DynamicRound 嚴格落實相鄰輪次切換新思維機制', () => {
    const rng = createSeededRng(20261208);
    let lastNew: ThinkingGameKind | undefined;
    const seenNew = new Set<string>();
    const seenClassic = new Set<string>();

    for (let i = 0; i < 40; i++) {
      const { newKind, classicSlot } = pickNextPoolKinds(rng, { lastNewKind: lastNew });
      if (lastNew) {
        expect(newKind).not.toBe(lastNew);
      }
      lastNew = newKind;
      seenNew.add(newKind);
      seenClassic.add(classicSlot);
    }
    expect(seenNew.size).toBe(2);
    expect(seenClassic.size).toBe(2);

    const round = composeStage5DynamicRound(
      rng,
      {
        buildQuestionAsker: () => ({ kind: 'question_asker' as const }),
        buildContradictionCourt: () => ({ kind: 'contradiction_court' as const }),
        buildClassicRound: () =>
          [{ kind: 'det' as const }, { kind: 'rev' as const }, { kind: 'strat' as const }] as const,
      },
      { forceNewKind: 'contradiction_court', forceClassicKind: 'reverse_or_elim' }
    );
    expect(round.map((r) => r.kind)).toEqual(['contradiction_court', 'rev', 'strat']);
  });
});

describe('數學第 6～10 單元新思維題型 100 輪連續壓力測試', () => {
  it('第 6 單元《三角形》100 輪：3 問決策樹必唯一可解、零 180°、矛盾法庭 4 模板全覆蓋且唯一衝突對', () => {
    const rng = createSeededRng(600100);
    const prevQa = new Set<string>();
    const prevCc = new Set<string>();
    const seenTemplates = new Set<string>();
    const seenClassic = new Set<string>();
    const seenNew = new Set<string>();
    let lastNew: ThinkingGameKind | undefined;

    for (let i = 0; i < 100; i++) {
      const qa = generateUnit06QuestionAsker(rng, prevQa);
      prevQa.add(qa.signature);
      const qaCheck = validateQuestionAskerQuestion(qa);
      expect(qaCheck.valid, `U6 QA #${i}: ${qaCheck.errors.join('; ')}`).toBe(true);

      // 驗證三角不等式與零 180°
      for (const c of qa.candidates) {
        const sorted = [...c.payload.sidesTenths].sort((a, b) => a - b);
        expect(sorted[0] + sorted[1]).toBeGreaterThan(sorted[2]);
        assertCleanCopy(c.payload.displaySides, 'U6 sides');
      }
      qa.questions.forEach((p) => {
        assertCleanCopy(p.text, 'U6 QA prompt');
        expect(p.text).not.toContain('180');
      });

      // 用證人組合實際發問，確認交集嚴格只剩 targetId
      const log = qa.witnessQuestionIds.map((pid) => ({
        promptId: pid,
        answer: evaluateQuestionAnswer(qa, pid),
      }));
      expect(getMatchingCandidateIds(qa, log)).toEqual([qa.targetId]);
      expect(evaluateQuestionAskerGuess(qa, qa.targetId, log).passed).toBe(true);

      const cc = generateUnit06ContradictionCourt(rng, prevCc);
      prevCc.add(cc.signature);
      seenTemplates.add(cc.templateId);
      const ccCheck = validateContradictionCourtQuestion(cc);
      expect(ccCheck.valid, `U6 CC #${i}: ${ccCheck.errors.join('; ')}`).toBe(true);
      cc.clues.forEach((cl) => {
        assertCleanCopy(cl.text, 'U6 CC clue');
        expect(cl.text).not.toContain('180');
      });
      cc.reasons.forEach((r) => assertCleanCopy(r.text, 'U6 CC reason'));
      const rightReason = cc.reasons.find((r) => r.isCorrect)!;
      expect(evaluateContradictionCourt(cc, cc.conflictPair, rightReason.id).passed).toBe(true);

      // 動態 5 選 3 輪替池
      const dyn = generateUnit06Stage5DynamicRound(rng, { lastNewKind: lastNew });
      expect(dyn).toHaveLength(3);
      if (lastNew) expect(dyn[0].kind).not.toBe(lastNew);
      lastNew = dyn[0].kind;
      seenNew.add(dyn[0].kind);
      seenClassic.add(dyn[1].kind);
      expect(dyn[2].kind).toBe('pegboard_director');
    }

    expect(seenTemplates.size).toBeGreaterThanOrEqual(6);
    expect(seenNew.size).toBe(2);
    expect(seenClassic.size).toBe(2);
  });

  it('第 7 單元《小數》100 輪：純 centis 整數零浮點、3 問必可解、矛盾法庭 4 模板全覆蓋且唯一衝突對', () => {
    const rng = createSeededRng(700100);
    const prevQa = new Set<string>();
    const prevCc = new Set<string>();
    const seenTemplates = new Set<string>();
    const seenClassic = new Set<string>();
    let lastNew: ThinkingGameKind | undefined;

    for (let i = 0; i < 100; i++) {
      const qa = generateUnit07QuestionAsker(rng, prevQa);
      prevQa.add(qa.signature);
      const qaCheck = validateQuestionAskerQuestion(qa);
      expect(qaCheck.valid, `U7 QA #${i}: ${qaCheck.errors.join('; ')}`).toBe(true);

      const centisSet = new Set<number>();
      for (const c of qa.candidates) {
        expect(Number.isInteger(c.payload.centis)).toBe(true);
        expect(c.payload.centis).toBeGreaterThanOrEqual(30);
        expect(c.payload.display).toMatch(/^\d+\.\d{2}$/);
        centisSet.add(c.payload.centis);
      }
      expect(centisSet.size).toBe(6);

      const cc = generateUnit07ContradictionCourt(rng, prevCc);
      prevCc.add(cc.signature);
      seenTemplates.add(cc.templateId);
      expect(validateContradictionCourtQuestion(cc).valid).toBe(true);
      cc.clues.forEach((cl) => assertCleanCopy(cl.text, 'U7 CC clue'));
      cc.reasons.forEach((r) => assertCleanCopy(r.text, 'U7 CC reason'));

      const dyn = generateUnit07Stage5DynamicRound(rng, { lastNewKind: lastNew });
      if (lastNew) expect(dyn[0].kind).not.toBe(lastNew);
      lastNew = dyn[0].kind;
      seenClassic.add(dyn[1].kind);
      expect(dyn[2].kind).toBe('ballast_director');
    }

    expect(seenTemplates.size).toBeGreaterThanOrEqual(6);
    expect(seenClassic.size).toBe(2);
  });

  it('第 8 單元《整數四則》100 輪：無負數、除法必整除、無星號斜線、3 問必可解、矛盾法庭 4 模板全覆蓋', () => {
    const rng = createSeededRng(800100);
    const prevQa = new Set<string>();
    const prevCc = new Set<string>();
    const seenTemplates = new Set<string>();
    const seenClassic = new Set<string>();
    let lastNew: ThinkingGameKind | undefined;

    for (let i = 0; i < 100; i++) {
      const qa = generateUnit08QuestionAsker(rng, prevQa);
      prevQa.add(qa.signature);
      const qaCheck = validateQuestionAskerQuestion(qa);
      expect(qaCheck.valid, `U8 QA #${i}: ${qaCheck.errors.join('; ')}`).toBe(true);

      for (const c of qa.candidates) {
        const ev = evaluateTwoStep(c.payload.expr);
        expect(ev.intermediate).toBeGreaterThanOrEqual(0);
        expect(ev.finalResult).toBe(c.payload.finalResult);
        expect(Number.isInteger(ev.finalResult)).toBe(true);
        expect(c.payload.exprText).not.toMatch(/[*/]/);
      }

      const cc = generateUnit08ContradictionCourt(rng, prevCc);
      prevCc.add(cc.signature);
      seenTemplates.add(cc.templateId);
      expect(validateContradictionCourtQuestion(cc).valid).toBe(true);
      cc.clues.forEach((cl) => assertCleanCopy(cl.text, 'U8 CC clue'));
      cc.reasons.forEach((r) => assertCleanCopy(r.text, 'U8 CC reason'));

      const dyn = generateUnit08Stage5DynamicRound(rng, { lastNewKind: lastNew });
      if (lastNew) expect(dyn[0].kind).not.toBe(lastNew);
      lastNew = dyn[0].kind;
      seenClassic.add(dyn[1].kind);
      expect(dyn[2].kind).toBe('budget_strategy');
    }

    expect(seenTemplates.size).toBeGreaterThanOrEqual(6);
    expect(seenClassic.size).toBe(2);
  });

  it('第 9 單元《分數》100 輪：嚴格同分母合法白名單、零斜線直式分數、3 問必可解、矛盾法庭 4 模板全覆蓋', () => {
    const rng = createSeededRng(900100);
    const prevQa = new Set<string>();
    const prevCc = new Set<string>();
    const seenTemplates = new Set<string>();
    const seenClassic = new Set<string>();
    let lastNew: ThinkingGameKind | undefined;

    for (let i = 0; i < 100; i++) {
      const qa = generateUnit09QuestionAsker(rng, prevQa);
      prevQa.add(qa.signature);
      const qaCheck = validateQuestionAskerQuestion(qa);
      expect(qaCheck.valid, `U9 QA #${i}: ${qaCheck.errors.join('; ')}`).toBe(true);

      const den = qa.candidates[0].payload.value.denominator;
      expect(ALLOWED_DENOMINATORS).toContain(den);
      for (const c of qa.candidates) {
        expect(c.payload.value.denominator).toBe(den);
        assertCleanCopy(c.label, 'U9 label');
      }
      qa.questions.forEach((p) => assertCleanCopy(p.text, 'U9 QA prompt'));
      assertCleanCopy(qa.revealSummary, 'U9 reveal');

      const cc = generateUnit09ContradictionCourt(rng, prevCc);
      prevCc.add(cc.signature);
      seenTemplates.add(cc.templateId);
      expect(validateContradictionCourtQuestion(cc).valid).toBe(true);
      cc.clues.forEach((cl) => assertCleanCopy(cl.text, 'U9 CC clue'));
      cc.reasons.forEach((r) => assertCleanCopy(r.text, 'U9 CC reason'));
      assertCleanCopy(cc.resolutionSummary, 'U9 CC summary');

      const dyn = generateUnit09Stage5DynamicRound(rng, { lastNewKind: lastNew });
      if (lastNew) expect(dyn[0].kind).not.toBe(lastNew);
      lastNew = dyn[0].kind;
      seenClassic.add(dyn[1].kind);
      expect(dyn[2].kind).toBe('pit_strategy');
    }

    expect(seenTemplates.size).toBeGreaterThanOrEqual(6);
    expect(seenClassic.size).toBe(2);
  });

  it('第 10 單元《統計圖》100 輪：5 的倍數互異三場數據、3 問必可解、矛盾法庭 4 模板全覆蓋且唯一衝突對', () => {
    const rng = createSeededRng(1000100);
    const prevQa = new Set<string>();
    const prevCc = new Set<string>();
    const seenTemplates = new Set<string>();
    const seenClassic = new Set<string>();
    let lastNew: ThinkingGameKind | undefined;

    for (let i = 0; i < 100; i++) {
      const qa = generateUnit10QuestionAsker(rng, prevQa);
      prevQa.add(qa.signature);
      const qaCheck = validateQuestionAskerQuestion(qa);
      expect(qaCheck.valid, `U10 QA #${i}: ${qaCheck.errors.join('; ')}`).toBe(true);

      for (const c of qa.candidates) {
        const g = c.payload.games;
        expect(new Set(g).size).toBe(3);
        for (const v of g) {
          expect(v % 5).toBe(0);
          expect(v).toBeGreaterThanOrEqual(10);
          expect(v).toBeLessThanOrEqual(45);
        }
      }

      const cc = generateUnit10ContradictionCourt(rng, prevCc);
      prevCc.add(cc.signature);
      seenTemplates.add(cc.templateId);
      expect(validateContradictionCourtQuestion(cc).valid).toBe(true);
      cc.clues.forEach((cl) => assertCleanCopy(cl.text, 'U10 CC clue'));
      cc.reasons.forEach((r) => assertCleanCopy(r.text, 'U10 CC reason'));

      const dyn = generateUnit10Stage5DynamicRound(rng, { lastNewKind: lastNew });
      if (lastNew) expect(dyn[0].kind).not.toBe(lastNew);
      lastNew = dyn[0].kind;
      seenClassic.add(dyn[1].kind);
      expect(dyn[2].kind).toBe('training_planner');
    }

    expect(seenTemplates.size).toBeGreaterThanOrEqual(6);
    expect(seenClassic.size).toBe(2);
  });
});
