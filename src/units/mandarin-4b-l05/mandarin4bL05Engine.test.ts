import { describe, expect, it } from 'vitest';
import {
  MANDARIN_4B_L05_ID,
  MANDARIN_4B_L05_MISCONCEPTION_TAGS,
  MANDARIN_4B_L05_STAGES,
  mandarin4bL05Manifest,
} from './index';
import {
  evaluateL05Stage1Answer,
  evaluateL05Stage2Answer,
  evaluateL05Stage3Answer,
  evaluateL05Stage4Answer,
  evaluateL05Stage5Decision,
  evaluateL05Stage5Deduction,
  evaluateL05Stage5Myth,
  generateMandarin4bL05Stage1Round,
  generateMandarin4bL05Stage2Round,
  generateMandarin4bL05Stage3Round,
  generateMandarin4bL05Stage4Round,
  generateMandarin4bL05Stage5Round,
  MANDARIN_4B_L05_POOL_SIZES,
  MANDARIN_4B_L05_STAGE5_COURT_TEMPLATES_FOR_AUDIT,
  MANDARIN_4B_L05_STAGE5_DOMINO_TEMPLATES_FOR_AUDIT,
  shuffleWithoutOriginalOrder,
} from './mandarin4bL05Engine';
import type { DeckStorageAdapter } from '../../utils/antiRepeatDeck';

function createSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function createMemoryDeckStorage(): {
  adapter: DeckStorageAdapter;
  keys: () => string[];
} {
  const map = new Map<string, string>();
  return {
    adapter: {
      getItem: (k) => map.get(k) ?? null,
      setItem: (k, v) => {
        map.set(k, v);
      },
      removeItem: (k) => {
        map.delete(k);
      },
    },
    keys: () => [...map.keys()],
  };
}

const FORBIDDEN_CROSS_REGEX = /[\u274c\u2716\u2717]/;
const FORBIDDEN_SLASH_NUM_REGEX = /\d+\s*\u002f\s*\d+/;
const STRESS_ROUNDS = 60;

