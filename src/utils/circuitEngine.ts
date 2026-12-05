/**
 * 南一四上自然 第 4 單元《電路好好玩》純電路物理模擬核心（零 UI 相依）
 *
 * 嚴格遵守 108 課綱南一四上 4-1～4-3：
 * - 通路、斷路、正確接點（側邊螺紋＋底部錫點）與短路電池發燙安全警告
 * - 導體與不良導體（含非金屬但可導電之鉛筆芯）
 * - 電池與燈泡串並聯亮度（off / dim / normal / bright）及拆掉 1 顆燈泡的影響
 * - LED 長腳正極、短腳負極單向導電特性
 * - 棒球場配電總監開放式多解檢核器
 * 絕不含國中歐姆定律或電流電阻公式計算。
 */

// ==================== 1. 基礎通路／斷路／短路模擬（4-1） ====================

export type BatteryTerminal = 'positive' | 'negative' | 'disconnected';
export type BulbContact = 'side_thread' | 'bottom_tip' | 'disconnected' | 'direct_other_pole';

export interface WireConnection {
  batteryEnd: BatteryTerminal;
  bulbEnd: BulbContact;
}

export interface BasicCircuitConfig {
  wireA: WireConnection;
  wireB: WireConnection;
  /** 若有開關，switchClosed = false 代表開關打開成斷路 */
  switchPresent?: boolean;
  switchClosed?: boolean;
}

export type BasicCircuitState = 'closed_lit' | 'open_unlit' | 'short_circuit';
export type BulbBrightness = 'off' | 'dim' | 'normal' | 'bright';

export type BasicDiagnosisCode =
  | 'ok'
  | 'short_circuit_direct'
  | 'short_circuit_same_bulb_contact'
  | 'open_wire_disconnected'
  | 'open_same_battery_pole'
  | 'open_switch';

export interface BasicCircuitEval {
  state: BasicCircuitState;
  isLit: boolean;
  brightness: BulbBrightness;
  batteryOverheat: boolean;
  diagnosisCode: BasicDiagnosisCode;
}

/**
 * 依據兩條導線於電池端與燈泡端的接點，精確判定通路、斷路或短路發燙。
 */
export function evaluateBasicCircuit(config: BasicCircuitConfig): BasicCircuitEval {
  const { wireA, wireB, switchPresent = false, switchClosed = true } = config;

  // 若開關存在且未壓下，整個迴路斷開（先檢查是否有未經開關的直接短路導線）
  const hasDirectShortWire =
    (wireA.batteryEnd !== 'disconnected' && wireA.bulbEnd === 'direct_other_pole') ||
    (wireB.batteryEnd !== 'disconnected' && wireB.bulbEnd === 'direct_other_pole');

  if (hasDirectShortWire) {
    return {
      state: 'short_circuit',
      isLit: false,
      brightness: 'off',
      batteryOverheat: true,
      diagnosisCode: 'short_circuit_direct',
    };
  }

  if (switchPresent && !switchClosed) {
    return {
      state: 'open_unlit',
      isLit: false,
      brightness: 'off',
      batteryOverheat: false,
      diagnosisCode: 'open_switch',
    };
  }

  // 任一條導線懸空未接上
  if (
    wireA.batteryEnd === 'disconnected' ||
    wireA.bulbEnd === 'disconnected' ||
    wireB.batteryEnd === 'disconnected' ||
    wireB.bulbEnd === 'disconnected'
  ) {
    return {
      state: 'open_unlit',
      isLit: false,
      brightness: 'off',
      batteryOverheat: false,
      diagnosisCode: 'open_wire_disconnected',
    };
  }

  // 兩條導線接在電池同一極（正對正 或 負對負）➔ 沒形成跨兩極通路，屬斷路
  if (wireA.batteryEnd === wireB.batteryEnd) {
    return {
      state: 'open_unlit',
      isLit: false,
      brightness: 'off',
      batteryOverheat: false,
      diagnosisCode: 'open_same_battery_pole',
    };
  }

  // 至此確定電池正負極各接 1 條線；若兩條線都壓在燈泡同一個金屬接點上 ➔ 電流不經燈絲形成短路！
  if (wireA.bulbEnd === wireB.bulbEnd) {
    return {
      state: 'short_circuit',
      isLit: false,
      brightness: 'off',
      batteryOverheat: true,
      diagnosisCode: 'short_circuit_same_bulb_contact',
    };
  }

  // 正負極分接燈泡側邊螺紋與底部錫點 ➔ 完美通路！
  return {
    state: 'closed_lit',
    isLit: true,
    brightness: 'normal',
    batteryOverheat: false,
    diagnosisCode: 'ok',
  };
}

