import { describe, expect, it } from 'vitest';
import {
  CALENDAR_TRACK_POOL,
  evaluateCalendarPlan,
  findValidCalendarPlans,
  RHYTHM_CARD_POOL,
  solveFestivalClues,
  verifyCalendarSpecInvariants,
} from '../../src/utils/socialUnit04Engine';
import {
  generateSocialU4Stage1Round,
  generateSocialU4Stage2Round,
  generateSocialU4Stage3Round,
  generateSocialU4Stage4Round,
  generateSocialU4Stage5Round,
  type EditorMythKind,
} from '../../src/units/social-4a-unit04/utils/socialUnit04Generator';

function createSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

describe('康軒四上社會第 4 單元《家鄉的作息、節慶與節日》純引擎與 100 輪連續出題壓力測試', () => {
  it('作息池與雙軌曆法池分類明確且嚴格排除依太陽節氣之清明節以免二分爭議', () => {
    expect(RHYTHM_CARD_POOL.filter((r) => r.era === 'traditional').length).toBeGreaterThanOrEqual(4);
    expect(RHYTHM_CARD_POOL.filter((r) => r.era === 'modern').length).toBeGreaterThanOrEqual(4);

    const lunar = CALENDAR_TRACK_POOL.filter((c) => c.track === 'lunar');
    const solar = CALENDAR_TRACK_POOL.filter((c) => c.track === 'solar');
    expect(lunar.length).toBeGreaterThanOrEqual(5);
    expect(solar.length).toBeGreaterThanOrEqual(7);
    expect(CALENDAR_TRACK_POOL.some((c) => c.name.includes('清明'))).toBe(false);
    expect(solar.some((c) => c.name.includes('原住民族日'))).toBe(true);
  });

  it('關卡 1【古今時鐘對照室】連續生成 100 輪：涵蓋圓盤判讀、夜間輪班與 2 傳統＋2 現代不重複分類', () => {
    const rng = createSeededRng(20260401);
    let prevSig: string | undefined;

    for (let i = 0; i < 100; i++) {
      const round = generateSocialU4Stage1Round(rng, prevSig);
      expect(round.tasks).toHaveLength(3);
      const [t0, t1, t2] = round.tasks;

      expect(t0.kind).toBe('clock_read');
      expect(t1.kind).toBe('night_shift');
      expect(t2.kind).toBe('rhythm_sort');

      if (t0.kind === 'clock_read') {
        expect(t0.options.filter((o) => o.isCorrect)).toHaveLength(1);
      }
      if (t1.kind === 'night_shift') {
        expect(t1.options.filter((o) => o.isCorrect)).toHaveLength(1);
      }
      if (t2.kind === 'rhythm_sort') {
        expect(t2.items).toHaveLength(4);
        expect(new Set(t2.items.map((x) => x.id)).size).toBe(4);
        expect(t2.items.filter((x) => x.era === 'traditional')).toHaveLength(2);
        expect(t2.items.filter((x) => x.era === 'modern')).toHaveLength(2);
      }

      if (prevSig) expect(round.signature).not.toBe(prevSig);
      prevSig = round.signature;
    }
  });

  it('關卡 2【原漢節慶因果推理館】連續生成 100 輪：每輪必含漢人與原住民族節慶，且全覆蓋 5 大漢人節慶與 5 大原住民族祭儀', () => {
    const rng = createSeededRng(20260402);
    let prevSig: string | undefined;
    const seenFestivals = new Set<string>();

    for (let i = 0; i < 100; i++) {
      const round = generateSocialU4Stage2Round(rng, prevSig);
      expect(round.tasks).toHaveLength(3);
      expect(round.tasks.some((t) => t.group === 'han')).toBe(true);
      expect(round.tasks.some((t) => t.group === 'indigenous')).toBe(true);

      for (const task of round.tasks) {
        seenFestivals.add(task.festivalId);
        expect(task.envKeywords.length).toBeGreaterThanOrEqual(2);
        expect(task.envClue.trim().length).toBeGreaterThan(8);
        const correct = task.options.filter((o) => o.isCorrect);
        expect(correct).toHaveLength(1);
        expect(correct[0].id).toBe(task.correctOptionId);
      }

      if (prevSig) expect(round.signature).not.toBe(prevSig);
      prevSig = round.signature;
    }

    for (const requiredId of [
      'spring_festival',
      'lantern_festival',
      'qingming',
      'dragon_boat',
      'mid_autumn',
      'flying_fish',
      'amis_harvest',
      'bunun_ear',
      'paiwan_fiveyear',
      'saisiyat_pastaay',
    ]) {
      expect(seenFestivals.has(requiredId)).toBe(true);
    }
  });

  it('關卡 3【國曆 vs 農曆行事曆解謎】連續生成 100 輪：雙軌分類 2 農曆＋2 國曆不重複，且全覆蓋原住民族日、潑水節與開齋節', () => {
    const rng = createSeededRng(20260403);
    let prevSig: string | undefined;
    const seenDiverseIds = new Set<string>();

    for (let i = 0; i < 100; i++) {
      const round = generateSocialU4Stage3Round(rng, prevSig);
      expect(round.tasks).toHaveLength(3);
      const [t0, t1, t2] = round.tasks;

      expect(t0.kind).toBe('calendar_sort');
      if (t0.kind === 'calendar_sort') {
        expect(t0.items).toHaveLength(4);
        expect(new Set(t0.items.map((x) => x.id)).size).toBe(4);
        expect(t0.items.filter((x) => x.track === 'lunar')).toHaveLength(2);
        expect(t0.items.filter((x) => x.track === 'solar')).toHaveLength(2);
      }

      expect(t1.kind).toBe('holiday_meaning');
      expect(t2.kind).toBe('holiday_meaning');
      if (t1.kind === 'holiday_meaning') {
        expect(t1.options.filter((o) => o.isCorrect)).toHaveLength(1);
      }
      if (t2.kind === 'holiday_meaning') {
        seenDiverseIds.add(t2.id);
        expect(t2.options.filter((o) => o.isCorrect)).toHaveLength(1);
      }

      if (prevSig) expect(round.signature).not.toBe(prevSig);
      prevSig = round.signature;
    }

    expect(seenDiverseIds.has('s3-div-indigenous-day')).toBe(true);
    expect(seenDiverseIds.has('s3-div-songkran')).toBe(true);
    expect(seenDiverseIds.has('s3-div-eid')).toBe(true);
  });

  it('關卡 4【家鄉歲時展覽策劃台】連續生成 100 輪：涵蓋古今過節演變與參觀原住民族祭典禮儀', () => {
    const rng = createSeededRng(20260404);
    let prevSig: string | undefined;

    for (let i = 0; i < 100; i++) {
      const round = generateSocialU4Stage4Round(rng, prevSig);
      expect(round.tasks).toHaveLength(3);
      expect(round.tasks.map((t) => t.focus)).toEqual([
        'evolution_custom',
        'evolution_eco',
        'ritual_etiquette',
      ]);

      for (const task of round.tasks) {
        expect(task.comparison.earlyPoints.length).toBeGreaterThanOrEqual(2);
        expect(task.comparison.modernPoints.length).toBeGreaterThanOrEqual(2);
        expect(task.options.filter((o) => o.isCorrect)).toHaveLength(1);
      }

      if (prevSig) expect(round.signature).not.toBe(prevSig);
      prevSig = round.signature;
    }
  });

  it('關卡 5【家鄉策展總監邏輯挑戰室】連續生成 100 輪：全覆蓋 4 迷思、排除法嚴格唯一解、年度月曆多解 (>=3) 且純商業抽獎陷阱與超支必失敗', () => {
    const rng = createSeededRng(20260405);
    let prevSig: string | undefined;
    const seenMyths = new Set<EditorMythKind>();
    const seenElims = new Set<string>();
    const seenSpecs = new Set<string>();

    for (let i = 0; i < 100; i++) {
      const round = generateSocialU4Stage5Round(rng, prevSig);

      // (a) 菜鳥編輯抓錯偵探
      seenMyths.add(round.mythTask.mythKind);
      expect(round.mythTask.expectedVerdict).toBe('wrong');
      const correctReasons = round.mythTask.reasons.filter((r) => r.isCorrect);
      expect(correctReasons).toHaveLength(1);
      expect(correctReasons[0].id).toBe(round.mythTask.correctReasonId);

      // (b) 神祕節日線索推理（嚴格唯一解）
      seenElims.add(round.eliminationTask.id);
      expect(round.eliminationTask.cards).toHaveLength(4);
      const matched = solveFestivalClues(
        round.eliminationTask.cards,
        round.eliminationTask.clues
      );
      expect(matched).toHaveLength(1);
      expect(matched[0].id).toBe(round.eliminationTask.correctCardId);

      // (c) 家鄉年度文化月曆總監（多解、紅線陷阱必敗、全選超預算必敗）
      const spec = round.curatorTask.spec;
      seenSpecs.add(spec.id);
      const inv = verifyCalendarSpecInvariants(spec);
      expect(inv.validPlans.length).toBeGreaterThanOrEqual(3);
      expect(inv.trapAlwaysFails).toBe(true);
      expect(inv.allPositiveExceedsBudget).toBe(true);
      expect(round.curatorTask.validPlanCount).toBe(inv.validPlans.length);

      const validPlans = findValidCalendarPlans(spec);
      expect(evaluateCalendarPlan(validPlans[0], spec).isValid).toBe(true);
      expect(evaluateCalendarPlan(validPlans[1], spec).isValid).toBe(true);

      const trapEval = evaluateCalendarPlan(
        ['commercial_raffle_trap', 'indigenous_tour'],
        spec
      );
      expect(trapEval.hitCultureTrap).toBe(true);
      expect(trapEval.isValid).toBe(false);

      const allPositives = spec.proposals
        .filter((p) => !p.isCultureTrap)
        .map((p) => p.id);
      const overBudget = evaluateCalendarPlan(allPositives, spec);
      expect(overBudget.meetsBudget).toBe(false);
      expect(overBudget.isValid).toBe(false);

      if (prevSig) expect(round.signature).not.toBe(prevSig);
      prevSig = round.signature;
    }

    expect(seenMyths.size).toBe(4);
    expect(seenElims.size).toBeGreaterThanOrEqual(6);
    expect(seenSpecs.size).toBeGreaterThanOrEqual(6);
  });
});
