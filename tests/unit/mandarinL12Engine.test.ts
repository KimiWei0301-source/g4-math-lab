import { describe, expect, it } from 'vitest';
import {
  evaluateL12Stage1Answer,
  evaluateL12Stage2Answer,
  evaluateL12Stage3Answer,
  evaluateL12Stage4MatchAnswer,
  evaluateL12Stage4SynthAnswer,
  evaluateL12Stage5Decision,
  evaluateL12Stage5Deduction,
  evaluateL12Stage5Myth,
  generateMandarinL12Stage1Round,
  generateMandarinL12Stage2Round,
  generateMandarinL12Stage3Round,
  generateMandarinL12Stage4Round,
  generateMandarinL12Stage5Round,
  MANDARIN_L12_STAGE5_COURT_TEMPLATES_FOR_AUDIT,
  MANDARIN_L12_STAGE5_DOMINO_TEMPLATES_FOR_AUDIT,
  shuffleWithoutOriginalOrder,
  UNIT4_OCEAN_LESSONS,
  type L12Unit4LessonId,
} from '../../src/units/mandarin-4a-l12/mandarinL12Engine';

function createSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

describe('翰林四上國語 L12《寧靜的音樂會》純邏輯引擎（mandarinL12Engine）', () => {
  it('防原序洗牌 shuffleWithoutOriginalOrder 在各種隨機序列與極端恆常 rng 下皆永不維持原序', () => {
    const items = ['a', 'b', 'c', 'd'];
    const rng = createSeededRng(20261201);
    for (let i = 0; i < 60; i += 1) {
      const shuffled = shuffleWithoutOriginalOrder(items, rng);
      expect([...shuffled].sort()).toEqual(items);
      expect(shuffled).not.toEqual(items);
    }
    const fallback = shuffleWithoutOriginalOrder(items, () => 0.999999);
    expect([...fallback].sort()).toEqual(items);
    expect(fallback).not.toEqual(items);
  });

  it('第 1 關（夂／夊辨字、多音字載／曲、形近字）100 輪壓力測試：無重複題、必含三大題型且答錯不洩答', () => {
    const rng = createSeededRng(20261202);
    const seenIds = new Set<string>();

    for (let round = 0; round < 100; round += 1) {
      const tasks = generateMandarinL12Stage1Round(rng);
      expect(tasks).toHaveLength(4);
      const ids = tasks.map((t) => t.id);
      expect(new Set(ids).size).toBe(4);
      ids.forEach((id) => seenIds.add(id));

      const categories = tasks.map((t) => t.category);
      expect(categories.filter((c) => c === 'component_sui')).toHaveLength(1);
      expect(categories.filter((c) => c === 'polyphone')).toHaveLength(1);
      expect(categories.filter((c) => c === 'similar_char')).toHaveLength(2);

      for (const task of tasks) {
        expect(task.options).toHaveLength(3);
        expect(evaluateL12Stage1Answer(task, null).passed).toBe(false);

        const wrongOpt = task.options.find((o) => o.id !== task.correctOptionId)!;
        const wrongRes = evaluateL12Stage1Answer(task, wrongOpt.id);
        expect(wrongRes.passed).toBe(false);
        expect(wrongRes.feedback.length).toBeGreaterThan(8);
        expect(wrongRes.feedback).not.toMatch(/[❌✖✗]/);

        const rightRes = evaluateL12Stage1Answer(task, task.correctOptionId);
        expect(rightRes.passed).toBe(true);
      }
    }

    expect(seenIds.has('l12-s1-comp-ge')).toBe(true);
    expect(seenIds.has('l12-s1-comp-xia')).toBe(true);
    expect(seenIds.has('l12-s1-poly-zai-4')).toBe(true);
    expect(seenIds.has('l12-s1-poly-qu-1')).toBe(true);
    expect(seenIds.has('l12-s1-sim-yi')).toBe(true);
    expect(seenIds.has('l12-s1-sim-bin-guest')).toBe(true);
  });

  it('第 2 關（多義詞「教養」動名辨析、詩歌詞彙與抓誤用句）100 輪壓力測試：每輪 4 題完整覆蓋且答錯具線索', () => {
    const rng = createSeededRng(20261203);
    const seenIds = new Set<string>();

    for (let round = 0; round < 100; round += 1) {
      const tasks = generateMandarinL12Stage2Round(rng);
      expect(tasks).toHaveLength(4);
      expect(new Set(tasks.map((t) => t.id)).size).toBe(4);

      const cats = tasks.map((t) => t.category);
      expect(cats.filter((c) => c === 'polysemy_jiaoyang')).toHaveLength(2);
      expect(cats.filter((c) => c === 'vocab_context')).toHaveLength(1);
      expect(cats.filter((c) => c === 'misuse_detective')).toHaveLength(1);

      for (const task of tasks) {
        seenIds.add(task.id);
        expect(evaluateL12Stage2Answer(task, null).passed).toBe(false);
        const wrongOpt = task.options.find((o) => o.id !== task.correctOptionId)!;
        const wrongRes = evaluateL12Stage2Answer(task, wrongOpt.id);
        expect(wrongRes.passed).toBe(false);
        expect(wrongRes.feedback).not.toMatch(/[❌✖✗]/);
        expect(evaluateL12Stage2Answer(task, task.correctOptionId).passed).toBe(true);
      }
    }

    expect(seenIds.has('l12-s2-jy-noun-poem')).toBe(true);
    expect(seenIds.has('l12-s2-jy-verb-parents')).toBe(true);
    expect(seenIds.has('l12-s2-voc-translate')).toBe(true);
    expect(seenIds.has('l12-s2-mis-quiet')).toBe(true);
  });

  it('第 3 關（深海詩歌意象共鳴台）100 輪壓力測試：前 2 題修辭魔法、後 2 題詩意解讀且覆蓋四大演出主角', () => {
    const rng = createSeededRng(20261204);
    const seenPerformers = new Set<string>();
    const seenIds = new Set<string>();

    for (let round = 0; round < 100; round += 1) {
      const tasks = generateMandarinL12Stage3Round(rng);
      expect(tasks).toHaveLength(4);
      expect(tasks[0].kind).toBe('rhetoric_match');
      expect(tasks[1].kind).toBe('rhetoric_match');
      expect(tasks[2].kind).toBe('poetry_meaning');
      expect(tasks[3].kind).toBe('poetry_meaning');

      for (const task of tasks) {
        seenPerformers.add(task.highlightPerformer);
        seenIds.add(task.id);
        expect(evaluateL12Stage3Answer(task, null).passed).toBe(false);
        const wrongOpt = task.options.find((o) => o.id !== task.correctOptionId)!;
        const wrongRes = evaluateL12Stage3Answer(task, wrongOpt.id);
        expect(wrongRes.passed).toBe(false);
        expect(wrongRes.feedback.length).toBeGreaterThan(8);
        expect(wrongRes.feedback).not.toMatch(/[❌✖✗]/);
        expect(evaluateL12Stage3Answer(task, task.correctOptionId).passed).toBe(true);
      }
    }

    expect(Array.from(seenPerformers).sort()).toEqual(['coral', 'fish', 'octopus', 'starfish']);
    expect(seenIds.has('l12-s3-rhet-personify')).toBe(true);
    expect(seenIds.has('l12-s3-mean-educated')).toBe(true);
  });

  it('第 4 關（海洋三課主旨整合台・統整活動四）100 輪壓力測試：L10/L11/L12 文體歸位與主旨整合全覆蓋', () => {
    const rng = createSeededRng(20261205);
    const allLessons: L12Unit4LessonId[] = UNIT4_OCEAN_LESSONS.map((l) => l.id);
    const seenLessons = new Set<string>();
    const seenSynths = new Set<string>();

    for (let round = 0; round < 100; round += 1) {
      const tasks = generateMandarinL12Stage4Round(rng);
      expect(tasks).toHaveLength(4);
      expect(tasks[0].kind).toBe('lesson_match');
      expect(tasks[1].kind).toBe('lesson_match');
      expect(tasks[2].kind).toBe('unit_theme_synthesis');
      expect(tasks[3].kind).toBe('unit_theme_synthesis');

      for (const task of tasks) {
        if (task.kind === 'lesson_match') {
          seenLessons.add(task.correctLessonId);
          expect(evaluateL12Stage4MatchAnswer(task, null).passed).toBe(false);
          const wrongLesson = allLessons.find((l) => l !== task.correctLessonId)!;
          const wrongRes = evaluateL12Stage4MatchAnswer(task, wrongLesson);
          expect(wrongRes.passed).toBe(false);
          expect(wrongRes.feedback.length).toBeGreaterThan(8);
          expect(evaluateL12Stage4MatchAnswer(task, task.correctLessonId).passed).toBe(true);
        } else {
          seenSynths.add(task.id);
          expect(evaluateL12Stage4SynthAnswer(task, null).passed).toBe(false);
          const wrongOpt = task.options.find((o) => o.id !== task.correctOptionId)!;
          expect(evaluateL12Stage4SynthAnswer(task, wrongOpt.id).passed).toBe(false);
          expect(evaluateL12Stage4SynthAnswer(task, task.correctOptionId).passed).toBe(true);
        }
      }
    }

    expect(Array.from(seenLessons).sort()).toEqual(['l10', 'l11', 'l12']);
    expect(seenSynths.size).toBeGreaterThanOrEqual(6);
  });

  it('第 5 關（深海嘉賓邏輯挑戰室）100 輪壓力測試：因果骨牌與矛盾法庭交錯、雙見證唯一衝突且全題可解', () => {
    const rng = createSeededRng(20261206);
    let lastKind: 'causal_domino' | 'contradiction_court' | undefined;
    const seenKinds = new Set<string>();
    const seenClassic = new Set<string>();
    const seenDec = new Set<string>();

    for (let round = 0; round < 100; round += 1) {
      const r = generateMandarinL12Stage5Round(rng, { lastNewKind: lastKind });
      if (lastKind) {
        expect(r.newKind).not.toBe(lastKind);
      }
      lastKind = r.newKind;
      seenKinds.add(r.newKind);
      seenClassic.add(r.classicTask.kind);
      seenDec.add(r.decisionTask.id);

      if (r.newTask.kind === 'causal_domino') {
        expect(r.newTask.shuffledSteps).toHaveLength(4);
        expect(r.newTask.correctOrder).toHaveLength(4);
        expect(r.newTask.shuffledSteps.map((s) => s.id)).not.toEqual(r.newTask.correctOrder);
      } else {
        expect(r.newTask.witnessVerified).toBe(true);
        expect(r.newTask.clues).toHaveLength(4);
      }

      if (r.classicTask.kind === 'poetry_myth') {
        const mythTask = r.classicTask;
        expect(evaluateL12Stage5Myth(mythTask, null, null).passed).toBe(false);
        expect(evaluateL12Stage5Myth(mythTask, 'correct', mythTask.correctReasonId).passed).toBe(
          false
        );
        const wrongReason = mythTask.reasons.find((x) => x.id !== mythTask.correctReasonId)!;
        expect(evaluateL12Stage5Myth(mythTask, 'wrong', wrongReason.id).passed).toBe(false);
        expect(evaluateL12Stage5Myth(mythTask, 'wrong', mythTask.correctReasonId).passed).toBe(
          true
        );
      } else {
        const ded = r.classicTask;
        expect(evaluateL12Stage5Deduction(ded, null).passed).toBe(false);
        const wrongCard = ded.cards.find((c) => c.id !== ded.correctCardId)!;
        expect(evaluateL12Stage5Deduction(ded, wrongCard.id).passed).toBe(false);
        expect(evaluateL12Stage5Deduction(ded, ded.correctCardId).passed).toBe(true);
      }

      expect(evaluateL12Stage5Decision(r.decisionTask, null).passed).toBe(false);
      const wrongDec = r.decisionTask.options.find(
        (o) => o.id !== r.decisionTask.correctOptionId
      )!;
      expect(evaluateL12Stage5Decision(r.decisionTask, wrongDec.id).passed).toBe(false);
      expect(evaluateL12Stage5Decision(r.decisionTask, r.decisionTask.correctOptionId).passed).toBe(
        true
      );
    }

    expect(Array.from(seenKinds).sort()).toEqual(['causal_domino', 'contradiction_court']);
    expect(Array.from(seenClassic).sort()).toEqual(['poetry_myth', 'unit4_deduction']);
    expect(seenDec.size).toBeGreaterThanOrEqual(6);
  });

  it('矛盾法庭標籤防破梗合規掃描：絕不包含「糊塗／失實／造假／胡說／錯誤」等暗示字眼，且零紅叉零斜線分數', () => {
    const spoilerRegex = /糊塗|失實|造假|胡說|撒謊|錯誤|偽造|假情報|說謊/;
    const forbiddenChars = /[❌✖✗]|\d+\/\d+/;

    for (const tpl of MANDARIN_L12_STAGE5_COURT_TEMPLATES_FOR_AUDIT) {
      for (const clue of tpl.rawClues) {
        expect(clue.speaker, `speaker "${clue.speaker}" 必須保持完全中性`).not.toMatch(spoilerRegex);
        expect(clue.badgeText, `badgeText "${clue.badgeText}" 必須保持完全中性`).not.toMatch(
          spoilerRegex
        );
        expect(clue.speaker).not.toMatch(forbiddenChars);
        expect(clue.badgeText).not.toMatch(forbiddenChars);
      }
      expect(tpl.caseTitle).not.toMatch(forbiddenChars);
      expect(tpl.resolutionSummary).not.toMatch(forbiddenChars);
    }

    for (const tpl of MANDARIN_L12_STAGE5_DOMINO_TEMPLATES_FOR_AUDIT) {
      expect(tpl.chainTitle).not.toMatch(forbiddenChars);
      for (const step of tpl.orderedSteps) {
        expect(step.text).not.toMatch(forbiddenChars);
      }
    }
  });
});
