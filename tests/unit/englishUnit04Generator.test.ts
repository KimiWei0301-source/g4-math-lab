import { describe, expect, it } from 'vitest';
import {
  generateEng4Stage1Round,
  generateEng4Stage2Round,
  generateEng4Stage3Round,
  generateEng4Stage4Round,
  generateEng4Stage5Round,
} from '../../src/units/english-4a-unit04/utils/englishUnit04Generator';
import {
  CLASSROOM_SPOT_IDS,
  classifyPhonicsO,
  evaluateDeployment,
  findValidDeployments,
  verifyUniqueSpotElimination,
} from '../../src/utils/englishUnit04Engine';

function createSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

describe('englishUnit04Generator 100 輪受控隨機壓力測試', () => {
  it('關卡 1：連續 100 輪皆為 2 題不重複 magic_o（各 1 短 1 長）＋ 1 題 4 字平衡分類', () => {
    const rng = createSeededRng(401);
    let prev: string | undefined;
    for (let i = 0; i < 100; i++) {
      const round = generateEng4Stage1Round(rng, prev);
      expect(round.tasks).toHaveLength(3);
      const t0 = round.tasks[0];
      const t1 = round.tasks[1];
      const t2 = round.tasks[2];
      expect(t0.kind).toBe('magic_o');
      expect(t1.kind).toBe('magic_o');
      expect(t2.kind).toBe('phonics_sort');
      if (t0.kind === 'magic_o' && t1.kind === 'magic_o') {
        expect(t0.pair.id).not.toBe(t1.pair.id);
        expect(new Set([t0.targetKind, t1.targetKind])).toEqual(new Set(['short_o', 'long_oe']));
      }
      if (t2.kind === 'phonics_sort') {
        expect(t2.words).toHaveLength(4);
        const shorts = t2.words.filter((w) => classifyPhonicsO(w.word) === 'short_o');
        const longs = t2.words.filter((w) => classifyPhonicsO(w.word) === 'long_oe');
        expect(shorts).toHaveLength(2);
        expect(longs).toHaveLength(2);
      }
      expect(round.signature).not.toBe(prev);
      prev = round.signature;
    }
  });

  it('關卡 2：連續 100 輪每輪皆雙射涵蓋 box/chair/desk 與 in/on/under 各 1 次，且無不自然格位', () => {
    const rng = createSeededRng(402);
    let prev: string | undefined;
    for (let i = 0; i < 100; i++) {
      const round = generateEng4Stage2Round(rng, prev);
      expect(round.tasks).toHaveLength(3);
      expect(new Set(round.tasks.map((t) => t.furniture.id))).toEqual(
        new Set(['box', 'chair', 'desk'])
      );
      expect(new Set(round.tasks.map((t) => t.expectedPrep))).toEqual(
        new Set(['in', 'on', 'under'])
      );
      for (const t of round.tasks) {
        expect(t.partChoices).toHaveLength(4);
        expect(t.expectedPrep === 'in' && t.furniture.id !== 'box').toBe(false);
        for (const mp of t.furniture.missingParts) {
          expect(t.partChoices).toContain(mp);
        }
      }
      expect(round.signature).not.toBe(prev);
      prev = round.signature;
    }
  });

  it("關卡 3：連續 100 輪涵蓋 build_question / build_answer / hotspot_hunt 且嚴守單數 Where's 句型", () => {
    const rng = createSeededRng(403);
    let prev: string | undefined;
    for (let i = 0; i < 100; i++) {
      const round = generateEng4Stage3Round(rng, prev);
      expect(round.tasks.map((t) => t.mode)).toEqual([
        'build_question',
        'build_answer',
        'hotspot_hunt',
      ]);
      const [q, a, h] = round.tasks;
      if (q.mode === 'build_question') {
        expect(q.expectedSentence.startsWith("Where's the ")).toBe(true);
        expect(q.expectedSentence.includes('Where are')).toBe(false);
        expect(q.tokenBank.some((t) => t.text === "What's")).toBe(true);
      }
      if (a.mode === 'build_answer') {
        expect(a.expectedSentence.startsWith("It's ")).toBe(true);
        expect(a.tokenBank).toHaveLength(7);
      }
      if (h.mode === 'hotspot_hunt') {
        expect(h.questionEn.startsWith("Where's the ")).toBe(true);
        expect(h.answerEn.startsWith("It's ")).toBe(true);
      }
      expect(round.signature).not.toBe(prev);
      prev = round.signature;
    }
  });

  it('關卡 4：連續 100 輪防災順序題不預先排好正解、掩蔽題唯一正確指令、巡檢題恰 2 張安全卡', () => {
    const rng = createSeededRng(404);
    for (let i = 0; i < 100; i++) {
      const round = generateEng4Stage4Round(rng);
      expect(round.tasks.map((t) => t.mode)).toEqual([
        'drill_order',
        'shelter_hotspot',
        'kit_aisle_check',
      ]);
      const [d, s, k] = round.tasks;
      if (d.mode === 'drill_order') {
        const order = d.cards.map((c) => c.id).join(',');
        expect(order).not.toBe('drop,cover,hold_on');
      }
      if (s.mode === 'shelter_hotspot') {
        expect(s.expectedZone).toBe('under_desk');
        expect(s.commands.filter((c) => c.isCorrect)).toHaveLength(1);
      }
      if (k.mode === 'kit_aisle_check') {
        expect(k.cards).toHaveLength(4);
        expect(k.safeIds).toHaveLength(2);
        expect(k.cards.filter((c) => c.isSafe)).toHaveLength(2);
      }
    }
  });

  it('關卡 5：連續 100 輪覆蓋全部 4 種抓錯題型、排除法唯一解、物資部署必具 >= 2 組正解且拒絕違規擺法', () => {
    const rng = createSeededRng(405);
    const seenMyths = new Set<string>();
    const seenDeployIds = new Set<string>();

    for (let i = 0; i < 100; i++) {
      const round = generateEng4Stage5Round(rng);
      seenMyths.add(round.myth.visualType);
      expect(round.myth.reasons).toHaveLength(3);
      expect(round.myth.reasons.filter((r) => r.isCorrect)).toHaveLength(1);

      const elimCheck = verifyUniqueSpotElimination(
        round.elimination.cards,
        round.elimination.clues
      );
      expect(elimCheck.valid).toBe(true);
      expect(elimCheck.matchedIds).toEqual([round.elimination.correctSpotId]);

      const dep = round.deployment;
      seenDeployIds.add(dep.id);
      const allSols = findValidDeployments(CLASSROOM_SPOT_IDS, dep.rules, dep.requiredItems);
      expect(allSols.length).toBeGreaterThanOrEqual(2);
      expect(dep.solutionCount).toBe(allSols.length);
      expect(evaluateDeployment(dep.sampleSolution, dep.rules, dep.requiredItems).valid).toBe(true);

      // 驗證違規擺法會被明確攔截（把任一物品放進 forbid_spot）
      const forbid = dep.rules.find((r) => r.kind === 'forbid_spot');
      if (forbid && forbid.kind === 'forbid_spot') {
        const badPlacement = { ...dep.sampleSolution, water: forbid.spot };
        const res = evaluateDeployment(badPlacement, dep.rules, dep.requiredItems);
        expect(res.valid).toBe(false);
      }
    }

    expect(seenMyths).toEqual(
      new Set(['under_as_on', 'in_as_under', 'phonics_oe', 'window_shelter'])
    );
    expect(seenDeployIds.size).toBeGreaterThanOrEqual(4);
  });
});
