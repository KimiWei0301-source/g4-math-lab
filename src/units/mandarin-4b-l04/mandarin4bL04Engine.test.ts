import { beforeEach, describe, expect, it } from 'vitest';
import { resetRecentDecks } from '../../utils/antiRepeatDeck';
import {
  MANDARIN_4B_L04_ID,
  MANDARIN_4B_L04_MISCONCEPTION_TAGS,
  MANDARIN_4B_L04_STAGES,
  mandarin4bL04Manifest,
} from './index';
import {
  evaluateL04Stage1Answer,
  evaluateL04Stage2Answer,
  evaluateL04Stage3Chain,
  evaluateL04Stage3Identify,
  evaluateL04Stage4Answer,
  evaluateL04Stage5Decision,
  evaluateL04Stage5Deduction,
  evaluateL04Stage5Myth,
  generateMandarin4bL04Stage1Round,
  generateMandarin4bL04Stage2Round,
  generateMandarin4bL04Stage3Round,
  generateMandarin4bL04Stage4Round,
  generateMandarin4bL04Stage5Round,
  MANDARIN_4B_L04_POOL_STATS,
  MANDARIN_4B_L04_STAGE5_COURT_TEMPLATES_FOR_AUDIT,
  MANDARIN_4B_L04_STAGE5_DOMINO_TEMPLATES_FOR_AUDIT,
  shuffleWithoutOriginalOrder,
} from './mandarin4bL04Engine';

const FORBIDDEN_CROSS_RE = /[\u274C\u2716\u2717]/;
const SLASH_FRACTION_RE = /\d+\s*\/\s*\d+/;

function createSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

