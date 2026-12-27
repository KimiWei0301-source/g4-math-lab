import { describe, expect, it } from 'vitest';
import {
  buildShuffledCausalDominoQuestion,
  composeCausalStage5DynamicRound,
  createEmptyDominoSlots,
  evaluateCausalDominoOrder,
  placeCausalDominoStep,
  removeCausalDominoSlot,
  shuffleNotMatchingOrder,
  validateCausalDominoQuestion,
  validateContradictionCourtQuestion,
  type CausalThinkingGameKind,
  type ThinkingRngFn,
} from '../../src/components/thinking';
import { generateScienceUnit03Stage5DynamicRound } from '../../src/units/science-4a-unit03/utils/scienceUnit03Generator';
import {
  generateSci3CausalDomino,
  generateSci3ContradictionCourt,
} from '../../src/units/science-4a-unit03/utils/scienceUnit03ThinkingGenerators';
import { generateScienceUnit04Stage5DynamicRound } from '../../src/units/science-4a-unit04/utils/scienceUnit04Generator';
import {
  generateSci4CausalDomino,
  generateSci4ContradictionCourt,
} from '../../src/units/science-4a-unit04/utils/scienceUnit04ThinkingGenerators';
import { generateSocialUnit03Stage5DynamicRound } from '../../src/units/social-4a-unit03/utils/socialUnit03Generator';
import {
  generateSoc3CausalDomino,
  generateSoc3ContradictionCourt,
} from '../../src/units/social-4a-unit03/utils/socialUnit03ThinkingGenerators';
import { generateSocialUnit04Stage5DynamicRound } from '../../src/units/social-4a-unit04/utils/socialUnit04Generator';
import {
  generateSoc4CausalDomino,
  generateSoc4ContradictionCourt,
} from '../../src/units/social-4a-unit04/utils/socialUnit04ThinkingGenerators';