describe('翰林四下國語 L5《快樂兒童日》純邏輯引擎（mandarin4bL05Engine）', () => {
  it('Manifest、5 關卡徽章型別、題庫倍率下限與迷思標籤契約皆合規', () => {
    expect(MANDARIN_4B_L05_ID).toBe('mandarin-4b-l05');
    expect(mandarin4bL05Manifest.id).toBe('mandarin-4b-l05');
    expect(mandarin4bL05Manifest.semesterId).toBe('g4s2');
    expect(mandarin4bL05Manifest.subject).toBe('mandarin');
    expect(mandarin4bL05Manifest.gradeLabel).toBe('翰林四下');
    expect(mandarin4bL05Manifest.unitCode).toBe('第 5 課');
    expect(mandarin4bL05Manifest.title).toBe('快樂兒童日');
    expect(mandarin4bL05Manifest.themeTitle).toBe('世界兒童日博覽館');
    expect(mandarin4bL05Manifest.hubLabel).toBe('兒童日');
    expect(mandarin4bL05Manifest.accentColor).toBe('#e11d48');
    expect(MANDARIN_4B_L05_STAGES).toHaveLength(5);

    for (let i = 0; i < 4; i += 1) {
      expect(MANDARIN_4B_L05_STAGES[i].badge.kind).toBe('mandarin');
    }
    expect(MANDARIN_4B_L05_STAGES[4].badge.kind).toBe('trophy');

    // 靜態題庫 >= 2× 單輪抽題數
    expect(MANDARIN_4B_L05_POOL_SIZES.stage1).toBeGreaterThanOrEqual(8);
    expect(MANDARIN_4B_L05_POOL_SIZES.stage2).toBeGreaterThanOrEqual(8);
    expect(MANDARIN_4B_L05_POOL_SIZES.stage3).toBeGreaterThanOrEqual(6);
    expect(MANDARIN_4B_L05_POOL_SIZES.stage4).toBeGreaterThanOrEqual(8);
    expect(MANDARIN_4B_L05_POOL_SIZES.stage5Domino).toBeGreaterThanOrEqual(2);
    expect(MANDARIN_4B_L05_POOL_SIZES.stage5Court).toBeGreaterThanOrEqual(2);
    expect(MANDARIN_4B_L05_POOL_SIZES.stage5Myth).toBeGreaterThanOrEqual(2);
    expect(MANDARIN_4B_L05_POOL_SIZES.stage5Deduction).toBeGreaterThanOrEqual(2);
    expect(MANDARIN_4B_L05_POOL_SIZES.stage5Decision).toBeGreaterThanOrEqual(2);

    // 每個迷思標籤皆有非空 label 與 tip
    for (const [key, entry] of Object.entries(MANDARIN_4B_L05_MISCONCEPTION_TAGS)) {
      expect(key.length).toBeGreaterThan(3);
      expect(entry.label.length).toBeGreaterThan(4);
      expect(entry.tip.length).toBeGreaterThan(8);
      expect(entry.label).not.toMatch(FORBIDDEN_CROSS_REGEX);
      expect(entry.tip).not.toMatch(FORBIDDEN_SLASH_NUM_REGEX);
    }
  });

  it('防原序洗牌 shuffleWithoutOriginalOrder 在常數 RNG 下也絕不維持原序', () => {
    const items = ['a', 'b', 'c', 'd'];
    const rng = createSeededRng(20260501);
    for (let i = 0; i < 60; i += 1) {
      const shuffled = shuffleWithoutOriginalOrder(items, rng);
      expect([...shuffled].sort()).toEqual(items);
      expect(shuffled).not.toEqual(items);
    }
    const fallback = shuffleWithoutOriginalOrder(items, () => 0.999999);
    expect([...fallback].sort()).toEqual(items);
    expect(fallback).not.toEqual(items);
  });

  it(`第 1 關（形近字＆多音字世界站）${STRESS_ROUNDS} 輪壓力測試：相鄰 2 輪 0 重複、g4s2 獨立儲存且首錯不洩答`, () => {
    const rng = createSeededRng(20260502);
    const store = createMemoryDeckStorage();
    let prevIds = new Set<string>();
    const allSeen = new Set<string>();

    for (let round = 0; round < STRESS_ROUNDS; round += 1) {
      const tasks = generateMandarin4bL05Stage1Round(rng, { storage: store.adapter });
      expect(tasks).toHaveLength(4);
      const currIds = new Set(tasks.map((t) => t.id));
      expect(currIds.size).toBe(4);

      if (round > 0) {
        for (const id of currIds) {
          expect(prevIds.has(id), `第 ${round} 輪與前一輪重疊題目 ${id}`).toBe(false);
        }
      }
      prevIds = currIds;
      currIds.forEach((id) => allSeen.add(id));

      for (const task of tasks) {
        expect(task.misconceptionTag in MANDARIN_4B_L05_MISCONCEPTION_TAGS).toBe(true);
        expect(task.options).toHaveLength(3);
        expect(evaluateL05Stage1Answer(task, null).passed).toBe(false);

        const wrongOpt = task.options.find((o) => o.id !== task.correctOptionId)!;
        const wrongRes = evaluateL05Stage1Answer(task, wrongOpt.id);
        expect(wrongRes.passed).toBe(false);
        expect(wrongRes.feedback.length).toBeGreaterThan(8);
        expect(wrongRes.feedback).not.toMatch(FORBIDDEN_CROSS_REGEX);
        expect(wrongRes.feedback).not.toMatch(FORBIDDEN_SLASH_NUM_REGEX);

        const rightRes = evaluateL05Stage1Answer(task, task.correctOptionId);
        expect(rightRes.passed).toBe(true);
      }
    }

    expect(allSeen.size).toBe(MANDARIN_4B_L05_POOL_SIZES.stage1);
    expect(store.keys()).toEqual(['g4s2_g4_math_lab_recent_decks_v1']);
  });

  it(`第 2 關（節慶祝賀語詞＆成語站）${STRESS_ROUNDS} 輪壓力測試：相鄰 2 輪 0 重複、涵蓋選詞與誤用抓錯`, () => {
    const rng = createSeededRng(20260503);
    const store = createMemoryDeckStorage();
    let prevIds = new Set<string>();
    const allSeen = new Set<string>();

    for (let round = 0; round < STRESS_ROUNDS; round += 1) {
      const tasks = generateMandarin4bL05Stage2Round(rng, { storage: store.adapter });
      expect(tasks).toHaveLength(4);
      const currIds = new Set(tasks.map((t) => t.id));
      expect(currIds.size).toBe(4);

      if (round > 0) {
        for (const id of currIds) {
          expect(prevIds.has(id)).toBe(false);
        }
      }
      prevIds = currIds;
      currIds.forEach((id) => allSeen.add(id));

      expect(tasks.filter((t) => t.category === 'vocab_context')).toHaveLength(2);
      expect(tasks.filter((t) => t.category === 'misuse_detective')).toHaveLength(2);

      for (const task of tasks) {
        expect(task.misconceptionTag in MANDARIN_4B_L05_MISCONCEPTION_TAGS).toBe(true);
        expect(evaluateL05Stage2Answer(task, null).passed).toBe(false);
        const wrongOpt = task.options.find((o) => o.id !== task.correctOptionId)!;
        const wrongRes = evaluateL05Stage2Answer(task, wrongOpt.id);
        expect(wrongRes.passed).toBe(false);
        expect(wrongRes.feedback).not.toMatch(FORBIDDEN_CROSS_REGEX);
        expect(evaluateL05Stage2Answer(task, task.correctOptionId).passed).toBe(true);
      }
    }

    expect(allSeen.size).toBe(MANDARIN_4B_L05_POOL_SIZES.stage2);
    expect(store.keys()).toEqual(['g4s2_g4_math_lab_recent_decks_v1']);
  });

  it(`第 3 關（世界兒童節文化對照盤）${STRESS_ROUNDS} 輪壓力測試：相鄰 2 輪 0 重複、覆蓋四大展區且日期全為中文零斜線`, () => {
    const rng = createSeededRng(20260504);
    const store = createMemoryDeckStorage();
    let prevIds = new Set<string>();
    const seenRegions = new Set<string>();
    const allSeen = new Set<string>();

    for (let round = 0; round < STRESS_ROUNDS; round += 1) {
      const tasks = generateMandarin4bL05Stage3Round(rng, { storage: store.adapter });
      expect(tasks).toHaveLength(3);
      const currIds = new Set(tasks.map((t) => t.id));
      expect(currIds.size).toBe(3);

      if (round > 0) {
        for (const id of currIds) {
          expect(prevIds.has(id)).toBe(false);
        }
      }
      prevIds = currIds;

      for (const task of tasks) {
        allSeen.add(task.id);
        seenRegions.add(task.focusRegion);
        expect(task.misconceptionTag in MANDARIN_4B_L05_MISCONCEPTION_TAGS).toBe(true);
        expect(task.excerpt).not.toMatch(FORBIDDEN_SLASH_NUM_REGEX);
        expect(task.prompt).not.toMatch(FORBIDDEN_SLASH_NUM_REGEX);
        expect(task.explanation).not.toMatch(FORBIDDEN_SLASH_NUM_REGEX);

        expect(evaluateL05Stage3Answer(task, null).passed).toBe(false);
        const wrongOpt = task.options.find((o) => o.id !== task.correctOptionId)!;
        const wrongRes = evaluateL05Stage3Answer(task, wrongOpt.id);
        expect(wrongRes.passed).toBe(false);
        expect(wrongRes.feedback).not.toMatch(FORBIDDEN_CROSS_REGEX);
        expect(wrongRes.feedback).not.toMatch(FORBIDDEN_SLASH_NUM_REGEX);
        expect(evaluateL05Stage3Answer(task, task.correctOptionId).passed).toBe(true);
      }
    }

    expect(Array.from(seenRegions).sort()).toEqual([
      'japan_boys',
      'japan_girls',
      'taiwan',
      'world_global',
    ]);
    expect(allSeen.size).toBe(MANDARIN_4B_L05_POOL_SIZES.stage3);
    expect(store.keys()).toEqual(['g4s2_g4_math_lab_recent_decks_v1']);
  });

  it(`第 4 關（轉折句＆說明方式判別台）${STRESS_ROUNDS} 輪壓力測試：相鄰 2 輪 0 重複、轉折句與總分總結構雙軌覆蓋`, () => {
    const rng = createSeededRng(20260505);
    const store = createMemoryDeckStorage();
    let prevIds = new Set<string>();
    const allSeen = new Set<string>();

    for (let round = 0; round < STRESS_ROUNDS; round += 1) {
      const tasks = generateMandarin4bL05Stage4Round(rng, { storage: store.adapter });
      expect(tasks).toHaveLength(4);
      const currIds = new Set(tasks.map((t) => t.id));
      expect(currIds.size).toBe(4);

      if (round > 0) {
        for (const id of currIds) {
          expect(prevIds.has(id)).toBe(false);
        }
      }
      prevIds = currIds;
      currIds.forEach((id) => allSeen.add(id));

      expect(tasks.filter((t) => t.category === 'turning_sentence')).toHaveLength(2);
      expect(tasks.filter((t) => t.category === 'expository_structure')).toHaveLength(2);

      for (const task of tasks) {
        expect(task.misconceptionTag in MANDARIN_4B_L05_MISCONCEPTION_TAGS).toBe(true);
        expect(evaluateL05Stage4Answer(task, null).passed).toBe(false);
        const wrongOpt = task.options.find((o) => o.id !== task.correctOptionId)!;
        const wrongRes = evaluateL05Stage4Answer(task, wrongOpt.id);
        expect(wrongRes.passed).toBe(false);
        expect(wrongRes.feedback).not.toMatch(FORBIDDEN_CROSS_REGEX);
        expect(evaluateL05Stage4Answer(task, task.correctOptionId).passed).toBe(true);
      }
    }

    expect(allSeen.size).toBe(MANDARIN_4B_L05_POOL_SIZES.stage4);
    expect(store.keys()).toEqual(['g4s2_g4_math_lab_recent_decks_v1']);
  });

  it(`第 5 關（跨文化邏輯挑戰室）${STRESS_ROUNDS} 輪壓力測試：骨牌與矛盾法庭交錯、雙見證唯一衝突且全題可解`, () => {
    const rng = createSeededRng(20260506);
    const store = createMemoryDeckStorage();
    let lastKind: 'causal_domino' | 'contradiction_court' | undefined;
    const seenKinds = new Set<string>();
    const seenClassic = new Set<string>();
    const seenDec = new Set<string>();

    for (let round = 0; round < STRESS_ROUNDS; round += 1) {
      const r = generateMandarin4bL05Stage5Round(rng, {
        lastNewKind: lastKind,
        storage: store.adapter,
      });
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

      if (r.classicTask.kind === 'culture_myth') {
        const mythTask = r.classicTask;
        expect(evaluateL05Stage5Myth(mythTask, null, null).passed).toBe(false);
        expect(evaluateL05Stage5Myth(mythTask, 'correct', mythTask.correctReasonId).passed).toBe(
          false
        );
        const wrongReason = mythTask.reasons.find((x) => x.id !== mythTask.correctReasonId)!;
        expect(evaluateL05Stage5Myth(mythTask, 'wrong', wrongReason.id).passed).toBe(false);
        expect(evaluateL05Stage5Myth(mythTask, 'wrong', mythTask.correctReasonId).passed).toBe(
          true
        );
      } else {
        const ded = r.classicTask;
        expect(evaluateL05Stage5Deduction(ded, null).passed).toBe(false);
        const wrongCard = ded.cards.find((c) => c.id !== ded.correctCardId)!;
        expect(evaluateL05Stage5Deduction(ded, wrongCard.id).passed).toBe(false);
        expect(evaluateL05Stage5Deduction(ded, ded.correctCardId).passed).toBe(true);
      }

      expect(evaluateL05Stage5Decision(r.decisionTask, null).passed).toBe(false);
      const wrongDec = r.decisionTask.options.find(
        (o) => o.id !== r.decisionTask.correctOptionId
      )!;
      expect(evaluateL05Stage5Decision(r.decisionTask, wrongDec.id).passed).toBe(false);
      expect(evaluateL05Stage5Decision(r.decisionTask, r.decisionTask.correctOptionId).passed).toBe(
        true
      );
    }

    expect(Array.from(seenKinds).sort()).toEqual(['causal_domino', 'contradiction_court']);
    expect(Array.from(seenClassic).sort()).toEqual(['culture_deduction', 'culture_myth']);
    expect(seenDec.size).toBe(MANDARIN_4B_L05_POOL_SIZES.stage5Decision);
    expect(store.keys()).toEqual(['g4s2_g4_math_lab_recent_decks_v1']);
  });

  it('矛盾法庭標籤防破梗與骨牌合規掃描：零破梗字眼、零紅叉、零斜線數字', () => {
    const spoilerRegex = /糊塗|失實|造假|胡說|撒謊|錯誤|偽造|假情報|說謊/;

    for (const tpl of MANDARIN_4B_L05_STAGE5_COURT_TEMPLATES_FOR_AUDIT) {
      for (const clue of tpl.rawClues) {
        expect(clue.speaker, `speaker "${clue.speaker}" 必須完全中性`).not.toMatch(spoilerRegex);
        expect(clue.badgeText, `badgeText "${clue.badgeText}" 必須完全中性`).not.toMatch(
          spoilerRegex
        );
        expect(clue.speaker).not.toMatch(FORBIDDEN_CROSS_REGEX);
        expect(clue.badgeText).not.toMatch(FORBIDDEN_CROSS_REGEX);
        expect(clue.text).not.toMatch(FORBIDDEN_SLASH_NUM_REGEX);
      }
      expect(tpl.caseTitle).not.toMatch(FORBIDDEN_SLASH_NUM_REGEX);
      expect(tpl.resolutionSummary).not.toMatch(FORBIDDEN_SLASH_NUM_REGEX);
    }

    for (const tpl of MANDARIN_4B_L05_STAGE5_DOMINO_TEMPLATES_FOR_AUDIT) {
      expect(tpl.chainTitle).not.toMatch(FORBIDDEN_SLASH_NUM_REGEX);
      for (const step of tpl.orderedSteps) {
        expect(step.text).not.toMatch(FORBIDDEN_CROSS_REGEX);
        expect(step.text).not.toMatch(FORBIDDEN_SLASH_NUM_REGEX);
      }
    }
  });
});