// ==================== 2. 材質導電性資料庫（4-2，含鉛筆芯） ====================

export type MaterialId =
  | 'copper_strip'
  | 'paperclip'
  | 'aluminum_foil'
  | 'metal_spoon'
  | 'pencil_lead'
  | 'eraser'
  | 'plastic_ruler'
  | 'wood_stick'
  | 'glass_plate'
  | 'tissue'
  | 'straw';

export interface MaterialItem {
  id: MaterialId;
  name: string;
  isConductor: boolean;
  hintDesc: string;
  explain: string;
}

export const MATERIAL_CATALOG: MaterialItem[] = [
  {
    id: 'copper_strip',
    name: '銅片',
    isConductor: true,
    hintDesc: '紅褐色的金屬薄片',
    explain: '銅是導電能力很棒的金屬導體，夾上後燈泡立刻發亮！',
  },
  {
    id: 'paperclip',
    name: '金屬迴紋針',
    isConductor: true,
    hintDesc: '彎曲的銀色鐵絲小夾',
    explain: '金屬迴紋針容易讓電流通過，是常見的導體！',
  },
  {
    id: 'aluminum_foil',
    name: '鋁箔紙',
    isConductor: true,
    hintDesc: '廚房裡亮晶晶的金屬箔',
    explain: '鋁箔紙是鋁金屬製成的，能順利導電讓燈泡發亮！',
  },
  {
    id: 'metal_spoon',
    name: '不鏽鋼湯匙',
    isConductor: true,
    hintDesc: '便當盒裡的金屬湯匙',
    explain: '不鏽鋼屬於金屬材質，是能讓電流通過的導體！',
  },
  {
    id: 'pencil_lead',
    name: '鉛筆芯',
    isConductor: true,
    hintDesc: '筆芯裡黑灰色的石墨條',
    explain: '鉛筆芯雖然不是金屬，但含有能導電的「石墨」，所以燈泡真的會亮喔！',
  },
  {
    id: 'eraser',
    name: '橡皮擦',
    isConductor: false,
    hintDesc: '軟軟的白色橡膠塊',
    explain: '橡膠不容易讓電流通過，是不良導體，所以燈泡不會亮！',
  },
  {
    id: 'plastic_ruler',
    name: '塑膠尺',
    isConductor: false,
    hintDesc: '透明的硬塑膠直尺',
    explain: '塑膠屬於不良導體，會把電流擋住，燈泡不會亮！',
  },
  {
    id: 'wood_stick',
    name: '乾燥木棒',
    isConductor: false,
    hintDesc: '冰棒吃完留下的乾燥木條',
    explain: '乾燥木頭不容易導電，屬於不良導體！',
  },
  {
    id: 'glass_plate',
    name: '玻璃片',
    isConductor: false,
    hintDesc: '透明光滑的圓角玻璃',
    explain: '玻璃不容易讓電流通過，是典型的不良導體！',
  },
  {
    id: 'tissue',
    name: '乾燥衛生紙',
    isConductor: false,
    hintDesc: '乾乾軟軟的紙張',
    explain: '乾燥紙張無法讓電流順利通過，屬於不良導體！',
  },
  {
    id: 'straw',
    name: '塑膠吸管',
    isConductor: false,
    hintDesc: '喝飲料用的中空塑膠管',
    explain: '塑膠吸管是不良導體，夾上去電流會中斷，燈泡不會亮！',
  },
];

export function getMaterialById(id: MaterialId): MaterialItem {
  const found = MATERIAL_CATALOG.find((m) => m.id === id);
  if (!found) {
    throw new Error(`未知的測試材質：${id}`);
  }
  return found;
}

export function evaluateMaterialConduction(id: MaterialId): {
  item: MaterialItem;
  bulbLit: boolean;
} {
  const item = getMaterialById(id);
  return { item, bulbLit: item.isConductor };
}

// ==================== 3. 串並聯亮度與拆燈影響模擬（4-3） ====================