function createSeededRng(seed: number): ThinkingRngFn {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

const ASCII_SLASH_NUM_RE = /\d+\s*\/\s*\d+/;
const RED_CROSS_RE = /[❌✖✗]/;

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

describe('因果骨牌排序引擎純邏輯測試（thinkingGamesEngine）', () => {
  it('shuffleNotMatchingOrder 保證永不等於原序，含極端常數 RNG 回退 [1,3,0,2]', () => {
    const items = ['s1', 's2', 's3', 's4'] as const;

    // 病態 RNG：永遠回傳 0.999999（會讓 Fisher-Yates 維持原序，觸發確定性 [1,3,0,2] 回退）
    const alwaysNearOne = shuffleNotMatchingOrder(items, (x) => x, () => 0.999999);
    expect(alwaysNearOne).not.toEqual([...items]);
    expect(alwaysNearOne).toEqual(['s2', 's4', 's1', 's3']);

    const alwaysZero = shuffleNotMatchingOrder(items, (x) => x, () => 0);
    expect(alwaysZero).not.toEqual([...items]);
    expect([...alwaysZero].sort()).toEqual([...items].sort());

    // 200 次隨機洗牌皆不得等於原序
    const rng = createSeededRng(20261208);
    for (let i = 0; i < 200; i++) {
      const shuffled = shuffleNotMatchingOrder(items, (x) => x, rng);
      expect(shuffled).not.toEqual([...items]);
      expect(new Set(shuffled).size).toBe(4);
    }
  });

  it('placeCausalDominoStep / removeCausalDominoSlot 維持固定槽位不左移，並防止重複放入', () => {
    let slots = createEmptyDominoSlots();
    expect(slots).toEqual([null, null, null, null]);

    slots = placeCausalDominoStep(slots, 's1');
    slots = placeCausalDominoStep(slots, 's2');
    slots = placeCausalDominoStep(slots, 's3');
    expect(slots).toEqual(['s1', 's2', 's3', null]);

    // 重複放入同一張卡應無效
    expect(placeCausalDominoStep(slots, 's2')).toEqual(['s1', 's2', 's3', null]);

    // 退回第 2 格（index 1），第 3 格的 s3 必須留在原地不左移
    slots = removeCausalDominoSlot(slots, 1);
    expect(slots).toEqual(['s1', null, 's3', null]);

    // 放入 s4 時應自動補進最前面的第 1 個空位（index 1）
    slots = placeCausalDominoStep(slots, 's4');
    expect(slots).toEqual(['s1', 's4', 's3', null]);

    // 再放入 s2 排滿，之後再放無效
    slots = placeCausalDominoStep(slots, 's2');
    expect(slots).toEqual(['s1', 's4', 's3', 's2']);
    expect(placeCausalDominoStep(slots, 's9')).toEqual(['s1', 's4', 's3', 's2']);

    // 越界或空槽位退回安全不變
    expect(removeCausalDominoSlot(slots, -1)).toEqual(['s1', 's4', 's3', 's2']);
    expect(removeCausalDominoSlot(slots, 4)).toEqual(['s1', 's4', 's3', 's2']);
  });

  it('evaluateCausalDominoOrder 正確回傳 incomplete / wrong_order（含最早錯位與提示）/ solved', () => {
    const q = buildShuffledCausalDominoQuestion({
      id: 'demo-cd',
      signature: 'demo-cd-sig',
      templateId: 'demo',
      chainBadge: '示範骨牌',
      chainTitle: '示範四步因果鏈',
      orderedSteps: [
        { id: 'a', text: '第一步原因' },
        { id: 'b', text: '第二步傳遞' },
        { id: 'c', text: '第三步變化' },
        { id: 'd', text: '第四步結果' },
      ],
      slotHints: ['提示 1', '提示 2', '提示 3', '提示 4'],
      summaryText: '因為第一步，最後造成第四步結果。',
      rng: createSeededRng(42),
    });

    const validation = validateCausalDominoQuestion(q);
    expect(validation.valid).toBe(true);
    expect(q.shuffledSteps.map((s) => s.code)).toEqual(['A', 'B', 'C', 'D']);

    // 未排滿
    const incomplete = evaluateCausalDominoOrder(q, ['a', null, 'c', null]);
    expect(incomplete.passed).toBe(false);
    expect(incomplete.reasonKey).toBe('incomplete');
    expect(incomplete.missingCount).toBe(2);
    expect(incomplete.firstWrongIndex).toBeNull();

    // 順序錯誤：第 1 步對、第 2 步起對調
    const wrong = evaluateCausalDominoOrder(q, ['a', 'c', 'b', 'd']);
    expect(wrong.passed).toBe(false);
    expect(wrong.reasonKey).toBe('wrong_order');
    expect(wrong.firstWrongIndex).toBe(1);
    expect(wrong.wrongIndices).toEqual([1, 2]);
    expect(wrong.correctCount).toBe(2);
    expect(wrong.hintText).toBe('提示 2');

    // 全對
    const solved = evaluateCausalDominoOrder(q, ['a', 'b', 'c', 'd']);
    expect(solved.passed).toBe(true);
    expect(solved.reasonKey).toBe('solved');
    expect(solved.correctCount).toBe(4);
    expect(solved.firstWrongIndex).toBeNull();
  });

  it('composeCausalStage5DynamicRound 相鄰輪次強制切換 contradiction_court ↔ causal_domino', () => {
    const rng = createSeededRng(777);
    let lastKind: CausalThinkingGameKind | undefined;
    for (let i = 0; i < 30; i++) {
      const [newTask, classicTask, stratTask] = composeCausalStage5DynamicRound(
        rng,
        {
          buildContradictionCourt: () => ({ kind: 'contradiction_court' as const }),
          buildCausalDomino: () => ({ kind: 'causal_domino' as const }),
          buildClassicRound: () => ['det', 'rev', 'strat'] as const,
        },
        { lastNewKind: lastKind }
      );
      if (lastKind) {
        expect(newTask.kind).not.toBe(lastKind);
      }
      expect(['det', 'rev']).toContain(classicTask);
      expect(stratTask).toBe('strat');
      lastKind = newTask.kind;
    }
  });
});

const SCI_SOC_UNITS = [
  {
    name: '自然 U3《光和能源》',
    seed: 30301,
    genDomino: generateSci3CausalDomino,
    genCourt: generateSci3ContradictionCourt,
    genDynamic: generateScienceUnit03Stage5DynamicRound,
    expectedDominoTemplates: ['sci3_cd_shadow', 'sci3_cd_mirror', 'sci3_cd_solar'],
    expectedCourtTemplates: 4,
    getFinaleId: (r: ReturnType<typeof generateScienceUnit03Stage5DynamicRound>) => r.powerTask.id,
  },
  {
    name: '自然 U4《電路好好玩》',
    seed: 40401,
    genDomino: generateSci4CausalDomino,
    genCourt: generateSci4ContradictionCourt,
    genDynamic: generateScienceUnit04Stage5DynamicRound,
    expectedDominoTemplates: [
      'sci4_cd_closed_circuit',
      'sci4_cd_series_break',
      'sci4_cd_led_polarity',
    ],
    expectedCourtTemplates: 4,
    getFinaleId: (r: ReturnType<typeof generateScienceUnit04Stage5DynamicRound>) => r.directorTask.id,
  },
  {
    name: '社會 U3《傳統信仰與老街》',
    seed: 50301,
    genDomino: generateSoc3CausalDomino,
    genCourt: generateSoc3ContradictionCourt,
    genDynamic: generateSocialUnit03Stage5DynamicRound,
    expectedDominoTemplates: [
      'soc3_cd_street_rise',
      'soc3_cd_decline_revive',
      'soc3_cd_eco_faith',
    ],
    expectedCourtTemplates: 4,
    getFinaleId: (r: ReturnType<typeof generateSocialUnit03Stage5DynamicRound>) => r.mayorTask.id,
  },
  {
    name: '社會 U4《作息、節慶與節日》',
    seed: 60401,
    genDomino: generateSoc4CausalDomino,
    genCourt: generateSoc4ContradictionCourt,
    genDynamic: generateSocialUnit04Stage5DynamicRound,
    expectedDominoTemplates: [
      'soc4_cd_daily_shift',
      'soc4_cd_flying_fish',
      'soc4_cd_festival_respect',
    ],
    expectedCourtTemplates: 4,
    getFinaleId: (r: ReturnType<typeof generateSocialUnit04Stage5DynamicRound>) => r.curatorTask.id,
  },
] as const;

describe('自然 U3/U4 & 社會 U3/U4 專屬思考題庫 100 輪連續壓力測試', () => {
  for (const unit of SCI_SOC_UNITS) {
    it(`${unit.name}：因果骨牌 100 輪皆通過驗證、涵蓋全 3 鏈、零原序且零斜線／零紅叉`, () => {
      const rng = createSeededRng(unit.seed);
      const seenTemplates = new Set<string>();
      const seenSigs = new Set<string>();

      for (let i = 0; i < 100; i++) {
        const q = unit.genDomino(rng, seenSigs);
        const check = validateCausalDominoQuestion(q);
        expect(check.valid, `${unit.name} 第 ${i + 1} 輪失敗：${check.errors.join('; ')}`).toBe(
          true
        );
        expect(q.shuffledSteps.map((s) => s.id)).not.toEqual([...q.correctOrder]);
        expect(q.shuffledSteps.map((s) => s.code)).toEqual(['A', 'B', 'C', 'D']);

        const allText = collectStrings(q).join(' ');
        expect(allText, `${unit.name} 不可出現斜線數字或日期`).not.toMatch(ASCII_SLASH_NUM_RE);
        expect(allText, `${unit.name} 不可出現紅叉符號`).not.toMatch(RED_CROSS_RE);

        seenTemplates.add(q.templateId);
        seenSigs.add(q.signature);
      }

      for (const tid of unit.expectedDominoTemplates) {
        expect(seenTemplates.has(tid), `${unit.name} 缺少因果骨牌模板 ${tid}`).toBe(true);
      }
      expect(seenTemplates.size).toBeGreaterThanOrEqual(6);
    });

    it(`${unit.name}：矛盾法庭 100 輪皆通過雙見證唯一衝突驗證、涵蓋全模板且零斜線／零紅叉`, () => {
      const rng = createSeededRng(unit.seed + 500);
      const seenTemplates = new Set<string>();
      const seenSigs = new Set<string>();

      for (let i = 0; i < 100; i++) {
        const q = unit.genCourt(rng, seenSigs);
        const check = validateContradictionCourtQuestion(q);
        expect(check.valid, `${unit.name} 第 ${i + 1} 輪失敗：${check.errors.join('; ')}`).toBe(
          true
        );
        expect(q.witnessVerified).toBe(true);
        expect(q.clues.map((c) => c.code)).toEqual(['A', 'B', 'C', 'D']);

        // 確認線索來源與徽章標籤為中性名稱，不可直接破梗寫「錯誤」
        for (const clue of q.clues) {
          expect(clue.speaker ?? '').not.toMatch(/錯誤紙條|寫錯|陷阱/);
          expect(clue.badgeText ?? '').not.toMatch(/錯誤紙條|寫錯|陷阱/);
        }

        const allText = collectStrings(q).join(' ');
        expect(allText, `${unit.name} 不可出現斜線數字或日期`).not.toMatch(ASCII_SLASH_NUM_RE);
        expect(allText, `${unit.name} 不可出現紅叉符號`).not.toMatch(RED_CROSS_RE);

        seenTemplates.add(q.templateId);
        seenSigs.add(q.signature);
      }

      expect(seenTemplates.size).toBeGreaterThanOrEqual(6);
    });

    it(`${unit.name}：動態 5 選 3 連續 40 輪相鄰必輪換、涵蓋兩款既有邏輯題並 100% 保留壓軸總監`, () => {
      const rng = createSeededRng(unit.seed + 900);
      let lastKind: CausalThinkingGameKind | undefined;
      const seenNew = new Set<string>();
      const seenClassic = new Set<string>();
      const seenSigs = new Set<string>();

      for (let i = 0; i < 40; i++) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const r = unit.genDynamic(rng, { lastNewKind: lastKind, prevSignatures: seenSigs }) as any;
        if (lastKind) {
          expect(r.newKind).not.toBe(lastKind);
        }
        expect(['contradiction_court', 'causal_domino']).toContain(r.newKind);
        expect(['detective', 'reverse_or_elim']).toContain(r.classicSlot);
        expect(unit.getFinaleId(r)).toBeTruthy();

        seenNew.add(r.newKind);
        seenClassic.add(r.classicSlot);
        seenSigs.add(r.newTask.signature);
        lastKind = r.newKind;
      }

      expect(seenNew.size).toBe(2);
      expect(seenClassic.size).toBe(2);
    });
  }
});
