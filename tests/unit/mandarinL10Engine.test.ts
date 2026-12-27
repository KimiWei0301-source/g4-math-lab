import { describe, expect, it } from 'vitest';
import {
  buildCondensedPreview,
  evaluateL10Stage1Answer,
  evaluateL10Stage2Answer,
  evaluateL10Stage3Click,
  evaluateL10Stage3Summary,
  evaluateL10Stage4Answer,
  evaluateL10Stage5Decision,
  evaluateL10Stage5Deduction,
  evaluateL10Stage5Myth,
  generateL10CausalDominoQuestion,
  generateL10ContradictionCourtQuestion,
  generateL10Stage1Round,
  generateL10Stage2Round,
  generateL10Stage3Round,
  generateL10Stage4Round,
  generateMandarinL10Stage5Round,
  OCEAN_ACTIVITY_RULES,
  shuffleL10OptionsAntiOrigin,
  XI_IDIOM_GUIDE,
  type MandarinL10RngFn,
} from '../../src/units/mandarin-4a-l10/mandarinL10Engine';

function createSeededRng(seed: number): MandarinL10RngFn {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

const ASCII_SLASH_NUM_RE = /\d+\s*\/\s*\d+/;
const RED_CROSS_RE = /[❌✖✗]/;
const SPOILER_LABEL_RE = /(糊塗|失實|胡說|瞎猜|錯誤報導)/;

function collectStrings(value: unknown, acc: string[] = []): string[] {
  if (typeof value === 'string') {
    acc.push(value);
  } else if (Array.isArray(value)) {
    for (const item of value) collectStrings(item, acc);
  } else if (value && typeof value === 'object') {
    for (const v of Object.values(value)) collectStrings(v, acc);
  }
  return acc;
}

describe('mandarinL10Engine 純邏輯引擎（翰林四上 L10《海中的熱帶雨林》100 輪壓力測試與語境合規）', () => {
  it('防原序洗牌連續 100 輪、極端常數 RNG 與 NaN RNG 皆絕不等於原序且保留全部元素', () => {
    const items = [
      { id: 'a', val: 1 },
      { id: 'b', val: 2 },
      { id: 'c', val: 3 },
    ];
    const orig = items.map((x) => x.id);

    expect(shuffleL10OptionsAntiOrigin(items, () => 0.999999).map((x) => x.id)).toEqual([
      'b',
      'c',
      'a',
    ]);
    expect(shuffleL10OptionsAntiOrigin(items, () => 0).map((x) => x.id)).not.toEqual(orig);
    expect(shuffleL10OptionsAntiOrigin(items, () => Number.NaN).map((x) => x.id)).not.toEqual(orig);

    const rng = createSeededRng(20261214);
    for (let i = 0; i < 100; i++) {
      const shuffled = shuffleL10OptionsAntiOrigin(items, rng);
      expect(shuffled.map((x) => x.id)).not.toEqual(orig);
      expect(new Set(shuffled.map((x) => x.id)).size).toBe(3);
    }
  });

  it('第 1 關 100 輪壓力測試：每輪必含 1 部件＋2 形近字＋1 多音字，答錯給線索不洩答', () => {
    const rng = createSeededRng(10101);
    const seenSigs = new Set<string>();

    for (let i = 0; i < 100; i++) {
      const round = generateL10Stage1Round(rng);
      seenSigs.add(round.signature);
      expect(round.questions).toHaveLength(4);
      expect(round.questions.filter((q) => q.category === 'radical')).toHaveLength(1);
      expect(round.questions.filter((q) => q.category === 'confusable')).toHaveLength(2);
      expect(round.questions.filter((q) => q.category === 'polyphone')).toHaveLength(1);

      for (const q of round.questions) {
        expect(q.options).toHaveLength(3);
        const correct = q.options.filter((o) => o.isCorrect);
        expect(correct).toHaveLength(1);

        expect(evaluateL10Stage1Answer(q, null)).toMatchObject({
          passed: false,
          reasonKey: 'empty',
        });

        for (const wrong of q.options.filter((o) => !o.isCorrect)) {
          const ev = evaluateL10Stage1Answer(q, wrong.id);
          expect(ev.passed).toBe(false);
          expect(ev.reasonKey).toBe('wrong_option');
          expect(ev.feedback.length).toBeGreaterThan(8);
          expect(ev.feedback).not.toContain(`正確答案是${correct[0].label}`);
        }

        expect(evaluateL10Stage1Answer(q, correct[0].id)).toMatchObject({
          passed: true,
          reasonKey: 'solved',
        });
      }
    }
    expect(seenSigs.size).toBeGreaterThan(15);
  });

  it('第 2 關 100 輪壓力測試：必含「息」字成語對比、2 題海洋詞彙與 1 題抓誤用句，且答錯不洩答', () => {
    expect(XI_IDIOM_GUIDE).toHaveLength(2);
    const rng = createSeededRng(20202);
    const seenSigs = new Set<string>();

    for (let i = 0; i < 100; i++) {
      const round = generateL10Stage2Round(rng);
      seenSigs.add(round.signature);
      expect(round.questions).toHaveLength(4);
      expect(round.questions.filter((q) => q.kind === 'xi_contrast')).toHaveLength(1);
      expect(round.questions.filter((q) => q.kind === 'vocab_context')).toHaveLength(2);
      expect(round.questions.filter((q) => q.kind === 'spot_misuse')).toHaveLength(1);

      for (const q of round.questions) {
        const correct = q.options.filter((o) => o.isCorrect);
        expect(correct).toHaveLength(1);
        expect(evaluateL10Stage2Answer(q, null)).toMatchObject({
          passed: false,
          reasonKey: 'empty',
        });
        for (const wrong of q.options.filter((o) => !o.isCorrect)) {
          const ev = evaluateL10Stage2Answer(q, wrong.id);
          expect(ev.passed).toBe(false);
          expect(ev.reasonKey).toBe('wrong_option');
          expect(ev.feedback.length).toBeGreaterThan(8);
        }
        expect(evaluateL10Stage2Answer(q, correct[0].id)).toMatchObject({
          passed: true,
          reasonKey: 'solved',
        });
      }
    }
    expect(seenSigs.size).toBeGreaterThan(15);
  });

  it('第 3 關 100 輪壓力測試：長句縮寫剪刀手精準偵測誤剪主幹、漏剪原因舉例與精選縮寫句', () => {
    const rng = createSeededRng(30303);

    for (let i = 0; i < 100; i++) {
      const round = generateL10Stage3Round(rng);
      expect(round.clickTasks).toHaveLength(2);
      expect(round.summaryTasks).toHaveLength(2);
      expect(round.clickTasks[0].id).not.toBe(round.clickTasks[1].id);
      expect(round.summaryTasks[0].id).not.toBe(round.summaryTasks[1].id);

      for (const clickTask of round.clickTasks) {
        const trimIds = clickTask.segments.filter((s) => s.role !== 'core').map((s) => s.id);
        const coreIds = clickTask.segments.filter((s) => s.role === 'core').map((s) => s.id);
        expect(trimIds.length).toBeGreaterThanOrEqual(2);
        expect(coreIds.length).toBeGreaterThanOrEqual(2);

        // 未剪 -> empty
        expect(evaluateL10Stage3Click(clickTask, [])).toMatchObject({
          passed: false,
          reasonKey: 'empty',
        });

        // 誤剪核心 -> clipped_core 且標記對應片段
        const coreWrong = evaluateL10Stage3Click(clickTask, [coreIds[0]]);
        expect(coreWrong.passed).toBe(false);
        expect(coreWrong.reasonKey).toBe('clipped_core');
        expect(coreWrong.flaggedSegmentId).toBe(coreIds[0]);

        // 漏剪 1 個原因或舉例 -> missed_trim
        const missed = evaluateL10Stage3Click(clickTask, [trimIds[0]]);
        expect(missed.passed).toBe(false);
        expect(missed.reasonKey).toBe('missed_trim');

        // 精準剪除原因與舉例 -> solved 且即時預覽等於目標縮寫句
        expect(buildCondensedPreview(clickTask, trimIds)).toBe(clickTask.targetCondensed);
        expect(evaluateL10Stage3Click(clickTask, trimIds)).toMatchObject({
          passed: true,
          reasonKey: 'solved',
        });
      }

      for (const sumTask of round.summaryTasks) {
        const correct = sumTask.options.filter((o) => o.isCorrect);
        expect(correct).toHaveLength(1);
        expect(evaluateL10Stage3Summary(sumTask, null)).toMatchObject({
          passed: false,
          reasonKey: 'empty',
        });
        for (const wrong of sumTask.options.filter((o) => !o.isCorrect)) {
          expect(evaluateL10Stage3Summary(sumTask, wrong.id)).toMatchObject({
            passed: false,
            reasonKey: 'wrong_option',
          });
        }
        expect(evaluateL10Stage3Summary(sumTask, correct[0].id)).toMatchObject({
          passed: true,
          reasonKey: 'solved',
        });
      }
    }
  });

  it('第 4 關 100 輪壓力測試：涵蓋珊瑚科學觀念與四條海洋活動規範，答錯皆給針對性線索', () => {
    expect(OCEAN_ACTIVITY_RULES).toHaveLength(4);
    const rng = createSeededRng(40404);

    for (let i = 0; i < 100; i++) {
      const round = generateL10Stage4Round(rng);
      expect(round.scienceTasks[0].id).not.toBe(round.scienceTasks[1].id);
      expect(round.ruleTasks[0].id).not.toBe(round.ruleTasks[1].id);

      for (const q of [...round.scienceTasks, ...round.ruleTasks]) {
        const correct = q.options.filter((o) => o.isCorrect);
        expect(correct).toHaveLength(1);
        expect(evaluateL10Stage4Answer(q, null)).toMatchObject({
          passed: false,
          reasonKey: 'empty',
        });
        for (const wrong of q.options.filter((o) => !o.isCorrect)) {
          const ev = evaluateL10Stage4Answer(q, wrong.id);
          expect(ev.passed).toBe(false);
          expect(ev.reasonKey).toBe('wrong_option');
          expect(ev.feedback.length).toBeGreaterThan(8);
        }
        expect(evaluateL10Stage4Answer(q, correct[0].id)).toMatchObject({
          passed: true,
          reasonKey: 'solved',
        });
      }
    }
  });

  it('第 5 關 100 輪壓力測試：因果骨牌↔矛盾法庭輪替、雙見證唯一衝突且證詞標籤完全中性不破梗', () => {
    const rng = createSeededRng(50505);
    const seenDomino = new Set<string>();
    const seenCourt = new Set<string>();
    const seenClassic = new Set<string>();

    for (let i = 0; i < 40; i++) {
      const dom = generateL10CausalDominoQuestion(rng);
      seenDomino.add(dom.id);
      expect(dom.correctOrder).toHaveLength(4);
      expect(dom.shuffledSteps).toHaveLength(4);
      expect(dom.shuffledSteps.map((c) => c.id)).not.toEqual(dom.correctOrder);

      const court = generateL10ContradictionCourtQuestion(rng);
      seenCourt.add(court.id);
      expect(court.witnessVerified).toBe(true);
      expect(court.clues).toHaveLength(4);
      // 嚴格驗證矛盾法庭證詞卡來源與標籤皆為中性描述，絕不破梗
      for (const clue of court.clues) {
        expect(clue.speaker).not.toMatch(SPOILER_LABEL_RE);
        expect(clue.badgeText ?? '').not.toMatch(SPOILER_LABEL_RE);
      }
    }
    expect(seenDomino.size).toBeGreaterThanOrEqual(4);
    expect(seenCourt.size).toBeGreaterThanOrEqual(4);

    let lastKind: 'causal_domino' | 'contradiction_court' | undefined;
    for (let i = 0; i < 100; i++) {
      const round = generateMandarinL10Stage5Round(rng, { lastNewKind: lastKind });
      if (lastKind) {
        expect(round.newKind).not.toBe(lastKind);
      }
      lastKind = round.newKind;
      seenClassic.add(round.classicTask.kind);

      if (round.classicTask.kind === 'ocean_myth') {
        const okReason = round.classicTask.reasons.find((r) => r.isCorrect)!;
        expect(evaluateL10Stage5Myth(round.classicTask, null, null).passed).toBe(false);
        expect(evaluateL10Stage5Myth(round.classicTask, 'correct', okReason.id).passed).toBe(false);
        expect(evaluateL10Stage5Myth(round.classicTask, 'wrong', okReason.id).passed).toBe(true);
      } else {
        const dedTask = round.classicTask;
        expect(evaluateL10Stage5Deduction(dedTask, null).passed).toBe(false);
        const wrongCard = dedTask.cards.find((c) => c.id !== dedTask.correctCardId)!;
        expect(evaluateL10Stage5Deduction(dedTask, wrongCard.id).passed).toBe(false);
        expect(evaluateL10Stage5Deduction(dedTask, dedTask.correctCardId).passed).toBe(true);
      }

      const okDec = round.decisionTask.options.find((o) => o.isCorrect)!;
      const badDec = round.decisionTask.options.find((o) => !o.isCorrect)!;
      expect(evaluateL10Stage5Decision(round.decisionTask, null).passed).toBe(false);
      expect(evaluateL10Stage5Decision(round.decisionTask, badDec.id).passed).toBe(false);
      expect(evaluateL10Stage5Decision(round.decisionTask, okDec.id).passed).toBe(true);
    }
    expect(seenClassic.size).toBe(2);
  });

  it('全 L10 題庫文案零紅叉符號、零斜線數字寫法', () => {
    const rng = createSeededRng(10999);
    const allSamples = [
      ...Array.from({ length: 15 }, () => generateL10Stage1Round(rng)),
      ...Array.from({ length: 15 }, () => generateL10Stage2Round(rng)),
      ...Array.from({ length: 15 }, () => generateL10Stage3Round(rng)),
      ...Array.from({ length: 15 }, () => generateL10Stage4Round(rng)),
      ...Array.from({ length: 15 }, () => generateMandarinL10Stage5Round(rng)),
      XI_IDIOM_GUIDE,
      OCEAN_ACTIVITY_RULES,
    ];
    for (const text of collectStrings(allSamples)) {
      expect(text, `不得含紅叉：${text}`).not.toMatch(RED_CROSS_RE);
      expect(text, `不得含斜線數字：${text}`).not.toMatch(ASCII_SLASH_NUM_RE);
    }
  });
});
