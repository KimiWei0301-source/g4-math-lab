import { describe, expect, it } from 'vitest';
import {
  evaluateBasicCircuit,
  evaluateLedCircuit,
  evaluateMaterialConduction,
  evaluateSeriesParallelCircuit,
  evaluateStadiumPowerPlan,
  findValidStadiumPlans,
  MATERIAL_CATALOG,
  type StadiumPowerSpec,
} from '../../src/utils/circuitEngine';

describe('circuitEngine 純電路物理模擬核心測試（4-1～4-3）', () => {
  it('精確判定通路亮燈、各類斷路與正負極直連／同燈泡接點短路發燙', () => {
    // 正確通路（不分紅藍哪一條接螺紋或錫點）
    expect(
      evaluateBasicCircuit({
        wireA: { batteryEnd: 'positive', bulbEnd: 'side_thread' },
        wireB: { batteryEnd: 'negative', bulbEnd: 'bottom_tip' },
      })
    ).toMatchObject({ state: 'closed_lit', isLit: true, brightness: 'normal', batteryOverheat: false });

    expect(
      evaluateBasicCircuit({
        wireA: { batteryEnd: 'negative', bulbEnd: 'side_thread' },
        wireB: { batteryEnd: 'positive', bulbEnd: 'bottom_tip' },
      })
    ).toMatchObject({ state: 'closed_lit', isLit: true, brightness: 'normal', batteryOverheat: false });

    // 短路 1：正負極直連未經燈泡 ➔ 電池發燙
    expect(
      evaluateBasicCircuit({
        wireA: { batteryEnd: 'positive', bulbEnd: 'direct_other_pole' },
        wireB: { batteryEnd: 'negative', bulbEnd: 'bottom_tip' },
      })
    ).toMatchObject({ state: 'short_circuit', isLit: false, batteryOverheat: true });

    // 短路 2：電池正負極兩條線同接燈泡側邊螺紋 ➔ 電流不經燈絲形成短路發燙
    expect(
      evaluateBasicCircuit({
        wireA: { batteryEnd: 'positive', bulbEnd: 'side_thread' },
        wireB: { batteryEnd: 'negative', bulbEnd: 'side_thread' },
      })
    ).toMatchObject({
      state: 'short_circuit',
      isLit: false,
      batteryOverheat: true,
      diagnosisCode: 'short_circuit_same_bulb_contact',
    });

    // 斷路：懸空、電池同極、開關未壓下
    expect(
      evaluateBasicCircuit({
        wireA: { batteryEnd: 'positive', bulbEnd: 'side_thread' },
        wireB: { batteryEnd: 'negative', bulbEnd: 'disconnected' },
      })
    ).toMatchObject({ state: 'open_unlit', isLit: false, batteryOverheat: false });

    expect(
      evaluateBasicCircuit({
        wireA: { batteryEnd: 'positive', bulbEnd: 'side_thread' },
        wireB: { batteryEnd: 'positive', bulbEnd: 'bottom_tip' },
      })
    ).toMatchObject({
      state: 'open_unlit',
      isLit: false,
      batteryOverheat: false,
      diagnosisCode: 'open_same_battery_pole',
    });

    expect(
      evaluateBasicCircuit({
        wireA: { batteryEnd: 'positive', bulbEnd: 'side_thread' },
        wireB: { batteryEnd: 'negative', bulbEnd: 'bottom_tip' },
        switchPresent: true,
        switchClosed: false,
      })
    ).toMatchObject({
      state: 'open_unlit',
      isLit: false,
      diagnosisCode: 'open_switch',
    });
  });

  it('材質導電表正確包含導體（含非金屬但可導電之鉛筆芯）與不良導體', () => {
    expect(MATERIAL_CATALOG.length).toBeGreaterThanOrEqual(11);
    expect(evaluateMaterialConduction('copper_strip').bulbLit).toBe(true);
    expect(evaluateMaterialConduction('paperclip').bulbLit).toBe(true);
    expect(evaluateMaterialConduction('aluminum_foil').bulbLit).toBe(true);
    expect(evaluateMaterialConduction('metal_spoon').bulbLit).toBe(true);
    expect(evaluateMaterialConduction('pencil_lead').bulbLit).toBe(true);

    expect(evaluateMaterialConduction('eraser').bulbLit).toBe(false);
    expect(evaluateMaterialConduction('plastic_ruler').bulbLit).toBe(false);
    expect(evaluateMaterialConduction('wood_stick').bulbLit).toBe(false);
    expect(evaluateMaterialConduction('glass_plate').bulbLit).toBe(false);
    expect(evaluateMaterialConduction('tissue').bulbLit).toBe(false);
    expect(evaluateMaterialConduction('straw').bulbLit).toBe(false);
  });

  it('電池與燈泡串並聯亮度與拆掉 1 顆燈泡的影響 100% 符合課綱實驗現象', () => {
    // 電池串並聯配單燈
    expect(
      evaluateSeriesParallelCircuit({ batteryWiring: 'single', bulbWiring: 'single' }).bulbBrightness
    ).toEqual(['normal']);
    expect(
      evaluateSeriesParallelCircuit({ batteryWiring: 'two_series', bulbWiring: 'single' })
        .bulbBrightness
    ).toEqual(['bright']);
    expect(
      evaluateSeriesParallelCircuit({ batteryWiring: 'two_parallel', bulbWiring: 'single' })
        .bulbBrightness
    ).toEqual(['normal']);
    expect(
      evaluateSeriesParallelCircuit({ batteryWiring: 'two_reversed', bulbWiring: 'single' })
        .bulbBrightness
    ).toEqual(['off']);

    // 雙燈泡串聯：變暗（dim），拆 1 顆另一顆熄滅
    const seriesIntact = evaluateSeriesParallelCircuit({
      batteryWiring: 'single',
      bulbWiring: 'two_series',
    });
    expect(seriesIntact.bulbBrightness).toEqual(['dim', 'dim']);
    expect(seriesIntact.survivesSingleBulbRemoval).toBe(false);

    const seriesRemoved = evaluateSeriesParallelCircuit({
      batteryWiring: 'single',
      bulbWiring: 'two_series',
      removedBulbIndex: 0,
    });
    expect(seriesRemoved.bulbBrightness).toEqual(['off', 'off']);

    // 雙燈泡並聯：標準亮（配雙電池串聯為超強亮），拆 1 顆另一顆照亮！
    const parallelSingle = evaluateSeriesParallelCircuit({
      batteryWiring: 'single',
      bulbWiring: 'two_parallel',
      removedBulbIndex: 0,
    });
    expect(parallelSingle.bulbBrightness).toEqual(['off', 'normal']);
    expect(parallelSingle.survivesSingleBulbRemoval).toBe(true);

    const parallelDoubleSeries = evaluateSeriesParallelCircuit({
      batteryWiring: 'two_series',
      bulbWiring: 'two_parallel',
      removedBulbIndex: 1,
    });
    expect(parallelDoubleSeries.bulbBrightness).toEqual(['bright', 'off']);
    expect(parallelDoubleSeries.survivesSingleBulbRemoval).toBe(true);
  });

  it('LED 必須長腳接正極、短腳接負極且開關閉合才亮，反接則熄滅', () => {
    expect(evaluateLedCircuit({ batteryPositiveSide: 'left', ledLongLegSide: 'left' }).isLit).toBe(
      true
    );
    expect(evaluateLedCircuit({ batteryPositiveSide: 'right', ledLongLegSide: 'right' }).isLit).toBe(
      true
    );
    expect(evaluateLedCircuit({ batteryPositiveSide: 'left', ledLongLegSide: 'right' })).toEqual({
      isLit: false,
      reason: 'reversed_polarity',
    });
    expect(
      evaluateLedCircuit({
        batteryPositiveSide: 'left',
        ledLongLegSide: 'left',
        switchClosed: false,
      })
    ).toEqual({
      isLit: false,
      reason: 'switch_open',
    });
  });

  it('棒球場配電總監檢核器正確驗證亮度、防熄燈、導體開關與多組解', () => {
    const brightSpec: StadiumPowerSpec = {
      id: 'test-bright',
      title: '測試冠軍夜賽',
      requiredBrightness: 'bright',
      requireFaultTolerance: true,
      materialChoices: ['copper_strip', 'pencil_lead', 'eraser', 'straw'],
    };

    const validPlans = findValidStadiumPlans(brightSpec);
    expect(validPlans.length).toBe(2); // two_series + two_parallel × 2 conductors

    // 不良導體開關必失敗
    expect(
      evaluateStadiumPowerPlan(
        { batteryWiring: 'two_series', bulbWiring: 'two_parallel', switchMaterialId: 'eraser' },
        brightSpec
      ).isValid
    ).toBe(false);

    // 雙燈串聯（拆燈全滅）必失敗
    expect(
      evaluateStadiumPowerPlan(
        { batteryWiring: 'two_series', bulbWiring: 'two_series', switchMaterialId: 'copper_strip' },
        brightSpec
      ).isValid
    ).toBe(false);
  });
});
