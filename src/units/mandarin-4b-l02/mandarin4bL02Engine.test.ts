import { beforeEach, describe, expect, it } from 'vitest';
import {
  validateCausalDominoQuestion,
  validateContradictionCourtQuestion,
} from '../../components/thinking/thinkingGamesEngine';
import { resetRecentDecks } from '../../utils/antiRepeatDeck';
import {
  MANDARIN_4B_L02_ID,
  MANDARIN_4B_L02_MISCONCEPTION_TAGS,
  MANDARIN_4B_L02_STAGES,
  mandarin4bL02Manifest,
} from './index';
import {
  createEmptyL02Stage4Slots,
  evaluateL02Stage1Answer,
  evaluateL02Stage2Answer,
  evaluateL02Stage3Answer,
  evaluateL02Stage4Method,
  evaluateL02Stage4Sequence,
  evaluateL02Stage5Decision,
  evaluateL02Stage5Deduction,
  evaluateL02Stage5Myth,
  generateMandarin4bL02Stage1Round,
  generateMandarin4bL02Stage2Round,
  generateMandarin4bL02Stage3Round,
  generateMandarin4bL02Stage4Round,
  generateMandarin4bL02Stage5Round,
  MANDARIN_4B_L02_POOL_AUDIT,
  MANDARIN_4B_L02_STAGE5_COURT_TEMPLATES_FOR_AUDIT,
  MANDARIN_4B_L02_STAGE5_DOMINO_TEMPLATES_FOR_AUDIT,
  placeL02Stage4Slot,
  removeL02Stage4Slot,
  shuffleWithoutOriginalOrder,
  verifyL02CourtTemplateWitness,
} from './mandarin4bL02Engine';

function createSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

const FORBIDDEN_CROSS_RE = /[\u274c\u2716\u2717]/;
const SLASH_FRACTION_RE = new RegExp('\\d+\\s*\\/\\s*\\d+');

