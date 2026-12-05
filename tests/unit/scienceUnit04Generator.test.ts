import { describe, expect, it } from 'vitest';
import {
  evaluateBasicCircuit,
  evaluateLedCircuit,
  evaluateSeriesParallelCircuit,
  findValidStadiumPlans,
  getMaterialById,
} from '../../src/utils/circuitEngine';
import {
  generateScienceUnit04Stage1Round,
  generateScienceUnit04Stage2Round,
  generateScienceUnit04Stage3Round,
  generateScienceUnit04Stage4Round,
  generateScienceUnit04Stage5Round,
} from '../../src/units/science-4a-unit04/utils/scienceUnit04Generator';

function createSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

describe('南一四上自然第 4 單元《電路好好玩》100 輪連續壓力測試（scienceUnit04Generator）', () => {
  it('關卡 1【燈泡點亮工程師】100 輪：初始皆非亮燈、3 選 1 恰 1 組安全通路＋含斷路與短路干擾', () => {
    const rng = createSeededRng(401);
    let prevSig: string | undefined;

    for (let i = 0; i < 100; i++) {
      const round = generateScienceUnit04Stage1Round(rng, prevSig);
      expect(round.tasks).toHaveLength(3);
      if (prevSig) expect(round.signature).not.toBe(prevSig);
      prevSig = round.signature;

      const [t1, t2, t3] = round.tasks;
      expect(t1.kind).toBe('fix_wiring');
      expect(t2.kind).toBe('pick_diagram');
      expect(t3.kind).toBe('switch_circuit');

      if (t1.kind === 'fix_wiring') {
        expect(evaluateBasicCircuit(t1.initialConfig).isLit).toBe(false);
      }
      if (t2.kind === 'pick_diagram') {
        expect(t2.options).toHaveLength(3);
        const litCount = t2.options.filter((o) => evaluateBasicCircuit(o.config).isLit).length;
        const shortCount = t2.options.filter(
          (o) => evaluateBasicCircuit(o.config).state === 'short_circuit'
        ).length;
        expect(litCount).toBe(1);
        expect(shortCount).toBe(1);
      }
      if (t3.kind === 'switch_circuit') {
        expect(t3.initialConfig.switchPresent).toBe(true);
        expect(t3.initialConfig.switchClosed).toBe(false);
        expect(evaluateBasicCircuit(t3.initialConfig).isLit).toBe(false);
      }
    }
  });

  it('關卡 2【材質導電測試台】100 輪：每輪 4 樣不重複物品（2 導體＋2 不良導體）且涵蓋鉛筆芯', () => {
    const rng = createSeededRng(402);
    let prevSig: string | undefined;
    let sawPencilLead = false;

    for (let i = 0; i < 100; i++) {
      const round = generateScienceUnit04Stage2Round(rng, prevSig);
      expect(round.items).toHaveLength(4);
      if (prevSig) expect(round.signature).not.toBe(prevSig);
      prevSig = round.signature;

      const ids = new Set(round.items.map((item) => item.id));
      expect(ids.size).toBe(4);
      expect(round.items.filter((x) => x.isConductor)).toHaveLength(2);
      expect(round.items.filter((x) => !x.isConductor)).toHaveLength(2);
      if (ids.has('pencil_lead')) sawPencilLead = true;
    }

    expect(sawPencilLead).toBe(true);
  });

  it('關卡 3【棒球場串並聯照明台】100 輪：電池亮度初始未達標、拆燈任務合法、LED 初始反接必不亮', () => {
    const rng = createSeededRng(403);
    let prevSig: string | undefined;

    for (let i = 0; i < 100; i++) {
      const round = generateScienceUnit04Stage3Round(rng, prevSig);
      expect(round.tasks).toHaveLength(3);
      if (prevSig) expect(round.signature).not.toBe(prevSig);
      prevSig = round.signature;

      const [t1, t2, t3] = round.tasks;
      if (t1.kind === 'battery_brightness') {
        const init = evaluateSeriesParallelCircuit({
          batteryWiring: t1.initialBattery,
          bulbWiring: 'single',
        });
        expect(init.bulbBrightness[0]).not.toBe(t1.targetBrightness);
      }
      if (t2.kind === 'bulb_parallel_remove') {
        expect(t2.initialBulbWiring).toBe('two_series');
      }
      if (t3.kind === 'led_polarity') {
        expect(
          evaluateLedCircuit({
            batteryPositiveSide: t3.batteryPositiveSide,
            ledLongLegSide: t3.initialLedLongLegSide,
          }).isLit
        ).toBe(false);
        expect(
          evaluateLedCircuit({
            batteryPositiveSide: t3.batteryPositiveSide,
            ledLongLegSide: t3.batteryPositiveSide,
          }).isLit
        ).toBe(true);
      }
    }
  });

  it('關卡 4【用電安全與電池回收站】100 輪：回收題 2 廢電池＋2 其他垃圾，兩題安全巡檢皆具唯一安全正解', () => {
    const rng = createSeededRng(404);
    let prevSig: string | undefined;

    for (let i = 0; i < 100; i++) {
      const round = generateScienceUnit04Stage4Round(rng, prevSig);
      expect(round.tasks).toHaveLength(3);
      if (prevSig) expect(round.signature).not.toBe(prevSig);
      prevSig = round.signature;

      const [t1, t2, t3] = round.tasks;
      if (t1.kind === 'battery_recycle') {
        expect(t1.items).toHaveLength(4);
        expect(t1.items.filter((x) => x.bin === 'battery_bin')).toHaveLength(2);
        expect(t1.items.filter((x) => x.bin === 'general_recycle')).toHaveLength(2);
      }
      if (t2.kind === 'safety_check' && t3.kind === 'safety_check') {
        expect(t2.id).not.toBe(t3.id);
        expect(t2.options.filter((o) => o.isSafe)).toHaveLength(1);
        expect(t3.options.filter((o) => o.isSafe)).toHaveLength(1);
      }
    }
  });

  it('關卡 5【首席電機工程師邏輯挑戰室】100 輪：抓錯 4 迷思全覆蓋唯一正解、故障除錯唯一解、配電總監必有多組合法解', () => {
    const rng = createSeededRng(405);
    let prevSig: string | undefined;
    const seenMyths = new Set<string>();
    const seenFaults = new Set<string>();

    for (let i = 0; i < 100; i++) {
      const round = generateScienceUnit04Stage5Round(rng, prevSig);
      if (prevSig) expect(round.signature).not.toBe(prevSig);
      prevSig = round.signature;

      // (a) 抓錯偵探：單一錯誤與唯一正確理由
      seenMyths.add(round.mythTask.mythKind);
      expect(round.mythTask.expectedVerdict).toBe('wrong');
      expect(round.mythTask.reasons.filter((r) => r.isCorrect)).toHaveLength(1);

      // (b) 故障電路除錯逆推：唯一故障點
      seenFaults.add(round.faultTask.faultKind);
      expect(round.faultTask.probes.filter((p) => p.isFault)).toHaveLength(1);

      // (c) 棒球場配電總監：開關候選恰為 2 導體＋2 不良導體，且必存在 >= 2 組合法非唯一解
      const { spec } = round.directorTask;
      expect(spec.materialChoices).toHaveLength(4);
      expect(spec.materialChoices.filter((id) => getMaterialById(id).isConductor)).toHaveLength(2);
      const validPlans = findValidStadiumPlans(spec);
      expect(validPlans.length).toBeGreaterThanOrEqual(2);
    }

    expect(seenMyths.size).toBe(4);
    expect(seenFaults.size).toBe(4);
  });
});