export type BatteryWiring = 'single' | 'two_series' | 'two_parallel' | 'two_reversed';
export type BulbWiring = 'single' | 'two_series' | 'two_parallel';

export interface SeriesParallelConfig {
  batteryWiring: BatteryWiring;
  bulbWiring: BulbWiring;
  /** 模擬拆掉／燒壞哪一顆燈泡（null 表示皆完好） */
  removedBulbIndex?: null | 0 | 1;
  switchClosed?: boolean;
  switchMaterialId?: MaterialId;
}

export interface SeriesParallelEval {
  bulbBrightness: BulbBrightness[];
  isAnyLit: boolean;
  /** 拆掉 1 顆燈泡後，另一顆燈泡是否仍能維持發亮（僅雙燈並聯為 true） */
  survivesSingleBulbRemoval: boolean;
  openReason: 'switch_open' | 'insulator_material' | 'battery_reversed' | 'bulb_removed_series' | null;
}

/**
 * 依據電池與燈泡的串並聯接法，精確計算各燈泡亮度與拆掉單燈後的亮滅現象。
 */
export function evaluateSeriesParallelCircuit(config: SeriesParallelConfig): SeriesParallelEval {
  const {
    batteryWiring,
    bulbWiring,
    removedBulbIndex = null,
    switchClosed = true,
    switchMaterialId,
  } = config;

  const bulbCount = bulbWiring === 'single' ? 1 : 2;
  const allOff: BulbBrightness[] = bulbCount === 1 ? ['off'] : ['off', 'off'];

  if (!switchClosed) {
    return {
      bulbBrightness: allOff,
      isAnyLit: false,
      survivesSingleBulbRemoval: false,
      openReason: 'switch_open',
    };
  }

  if (switchMaterialId && !getMaterialById(switchMaterialId).isConductor) {
    return {
      bulbBrightness: allOff,
      isAnyLit: false,
      survivesSingleBulbRemoval: false,
      openReason: 'insulator_material',
    };
  }

  if (batteryWiring === 'two_reversed') {
    return {
      bulbBrightness: allOff,
      isAnyLit: false,
      survivesSingleBulbRemoval: false,
      openReason: 'battery_reversed',
    };
  }

  const isDoubleBatterySeries = batteryWiring === 'two_series';

  if (bulbWiring === 'single') {
    if (removedBulbIndex === 0) {
      return {
        bulbBrightness: ['off'],
        isAnyLit: false,
        survivesSingleBulbRemoval: false,
        openReason: 'bulb_removed_series',
      };
    }
    const level: BulbBrightness = isDoubleBatterySeries ? 'bright' : 'normal';
    return {
      bulbBrightness: [level],
      isAnyLit: true,
      survivesSingleBulbRemoval: false,
      openReason: null,
    };
  }

  if (bulbWiring === 'two_series') {
    // 雙燈泡串聯：拆掉任一顆，整條迴路立刻斷開、兩顆皆熄滅
    if (removedBulbIndex === 0 || removedBulbIndex === 1) {
      return {
        bulbBrightness: ['off', 'off'],
        isAnyLit: false,
        survivesSingleBulbRemoval: false,
        openReason: 'bulb_removed_series',
      };
    }
    // 單電池或雙電池並聯配雙燈串聯 ➔ 變暗（dim）；雙電池串聯配雙燈串聯 ➔ 回到標準亮（normal）
    const level: BulbBrightness = isDoubleBatterySeries ? 'normal' : 'dim';
    return {
      bulbBrightness: [level, level],
      isAnyLit: true,
      survivesSingleBulbRemoval: false,
      openReason: null,
    };
  }

  // 雙燈泡並聯：每顆燈泡各自獨立連接電源，拆掉 1 顆另一顆照樣亮！
  const intactLevel: BulbBrightness = isDoubleBatterySeries ? 'bright' : 'normal';
  const b0: BulbBrightness = removedBulbIndex === 0 ? 'off' : intactLevel;
  const b1: BulbBrightness = removedBulbIndex === 1 ? 'off' : intactLevel;

  return {
    bulbBrightness: [b0, b1],
    isAnyLit: b0 !== 'off' || b1 !== 'off',
    survivesSingleBulbRemoval: true,
    openReason: null,
  };
}

// ==================== 4. LED 正負極性模擬（4-3） ====================

export type SideDir = 'left' | 'right';