describe('翰林四下國語 L4《阿里棒棒》純邏輯引擎與題庫壓力測試', () => {
  beforeEach(() => {
    resetRecentDecks(undefined, 'g4s2');
  });

  it('單元 manifest 與題庫倍數下限檢查：g4s2 標記、5 關 5 徽章且各關題庫 >= 單輪抽題數 2 倍', () => {
    expect(mandarin4bL04Manifest.id).toBe(MANDARIN_4B_L04_ID);
    expect(mandarin4bL04Manifest.semesterId).toBe('g4s2');
    expect(mandarin4bL04Manifest.subject).toBe('mandarin');
    expect(mandarin4bL04Manifest.stages).toHaveLength(5);
    expect(MANDARIN_4B_L04_STAGES.slice(0, 4).every((s) => s.badge.kind === 'mandarin')).toBe(true);
    expect(MANDARIN_4B_L04_STAGES[4].badge.kind).toBe('trophy');
    expect(Object.keys(MANDARIN_4B_L04_MISCONCEPTION_TAGS).length).toBeGreaterThanOrEqual(10);

    expect(MANDARIN_4B_L04_POOL_STATS.stage1Total).toBeGreaterThanOrEqual(
      MANDARIN_4B_L04_POOL_STATS.stage1RoundCount * 2
    );
    expect(MANDARIN_4B_L04_POOL_STATS.stage2Total).toBeGreaterThanOrEqual(
      MANDARIN_4B_L04_POOL_STATS.stage2RoundCount * 2
    );
    expect(MANDARIN_4B_L04_POOL_STATS.stage3Total).toBeGreaterThanOrEqual(
      MANDARIN_4B_L04_POOL_STATS.stage3RoundCount * 2
    );
    expect(MANDARIN_4B_L04_POOL_STATS.stage4Total).toBeGreaterThanOrEqual(
      MANDARIN_4B_L04_POOL_STATS.stage4RoundCount * 2
    );
    expect(MANDARIN_4B_L04_POOL_STATS.stage5DominoCount).toBeGreaterThanOrEqual(2);
    expect(MANDARIN_4B_L04_POOL_STATS.stage5CourtCount).toBeGreaterThanOrEqual(2);
    expect(MANDARIN_4B_L04_POOL_STATS.stage5MythCount).toBeGreaterThanOrEqual(2);
    expect(MANDARIN_4B_L04_POOL_STATS.stage5DeductionCount).toBeGreaterThanOrEqual(2);
    expect(MANDARIN_4B_L04_POOL_STATS.stage5DecisionCount).toBeGreaterThanOrEqual(2);
  });

  it('防原序洗牌 shuffleWithoutOriginalOrder 在隨機與極端常數 rng 下絕不維持原序', () => {
    const base = ['a', 'b', 'c', 'd'];
    const rng = createSeededRng(404001);
    for (let i = 0; i < 60; i += 1) {
      const out = shuffleWithoutOriginalOrder(base, rng);
      expect([...out].sort()).toEqual(base);
      expect(out).not.toEqual(base);
    }
    const fallback = shuffleWithoutOriginalOrder(base, () => 0.99999);
    expect([...fallback].sort()).toEqual(base);
    expect(fallback).not.toEqual(base);
  });

  it('第 1 關（部件、形近字與量詞港灣站）60 輪壓力測試：相鄰兩輪 0 重複且錯誤標籤全註冊', () => {
    const rng = createSeededRng(404011);
    let prevIds = new Set<string>();
    const allSeen = new Set<string>();

    for (let round = 0; round < 60; round += 1) {
      const tasks = generateMandarin4bL04Stage1Round(rng);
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
        expect(evaluateL04Stage1Answer(task, null).passed).toBe(false);
        const wrongOpt = task.options.find((o) => o.id !== task.correctOptionId)!;
        const wrongRes = evaluateL04Stage1Answer(task, wrongOpt.id);
        expect(wrongRes.passed).toBe(false);
        expect(wrongRes.feedback).not.toMatch(FORBIDDEN_CROSS_RE);
        expect(wrongRes.feedback).not.toMatch(SLASH_FRACTION_RE);
        expect(MANDARIN_4B_L04_MISCONCEPTION_TAGS[wrongRes.misconceptionTag!]).toBeDefined();
        expect(evaluateL04Stage1Answer(task, task.correctOptionId).passed).toBe(true);
      }
    }

    expect(allSeen.size).toBe(MANDARIN_4B_L04_POOL_STATS.stage1Total);
  });

  it('第 2 關（達悟文化語詞＆成語站）60 輪壓力測試：相鄰兩輪 0 重複且全題覆蓋', () => {
    const rng = createSeededRng(404022);
    let prevIds = new Set<string>();
    const allSeen = new Set<string>();

    for (let round = 0; round < 60; round += 1) {
      const tasks = generateMandarin4bL04Stage2Round(rng);
      expect(tasks).toHaveLength(4);
      const ids = tasks.map((t) => t.id);
      expect(new Set(ids).size).toBe(4);
      for (const id of ids) {
        expect(prevIds.has(id)).toBe(false);
        allSeen.add(id);
      }
      prevIds = new Set(ids);

      for (const task of tasks) {
        expect(evaluateL04Stage2Answer(task, null).passed).toBe(false);
        const wrongOpt = task.options.find((o) => o.id !== task.correctOptionId)!;
        const wrongRes = evaluateL04Stage2Answer(task, wrongOpt.id);
        expect(wrongRes.passed).toBe(false);
        expect(wrongRes.feedback).not.toMatch(FORBIDDEN_CROSS_RE);
        expect(MANDARIN_4B_L04_MISCONCEPTION_TAGS[wrongRes.misconceptionTag!]).toBeDefined();
        expect(evaluateL04Stage2Answer(task, task.correctOptionId).passed).toBe(true);
      }
    }

    expect(allSeen.size).toBe(MANDARIN_4B_L04_POOL_STATS.stage2Total);
  });

  it('第 3 關（呼告＆頂真修辭節奏台）60 輪壓力測試：修辭辨識與互動頂真接龍相鄰兩輪 0 重複', () => {
    const rng = createSeededRng(404033);
    let prevIds = new Set<string>();
    const allSeen = new Set<string>();

    for (let round = 0; round < 60; round += 1) {
      const tasks = generateMandarin4bL04Stage3Round(rng);
      expect(tasks).toHaveLength(3);
      expect(tasks[0].kind).toBe('rhetoric_identify');
      expect(tasks[1].kind).toBe('rhetoric_identify');
      expect(tasks[2].kind).toBe('dingzhen_chain');

      const ids = tasks.map((t) => t.id);
      for (const id of ids) {
        expect(prevIds.has(id)).toBe(false);
        allSeen.add(id);
      }
      prevIds = new Set(ids);

      for (const task of tasks) {
        if (task.kind === 'rhetoric_identify') {
          expect(evaluateL04Stage3Identify(task, null).passed).toBe(false);
          const wrongOpt = task.options.find((o) => o.id !== task.correctOptionId)!;
          const wrongRes = evaluateL04Stage3Identify(task, wrongOpt.id);
          expect(wrongRes.passed).toBe(false);
          expect(MANDARIN_4B_L04_MISCONCEPTION_TAGS[wrongRes.misconceptionTag!]).toBeDefined();
          expect(evaluateL04Stage3Identify(task, task.correctOptionId).passed).toBe(true);
        } else {
          expect(task.tiles).toHaveLength(4);
          expect(evaluateL04Stage3Chain(task, [null, null]).passed).toBe(false);
          const wrongTile = task.tiles.find(
            (tile) => tile.id !== task.correctPair[0] && tile.id !== task.correctPair[1]
          )!;
          const wrongRes = evaluateL04Stage3Chain(task, [wrongTile.id, task.correctPair[1]]);
          expect(wrongRes.passed).toBe(false);
          expect(MANDARIN_4B_L04_MISCONCEPTION_TAGS[wrongRes.misconceptionTag!]).toBeDefined();
          expect(evaluateL04Stage3Chain(task, task.correctPair).passed).toBe(true);
        }
      }
    }

    expect(allSeen.size).toBe(MANDARIN_4B_L04_POOL_STATS.stage3Total);
  });

  it('第 4 關（三月招魚祭 ➔ 八月共享永續圖）60 輪壓力測試：相鄰兩輪 0 重複且涵蓋雙時節與倫理', () => {
    const rng = createSeededRng(404044);
    let prevIds = new Set<string>();
    const allSeen = new Set<string>();
    const seenSeasons = new Set<string>();

    for (let round = 0; round < 60; round += 1) {
      const tasks = generateMandarin4bL04Stage4Round(rng);
      expect(tasks).toHaveLength(3);
      expect(tasks.filter((t) => t.kind === 'season_match')).toHaveLength(2);
      expect(tasks.filter((t) => t.kind === 'ocean_ethics')).toHaveLength(1);

      const ids = tasks.map((t) => t.id);
      for (const id of ids) {
        expect(prevIds.has(id)).toBe(false);
        allSeen.add(id);
      }
      prevIds = new Set(ids);

      for (const task of tasks) {
        seenSeasons.add(task.suggestedSeason);
        expect(evaluateL04Stage4Answer(task, null).passed).toBe(false);
        const wrongOpt = task.options.find((o) => o.id !== task.correctOptionId)!;
        const wrongRes = evaluateL04Stage4Answer(task, wrongOpt.id);
        expect(wrongRes.passed).toBe(false);
        expect(MANDARIN_4B_L04_MISCONCEPTION_TAGS[wrongRes.misconceptionTag!]).toBeDefined();
        expect(evaluateL04Stage4Answer(task, task.correctOptionId).passed).toBe(true);
      }
    }

    expect(Array.from(seenSeasons).sort()).toEqual(['august', 'march']);
    expect(allSeen.size).toBe(MANDARIN_4B_L04_POOL_STATS.stage4Total);
  });

  it('第 5 關（蘭嶼永續邏輯挑戰室）60 輪壓力測試：骨牌與矛盾法庭交錯、雙見證驗證且全題可解', () => {
    const rng = createSeededRng(404055);
    let lastKind: 'causal_domino' | 'contradiction_court' | undefined;
    const seenKinds = new Set<string>();
    const seenClassic = new Set<string>();
    const seenDec = new Set<string>();

    for (let round = 0; round < 60; round += 1) {
      const r = generateMandarin4bL04Stage5Round(rng, { lastNewKind: lastKind });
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

      if (r.classicTask.kind === 'culture_myth') {
        const myth = r.classicTask;
        expect(evaluateL04Stage5Myth(myth, null, null).passed).toBe(false);
        const badVerdict = evaluateL04Stage5Myth(myth, 'correct', myth.correctReasonId);
        expect(badVerdict.passed).toBe(false);
        expect(MANDARIN_4B_L04_MISCONCEPTION_TAGS[badVerdict.misconceptionTag!]).toBeDefined();
        const wrongReason = myth.reasons.find((x) => x.id !== myth.correctReasonId)!;
        expect(evaluateL04Stage5Myth(myth, 'wrong', wrongReason.id).passed).toBe(false);
        expect(evaluateL04Stage5Myth(myth, 'wrong', myth.correctReasonId).passed).toBe(true);
      } else {
        const ded = r.classicTask;
        expect(evaluateL04Stage5Deduction(ded, null).passed).toBe(false);
        const wrongCard = ded.cards.find((c) => c.id !== ded.correctCardId)!;
        const badDed = evaluateL04Stage5Deduction(ded, wrongCard.id);
        expect(badDed.passed).toBe(false);
        expect(MANDARIN_4B_L04_MISCONCEPTION_TAGS[badDed.misconceptionTag!]).toBeDefined();
        expect(evaluateL04Stage5Deduction(ded, ded.correctCardId).passed).toBe(true);
      }

      expect(evaluateL04Stage5Decision(r.decisionTask, null).passed).toBe(false);
      const wrongDec = r.decisionTask.options.find(
        (o) => o.id !== r.decisionTask.correctOptionId
      )!;
      const badDec = evaluateL04Stage5Decision(r.decisionTask, wrongDec.id);
      expect(badDec.passed).toBe(false);
      expect(MANDARIN_4B_L04_MISCONCEPTION_TAGS[badDec.misconceptionTag!]).toBeDefined();
      expect(evaluateL04Stage5Decision(r.decisionTask, r.decisionTask.correctOptionId).passed).toBe(
        true
      );
    }

    expect(Array.from(seenKinds).sort()).toEqual(['causal_domino', 'contradiction_court']);
    expect(Array.from(seenClassic).sort()).toEqual(['culture_deduction', 'culture_myth']);
    expect(seenDec.size).toBe(MANDARIN_4B_L04_POOL_STATS.stage5DecisionCount);
  });

  it('矛盾法庭與骨牌模板防破梗與合規掃描：中性標籤、零紅叉與零斜線分數', () => {
    const spoilerRegex = /糊塗|失實|造假|胡說|撒謊|錯誤|偽造|假情報|說謊/;

    for (const tpl of MANDARIN_4B_L04_STAGE5_COURT_TEMPLATES_FOR_AUDIT) {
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

    for (const tpl of MANDARIN_4B_L04_STAGE5_DOMINO_TEMPLATES_FOR_AUDIT) {
      expect(tpl.chainTitle).not.toMatch(FORBIDDEN_CROSS_RE);
      for (const step of tpl.orderedSteps) {
        expect(step.text).not.toMatch(FORBIDDEN_CROSS_RE);
        expect(step.text).not.toMatch(SLASH_FRACTION_RE);
      }
    }
  });
});
