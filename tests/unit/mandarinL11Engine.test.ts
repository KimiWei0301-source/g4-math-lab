import { describe, expect, it } from 'vitest';
import {
  evaluateL11Stage1Answer,
  evaluateL11Stage2Answer,
  evaluateL11Stage3Answer,
  evaluateL11Stage4ChoiceAnswer,
  evaluateL11Stage4WaveAnswer,
  evaluateL11Stage5Decision,
  evaluateL11Stage5Deduction,
  evaluateL11Stage5Myth,
  generateMandarinL11Stage1Round,
  generateMandarinL11Stage2Round,
  generateMandarinL11Stage3Round,
  generateMandarinL11Stage4Round,
  generateMandarinL11Stage5Round,
  L11_STORY_WAVE_NODES,
  MANDARIN_L11_STAGE5_COURT_TEMPLATES_FOR_AUDIT,
  MANDARIN_L11_STAGE5_DOMINO_TEMPLATES_FOR_AUDIT,
  shuffleWithoutOriginalOrder,
  type L11WaveNodeId,
} from '../../src/units/mandarin-4a-l11/mandarinL11Engine';

function createSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

describe('翰林四上國語 L11《美食島》純邏輯引擎（mandarinL11Engine）', () => {
  it('防原序洗牌 shuffleWithoutOriginalOrder 在各種隨機序列與極端恆常 rng 下皆永不維持原序', () => {
    const items = ['a', 'b', 'c', 'd'];
    const rng = createSeededRng(20261101);
    for (let i = 0; i < 60; i += 1) {
      const shuffled = shuffleWithoutOriginalOrder(items, rng);
      expect([...shuffled].sort()).toEqual(items);
      expect(shuffled).not.toEqual(items);
    }
    // 恆常回傳 0.999 時仍能透過確定性回退打亂原序
    const fallback = shuffleWithoutOriginalOrder(items, () => 0.999999);
    expect([...fallback].sort()).toEqual(items);
    expect(fallback).not.toEqual(items);
  });

  it('第 1 關（刀／刁辨字、多音字間／鑽、形近字）100 輪壓力測試：無重複題、必含三大題型且答錯不洩答', () => {
    const rng = createSeededRng(20261102);
    const seenIds = new Set<string>();

    for (let round = 0; round < 100; round += 1) {
      const tasks = generateMandarinL11Stage1Round(rng);
      expect(tasks).toHaveLength(4);
      const ids = tasks.map((t) => t.id);
      expect(new Set(ids).size).toBe(4);
      ids.forEach((id) => seenIds.add(id));

      const categories = tasks.map((t) => t.category);
      expect(categories.filter((c) => c === 'component_knife')).toHaveLength(1);
      expect(categories.filter((c) => c === 'polyphone')).toHaveLength(1);
      expect(categories.filter((c) => c === 'similar_char')).toHaveLength(2);

      for (const task of tasks) {
        expect(task.options).toHaveLength(3);
        expect(evaluateL11Stage1Answer(task, null).passed).toBe(false);

        const wrongOpt = task.options.find((o) => o.id !== task.correctOptionId)!;
        const wrongRes = evaluateL11Stage1Answer(task, wrongOpt.id);
        expect(wrongRes.passed).toBe(false);
        expect(wrongRes.feedback.length).toBeGreaterThan(8);
        expect(wrongRes.feedback).not.toMatch(/[❌✖✗]/);

        const rightRes = evaluateL11Stage1Answer(task, task.correctOptionId);
        expect(rightRes.passed).toBe(true);
      }
    }

    // 100 輪應覆蓋刀／刁、多音字間／鑽與形近字核心題庫
    expect(seenIds.has('l11-s1-comp-diao')).toBe(true);
    expect(seenIds.has('l11-s1-poly-jian-4')).toBe(true);
    expect(seenIds.has('l11-s1-poly-zuan-1')).toBe(true);
    expect(seenIds.has('l11-s1-sim-chen')).toBe(true);
  });

  it('第 2 關（破折號 vs. 刪節號、短語結構與詞彙）100 輪壓力測試：每輪 4 題完整覆蓋且答錯具針對線索', () => {
    const rng = createSeededRng(20261103);
    const seenIds = new Set<string>();

    for (let round = 0; round < 100; round += 1) {
      const tasks = generateMandarinL11Stage2Round(rng);
      expect(tasks).toHaveLength(4);
      expect(new Set(tasks.map((t) => t.id)).size).toBe(4);

      const cats = tasks.map((t) => t.category);
      expect(cats.filter((c) => c === 'dash_function')).toHaveLength(2);
      expect(cats.filter((c) => c === 'phrase_pattern')).toHaveLength(1);
      expect(cats.filter((c) => c === 'vocab_context')).toHaveLength(1);

      for (const task of tasks) {
        seenIds.add(task.id);
        expect(evaluateL11Stage2Answer(task, null).passed).toBe(false);
        const wrongOpt = task.options.find((o) => o.id !== task.correctOptionId)!;
        const wrongRes = evaluateL11Stage2Answer(task, wrongOpt.id);
        expect(wrongRes.passed).toBe(false);
        expect(wrongRes.feedback).not.toMatch(/[❌✖✗]/);
        expect(evaluateL11Stage2Answer(task, task.correctOptionId).passed).toBe(true);
      }
    }

    expect(seenIds.has('l11-s2-dash-sound')).toBe(true);
    expect(seenIds.has('l11-s2-dash-explain')).toBe(true);
    expect(seenIds.has('l11-s2-phrase-match')).toBe(true);
    expect(seenIds.has('l11-s2-voc-unanimous')).toBe(true);
  });

  it('第 3 關（美食島真相透視鏡 ＋ 反諷留白解讀）100 輪壓力測試：前 2 題掃描、後 2 題反諷留白且覆蓋 4 種動物', () => {
    const rng = createSeededRng(20261104);
    const seenAnimals = new Set<string>();
    const seenIronies = new Set<string>();

    for (let round = 0; round < 100; round += 1) {
      const tasks = generateMandarinL11Stage3Round(rng);
      expect(tasks).toHaveLength(4);
      expect(tasks[0].kind).toBe('xray_scan');
      expect(tasks[1].kind).toBe('xray_scan');
      expect(tasks[2].kind).toBe('irony_ending');
      expect(tasks[3].kind).toBe('irony_ending');

      for (const task of tasks) {
        if (task.kind === 'xray_scan') {
          seenAnimals.add(task.animalId);
        } else {
          seenIronies.add(task.id);
        }
        expect(evaluateL11Stage3Answer(task, null).passed).toBe(false);
        const wrongOpt = task.options.find((o) => o.id !== task.correctOptionId)!;
        const wrongRes = evaluateL11Stage3Answer(task, wrongOpt.id);
        expect(wrongRes.passed).toBe(false);
        expect(wrongRes.feedback.length).toBeGreaterThan(8);
        expect(wrongRes.feedback).not.toMatch(/[❌✖✗]/);
        expect(evaluateL11Stage3Answer(task, task.correctOptionId).passed).toBe(true);
      }
    }

    expect(Array.from(seenAnimals).sort()).toEqual([
      'dolphin_turtle',
      'lanternfish',
      'seabird',
      'sunfish',
    ]);
    expect(seenIronies.has('l11-s3-irony-title')).toBe(true);
    expect(seenIronies.has('l11-s3-irony-stars')).toBe(true);
  });

  it('第 4 關（先喜後憂故事波浪線 ＋ L10 跨課對照）100 輪壓力測試：4 階段歸位、轉折點與跨課比較全覆蓋', () => {
    const rng = createSeededRng(20261105);
    const allNodeIds: L11WaveNodeId[] = L11_STORY_WAVE_NODES.map((n) => n.id);
    const seenPos = new Set<string>();

    for (let round = 0; round < 100; round += 1) {
      const tasks = generateMandarinL11Stage4Round(rng);
      expect(tasks).toHaveLength(4);
      expect(tasks[0].kind).toBe('wave_position');
      expect(tasks[1].kind).toBe('wave_position');
      expect(tasks[2].kind).toBe('turning_point');
      expect(tasks[3].kind).toBe('genre_compare');

      for (const task of tasks) {
        if (task.kind === 'wave_position') {
          seenPos.add(task.correctNodeId);
          expect(evaluateL11Stage4WaveAnswer(task, null).passed).toBe(false);
          const wrongNode = allNodeIds.find((n) => n !== task.correctNodeId)!;
          const wrongRes = evaluateL11Stage4WaveAnswer(task, wrongNode);
          expect(wrongRes.passed).toBe(false);
          expect(wrongRes.feedback.length).toBeGreaterThan(8);
          expect(evaluateL11Stage4WaveAnswer(task, task.correctNodeId).passed).toBe(true);
        } else {
          expect(evaluateL11Stage4ChoiceAnswer(task, null).passed).toBe(false);
          const wrongOpt = task.options.find((o) => o.id !== task.correctOptionId)!;
          expect(evaluateL11Stage4ChoiceAnswer(task, wrongOpt.id).passed).toBe(false);
          expect(evaluateL11Stage4ChoiceAnswer(task, task.correctOptionId).passed).toBe(true);
        }
      }
    }

    expect(Array.from(seenPos).sort()).toEqual(['drop', 'ending', 'peak', 'start']);
  });

  it('第 5 關（守護蔚藍邏輯挑戰室）100 輪壓力測試：因果骨牌與矛盾法庭交錯、雙見證唯一衝突且全題可解', () => {
    const rng = createSeededRng(20261106);
    let lastKind: 'causal_domino' | 'contradiction_court' | undefined;
    const seenKinds = new Set<string>();
    const seenClassic = new Set<string>();
    const seenDec = new Set<string>();

    for (let round = 0; round < 100; round += 1) {
      const r = generateMandarinL11Stage5Round(rng, { lastNewKind: lastKind });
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

      if (r.classicTask.kind === 'ocean_myth') {
        const mythTask = r.classicTask;
        expect(evaluateL11Stage5Myth(mythTask, null, null).passed).toBe(false);
        expect(evaluateL11Stage5Myth(mythTask, 'correct', mythTask.correctReasonId).passed).toBe(
          false
        );
        const wrongReason = mythTask.reasons.find((x) => x.id !== mythTask.correctReasonId)!;
        expect(evaluateL11Stage5Myth(mythTask, 'wrong', wrongReason.id).passed).toBe(false);
        expect(evaluateL11Stage5Myth(mythTask, 'wrong', mythTask.correctReasonId).passed).toBe(
          true
        );
      } else {
        const ded = r.classicTask;
        expect(evaluateL11Stage5Deduction(ded, null).passed).toBe(false);
        const wrongCard = ded.cards.find((c) => c.id !== ded.correctCardId)!;
        expect(evaluateL11Stage5Deduction(ded, wrongCard.id).passed).toBe(false);
        expect(evaluateL11Stage5Deduction(ded, ded.correctCardId).passed).toBe(true);
      }

      expect(evaluateL11Stage5Decision(r.decisionTask, null).passed).toBe(false);
      const wrongDec = r.decisionTask.options.find(
        (o) => o.id !== r.decisionTask.correctOptionId
      )!;
      expect(evaluateL11Stage5Decision(r.decisionTask, wrongDec.id).passed).toBe(false);
      expect(evaluateL11Stage5Decision(r.decisionTask, r.decisionTask.correctOptionId).passed).toBe(
        true
      );
    }

    expect(Array.from(seenKinds).sort()).toEqual(['causal_domino', 'contradiction_court']);
    expect(Array.from(seenClassic).sort()).toEqual(['evidence_deduction', 'ocean_myth']);
    expect(seenDec.size).toBeGreaterThanOrEqual(6);
  });

  it('矛盾法庭標籤防破梗合規掃描：絕不包含「糊塗／失實／造假／胡說／錯誤」等暗示字眼，且零紅叉零斜線分數', () => {
    const spoilerRegex = /糊塗|失實|造假|胡說|撒謊|錯誤|偽造|假情報|說謊/;
    const forbiddenChars = /[❌✖✗]|\d+\/\d+/;

    for (const tpl of MANDARIN_L11_STAGE5_COURT_TEMPLATES_FOR_AUDIT) {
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

    for (const tpl of MANDARIN_L11_STAGE5_DOMINO_TEMPLATES_FOR_AUDIT) {
      expect(tpl.chainTitle).not.toMatch(forbiddenChars);
      for (const step of tpl.orderedSteps) {
        expect(step.text).not.toMatch(forbiddenChars);
      }
    }
  });
});
