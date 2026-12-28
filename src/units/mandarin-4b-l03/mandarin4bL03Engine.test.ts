import { beforeEach, describe, expect, it } from 'vitest';
import { resetRecentDecks } from '../../utils/antiRepeatDeck';
import {
  MANDARIN_4B_L03_ID,
  MANDARIN_4B_L03_MISCONCEPTION_TAGS,
  MANDARIN_4B_L03_STAGES,
  mandarin4bL03Manifest,
} from './index';
import {
  evaluateL03Stage1Answer,
  evaluateL03Stage2Answer,
  evaluateL03Stage3Answer,
  evaluateL03Stage4Action,
  evaluateL03Stage4Sequence,
  evaluateL03Stage5Decision,
  evaluateL03Stage5Deduction,
  evaluateL03Stage5Myth,
  generateMandarin4bL03Stage1Round,
  generateMandarin4bL03Stage2Round,
  generateMandarin4bL03Stage3Round,
  generateMandarin4bL03Stage4Round,
  generateMandarin4bL03Stage5Round,
  MANDARIN_4B_L03_POOL_STATS,
  MANDARIN_4B_L03_STAGE5_COURT_TEMPLATES_FOR_AUDIT,
  MANDARIN_4B_L03_STAGE5_DOMINO_TEMPLATES_FOR_AUDIT,
  shuffleWithoutOriginalOrder,
} from './mandarin4bL03Engine';

const FORBIDDEN_CROSS_RE = /[\u274C\u2716\u2717]/;
const SLASH_FRACTION_RE = /\d+\s*\/\s*\d+/;

function createSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

