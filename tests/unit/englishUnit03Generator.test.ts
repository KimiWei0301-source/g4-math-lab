import { describe, expect, it } from 'vitest';
import {
  articleForStationery,
  classifyPhonicsWord,
  demonstrativeForDistance,
  evaluateQuestionTokens,
  evaluateReturnMission,
  evaluateStationeryBuild,
  verifyUniqueElimination,
} from '../../src/utils/englishUnit03Engine';
import {
  generateEng3Stage1Round,
  generateEng3Stage2Round,
  generateEng3Stage3Round,
  generateEng3Stage4Round,
  generateEng3Stage5Round,
} from '../../src/units/english-4a-unit03/utils/englishUnit03Generator';

function createSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

describe('englishUnit03Generator（全 5 關受控隨機出題引擎 100 輪壓力測試）', () => {
  it('關卡 1【魔法靜音 e 拼讀工坊】：100 輪皆含 2 題相異配對變身（1 短 1 長）＋ 1 題 4 字精準分類', () => {
    const rng = createSeededRng(3031);
    let prevSig: string | undefined;
    const pairsSeen = new Set<string>();

    for (let i = 0; i < 100; i++) {
      const round = generateEng3Stage1Round(rng, prevSig);
      prevSig = round.signature;
      expect(round.tasks).toHaveLength(3);

      const [t1, t2, t3] = round.tasks;
      expect(t1.kind).toBe('magic_e');
      expect(t2.kind).toBe('magic_e');
      expect(t3.kind).toBe('phonics_sort');

      if (t1.kind === 'magic_e' && t2.kind === 'magic_e') {
        expect(t1.pair.id).not.toBe(t2.pair.id);
        expect(new Set([t1.targetKind, t2.targetKind])).toEqual(new Set(['short_i', 'long_ie']));
        expect(classifyPhonicsWord(t1.targetWord)).toBe(t1.targetKind);
        expect(classifyPhonicsWord(t2.targetWord)).toBe(t2.targetKind);
        expect(t1.pair.magicWord).toBe(`${t1.pair.baseWord}e`);
        pairsSeen.add(t1.pair.id);
        pairsSeen.add(t2.pair.id);
      }

      if (t3.kind === 'phonics_sort') {
        expect(t3.words).toHaveLength(4);
        expect(new Set(t3.words.map((w) => w.word)).size).toBe(4);
        expect(t3.words.filter((w) => w.kind === 'short_i')).toHaveLength(2);
        expect(t3.words.filter((w) => w.kind === 'long_ie')).toHaveLength(2);
        for (const w of t3.words) {
          expect(classifyPhonicsWord(w.word)).toBe(w.kind);
        }
      }
    }

    expect(pairsSeen.size).toBe(6);
  });

  it('關卡 2【失物招領分類台】：100 輪每輪 3 題不重複、必含 an eraser，且拼讀積木唯一還原', () => {
    const rng = createSeededRng(3032);
    let prevSig: string | undefined;
    const itemsSeen = new Set<string>();

    for (let i = 0; i < 100; i++) {
      const round = generateEng3Stage2Round(rng, prevSig);
      prevSig = round.signature;
      expect(round.tasks).toHaveLength(3);
      const ids = round.tasks.map((t) => t.spec.id);
      expect(new Set(ids).size).toBe(3);
      expect(ids).toContain('eraser');

      for (const t of round.tasks) {
        itemsSeen.add(t.spec.id);
        expect(t.expectedArticle).toBe(articleForStationery(t.spec.id));
        expect(new Set(t.partChoices).size).toBe(4);
        const evalRes = evaluateStationeryBuild(t.spec, t.expectedArticle, t.spec.missingParts);
        expect(evalRes).toEqual({
          valid: true,
          fullPhrase: `${t.expectedArticle} ${t.spec.word}`,
        });
      }
    }

    expect(itemsSeen).toEqual(new Set(['book', 'eraser', 'marker', 'pen', 'pencil', 'ruler']));
  });

  it('關卡 3【近 this 遠 that 距離雷達】：100 輪皆含 near 與 far，詞塊 6 選 5 必含雙指示詞且映射無誤', () => {
    const rng = createSeededRng(3033);
    let prevSig: string | undefined;

    for (let i = 0; i < 100; i++) {
      const round = generateEng3Stage3Round(rng, prevSig);
      prevSig = round.signature;
      expect(round.tasks).toHaveLength(3);

      const distSet = new Set(round.tasks.map((t) => t.distance));
      expect(distSet).toEqual(new Set(['near', 'far']));

      for (const t of round.tasks) {
        expect(t.expectedDemonstrative).toBe(demonstrativeForDistance(t.distance));
        const bankTexts = t.tokenBank.map((x) => x.text);
        expect(bankTexts).toHaveLength(6);
        expect(bankTexts).toContain('this');
        expect(bankTexts).toContain('that');
        expect(evaluateQuestionTokens(t.expectedTokens, t.distance, t.item)).toEqual({
          valid: true,
          sentence: t.expectedSentence,
        });
      }
    }
  });

  it('關卡 4【誠實偵探對話台】：100 輪皆含肯定與否定題、每題必混入 Yes, it\'s. 不可縮寫陷阱且僅 1 正解', () => {
    const rng = createSeededRng(3034);
    let prevSig: string | undefined;

    for (let i = 0; i < 100; i++) {
      const round = generateEng3Stage4Round(rng, prevSig);
      prevSig = round.signature;
      expect(round.tasks).toHaveLength(3);
      expect(new Set(round.tasks.map((t) => t.expectedAnswer))).toEqual(new Set(['yes', 'no']));

      for (const t of round.tasks) {
        expect(t.options).toHaveLength(4);
        const correct = t.options.filter((o) => o.isCorrect);
        expect(correct).toHaveLength(1);
        expect(correct[0].id).toBe(t.correctOptionId);

        const traps = t.options.filter((o) => o.isContractionTrap);
        expect(traps).toHaveLength(1);
        expect(traps[0].text).toBe("Yes, it's.");
        expect(traps[0].isCorrect).toBe(false);

        if (t.expectedAnswer === 'yes') {
          expect(t.foundColorId).toBe(t.ownColorId);
          expect(correct[0].text).toBe('Yes, it is.');
        } else {
          expect(t.foundColorId).not.toBe(t.ownColorId);
          expect(correct[0].text).toBe("No, it's not.");
        }
      }
    }
  });

  it('關卡 5【英語偵探總監邏輯挑戰室】：100 輪涵蓋全部 4 類抓錯、排除法嚴格唯一解、歸還總監失主唯一且距離自洽', () => {
    const rng = createSeededRng(3035);
    let prevSig: string | undefined;
    const mythTypes = new Set<string>();
    const retDistances = new Set<string>();

    for (let i = 0; i < 100; i++) {
      const round = generateEng3Stage5Round(rng, prevSig);
      prevSig = round.signature;

      // (a) 抓錯法庭
      const m = round.myth;
      mythTypes.add(m.visualType);
      expect(m.expectedVerdict).toBe('wrong');
      expect(m.reasons).toHaveLength(3);
      expect(m.reasons.filter((r) => r.isCorrect)).toHaveLength(1);

      // (b) 英文短句排除法：嚴格唯一解
      const elim = round.elimination;
      expect(elim.cards).toHaveLength(4);
      expect(elim.clues.length).toBeGreaterThanOrEqual(2);
      const uniqueCheck = verifyUniqueElimination(elim.cards, elim.clues);
      expect(uniqueCheck.valid).toBe(true);
      expect(uniqueCheck.matchedIds).toEqual([elim.correctCardId]);

      // (c) 誠實歸還任務總監
      const ret = round.returnMission;
      retDistances.add(ret.distance);
      expect(ret.students).toHaveLength(3);
      const owners = ret.students.filter((s) => s.isTrueOwner);
      expect(owners).toHaveLength(1);
      expect(owners[0].id).toBe(ret.correctOwnerId);
      expect(
        evaluateReturnMission(
          ret.correctOwnerId,
          ret.expectedTokens,
          ret.correctOwnerId,
          ret.distance,
          ret.item
        )
      ).toEqual({ valid: true, sentence: ret.expectedSentence });
    }

    expect(mythTypes).toEqual(new Set(['far_this', 'contraction', 'article_eraser', 'phonics_ie']));
    expect(retDistances).toEqual(new Set(['near', 'far']));
  });
});