export interface LedCircuitConfig {
  batteryPositiveSide: SideDir;
  ledLongLegSide: SideDir;
  switchClosed?: boolean;
}

export interface LedCircuitEval {
  isLit: boolean;
  reason: 'ok' | 'reversed_polarity' | 'switch_open';
}

/** LED 必須長腳（正極）接電池正極、短腳（負極）接電池負極且開關閉合才亮 */
export function evaluateLedCircuit(config: LedCircuitConfig): LedCircuitEval {
  const { batteryPositiveSide, ledLongLegSide, switchClosed = true } = config;
  if (!switchClosed) {
    return { isLit: false, reason: 'switch_open' };
  }
  if (ledLongLegSide !== batteryPositiveSide) {
    return { isLit: false, reason: 'reversed_polarity' };
  }
  return { isLit: true, reason: 'ok' };
}

// ==================== 5. 棒球場配電總監多解檢核器（關卡 5c） ====================

export type StadiumBatteryOption = 'single' | 'two_series' | 'two_parallel';
export type StadiumBulbOption = 'two_series' | 'two_parallel';

export interface StadiumPowerSpec {
  id: string;
  title: string;
  requiredBrightness: 'normal' | 'bright';
  /** 是否要求單燈故障時另一顆燈塔仍能發亮（夜間球賽不可全場熄燈） */
  requireFaultTolerance: boolean;
  materialChoices: MaterialId[];
}

export interface StadiumPowerPlan {
  batteryWiring: StadiumBatteryOption;
  bulbWiring: StadiumBulbOption;
  switchMaterialId: MaterialId;
}

export interface StadiumPowerEval {
  initialEval: SeriesParallelEval;
  afterFaultEval: SeriesParallelEval;
  materialIsConductor: boolean;
  meetsBrightness: boolean;
  meetsFaultTolerance: boolean;
  isValid: boolean;
}

/**
 * 檢核棒球場夜間照明配電方案（含通電亮燈與模擬 1 號燈塔燒壞後的防全黑驗證）。
 */
export function evaluateStadiumPowerPlan(
  plan: StadiumPowerPlan,
  spec: StadiumPowerSpec
): StadiumPowerEval {
  const materialIsConductor = getMaterialById(plan.switchMaterialId).isConductor;
  const initialEval = evaluateSeriesParallelCircuit({
    batteryWiring: plan.batteryWiring,
    bulbWiring: plan.bulbWiring,
    removedBulbIndex: null,
    switchClosed: true,
    switchMaterialId: plan.switchMaterialId,
  });

  const afterFaultEval = evaluateSeriesParallelCircuit({
    batteryWiring: plan.batteryWiring,
    bulbWiring: plan.bulbWiring,
    removedBulbIndex: 0,
    switchClosed: true,
    switchMaterialId: plan.switchMaterialId,
  });

  const observedBrightness = initialEval.bulbBrightness[0];
  const meetsBrightness =
    spec.requiredBrightness === 'bright'
      ? observedBrightness === 'bright'
      : observedBrightness === 'normal' || observedBrightness === 'bright';

  const meetsFaultTolerance = spec.requireFaultTolerance
    ? afterFaultEval.bulbBrightness[1] !== 'off'
    : true;

  return {
    initialEval,
    afterFaultEval,
    materialIsConductor,
    meetsBrightness,
    meetsFaultTolerance,
    isValid: materialIsConductor && meetsBrightness && meetsFaultTolerance,
  };
}

/** 窮舉搜尋棒球場配電題的所有合法組合，供產題與 100 輪壓力測試驗證必存在多解 */
export function findValidStadiumPlans(spec: StadiumPowerSpec): StadiumPowerPlan[] {
  const batteries: StadiumBatteryOption[] = ['single', 'two_series', 'two_parallel'];
  const bulbs: StadiumBulbOption[] = ['two_series', 'two_parallel'];
  const valid: StadiumPowerPlan[] = [];

  for (const batteryWiring of batteries) {
    for (const bulbWiring of bulbs) {
      for (const switchMaterialId of spec.materialChoices) {
        const plan: StadiumPowerPlan = { batteryWiring, bulbWiring, switchMaterialId };
        if (evaluateStadiumPowerPlan(plan, spec).isValid) {
          valid.push(plan);
        }
      }
    }
  }
  return valid;
}
