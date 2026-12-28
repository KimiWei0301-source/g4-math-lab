import { describe, expect, it } from 'vitest';
import {
  validateCausalDominoQuestion,
  validateContradictionCourtQuestion,
} from '../../components/thinking/thinkingGamesEngine';
import type { DeckStorageAdapter } from '../../utils/antiRepeatDeck';
import {
  MANDARIN_4B_L01_ID,
  MANDARIN_4B_L01_MISCONCEPTION_TAGS,
  MANDARIN_4B_L01_STAGES,
  mandarin4bL01Manifest,
} from './index';
import {
  evaluateL01Stage1Answer,
  evaluateL01Stage2Answer,
  evaluateL01Stage3Answer,
  evaluateL01Stage4Compare,
  evaluateL01Stage4DutyMatch,
  evaluateL01Stage5Decision,
  evaluateL01Stage5Deduction,
  evaluateL01Stage5Myth,
  generateMandarin4bL01Stage1Round,
  generateMandarin4bL01Stage2Round,
  generateMandarin4bL01Stage3Round,
  generateMandarin4bL01Stage4Round,
  generateMandarin4bL01Stage5Round,
  L01_CONCRETE_POEM_STAGES,
  L01_DUCK_DUTIES,
  MANDARIN_4B_L01_POOL_AUDIT,
  MANDARIN_4B_L01_STAGE5_COURT_TEMPLATES_FOR_AUDIT,
  MANDARIN_4B_L01_STAGE5_DOMINO_TEMPLATES_FOR_AUDIT,
  shuffleWithoutOriginalOrder,
  type L01DuckDutyId,
} from './mandarin4bL01Engine';

const FORBIDDEN_RED_CROSS = /[\u274c\u2716\u2717]/;
const FORBIDDEN_SLASH_FRACTION = new RegExp('\\d+\\s*' + '\\/' + '\\s*\\d+');
const SPOILER_REGEX = /糊塗|失實|造假|胡說|撒謊|錯誤|偽造|假情報|說謊/;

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

const STRESS_ROUNDS = 60;