describe('翰林四下國語第 2 課《綠色魔法學校》（mandarin-4b-l02）純邏輯引擎與契約驗證', () => {
  beforeEach(() => {
    resetRecentDecks(undefined, 'g4s2');
  });

  it('單元 manifest、匯出契約與徽章規格完整符合 g4s2 規範', () => {
    expect(MANDARIN_4B_L02_ID).toBe('mandarin-4b-l02');
    expect(mandarin4bL02Manifest.id).toBe('mandarin-4b-l02');
    expect(mandarin4bL02Manifest.semesterId).toBe('g4s2');
    expect(mandarin4bL02Manifest.subject).toBe('mandarin');
    expect(mandarin4bL02Manifest.subjectLabel).toBe('國語');
    expect(mandarin4bL02Manifest.gradeLabel).toBe('翰林四下');
    expect(mandarin4bL02Manifest.unitCode).toBe('第 2 課');
    expect(mandarin4bL02Manifest.title).toBe('綠色魔法學校');
    expect(mandarin4bL02Manifest.themeTitle).toBe('綠色魔法建築館');
    expect(mandarin4bL02Manifest.hubLabel).toBe('綠魔法');
    expect(mandarin4bL02Manifest.accentColor).toBe('#0f766e');
    expect(MANDARIN_4B_L02_STAGES).toHaveLength(5);

    for (let i = 0; i < 4; i += 1) {
      expect(MANDARIN_4B_L02_STAGES[i].badge.kind).toBe('mandarin');
    }
    expect(MANDARIN_4B_L02_STAGES[4].badge.kind).toBe('trophy');
    expect(mandarin4bL02Manifest.misconceptions).toHaveLength(5);
  });

  it('所有抽題池（含子池）皆滿足 pool.length >= drawCount * 2，且每題 misconceptionTag 皆存在於標籤表', () => {
    const validTags = new Set(Object.keys(MANDARIN_4B_L02_MISCONCEPTION_TAGS));
    expect(validTags.size).toBeGreaterThanOrEqual(12);

    for (const [name, entry] of Object.entries(MANDARIN_4B_L02_POOL_AUDIT)) {
      expect(
        entry.pool.length,
        `${name} 題庫數 ${entry.pool.length} 必須 >= drawCount * 2 (${entry.drawCount * 2})`
      ).toBeGreaterThanOrEqual(entry.drawCount * 2);

      for (const item of entry.pool) {
        if ('misconceptionTag' in item) {
          expect(
            validTags.has(item.misconceptionTag),
            `${name} 題目缺少有效 misconceptionTag: ${item.misconceptionTag}`
          ).toBe(true);
        }
      }
    }

    // 明確核對各關卡總題數規格
    expect(
      MANDARIN_4B_L02_POOL_AUDIT.stage1Similar.pool.length +
        MANDARIN_4B_L02_POOL_AUDIT.stage1Component.pool.length +
        MANDARIN_4B_L02_POOL_AUDIT.stage1Polyphone.pool.length
    ).toBe(12);
    expect(
      MANDARIN_4B_L02_POOL_AUDIT.stage2Context.pool.length +
        MANDARIN_4B_L02_POOL_AUDIT.stage2Misuse.pool.length
    ).toBe(12);
    expect(
      MANDARIN_4B_L02_POOL_AUDIT.stage3Ventilation.pool.length +
        MANDARIN_4B_L02_POOL_AUDIT.stage3SolarRoof.pool.length
    ).toBe(8);
    expect(
      MANDARIN_4B_L02_POOL_AUDIT.stage4Sequence.pool.length +
        MANDARIN_4B_L02_POOL_AUDIT.stage4Method.pool.length
    ).toBeGreaterThanOrEqual(8);
    expect(MANDARIN_4B_L02_STAGE5_DOMINO_TEMPLATES_FOR_AUDIT).toHaveLength(3);
    expect(MANDARIN_4B_L02_STAGE5_COURT_TEMPLATES_FOR_AUDIT).toHaveLength(3);
    expect(MANDARIN_4B_L02_POOL_AUDIT.stage5Myth.pool).toHaveLength(4);
    expect(MANDARIN_4B_L02_POOL_AUDIT.stage5Deduction.pool).toHaveLength(4);
    expect(MANDARIN_4B_L02_POOL_AUDIT.stage5Decision.pool).toHaveLength(4);

    // 確認標籤表每一筆文案皆無紅叉或斜線數字
    for (const [key, meta] of Object.entries(MANDARIN_4B_L02_MISCONCEPTION_TAGS)) {
      expect(key.length).toBeGreaterThan(3);
      expect(meta.label.length).toBeGreaterThan(4);
      expect(meta.tip.length).toBeGreaterThan(8);
      expect(meta.label).not.toMatch(FORBIDDEN_CROSS_RE);
      expect(meta.tip).not.toMatch(FORBIDDEN_CROSS_RE);
      expect(meta.label).not.toMatch(SLASH_FRACTION_RE);
      expect(meta.tip).not.toMatch(SLASH_FRACTION_RE);
    }
  });

  it('防原序洗牌 shuffleWithoutOriginalOrder 在各種隨機序列與極端恆常 rng 下皆永不維持原序', () => {
    const items = ['a', 'b', 'c', 'd'];
    const rng = createSeededRng(20260201);
    for (let i = 0; i < 64; i += 1) {
      const shuffled = shuffleWithoutOriginalOrder(items, rng);
      expect([...shuffled].sort()).toEqual(items);
      expect(shuffled).not.toEqual(items);
    }
    const fallback = shuffleWithoutOriginalOrder(items, () => 0.999999);
    expect([...fallback].sort()).toEqual(items);
    expect(fallback).not.toEqual(items);
  });

  it('第 1 關（形近字＆多音字建築師站）70 輪壓力測試：相鄰 2 輪 0 重複、涵蓋三大子池且答錯不洩答', () => {
    const rng = createSeededRng(20260202);
    const seenIds = new Set<string>();
    let prevRoundIds = new Set<string>();

    for (let round = 0; round < 70; round += 1) {
      const tasks = generateMandarin4bL02Stage1Round(rng);
      expect(tasks).toHaveLength(4);
      const ids = tasks.map((t) => t.id);
      expect(new Set(ids).size).toBe(4);

      if (round > 0) {
        const overlap = ids.filter((id) => prevRoundIds.has(id));
        expect(overlap, `第 1 關第 ${round} 輪與前輪不得重疊`).toHaveLength(0);
      }
      prevRoundIds = new Set(ids);
      ids.forEach((id) => seenIds.add(id));

      expect(tasks.filter((t) => t.category === 'similar_char')).toHaveLength(2);
      expect(tasks.filter((t) => t.category === 'component_form')).toHaveLength(1);
      expect(tasks.filter((t) => t.category === 'polyphone')).toHaveLength(1);

      for (const task of tasks) {
        expect(task.options).toHaveLength(3);
        expect(MANDARIN_4B_L02_MISCONCEPTION_TAGS[task.misconceptionTag]).toBeDefined();
        expect(evaluateL02Stage1Answer(task, null).passed).toBe(false);

        const wrongOpt = task.options.find((o) => o.id !== task.correctOptionId)!;
        const wrongRes = evaluateL02Stage1Answer(task, wrongOpt.id);
        expect(wrongRes.passed).toBe(false);
        expect(wrongRes.feedback.length).toBeGreaterThan(8);
        expect(wrongRes.feedback).not.toMatch(FORBIDDEN_CROSS_RE);
        expect(wrongRes.feedback).not.toMatch(SLASH_FRACTION_RE);

        const rightRes = evaluateL02Stage1Answer(task, task.correctOptionId);
        expect(rightRes.passed).toBe(true);
      }
    }

    expect(seenIds.size).toBe(12);
  });

  it('第 2 關（綠建築語詞＆成語活用台）70 輪壓力測試：相鄰 2 輪 0 重複、情境與誤用全覆蓋', () => {
    const rng = createSeededRng(20260203);
    const seenIds = new Set<string>();
    let prevRoundIds = new Set<string>();

    for (let round = 0; round < 70; round += 1) {
      const tasks = generateMandarin4bL02Stage2Round(rng);
      expect(tasks).toHaveLength(4);
      const ids = tasks.map((t) => t.id);
      expect(new Set(ids).size).toBe(4);

      if (round > 0) {
        const overlap = ids.filter((id) => prevRoundIds.has(id));
        expect(overlap, `第 2 關第 ${round} 輪與前輪不得重疊`).toHaveLength(0);
      }
      prevRoundIds = new Set(ids);
      ids.forEach((id) => seenIds.add(id));

      expect(tasks.filter((t) => t.category === 'idiom_context')).toHaveLength(2);
      expect(tasks.filter((t) => t.category === 'misuse_detective')).toHaveLength(2);

      for (const task of tasks) {
        expect(MANDARIN_4B_L02_MISCONCEPTION_TAGS[task.misconceptionTag]).toBeDefined();
        expect(evaluateL02Stage2Answer(task, null).passed).toBe(false);
        const wrongOpt = task.options.find((o) => o.id !== task.correctOptionId)!;
        const wrongRes = evaluateL02Stage2Answer(task, wrongOpt.id);
        expect(wrongRes.passed).toBe(false);
        expect(wrongRes.feedback).not.toMatch(FORBIDDEN_CROSS_RE);
        expect(wrongRes.feedback).not.toMatch(SLASH_FRACTION_RE);
        expect(evaluateL02Stage2Answer(task, task.correctOptionId).passed).toBe(true);
      }
    }

    expect(seenIds.size).toBe(12);
  });

  it('第 3 關（會呼吸的房子 SVG 剖面實驗室）70 輪壓力測試：相鄰 2 輪 0 重複且涵蓋通風對流與屋頂設施', () => {
    const rng = createSeededRng(20260204);
    const seenIds = new Set<string>();
    let prevRoundIds = new Set<string>();

    for (let round = 0; round < 70; round += 1) {
      const tasks = generateMandarin4bL02Stage3Round(rng);
      expect(tasks).toHaveLength(3);
      const ids = tasks.map((t) => t.id);
      expect(new Set(ids).size).toBe(3);

      if (round > 0) {
        const overlap = ids.filter((id) => prevRoundIds.has(id));
        expect(overlap, `第 3 關第 ${round} 輪與前輪不得重疊`).toHaveLength(0);
      }
      prevRoundIds = new Set(ids);
      ids.forEach((id) => seenIds.add(id));

      expect(tasks.filter((t) => t.category === 'ventilation')).toHaveLength(2);
      expect(tasks.filter((t) => t.category === 'solar_roof')).toHaveLength(1);

      for (const task of tasks) {
        expect(MANDARIN_4B_L02_MISCONCEPTION_TAGS[task.misconceptionTag]).toBeDefined();
        expect(evaluateL02Stage3Answer(task, null).passed).toBe(false);
        const wrongOpt = task.options.find((o) => o.id !== task.correctOptionId)!;
        const wrongRes = evaluateL02Stage3Answer(task, wrongOpt.id);
        expect(wrongRes.passed).toBe(false);
        expect(wrongRes.feedback).not.toMatch(FORBIDDEN_CROSS_RE);
        expect(evaluateL02Stage3Answer(task, task.correctOptionId).passed).toBe(true);
      }
    }

    expect(seenIds.size).toBe(8);
  });

  it('第 4 關（遊記順序與說明手法偵探）70 輪壓力測試：防原序排序、單格退回不左移且相鄰 2 輪 0 重複', () => {
    const rng = createSeededRng(20260205);
    const seenIds = new Set<string>();
    let prevRoundIds = new Set<string>();

    for (let round = 0; round < 70; round += 1) {
      const tasks = generateMandarin4bL02Stage4Round(rng);
      expect(tasks).toHaveLength(3);
      expect(tasks[0].kind).toBe('tour_sequence');
      expect(tasks[1].kind).toBe('explanation_method');
      expect(tasks[2].kind).toBe('explanation_method');

      const ids = tasks.map((t) => t.id);
      if (round > 0) {
        const overlap = ids.filter((id) => prevRoundIds.has(id));
        expect(overlap, `第 4 關第 ${round} 輪與前輪不得重疊`).toHaveLength(0);
      }
      prevRoundIds = new Set(ids);
      ids.forEach((id) => seenIds.add(id));

      const seqTask = tasks[0];
      if (seqTask.kind === 'tour_sequence') {
        expect(seqTask.shuffledSteps.map((s) => s.code).join('')).toBe('ABCD');
        expect(seqTask.shuffledSteps.map((s) => s.id)).not.toEqual(seqTask.correctOrder);

        // 測試點擊填入與單格退回不左移
        let slots = createEmptyL02Stage4Slots();
        slots = placeL02Stage4Slot(slots, seqTask.correctOrder[0]);
        slots = placeL02Stage4Slot(slots, seqTask.correctOrder[2]);
        slots = placeL02Stage4Slot(slots, seqTask.correctOrder[1]);
        expect(evaluateL02Stage4Sequence(seqTask, slots).reasonKey).toBe('incomplete');

        slots = placeL02Stage4Slot(slots, seqTask.correctOrder[3]);
        const wrongEval = evaluateL02Stage4Sequence(seqTask, slots);
        expect(wrongEval.passed).toBe(false);
        expect(wrongEval.reasonKey).toBe('wrong_order');
        expect(wrongEval.firstWrongIndex).toBe(1);

        // 單格退回第 2 格不左移第 3、4 格
        slots = removeL02Stage4Slot(slots, 1);
        expect(slots[1]).toBeNull();
        expect(slots[2]).toBe(seqTask.correctOrder[1]);
        expect(slots[3]).toBe(seqTask.correctOrder[3]);

        const okEval = evaluateL02Stage4Sequence(seqTask, seqTask.correctOrder);
        expect(okEval.passed).toBe(true);
      }

      for (const methodTask of tasks.slice(1)) {
        if (methodTask.kind === 'explanation_method') {
          expect(MANDARIN_4B_L02_MISCONCEPTION_TAGS[methodTask.misconceptionTag]).toBeDefined();
          expect(evaluateL02Stage4Method(methodTask, null).passed).toBe(false);
          const wrongOpt = methodTask.options.find((o) => o.id !== methodTask.correctOptionId)!;
          expect(evaluateL02Stage4Method(methodTask, wrongOpt.id).passed).toBe(false);
          expect(evaluateL02Stage4Method(methodTask, methodTask.correctOptionId).passed).toBe(true);
        }
      }
    }

    expect(seenIds.size).toBe(10);
  });

  it('第 5 關（節能減碳邏輯挑戰室）70 輪壓力測試：骨牌與矛盾法庭交錯、同池相鄰 0 重複且全題通過驗證', () => {
    const rng = createSeededRng(20260206);
    let lastKind: 'causal_domino' | 'contradiction_court' | undefined;
    let lastDominoId: string | null = null;
    let lastCourtId: string | null = null;
    let lastMythId: string | null = null;
    let lastDedId: string | null = null;
    let lastDecId: string | null = null;

    const seenKinds = new Set<string>();
    const seenClassic = new Set<string>();
    const seenDec = new Set<string>();
    const seenDomino = new Set<string>();
    const seenCourt = new Set<string>();

    for (let round = 0; round < 70; round += 1) {
      const r = generateMandarin4bL02Stage5Round(rng, { lastNewKind: lastKind });
      if (lastKind) {
        expect(r.newKind).not.toBe(lastKind);
      }
      lastKind = r.newKind;
      seenKinds.add(r.newKind);
      seenClassic.add(r.classicTask.kind);
      seenDec.add(r.decisionTask.id);

      if (lastDecId) {
        expect(r.decisionTask.id).not.toBe(lastDecId);
      }
      lastDecId = r.decisionTask.id;

      if (r.newTask.kind === 'causal_domino') {
        expect(validateCausalDominoQuestion(r.newTask).valid).toBe(true);
        if (lastDominoId) expect(r.newTask.templateId).not.toBe(lastDominoId);
        lastDominoId = r.newTask.templateId;
        seenDomino.add(r.newTask.templateId);
      } else {
        expect(validateContradictionCourtQuestion(r.newTask).valid).toBe(true);
        expect(r.newTask.witnessVerified).toBe(true);
        if (lastCourtId) expect(r.newTask.templateId).not.toBe(lastCourtId);
        lastCourtId = r.newTask.templateId;
        seenCourt.add(r.newTask.templateId);
      }

      if (r.classicTask.kind === 'green_myth') {
        const mythTask = r.classicTask;
        if (lastMythId) expect(mythTask.id).not.toBe(lastMythId);
        lastMythId = mythTask.id;
        expect(evaluateL02Stage5Myth(mythTask, null, null).passed).toBe(false);
        expect(
          evaluateL02Stage5Myth(mythTask, 'correct', mythTask.correctReasonId).passed
        ).toBe(false);
        const wrongReason = mythTask.reasons.find((x) => x.id !== mythTask.correctReasonId)!;
        expect(evaluateL02Stage5Myth(mythTask, 'wrong', wrongReason.id).passed).toBe(false);
        expect(
          evaluateL02Stage5Myth(mythTask, 'wrong', mythTask.correctReasonId).passed
        ).toBe(true);
      } else {
        const dedTask = r.classicTask;
        if (lastDedId) expect(dedTask.id).not.toBe(lastDedId);
        lastDedId = dedTask.id;
        expect(evaluateL02Stage5Deduction(dedTask, null).passed).toBe(false);
        const wrongCard = dedTask.cards.find((c) => c.id !== dedTask.correctCardId)!;
        expect(evaluateL02Stage5Deduction(dedTask, wrongCard.id).passed).toBe(false);
        expect(evaluateL02Stage5Deduction(dedTask, dedTask.correctCardId).passed).toBe(true);
      }

      expect(evaluateL02Stage5Decision(r.decisionTask, null).passed).toBe(false);
      const wrongDec = r.decisionTask.options.find(
        (o) => o.id !== r.decisionTask.correctOptionId
      )!;
      expect(evaluateL02Stage5Decision(r.decisionTask, wrongDec.id).passed).toBe(false);
      expect(evaluateL02Stage5Decision(r.decisionTask, r.decisionTask.correctOptionId).passed).toBe(
        true
      );
    }

    expect(Array.from(seenKinds).sort()).toEqual(['causal_domino', 'contradiction_court']);
    expect(Array.from(seenClassic).sort()).toEqual(['green_deduction', 'green_myth']);
    expect(seenDomino.size).toBe(3);
    expect(seenCourt.size).toBe(3);
    expect(seenDec.size).toBe(4);
  });

  it('矛盾法庭中性防破梗與雙見證唯一衝突對嚴格稽核（且零紅叉、零斜線數字）', () => {
    const spoilerRegex = /糊塗|失實|造假|胡說|撒謊|錯誤|偽造|假情報|說謊/;

    for (const tpl of MANDARIN_4B_L02_STAGE5_COURT_TEMPLATES_FOR_AUDIT) {
      const witness = verifyL02CourtTemplateWitness(tpl);
      expect(witness.valid, `${tpl.templateId} 雙見證驗證失敗: ${witness.errors.join(', ')}`).toBe(
        true
      );

      for (const clue of tpl.rawClues) {
        expect(clue.speaker, `speaker "${clue.speaker}" 必須保持完全中性`).not.toMatch(spoilerRegex);
        expect(clue.badgeText, `badgeText "${clue.badgeText}" 必須保持完全中性`).not.toMatch(
          spoilerRegex
        );
        expect(clue.speaker).not.toMatch(FORBIDDEN_CROSS_RE);
        expect(clue.badgeText).not.toMatch(FORBIDDEN_CROSS_RE);
        expect(clue.text).not.toMatch(FORBIDDEN_CROSS_RE);
        expect(clue.text).not.toMatch(SLASH_FRACTION_RE);
      }
      expect(tpl.caseTitle).not.toMatch(FORBIDDEN_CROSS_RE);
      expect(tpl.caseTitle).not.toMatch(SLASH_FRACTION_RE);
      expect(tpl.resolutionSummary).not.toMatch(FORBIDDEN_CROSS_RE);
      expect(tpl.resolutionSummary).not.toMatch(SLASH_FRACTION_RE);
    }

    for (const tpl of MANDARIN_4B_L02_STAGE5_DOMINO_TEMPLATES_FOR_AUDIT) {
      expect(tpl.chainTitle).not.toMatch(FORBIDDEN_CROSS_RE);
      expect(tpl.chainTitle).not.toMatch(SLASH_FRACTION_RE);
      for (const step of tpl.orderedSteps) {
        expect(step.text).not.toMatch(FORBIDDEN_CROSS_RE);
        expect(step.text).not.toMatch(SLASH_FRACTION_RE);
      }
    }
  });
});