describe('翰林四下國語 L3《石虎兄妹》純邏輯引擎與題庫壓力測試', () => {
  beforeEach(() => {
    resetRecentDecks(undefined, 'g4s2');
  });

  it('單元 manifest 與題庫倍數下限檢查：g4s2 標記、5 關 5 徽章且各關題庫 >= 單輪抽題數 2 倍', () => {
    expect(mandarin4bL03Manifest.id).toBe(MANDARIN_4B_L03_ID);
    expect(mandarin4bL03Manifest.semesterId).toBe('g4s2');
    expect(mandarin4bL03Manifest.subject).toBe('mandarin');
    expect(mandarin4bL03Manifest.stages).toHaveLength(5);
    expect(MANDARIN_4B_L03_STAGES.slice(0, 4).every((s) => s.badge.kind === 'mandarin')).toBe(true);
    expect(MANDARIN_4B_L03_STAGES[4].badge.kind).toBe('trophy');
    expect(Object.keys(MANDARIN_4B_L03_MISCONCEPTION_TAGS).length).toBeGreaterThanOrEqual(10);

    expect(MANDARIN_4B_L03_POOL_STATS.stage1Total).toBeGreaterThanOrEqual(
      MANDARIN_4B_L03_POOL_STATS.stage1RoundCount * 2
    );
    expect(MANDARIN_4B_L03_POOL_STATS.stage2Total).toBeGreaterThanOrEqual(
      MANDARIN_4B_L03_POOL_STATS.stage2RoundCount * 2
    );
    expect(MANDARIN_4B_L03_POOL_STATS.stage3Total).toBeGreaterThanOrEqual(
      MANDARIN_4B_L03_POOL_STATS.stage3RoundCount * 2
    );
    expect(MANDARIN_4B_L03_POOL_STATS.stage4Total).toBeGreaterThanOrEqual(
      MANDARIN_4B_L03_POOL_STATS.stage4RoundCount * 2
    );
    expect(MANDARIN_4B_L03_POOL_STATS.stage5DominoCount).toBeGreaterThanOrEqual(2);
    expect(MANDARIN_4B_L03_POOL_STATS.stage5CourtCount).toBeGreaterThanOrEqual(2);
    expect(MANDARIN_4B_L03_POOL_STATS.stage5MythCount).toBeGreaterThanOrEqual(2);
    expect(MANDARIN_4B_L03_POOL_STATS.stage5DeductionCount).toBeGreaterThanOrEqual(2);
    expect(MANDARIN_4B_L03_POOL_STATS.stage5DecisionCount).toBeGreaterThanOrEqual(2);
  });

  it('防原序洗牌 shuffleWithoutOriginalOrder 在隨機與極端常數 rng 下絕不維持原序', () => {
    const base = ['a', 'b', 'c', 'd'];
    const rng = createSeededRng(403001);
    for (let i = 0; i < 60; i += 1) {
      const out = shuffleWithoutOriginalOrder(base, rng);
      expect([...out].sort()).toEqual(base);
      expect(out).not.toEqual(base);
    }
    const fallback = shuffleWithoutOriginalOrder(base, () => 0.99999);
    expect([...fallback].sort()).toEqual(base);
    expect(fallback).not.toEqual(base);
  });

  it('第 1 關（形近字、多音字、嘆詞用字）60 輪壓力測試：相鄰兩輪 0 重複且錯誤標籤全註冊', () => {
    const rng = createSeededRng(403011);
    let prevIds = new Set<string>();
    const allSeen = new Set<string>();

    for (let round = 0; round < 60; round += 1) {
      const tasks = generateMandarin4bL03Stage1Round(rng);
      expect(tasks).toHaveLength(4);
      const ids = tasks.map((t) => t.id);
      expect(new Set(ids).size).toBe(4);
      for (const id of ids) {
        expect(prevIds.has(id)).toBe(false);
        allSeen.add(id);
      }
      prevIds = new Set(ids);

      for (const task of tasks) {
        expect(task.options).toHaveLength(3);
        expect(evaluateL03Stage1Answer(task, null).passed).toBe(false);
        const wrongOpt = task.options.find((o) => o.id !== task.correctOptionId)!;
        const wrongRes = evaluateL03Stage1Answer(task, wrongOpt.id);
        expect(wrongRes.passed).toBe(false);
        expect(wrongRes.feedback).not.toMatch(FORBIDDEN_CROSS_RE);
        expect(wrongRes.feedback).not.toMatch(SLASH_FRACTION_RE);
        expect(wrongRes.misconceptionTag).toBeDefined();
        expect(MANDARIN_4B_L03_MISCONCEPTION_TAGS[wrongRes.misconceptionTag!]).toBeDefined();

        expect(evaluateL03Stage1Answer(task, task.correctOptionId).passed).toBe(true);
      }
    }

    expect(allSeen.size).toBe(MANDARIN_4B_L03_POOL_STATS.stage1Total);
  });

  it('第 2 關（嘆詞語氣＆生態語詞活用）60 輪壓力測試：相鄰兩輪 0 重複且全題覆蓋', () => {
    const rng = createSeededRng(403022);
    let prevIds = new Set<string>();
    const allSeen = new Set<string>();

    for (let round = 0; round < 60; round += 1) {
      const tasks = generateMandarin4bL03Stage2Round(rng);
      expect(tasks).toHaveLength(4);
      const ids = tasks.map((t) => t.id);
      expect(new Set(ids).size).toBe(4);
      for (const id of ids) {
        expect(prevIds.has(id)).toBe(false);
        allSeen.add(id);
      }
      prevIds = new Set(ids);

      for (const task of tasks) {
        expect(evaluateL03Stage2Answer(task, null).passed).toBe(false);
        const wrongOpt = task.options.find((o) => o.id !== task.correctOptionId)!;
        const wrongRes = evaluateL03Stage2Answer(task, wrongOpt.id);
        expect(wrongRes.passed).toBe(false);
        expect(wrongRes.feedback).not.toMatch(FORBIDDEN_CROSS_RE);
        expect(MANDARIN_4B_L03_MISCONCEPTION_TAGS[wrongRes.misconceptionTag!]).toBeDefined();
        expect(evaluateL03Stage2Answer(task, task.correctOptionId).passed).toBe(true);
      }
    }

    expect(allSeen.size).toBe(MANDARIN_4B_L03_POOL_STATS.stage2Total);
  });

  it('第 3 關（第一人稱視角＆石虎特徵辨識）60 輪壓力測試：相鄰兩輪 0 重複且涵蓋特徵與同理視角', () => {
    const rng = createSeededRng(403033);
    let prevIds = new Set<string>();
    const allSeen = new Set<string>();

    for (let round = 0; round < 60; round += 1) {
      const tasks = generateMandarin4bL03Stage3Round(rng);
      expect(tasks).toHaveLength(3);
      expect(tasks.filter((t) => t.kind === 'feature_id')).toHaveLength(2);
      expect(tasks.filter((t) => t.kind === 'first_person_empathy')).toHaveLength(1);

      const ids = tasks.map((t) => t.id);
      for (const id of ids) {
        expect(prevIds.has(id)).toBe(false);
        allSeen.add(id);
      }
      prevIds = new Set(ids);

      for (const task of tasks) {
        expect(evaluateL03Stage3Answer(task, null).passed).toBe(false);
        const wrongOpt = task.options.find((o) => o.id !== task.correctOptionId)!;
        const wrongRes = evaluateL03Stage3Answer(task, wrongOpt.id);
        expect(wrongRes.passed).toBe(false);
        expect(wrongRes.feedback).not.toMatch(FORBIDDEN_CROSS_RE);
        expect(MANDARIN_4B_L03_MISCONCEPTION_TAGS[wrongRes.misconceptionTag!]).toBeDefined();
        expect(evaluateL03Stage3Answer(task, task.correctOptionId).passed).toBe(true);
      }
    }

    expect(allSeen.size).toBe(MANDARIN_4B_L03_POOL_STATS.stage3Total);
  });

  it('第 4 關（淺山危機與野放守護線）60 輪壓力測試：排序必不等於原序、相鄰兩輪 0 重複', () => {
    const rng = createSeededRng(403044);
    let prevIds = new Set<string>();
    const allSeen = new Set<string>();

    for (let round = 0; round < 60; round += 1) {
      const tasks = generateMandarin4bL03Stage4Round(rng);
      expect(tasks).toHaveLength(3);
      expect(tasks[0].kind).toBe('plot_sequence');
      expect(tasks[1].kind).toBe('conservation_action');
      expect(tasks[2].kind).toBe('conservation_action');

      const ids = tasks.map((t) => t.id);
      for (const id of ids) {
        expect(prevIds.has(id)).toBe(false);
        allSeen.add(id);
      }
      prevIds = new Set(ids);

      for (const task of tasks) {
        if (task.kind === 'plot_sequence') {
          expect(task.shuffledSteps.map((s) => s.id)).not.toEqual(task.correctOrder);
          expect(evaluateL03Stage4Sequence(task, [null, null, null, null]).passed).toBe(false);
          const wrongOrder = [...task.correctOrder].reverse();
          const wrongRes = evaluateL03Stage4Sequence(task, wrongOrder);
          expect(wrongRes.passed).toBe(false);
          expect(wrongRes.firstWrongIndex).toBe(0);
          expect(MANDARIN_4B_L03_MISCONCEPTION_TAGS[wrongRes.misconceptionTag!]).toBeDefined();
          expect(evaluateL03Stage4Sequence(task, task.correctOrder).passed).toBe(true);
        } else {
          expect(evaluateL03Stage4Action(task, null).passed).toBe(false);
          const wrongOpt = task.options.find((o) => o.id !== task.correctOptionId)!;
          const wrongRes = evaluateL03Stage4Action(task, wrongOpt.id);
          expect(wrongRes.passed).toBe(false);
          expect(MANDARIN_4B_L03_MISCONCEPTION_TAGS[wrongRes.misconceptionTag!]).toBeDefined();
          expect(evaluateL03Stage4Action(task, task.correctOptionId).passed).toBe(true);
        }
      }
    }

    expect(allSeen.size).toBe(MANDARIN_4B_L03_POOL_STATS.stage4Total);
  });

  it('第 5 關（山林保育邏輯挑戰室）60 輪壓力測試：骨牌與矛盾法庭交錯、雙見證驗證且全題可解', () => {
    const rng = createSeededRng(403055);
    let lastKind: 'causal_domino' | 'contradiction_court' | undefined;
    const seenKinds = new Set<string>();
    const seenClassic = new Set<string>();
    const seenDec = new Set<string>();

    for (let round = 0; round < 60; round += 1) {
      const r = generateMandarin4bL03Stage5Round(rng, { lastNewKind: lastKind });
      if (lastKind) {
        expect(r.newKind).not.toBe(lastKind);
      }
      lastKind = r.newKind;
      seenKinds.add(r.newKind);
      seenClassic.add(r.classicTask.kind);
      seenDec.add(r.decisionTask.id);

      if (r.newTask.kind === 'causal_domino') {
        expect(r.newTask.shuffledSteps).toHaveLength(4);
        expect(r.newTask.shuffledSteps.map((s) => s.id)).not.toEqual(r.newTask.correctOrder);
      } else {
        expect(r.newTask.witnessVerified).toBe(true);
        expect(r.newTask.clues).toHaveLength(4);
      }

      if (r.classicTask.kind === 'eco_myth') {
        const myth = r.classicTask;
        expect(evaluateL03Stage5Myth(myth, null, null).passed).toBe(false);
        const badVerdict = evaluateL03Stage5Myth(myth, 'correct', myth.correctReasonId);
        expect(badVerdict.passed).toBe(false);
        expect(MANDARIN_4B_L03_MISCONCEPTION_TAGS[badVerdict.misconceptionTag!]).toBeDefined();
        const wrongReason = myth.reasons.find((x) => x.id !== myth.correctReasonId)!;
        expect(evaluateL03Stage5Myth(myth, 'wrong', wrongReason.id).passed).toBe(false);
        expect(evaluateL03Stage5Myth(myth, 'wrong', myth.correctReasonId).passed).toBe(true);
      } else {
        const ded = r.classicTask;
        expect(evaluateL03Stage5Deduction(ded, null).passed).toBe(false);
        const wrongCard = ded.cards.find((c) => c.id !== ded.correctCardId)!;
        const badDed = evaluateL03Stage5Deduction(ded, wrongCard.id);
        expect(badDed.passed).toBe(false);
        expect(MANDARIN_4B_L03_MISCONCEPTION_TAGS[badDed.misconceptionTag!]).toBeDefined();
        expect(evaluateL03Stage5Deduction(ded, ded.correctCardId).passed).toBe(true);
      }

      expect(evaluateL03Stage5Decision(r.decisionTask, null).passed).toBe(false);
      const wrongDec = r.decisionTask.options.find(
        (o) => o.id !== r.decisionTask.correctOptionId
      )!;
      const badDec = evaluateL03Stage5Decision(r.decisionTask, wrongDec.id);
      expect(badDec.passed).toBe(false);
      expect(MANDARIN_4B_L03_MISCONCEPTION_TAGS[badDec.misconceptionTag!]).toBeDefined();
      expect(evaluateL03Stage5Decision(r.decisionTask, r.decisionTask.correctOptionId).passed).toBe(
        true
      );
    }

    expect(Array.from(seenKinds).sort()).toEqual(['causal_domino', 'contradiction_court']);
    expect(Array.from(seenClassic).sort()).toEqual(['eco_deduction', 'eco_myth']);
    expect(seenDec.size).toBe(MANDARIN_4B_L03_POOL_STATS.stage5DecisionCount);
  });

  it('矛盾法庭與骨牌模板防破梗與合規掃描：中性標籤、零紅叉與零斜線分數', () => {
    const spoilerRegex = /糊塗|失實|造假|胡說|撒謊|錯誤|偽造|假情報|說謊/;

    for (const tpl of MANDARIN_4B_L03_STAGE5_COURT_TEMPLATES_FOR_AUDIT) {
      for (const clue of tpl.rawClues) {
        expect(clue.speaker).not.toMatch(spoilerRegex);
        expect(clue.badgeText).not.toMatch(spoilerRegex);
        expect(clue.speaker).not.toMatch(FORBIDDEN_CROSS_RE);
        expect(clue.text).not.toMatch(FORBIDDEN_CROSS_RE);
        expect(clue.text).not.toMatch(SLASH_FRACTION_RE);
      }
      expect(tpl.caseTitle).not.toMatch(FORBIDDEN_CROSS_RE);
      expect(tpl.resolutionSummary).not.toMatch(FORBIDDEN_CROSS_RE);
    }

    for (const tpl of MANDARIN_4B_L03_STAGE5_DOMINO_TEMPLATES_FOR_AUDIT) {
      expect(tpl.chainTitle).not.toMatch(FORBIDDEN_CROSS_RE);
      for (const step of tpl.orderedSteps) {
        expect(step.text).not.toMatch(FORBIDDEN_CROSS_RE);
        expect(step.text).not.toMatch(SLASH_FRACTION_RE);
      }
    }
  });
});