describe('翰林四下國語 L1《稻間鴨》（mandarin-4b-l01）純邏輯引擎與 60 輪壓力測試', () => {
  it('Manifest、5 關卡、徽章型別與全部迷思標籤契約完全合規', () => {
    expect(MANDARIN_4B_L01_ID).toBe('mandarin-4b-l01');
    expect(mandarin4bL01Manifest.id).toBe('mandarin-4b-l01');
    expect(mandarin4bL01Manifest.semesterId).toBe('g4s2');
    expect(mandarin4bL01Manifest.subject).toBe('mandarin');
    expect(mandarin4bL01Manifest.subjectLabel).toBe('國語');
    expect(mandarin4bL01Manifest.gradeLabel).toBe('翰林四下');
    expect(mandarin4bL01Manifest.unitCode).toBe('第 1 課');
    expect(mandarin4bL01Manifest.title).toBe('稻間鴨');
    expect(mandarin4bL01Manifest.themeTitle).toBe('稻田圖像詩工坊');
    expect(mandarin4bL01Manifest.hubLabel).toBe('稻間鴨');
    expect(mandarin4bL01Manifest.accentColor).toBe('#15803d');

    expect(MANDARIN_4B_L01_STAGES).toHaveLength(5);
    expect(MANDARIN_4B_L01_STAGES.map((s) => s.id)).toEqual([
      'stage-1',
      'stage-2',
      'stage-3',
      'stage-4',
      'stage-5',
    ]);
    for (let i = 0; i < 4; i += 1) {
      expect(MANDARIN_4B_L01_STAGES[i].badge.kind).toBe('mandarin');
    }
    expect(MANDARIN_4B_L01_STAGES[4].badge.kind).toBe('trophy');

    // 確認所有題庫與第 5 關用到的 misconceptionTag 皆精確註冊於 MANDARIN_4B_L01_MISCONCEPTION_TAGS
    for (const tag of MANDARIN_4B_L01_POOL_AUDIT.allMisconceptionTagsUsed) {
      expect(MANDARIN_4B_L01_MISCONCEPTION_TAGS[tag], `缺少註冊迷思標籤：${tag}`).toBeDefined();
      expect(MANDARIN_4B_L01_MISCONCEPTION_TAGS[tag].label.length).toBeGreaterThan(3);
      expect(MANDARIN_4B_L01_MISCONCEPTION_TAGS[tag].tip.length).toBeGreaterThan(8);
    }

    // 確認每關靜態題庫 >= 2 倍單輪抽題數
    expect(MANDARIN_4B_L01_POOL_AUDIT.stage1Total).toBeGreaterThanOrEqual(
      MANDARIN_4B_L01_POOL_AUDIT.stage1DrawCount * 2
    );
    expect(MANDARIN_4B_L01_POOL_AUDIT.stage2Total).toBeGreaterThanOrEqual(
      MANDARIN_4B_L01_POOL_AUDIT.stage2DrawCount * 2
    );
    expect(MANDARIN_4B_L01_POOL_AUDIT.stage3Total).toBeGreaterThanOrEqual(
      MANDARIN_4B_L01_POOL_AUDIT.stage3DrawCount * 2
    );
    expect(MANDARIN_4B_L01_POOL_AUDIT.stage4Total).toBeGreaterThanOrEqual(
      MANDARIN_4B_L01_POOL_AUDIT.stage4DrawCount * 2
    );
    expect(MANDARIN_4B_L01_POOL_AUDIT.stage5DominoCount).toBeGreaterThanOrEqual(2);
    expect(MANDARIN_4B_L01_POOL_AUDIT.stage5CourtCount).toBeGreaterThanOrEqual(2);
    expect(MANDARIN_4B_L01_POOL_AUDIT.stage5MythCount).toBeGreaterThanOrEqual(2);
    expect(MANDARIN_4B_L01_POOL_AUDIT.stage5DeductionCount).toBeGreaterThanOrEqual(2);
    expect(MANDARIN_4B_L01_POOL_AUDIT.stage5DecisionCount).toBeGreaterThanOrEqual(2);
  });

  it('防原序洗牌 shuffleWithoutOriginalOrder 在隨機與極端恆常 rng 下皆永不維持原序', () => {
    const items = ['a', 'b', 'c', 'd'];
    const rng = createSeededRng(420101);
    for (let i = 0; i < 60; i += 1) {
      const shuffled = shuffleWithoutOriginalOrder(items, rng);
      expect([...shuffled].sort()).toEqual(items);
      expect(shuffled).not.toEqual(items);
    }
    const fallback = shuffleWithoutOriginalOrder(items, () => 0.999999);
    expect([...fallback].sort()).toEqual(items);
    expect(fallback).not.toEqual(items);
  });

  it(`第 1 關（甲／申辨字與多音字）${STRESS_ROUNDS} 輪壓力測試：相鄰兩輪 0 重複、隔離 g4s2 牌庫且答錯不洩答`, () => {
    const rng = createSeededRng(420102);
    const store = createMemoryDeckStorage();
    let prevIds = new Set<string>();
    const allSeen = new Set<string>();

    for (let round = 0; round < STRESS_ROUNDS; round += 1) {
      const tasks = generateMandarin4bL01Stage1Round(rng, { storage: store.adapter });
      expect(tasks).toHaveLength(4);
      const ids = tasks.map((t) => t.id);
      expect(new Set(ids).size).toBe(4);

      for (const id of ids) {
        expect(prevIds.has(id), `第 ${round + 1} 輪出現相鄰重複題目 ${id}`).toBe(false);
        allSeen.add(id);
      }
      prevIds = new Set(ids);

      expect(tasks.filter((t) => t.category === 'component_jia_shen')).toHaveLength(1);
      expect(tasks.filter((t) => t.category === 'polyphone')).toHaveLength(1);
      expect(tasks.filter((t) => t.category === 'similar_char')).toHaveLength(2);

      for (const task of tasks) {
        expect(task.options).toHaveLength(3);
        expect(MANDARIN_4B_L01_MISCONCEPTION_TAGS[task.misconceptionTag]).toBeDefined();
        expect(evaluateL01Stage1Answer(task, null).passed).toBe(false);

        const wrongOpt = task.options.find((o) => o.id !== task.correctOptionId)!;
        const wrongRes = evaluateL01Stage1Answer(task, wrongOpt.id);
        expect(wrongRes.passed).toBe(false);
        expect(wrongRes.feedback.length).toBeGreaterThan(8);
        expect(wrongRes.feedback).not.toMatch(FORBIDDEN_RED_CROSS);
        expect(wrongRes.feedback).not.toMatch(FORBIDDEN_SLASH_FRACTION);

        expect(evaluateL01Stage1Answer(task, task.correctOptionId).passed).toBe(true);
      }
    }

    expect(store.keys().every((k) => k.startsWith('g4s2_'))).toBe(true);
    expect(allSeen.size).toBe(MANDARIN_4B_L01_POOL_AUDIT.stage1Total);
  });

  it(`第 2 關（語詞與「甲甲甲」雙關解碼）${STRESS_ROUNDS} 輪壓力測試：相鄰兩輪 0 重複且涵蓋三大題型`, () => {
    const rng = createSeededRng(420103);
    const store = createMemoryDeckStorage();
    let prevIds = new Set<string>();
    const allSeen = new Set<string>();

    for (let round = 0; round < STRESS_ROUNDS; round += 1) {
      const tasks = generateMandarin4bL01Stage2Round(rng, { storage: store.adapter });
      expect(tasks).toHaveLength(4);
      const ids = tasks.map((t) => t.id);
      expect(new Set(ids).size).toBe(4);

      for (const id of ids) {
        expect(prevIds.has(id)).toBe(false);
        allSeen.add(id);
      }
      prevIds = new Set(ids);

      expect(tasks.filter((t) => t.category === 'pun_and_idiom')).toHaveLength(1);
      expect(tasks.filter((t) => t.category === 'vocab_context')).toHaveLength(2);
      expect(tasks.filter((t) => t.category === 'misuse_detective')).toHaveLength(1);

      for (const task of tasks) {
        expect(evaluateL01Stage2Answer(task, null).passed).toBe(false);
        const wrongOpt = task.options.find((o) => o.id !== task.correctOptionId)!;
        const wrongRes = evaluateL01Stage2Answer(task, wrongOpt.id);
        expect(wrongRes.passed).toBe(false);
        expect(wrongRes.feedback).not.toMatch(FORBIDDEN_RED_CROSS);
        expect(evaluateL01Stage2Answer(task, task.correctOptionId).passed).toBe(true);
      }
    }

    expect(store.keys().every((k) => k.startsWith('g4s2_'))).toBe(true);
    expect(allSeen.size).toBe(MANDARIN_4B_L01_POOL_AUDIT.stage2Total);
  });

  it(`第 3 關（互動 5×5 圖像詩動畫台）${STRESS_ROUNDS} 輪壓力測試：四階段方陣結構正確且相鄰兩輪 0 重複`, () => {
    expect(L01_CONCRETE_POEM_STAGES).toHaveLength(4);
    expect(L01_CONCRETE_POEM_STAGES.map((s) => s.baseChar)).toEqual(['苗', '禾', '稻', '穗']);
    for (const st of L01_CONCRETE_POEM_STAGES) {
      expect(st.grid).toHaveLength(5);
      st.grid.forEach((row) => expect(row).toHaveLength(5));
      const flat = st.grid.flat();
      const duckCells = flat.filter((c) => c === '鴨').length;
      expect(duckCells).toBe(st.duckCount);
    }
    expect(L01_CONCRETE_POEM_STAGES[3].duckCount).toBe(0);

    const rng = createSeededRng(420104);
    const store = createMemoryDeckStorage();
    let prevIds = new Set<string>();
    const allSeen = new Set<string>();

    for (let round = 0; round < STRESS_ROUNDS; round += 1) {
      const tasks = generateMandarin4bL01Stage3Round(rng, { storage: store.adapter });
      expect(tasks).toHaveLength(3);
      const ids = tasks.map((t) => t.id);
      expect(new Set(ids).size).toBe(3);

      for (const id of ids) {
        expect(prevIds.has(id)).toBe(false);
        allSeen.add(id);
      }
      prevIds = new Set(ids);

      for (const task of tasks) {
        expect(evaluateL01Stage3Answer(task, null).passed).toBe(false);
        const wrongOpt = task.options.find((o) => o.id !== task.correctOptionId)!;
        const wrongRes = evaluateL01Stage3Answer(task, wrongOpt.id);
        expect(wrongRes.passed).toBe(false);
        expect(wrongRes.feedback).not.toMatch(FORBIDDEN_RED_CROSS);
        expect(evaluateL01Stage3Answer(task, task.correctOptionId).passed).toBe(true);
      }
    }

    expect(store.keys().every((k) => k.startsWith('g4s2_'))).toBe(true);
    expect(allSeen.size).toBe(MANDARIN_4B_L01_POOL_AUDIT.stage3Total);
  });

  it(`第 4 關（稻間鴨自然農法分工板）${STRESS_ROUNDS} 輪壓力測試：覆蓋四大分工、自然農法辨析且相鄰兩輪 0 重複`, () => {
    const rng = createSeededRng(420105);
    const store = createMemoryDeckStorage();
    const allDutyIds: L01DuckDutyId[] = L01_DUCK_DUTIES.map((d) => d.id);
    const seenDuties = new Set<string>();
    let prevIds = new Set<string>();
    const allSeen = new Set<string>();

    for (let round = 0; round < STRESS_ROUNDS; round += 1) {
      const tasks = generateMandarin4bL01Stage4Round(rng, { storage: store.adapter });
      expect(tasks).toHaveLength(4);
      expect(tasks[0].kind).toBe('duty_match');
      expect(tasks[1].kind).toBe('duty_match');
      expect(tasks[2].kind).toBe('farming_compare');
      expect(tasks[3].kind).toBe('farming_compare');

      const ids = tasks.map((t) => t.id);
      expect(new Set(ids).size).toBe(4);
      for (const id of ids) {
        expect(prevIds.has(id)).toBe(false);
        allSeen.add(id);
      }
      prevIds = new Set(ids);

      for (const task of tasks) {
        if (task.kind === 'duty_match') {
          seenDuties.add(task.correctDutyId);
          expect(evaluateL01Stage4DutyMatch(task, null).passed).toBe(false);
          const wrongDuty = allDutyIds.find((d) => d !== task.correctDutyId)!;
          const wrongRes = evaluateL01Stage4DutyMatch(task, wrongDuty);
          expect(wrongRes.passed).toBe(false);
          expect(wrongRes.feedback).not.toMatch(FORBIDDEN_RED_CROSS);
          expect(evaluateL01Stage4DutyMatch(task, task.correctDutyId).passed).toBe(true);
        } else {
          expect(evaluateL01Stage4Compare(task, null).passed).toBe(false);
          const wrongOpt = task.options.find((o) => o.id !== task.correctOptionId)!;
          expect(evaluateL01Stage4Compare(task, wrongOpt.id).passed).toBe(false);
          expect(evaluateL01Stage4Compare(task, task.correctOptionId).passed).toBe(true);
        }
      }
    }

    expect(Array.from(seenDuties).sort()).toEqual([...allDutyIds].sort());
    expect(store.keys().every((k) => k.startsWith('g4s2_'))).toBe(true);
    expect(allSeen.size).toBe(MANDARIN_4B_L01_POOL_AUDIT.stage4Total);
  });

  it(`第 5 關（稻田生態邏輯挑戰室）${STRESS_ROUNDS} 輪壓力測試：骨牌與法庭交錯、雙見證唯一衝突且全題可解`, () => {
    const rng = createSeededRng(420106);
    const store = createMemoryDeckStorage();
    let lastKind: 'causal_domino' | 'contradiction_court' | undefined;
    const seenKinds = new Set<string>();
    const seenClassic = new Set<string>();
    const seenDec = new Set<string>();
    let prevDecId: string | null = null;

    for (let round = 0; round < STRESS_ROUNDS; round += 1) {
      const r = generateMandarin4bL01Stage5Round(rng, {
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
      if (prevDecId) {
        expect(r.decisionTask.id).not.toBe(prevDecId);
      }
      prevDecId = r.decisionTask.id;

      if (r.newTask.kind === 'causal_domino') {
        expect(validateCausalDominoQuestion(r.newTask).valid).toBe(true);
      } else {
        expect(validateContradictionCourtQuestion(r.newTask).valid).toBe(true);
        expect(r.newTask.witnessVerified).toBe(true);
      }

      if (r.classicTask.kind === 'paddy_myth') {
        const mythTask = r.classicTask;
        expect(evaluateL01Stage5Myth(mythTask, null, null).passed).toBe(false);
        expect(evaluateL01Stage5Myth(mythTask, 'correct', mythTask.correctReasonId).passed).toBe(
          false
        );
        const wrongReason = mythTask.reasons.find((x) => x.id !== mythTask.correctReasonId)!;
        expect(evaluateL01Stage5Myth(mythTask, 'wrong', wrongReason.id).passed).toBe(false);
        expect(evaluateL01Stage5Myth(mythTask, 'wrong', mythTask.correctReasonId).passed).toBe(
          true
        );
      } else {
        const ded = r.classicTask;
        expect(evaluateL01Stage5Deduction(ded, null).passed).toBe(false);
        const wrongCard = ded.cards.find((c) => c.id !== ded.correctCardId)!;
        expect(evaluateL01Stage5Deduction(ded, wrongCard.id).passed).toBe(false);
        expect(evaluateL01Stage5Deduction(ded, ded.correctCardId).passed).toBe(true);
      }

      expect(evaluateL01Stage5Decision(r.decisionTask, null).passed).toBe(false);
      const wrongDec = r.decisionTask.options.find(
        (o) => o.id !== r.decisionTask.correctOptionId
      )!;
      expect(evaluateL01Stage5Decision(r.decisionTask, wrongDec.id).passed).toBe(false);
      expect(evaluateL01Stage5Decision(r.decisionTask, r.decisionTask.correctOptionId).passed).toBe(
        true
      );
    }

    expect(Array.from(seenKinds).sort()).toEqual(['causal_domino', 'contradiction_court']);
    expect(Array.from(seenClassic).sort()).toEqual(['paddy_deduction', 'paddy_myth']);
    expect(seenDec.size).toBe(MANDARIN_4B_L01_POOL_AUDIT.stage5DecisionCount);
    expect(store.keys().every((k) => k.startsWith('g4s2_'))).toBe(true);
  });

  it('矛盾法庭與因果骨牌合規掃描：標籤完全中性防破梗，且零紅叉、零斜線數字', () => {
    for (const tpl of MANDARIN_4B_L01_STAGE5_COURT_TEMPLATES_FOR_AUDIT) {
      for (const clue of tpl.rawClues) {
        expect(clue.speaker, `speaker "${clue.speaker}" 必須中性`).not.toMatch(SPOILER_REGEX);
        expect(clue.badgeText, `badgeText "${clue.badgeText}" 必須中性`).not.toMatch(SPOILER_REGEX);
        expect(clue.speaker).not.toMatch(FORBIDDEN_RED_CROSS);
        expect(clue.badgeText).not.toMatch(FORBIDDEN_RED_CROSS);
        expect(clue.text).not.toMatch(FORBIDDEN_SLASH_FRACTION);
      }
      expect(tpl.caseTitle).not.toMatch(FORBIDDEN_RED_CROSS);
      expect(tpl.resolutionSummary).not.toMatch(FORBIDDEN_SLASH_FRACTION);
    }

    for (const tpl of MANDARIN_4B_L01_STAGE5_DOMINO_TEMPLATES_FOR_AUDIT) {
      expect(tpl.chainTitle).not.toMatch(FORBIDDEN_RED_CROSS);
      for (const step of tpl.orderedSteps) {
        expect(step.text).not.toMatch(FORBIDDEN_RED_CROSS);
        expect(step.text).not.toMatch(FORBIDDEN_SLASH_FRACTION);
      }
    }
  });
});
