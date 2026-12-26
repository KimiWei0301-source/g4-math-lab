import {
  evaluateBasicCircuit,
  evaluateLedCircuit,
  evaluateSeriesParallelCircuit,
  findValidStadiumPlans,
  MATERIAL_CATALOG,
  type BasicCircuitConfig,
  type BatteryWiring,
  type BulbBrightness,
  type MaterialId,
  type MaterialItem,
  type SideDir,
  type StadiumPowerSpec,
} from '../../../utils/circuitEngine';
import {
  composeCausalStage5DynamicRound,
  type CausalDominoQuestion,
  type CausalStage5PoolOptions,
  type CausalThinkingGameKind,
  type ClassicLogicSlot,
  type ContradictionCourtQuestion,
} from '../../../components/thinking';
import {
  generateSci4CausalDomino,
  generateSci4ContradictionCourt,
} from './scienceUnit04ThinkingGenerators';
import { drawFreshItems, generateFreshProcedural } from '../../../utils/antiRepeatDeck';

export type RngFn = () => number;

function pickOne<T>(items: readonly T[], rng: RngFn): T {
  return items[Math.floor(rng() * items.length)];
}

function shuffle<T>(items: readonly T[], rng: RngFn): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// ==================== 關卡 1：燈泡點亮工程師（4-1） ====================

export interface Stage1FixWiringTask {
  id: string;
  kind: 'fix_wiring';
  title: string;
  story: string;
  initialConfig: BasicCircuitConfig;
}

export type DiagramVariant =
  | 'valid_lit'
  | 'open_disconnected'
  | 'open_same_battery_pole'
  | 'short_same_bulb'
  | 'short_direct';

export interface Stage1DiagramOption {
  id: string;
  variant: DiagramVariant;
  label: string;
  config: BasicCircuitConfig;
  isValid: boolean;
  feedback: string;
}

export interface Stage1PickDiagramTask {
  id: string;
  kind: 'pick_diagram';
  title: string;
  story: string;
  options: Stage1DiagramOption[];
  correctOptionId: string;
}

export interface Stage1SwitchCircuitTask {
  id: string;
  kind: 'switch_circuit';
  title: string;
  story: string;
  initialConfig: BasicCircuitConfig;
}

export type ScienceUnit04Stage1Task =
  | Stage1FixWiringTask
  | Stage1PickDiagramTask
  | Stage1SwitchCircuitTask;

export interface ScienceUnit04Stage1Round {
  signature: string;
  tasks: ScienceUnit04Stage1Task[];
}

const FIX_WIRING_SEEDS: { id: string; story: string; initialConfig: BasicCircuitConfig }[] = [
  {
    id: 'fix-disconnected',
    story: '休息室的檢修小燈泡不亮了！藍線的一端還沒接上燈泡接點，請調整接點並按「通電測試！」讓燈泡安全發亮。',
    initialConfig: {
      wireA: { batteryEnd: 'positive', bulbEnd: 'side_thread' },
      wireB: { batteryEnd: 'negative', bulbEnd: 'disconnected' },
    },
  },
  {
    id: 'fix-same-bulb',
    story: '菜鳥不小心把紅線和藍線都夾在燈泡側邊螺紋上了！先調整好兩條線的接點避開短路，再按「通電測試！」。',
    initialConfig: {
      wireA: { batteryEnd: 'positive', bulbEnd: 'side_thread' },
      wireB: { batteryEnd: 'negative', bulbEnd: 'side_thread' },
    },
  },
  {
    id: 'fix-same-pole',
    story: '兩條導線都被接在電池的同一極了！請把其中一條線改接到另一極並確認燈泡兩接點，再按「通電測試！」。',
    initialConfig: {
      wireA: { batteryEnd: 'positive', bulbEnd: 'side_thread' },
      wireB: { batteryEnd: 'positive', bulbEnd: 'bottom_tip' },
    },
  },
  {
    id: 'fix-direct-short',
    story: '糟糕！藍線正直接連向電池另一極造成短路風險！請把藍線改接到正確的燈泡接點，再按「通電測試！」。',
    initialConfig: {
      wireA: { batteryEnd: 'positive', bulbEnd: 'bottom_tip' },
      wireB: { batteryEnd: 'negative', bulbEnd: 'direct_other_pole' },
    },
  },
  {
    id: 'fix-same-bottom-tip',
    story: '牛棚區的提示小燈泡沒亮！紅線與藍線都碰在底部錫點上造成短路，請分開接到正確的兩個接點再按「通電測試！」。',
    initialConfig: {
      wireA: { batteryEnd: 'positive', bulbEnd: 'bottom_tip' },
      wireB: { batteryEnd: 'negative', bulbEnd: 'bottom_tip' },
    },
  },
  {
    id: 'fix-both-negative-pole',
    story: '球場模型燈泡不亮！兩條導線的電池端都接在負極上了，請調整為正負極各接一線再按「通電測試！」。',
    initialConfig: {
      wireA: { batteryEnd: 'negative', bulbEnd: 'side_thread' },
      wireB: { batteryEnd: 'negative', bulbEnd: 'bottom_tip' },
    },
  },
];

const SWITCH_SEEDS: { id: string; story: string; initialConfig: BasicCircuitConfig }[] = [
  {
    id: 'sw-open-and-wire',
    story: '我們加上了「簡易開關」來控制燈泡！請先修好懸空的電線接點，再壓下開關形成通路，按下「通電測試！」。',
    initialConfig: {
      wireA: { batteryEnd: 'positive', bulbEnd: 'side_thread' },
      wireB: { batteryEnd: 'negative', bulbEnd: 'disconnected' },
      switchPresent: true,
      switchClosed: false,
    },
  },
  {
    id: 'sw-open-and-same-bulb',
    story: '球場計分板的小燈泡裝了開關卻還是暗的！檢查看看電線接點有沒有接對，再壓下開關按「通電測試！」。',
    initialConfig: {
      wireA: { batteryEnd: 'positive', bulbEnd: 'bottom_tip' },
      wireB: { batteryEnd: 'negative', bulbEnd: 'bottom_tip' },
      switchPresent: true,
      switchClosed: false,
    },
  },
  {
    id: 'sw-open-and-same-pole',
    story: '模型走廊裝了控制開關卻點不亮！除了開關還沒壓下，電池兩極接線也跑掉了，修好後按「通電測試！」。',
    initialConfig: {
      wireA: { batteryEnd: 'positive', bulbEnd: 'side_thread' },
      wireB: { batteryEnd: 'positive', bulbEnd: 'bottom_tip' },
      switchPresent: true,
      switchClosed: false,
    },
  },
  {
    id: 'sw-open-and-top-disconnected',
    story: '器材室的警示小燈沒亮！紅線還沒碰到燈泡側邊螺紋、開關也沒壓下，請修好並閉合開關再按「通電測試！」。',
    initialConfig: {
      wireA: { batteryEnd: 'positive', bulbEnd: 'disconnected' },
      wireB: { batteryEnd: 'negative', bulbEnd: 'bottom_tip' },
      switchPresent: true,
      switchClosed: false,
    },
  },
];

export function generateScienceUnit04Stage1Round(
  rng: RngFn = Math.random,
  previousSignature?: string
): ScienceUnit04Stage1Round {
  const [picked] = generateFreshProcedural<ScienceUnit04Stage1Round>({
    deckKey: 'science-4a-unit04:s1',
    count: 1,
    rng,
    prevSignatures: previousSignature ? new Set([previousSignature]) : undefined,
    maxAttemptsPerItem: 25,
    maxHistorySize: 10,
    generator: () => {
      const [fixSeed] = drawFreshItems({
        deckKey: 'science-4a-unit04:s1:fix-wiring',
        pool: FIX_WIRING_SEEDS,
        count: 1,
        getId: (s) => s.id,
        rng,
      });
      const [swSeed] = drawFreshItems({
        deckKey: 'science-4a-unit04:s1:switch-seeds',
        pool: SWITCH_SEEDS,
        count: 1,
        getId: (s) => s.id,
        rng,
      });

      const validOpt: Stage1DiagramOption = {
        id: 'opt-valid',
        variant: 'valid_lit',
        label: '接法 A',
        config: {
          wireA: { batteryEnd: 'positive', bulbEnd: 'side_thread' },
          wireB: { batteryEnd: 'negative', bulbEnd: 'bottom_tip' },
        },
        isValid: true,
        feedback: '選對了！電池正負極分別接上燈泡螺紋和底部錫點，形成安全通路讓燈泡發亮！',
      };

      const openDistractors: Stage1DiagramOption[] = [
        {
          id: 'opt-open-pole',
          variant: 'open_same_battery_pole',
          label: '接法 B',
          config: {
            wireA: { batteryEnd: 'positive', bulbEnd: 'side_thread' },
            wireB: { batteryEnd: 'positive', bulbEnd: 'bottom_tip' },
          },
          isValid: false,
          feedback: '這組兩條線都接在電池正極，負極沒接線形成斷路，燈泡不會亮喔！',
        },
        {
          id: 'opt-open-gap',
          variant: 'open_disconnected',
          label: '接法 B',
          config: {
            wireA: { batteryEnd: 'positive', bulbEnd: 'side_thread' },
            wireB: { batteryEnd: 'negative', bulbEnd: 'disconnected' },
          },
          isValid: false,
          feedback: '這組下面有一條電線沒接到燈泡底部錫點，屬於斷路不會亮喔！',
        },
      ];

      const shortDistractors: Stage1DiagramOption[] = [
        {
          id: 'opt-short-direct',
          variant: 'short_direct',
          label: '接法 C',
          config: {
            wireA: { batteryEnd: 'positive', bulbEnd: 'direct_other_pole' },
            wireB: { batteryEnd: 'negative', bulbEnd: 'bottom_tip' },
          },
          isValid: false,
          feedback: '危險！這組電線直接把電池正負極短接了，會造成短路讓電池發燙，而且燈泡不會亮！',
        },
        {
          id: 'opt-short-bulb',
          variant: 'short_same_bulb',
          label: '接法 C',
          config: {
            wireA: { batteryEnd: 'positive', bulbEnd: 'side_thread' },
            wireB: { batteryEnd: 'negative', bulbEnd: 'side_thread' },
          },
          isValid: false,
          feedback: '兩條線都接在側邊金屬螺紋上，電流沒經過燈絲直接流回電池造成短路發燙喔！',
        },
      ];

      const pickedOpen = pickOne(openDistractors, rng);
      const pickedShort = pickOne(shortDistractors, rng);
      const labels = ['接法 A', '接法 B', '接法 C'];
      const shuffledOptions = shuffle([validOpt, pickedOpen, pickedShort], rng).map((opt, idx) => ({
        ...opt,
        label: labels[idx],
      }));

      // 確認純引擎判定與選項標記 100% 一致
      for (const opt of shuffledOptions) {
        const res = evaluateBasicCircuit(opt.config);
        if (opt.isValid !== res.isLit) {
          throw new Error(`關卡 1 接法選項 ${opt.id} 與 circuitEngine 判定不一致`);
        }
      }

      const sig = `${fixSeed.id}|${pickedOpen.id}|${pickedShort.id}|${swSeed.id}|${shuffledOptions.map((o) => o.id).join(',')}`;

      return {
        signature: sig,
        tasks: [
          {
            id: `s1-${fixSeed.id}`,
            kind: 'fix_wiring',
            title: '任務：修好小燈泡的接點',
            story: fixSeed.story,
            initialConfig: fixSeed.initialConfig,
          },
          {
            id: `s1-pick-${pickedOpen.id}-${pickedShort.id}`,
            kind: 'pick_diagram',
            title: '任務：找出唯一會亮且安全的接法',
            story: '工作台上有 3 種電路接法圖，只有「1 種」會讓小燈泡安全發亮！先看懂每條線怎麼接，再選出來通電測試！',
            options: shuffledOptions,
            correctOptionId: validOpt.id,
          },
          {
            id: `s1-${swSeed.id}`,
            kind: 'switch_circuit',
            title: '任務：接通開關點亮檢修燈',
            story: swSeed.story,
            initialConfig: swSeed.initialConfig,
          },
        ],
      };
    },
    getSignature: (r) => r.signature,
  });

  return picked;
}

// ==================== 關卡 2：材質導電測試台（4-2） ====================

export interface ScienceUnit04Stage2Round {
  signature: string;
  items: MaterialItem[];
}

export function generateScienceUnit04Stage2Round(
  rng: RngFn = Math.random,
  previousSignature?: string
): ScienceUnit04Stage2Round {
  const conductors = MATERIAL_CATALOG.filter((m) => m.isConductor);
  const insulators = MATERIAL_CATALOG.filter((m) => !m.isConductor);

  const [picked] = generateFreshProcedural<ScienceUnit04Stage2Round>({
    deckKey: 'science-4a-unit04:s2',
    count: 1,
    rng,
    prevSignatures: previousSignature ? new Set([previousSignature]) : undefined,
    maxAttemptsPerItem: 25,
    maxHistorySize: 10,
    generator: () => {
      const chosenConductors = drawFreshItems({
        deckKey: 'science-4a-unit04:s2:conductors',
        pool: conductors,
        count: 2,
        getId: (m) => m.id,
        rng,
      });
      const chosenInsulators = drawFreshItems({
        deckKey: 'science-4a-unit04:s2:insulators',
        pool: insulators,
        count: 2,
        getId: (m) => m.id,
        rng,
      });
      const items = shuffle([...chosenConductors, ...chosenInsulators], rng);
      const sig = items.map((i) => i.id).sort().join(',');

      return { signature: sig, items };
    },
    getSignature: (r) => r.signature,
  });

  return picked;
}

// ==================== 關卡 3：棒球場串並聯照明台（4-3） ====================

export interface Stage3BatteryBrightnessTask {
  id: string;
  kind: 'battery_brightness';
  title: string;
  story: string;
  targetBrightness: 'normal' | 'bright';
  initialBattery: BatteryWiring;
}

export interface Stage3BulbParallelRemoveTask {
  id: string;
  kind: 'bulb_parallel_remove';
  title: string;
  story: string;
  initialBulbWiring: 'two_series' | 'two_parallel';
}

export interface Stage3LedPolarityTask {
  id: string;
  kind: 'led_polarity';
  title: string;
  story: string;
  batteryPositiveSide: SideDir;
  initialLedLongLegSide: SideDir;
}

export type ScienceUnit04Stage3Task =
  | Stage3BatteryBrightnessTask
  | Stage3BulbParallelRemoveTask
  | Stage3LedPolarityTask;

export interface ScienceUnit04Stage3Round {
  signature: string;
  tasks: ScienceUnit04Stage3Task[];
}

const BULB_PARALLEL_STORIES: readonly { id: string; story: string }[] = [
  {
    id: 'stadium-towers',
    story: '球場兩座大燈塔不能因為 1 顆燈泡燒壞就全場摸黑！先選好雙燈接法並通電，接著「親手點擊拆掉其中 1 顆燈泡」驗證另一顆會不會照亮！',
  },
  {
    id: 'bullpen-lights',
    story: '夜間牛棚區的兩盞投球照明燈必須互不干擾！先選好雙燈並聯接法通電，再「親手拆掉其中 1 顆燈泡」測試另一顆是否依然發亮！',
  },
  {
    id: 'dugout-lamps',
    story: '球員休息區裝了兩顆檢修燈，萬一壞掉 1 顆也不能整排斷電！先選好雙燈接法通電，再「親手拆掉 1 顆燈泡」驗證防熄燈效果！',
  },
  {
    id: 'tunnel-beacons',
    story: '賽道維修通道的雙引導燈不能一起熄滅！先切到正確的雙燈接法通電，再「親手點擊拆掉 1 顆燈泡」確認另一顆照常發光！',
  },
];

export function generateScienceUnit04Stage3Round(
  rng: RngFn = Math.random,
  previousSignature?: string
): ScienceUnit04Stage3Round {
  const [picked] = generateFreshProcedural<ScienceUnit04Stage3Round>({
    deckKey: 'science-4a-unit04:s3',
    count: 1,
    rng,
    prevSignatures: previousSignature ? new Set([previousSignature]) : undefined,
    maxAttemptsPerItem: 25,
    maxHistorySize: 10,
    generator: () => {
      const targetBrightness: 'normal' | 'bright' = rng() < 0.65 ? 'bright' : 'normal';
      const initialBattery: BatteryWiring =
        targetBrightness === 'bright'
          ? pickOne<BatteryWiring>(['single', 'two_parallel'], rng)
          : 'two_series';

      const [parallelStory] = drawFreshItems({
        deckKey: 'science-4a-unit04:s3:parallel-story',
        pool: BULB_PARALLEL_STORIES,
        count: 1,
        getId: (s) => s.id,
        rng,
      });

      const batteryPositiveSide: SideDir = rng() < 0.5 ? 'left' : 'right';
      // LED 初始故意接反，確保孩子一定要動手翻轉觀察長短腳
      const initialLedLongLegSide: SideDir = batteryPositiveSide === 'left' ? 'right' : 'left';

      const sig = `${targetBrightness}|${initialBattery}|${batteryPositiveSide}|${parallelStory.id}`;

      // 驗證引擎一致性
      const initEval = evaluateSeriesParallelCircuit({
        batteryWiring: initialBattery,
        bulbWiring: 'single',
      });
      if (initEval.bulbBrightness[0] === targetBrightness) {
        throw new Error('關卡 3 電池亮度初始狀態不應直接達標');
      }
      if (evaluateLedCircuit({ batteryPositiveSide, ledLongLegSide: initialLedLongLegSide }).isLit) {
        throw new Error('關卡 3 LED 初始極性不應直接發亮');
      }

      const t1: Stage3BatteryBrightnessTask = {
        id: `s3-bat-${targetBrightness}-${initialBattery}`,
        kind: 'battery_brightness',
        title: '任務：調整電池串並聯亮度',
        story:
          targetBrightness === 'bright'
            ? '夜間全壘打大賽需要「超強亮」探照燈！請選擇能讓單顆燈泡變最亮的電池接法，再按「通電測試！」。'
            : '賽前熱身只需要「標準亮」省電照明！現在太刺眼了，請換成維持標準亮的電池接法，再按「通電測試！」。',
        targetBrightness,
        initialBattery,
      };

      const t2: Stage3BulbParallelRemoveTask = {
        id: `s3-bulb-remove-${parallelStory.id}`,
        kind: 'bulb_parallel_remove',
        title: '任務：並聯防熄燈 ＆ 親手拆燈測試',
        story: parallelStory.story,
        initialBulbWiring: 'two_series',
      };

      const t3: Stage3LedPolarityTask = {
        id: `s3-led-${batteryPositiveSide}`,
        kind: 'led_polarity',
        title: '任務：點亮記分板彩色 LED',
        story: `電池的「正極（＋）」現在位於${batteryPositiveSide === 'left' ? '左邊' : '右邊'}！點擊翻轉 LED 腳位讓長腳與短腳接對方向，再按「通電測試！」。`,
        batteryPositiveSide,
        initialLedLongLegSide,
      };

      return {
        signature: sig,
        tasks: [t1, t2, t3],
      };
    },
    getSignature: (r) => r.signature,
  });

  return picked;
}

// ==================== 關卡 4：用電安全與電池回收站（4-3） ====================

export type RecycleBinType = 'battery_bin' | 'general_recycle';

export interface RecycleItem {
  id: string;
  name: string;
  clue: string;
  bin: RecycleBinType;
  explain: string;
}

export interface Stage4RecycleTask {
  id: string;
  kind: 'battery_recycle';
  title: string;
  story: string;
  items: RecycleItem[];
}

export interface SafetyOption {
  id: string;
  label: string;
  isSafe: boolean;
  safetyScore: number; // 95 安全綠燈；20 危險警鈴
  feedback: string;
}

export interface Stage4SafetyTask {
  id: string;
  kind: 'safety_check';
  title: string;
  story: string;
  options: SafetyOption[];
  safeOptionId: string;
}

export type ScienceUnit04Stage4Task = Stage4RecycleTask | Stage4SafetyTask;

export interface ScienceUnit04Stage4Round {
  signature: string;
  tasks: ScienceUnit04Stage4Task[];
}

const BATTERY_RECYCLE_POOL: RecycleItem[] = [
  {
    id: 'rec-dry',
    name: '用完的 3 號乾電池',
    clue: '遙控器換下來的圓筒乾電池',
    bin: 'battery_bin',
    explain: '乾電池含重金屬，必須投入廢電池專用回收箱！',
  },
  {
    id: 'rec-recharge',
    name: '老化的充電鋰電池',
    clue: '蓄電量衰退的可充電電池',
    bin: 'battery_bin',
    explain: '充電電池更不可混入垃圾車，需交給超商或資源回收點！',
  },
  {
    id: 'rec-button',
    name: '手錶小鈕扣電池',
    clue: '銀色扁扁小小的鈕扣型電池',
    bin: 'battery_bin',
    explain: '別看它體積小！鈕扣電池含重金屬，一定要單獨回收才不會汙染土壤！',
  },
  {
    id: 'rec-lithium',
    name: '膨脹老舊行動電源電池',
    clue: '平板或行動電源拆下的鋰電池芯',
    bin: 'battery_bin',
    explain: '廢鋰電池不可壓碎或丟垃圾車，要交由廢電池專用回收管道妥善處理！',
  },
];

const OTHER_WASTE_POOL: RecycleItem[] = [
  {
    id: 'rec-bottle',
    name: '空寶特瓶',
    clue: '喝完洗淨的透明塑膠水瓶',
    bin: 'general_recycle',
    explain: '空寶特瓶屬於一般塑膠容器回收，不是廢電池喔！',
  },
  {
    id: 'rec-paper',
    name: '舊棒球加油紙板',
    clue: '用過的厚紙板海報',
    bin: 'general_recycle',
    explain: '紙板屬於紙類資源回收，不需放進廢電池箱！',
  },
  {
    id: 'rec-peel',
    name: '吃完的香蕉皮',
    clue: '球場點心剩下的果皮廚餘',
    bin: 'general_recycle',
    explain: '果皮屬於廚餘／一般分類，不是廢電池回收物！',
  },
  {
    id: 'rec-can',
    name: '空鋁罐運動飲料瓶',
    clue: '喝完沖洗乾淨的金屬飲料罐',
    bin: 'general_recycle',
    explain: '空鋁罐屬於一般金屬容器回收，不需要投進廢電池專用回收箱喔！',
  },
];

const SAFETY_SCENARIO_POOL: Omit<Stage4SafetyTask, 'kind'>[] = [
  {
    id: 'safe-wet-hand',
    title: '安全巡檢：剛洗完手想插電風扇',
    story: '比賽中場休息，你剛在洗手台洗完手、雙手還濕答答的，想把休息室的電風扇插頭插上牆壁插座，應該怎麼做？',
    safeOptionId: 'dry-hands-first',
    options: [
      {
        id: 'dry-hands-first',
        label: '先用毛巾把雙手徹底擦乾，再握住插頭絕緣處插穩',
        isSafe: true,
        safetyScore: 96,
        feedback: '滿分安全！水容易導電，雙手擦乾再碰插頭才能徹底避免觸電！',
      },
      {
        id: 'wet-fast',
        label: '只要動作很快，濕手一秒插進去就沒關係',
        isSafe: false,
        safetyScore: 18,
        feedback: '好危險！電流移動速度非常快，手濕濕的就算動作再快也可能觸電！',
      },
      {
        id: 'touch-metal-pin',
        label: '手指先捏著金屬插腳對準孔洞推下去',
        isSafe: false,
        safetyScore: 15,
        feedback: '千萬不行！手指碰到金屬插腳非常容易直接觸電！',
      },
    ],
  },
  {
    id: 'safe-overload',
    title: '安全巡檢：延長線插滿高耗電電器',
    story: '球場休息室只有一條舊延長線，隊友想同時插上吹風機、電鍋、烤箱和熱水壺一起開，巡檢官你該怎麼處理？',
    safeOptionId: 'split-outlets',
    options: [
      {
        id: 'split-outlets',
        label: '立刻阻止！高耗電電器不可擠在同一條延長線，要分開插座或輪流使用',
        isSafe: true,
        safetyScore: 95,
        feedback: '太專業了！避免延長線過載發燙起火，高耗電電器一定要分開使用！',
      },
      {
        id: 'stack-adapters',
        label: '再多接兩個三轉多轉接頭，全部插滿滿比較方便',
        isSafe: false,
        safetyScore: 14,
        feedback: '警鈴大響！同一條延長線接太多高耗電電器會過載發熱，容易引發電線走火！',
      },
      {
        id: 'cover-with-towel',
        label: '如果延長線摸起來燙燙的，拿毛巾蓋起來就好',
        isSafe: false,
        safetyScore: 16,
        feedback: '更危險！電線發燙表示超載了，蓋上毛巾會讓熱散不掉更容易起火！',
      },
    ],
  },
  {
    id: 'safe-unplug',
    title: '安全巡檢：整理休息室拔插頭',
    story: '練完球要收起充電器和吹風機，把插頭從牆壁插座拔下來時，哪一種姿勢最安全？',
    safeOptionId: 'hold-plug-body',
    options: [
      {
        id: 'hold-plug-body',
        label: '手握住「插頭塑膠本體」穩穩水平拔出來',
        isSafe: true,
        safetyScore: 95,
        feedback: '正確！握住插頭本體拔除才不會拉斷內部銅線造成短路！',
      },
      {
        id: 'yank-cord',
        label: '站在兩步外直接用力拉扯電線把插頭扯下來',
        isSafe: false,
        safetyScore: 20,
        feedback: '不可以拉電線喔！拉扯容易讓內部銅線斷裂或絕緣皮破損，引起走火！',
      },
      {
        id: 'metal-scissor',
        label: '如果插頭很緊，拿金屬剪刀插進縫隙撬開',
        isSafe: false,
        safetyScore: 12,
        feedback: '非常危險！金屬剪刀是導體，伸進插座縫隙會立刻造成觸電與火花！',
      },
    ],
  },
  {
    id: 'safe-broken-wire',
    title: '安全巡檢：發現電線外皮破損',
    story: '你在置物櫃後面發現一條檯燈電線的外皮磨破了，已經看得到裡面亮亮的金屬銅線，該怎麼辦？',
    safeOptionId: 'stop-and-report',
    options: [
      {
        id: 'stop-and-report',
        label: '立刻停止使用並請大人拔除電源、更換安全新電線',
        isSafe: true,
        safetyScore: 98,
        feedback: '完全正確！裸露銅線極易短路或觸電，發現破損一定要立刻停用並交給大人處理！',
      },
      {
        id: 'tape-paper',
        label: '拿普通衛生紙包一圈繼續插電使用',
        isSafe: false,
        safetyScore: 18,
        feedback: '不行喔！衛生紙不防火也不絕緣防護，裸露電線繼續通電非常危險！',
      },
      {
        id: 'touch-check',
        label: '先插電再用手摸摸看銅線會不會電人',
        isSafe: false,
        safetyScore: 10,
        feedback: '絕對禁止用手測試裸露通電銅線，會造成嚴重觸電傷害！',
      },
    ],
  },
  {
    id: 'safe-socket-cover',
    title: '安全巡檢：好奇弟弟拿金屬迴紋針玩插座',
    story: '休息室裡的小弟弟拿著金屬迴紋針，正準備往牆壁插座的小孔裡戳進去，你應該怎麼做？',
    safeOptionId: 'stop-explain-conductor',
    options: [
      {
        id: 'stop-explain-conductor',
        label: '立刻溫柔制止並收好迴紋針，告訴他金屬會導電、戳插座會觸電',
        isSafe: true,
        safetyScore: 98,
        feedback: '你是最佳安全守護者！金屬迴紋針是導體，千萬不能插入插座！',
      },
      {
        id: 'watch-curious',
        label: '在旁邊看他戳進去會不會冒火花',
        isSafe: false,
        safetyScore: 10,
        feedback: '非常危險！一定要第一時間制止，避免發生嚴重觸電事故！',
      },
      {
        id: 'give-aluminum',
        label: '換成鋁箔紙捲起來給他戳比較軟',
        isSafe: false,
        safetyScore: 12,
        feedback: '鋁箔紙同樣是金屬導體，插入插座一樣會嚴重觸電喔！',
      },
    ],
  },
  {
    id: 'safe-bathroom',
    title: '安全巡檢：剛洗完澡在潮濕浴室吹頭髮',
    story: '剛洗完澡時浴室地板還積滿水、水氣很重，想用吹風機把頭髮吹乾，哪一種做法最安全？',
    safeOptionId: 'dry-outside-room',
    options: [
      {
        id: 'dry-outside-room',
        label: '先擦乾身體與雙手，走到乾燥的客廳或房間再插電吹頭髮',
        isSafe: true,
        safetyScore: 97,
        feedback: '滿分安全！遠離積水與潮濕水氣再使用電器，可以徹底預防漏電觸電！',
      },
      {
        id: 'stand-puddle',
        label: '赤腳踩在濕地板上，直接拿吹風機靠著水龍頭吹',
        isSafe: false,
        safetyScore: 14,
        feedback: '超危險！潮濕地板和水氣很容易導電，在積水旁用插電吹風機極易觸電！',
      },
      {
        id: 'pull-extension-bath',
        label: '從房間拉一條普通延長線放在浴室地板上插吹風機',
        isSafe: false,
        safetyScore: 12,
        feedback: '絕對不行！普通延長線一旦濺到水會立刻短路冒火花甚至漏電！',
      },
    ],
  },
  {
    id: 'safe-dust-plug',
    title: '安全巡檢：長期沒拔的插頭積滿厚灰塵',
    story: '大掃除時發現電視櫃後面的插座和插頭縫隙積滿厚厚灰塵與毛絮，應該怎麼安全清潔？',
    safeOptionId: 'unplug-dry-wipe',
    options: [
      {
        id: 'unplug-dry-wipe',
        label: '請大人先關閉電源並拔下插頭，再用乾燥抹布或乾刷清理灰塵',
        isSafe: true,
        safetyScore: 96,
        feedback: '好細心！灰塵吸濕可能造成積汙導電走火，斷電後用乾布擦拭最安全！',
      },
      {
        id: 'spray-water-clean',
        label: '直接對著插著電的插座噴清潔液和清水沖乾淨',
        isSafe: false,
        safetyScore: 10,
        feedback: '非常危險！水與清潔液都會導電，對通電插座噴水會引發短路與觸電！',
      },
      {
        id: 'poke-metal-brush',
        label: '不用拔插頭，拿細鐵絲伸進插孔把灰塵挖出來',
        isSafe: false,
        safetyScore: 12,
        feedback: '絕對不行！細鐵絲是金屬導體，插進通電插座會瞬間觸電！',
      },
    ],
  },
  {
    id: 'safe-thunder',
    title: '安全巡檢：把電線壓在重桌腳與地毯下',
    story: '整理教室時覺得延長線擺在地上有點亂，有人提議把電線捆成緊緊一團再壓在重鐵櫃下面，你該怎麼建議？',
    safeOptionId: 'keep-cord-flat-free',
    options: [
      {
        id: 'keep-cord-flat-free',
        label: '不可重壓或緊捆電線！應把電線平順展開、沿牆邊走線避免重物壓損',
        isSafe: true,
        safetyScore: 95,
        feedback: '太專業了！重壓與緊捆電線會讓銅線受損且散熱不良，平順擺放才安全！',
      },
      {
        id: 'tie-tight-knot',
        label: '把電線緊緊打死結捆成小球，再壓在重沙發下就看不見了',
        isSafe: false,
        safetyScore: 16,
        feedback: '很危險喔！電線捆緊不易散熱、被重物壓迫又會損壞外皮，容易過熱走火！',
      },
      {
        id: 'nail-through-cord',
        label: '直接拿鐵釘釘穿電線中間把它固定在木板上',
        isSafe: false,
        safetyScore: 10,
        feedback: '千萬不行！鐵釘刺穿絕緣層會直接造成金屬短路與火災危險！',
      },
    ],
  },
];

export function generateScienceUnit04Stage4Round(
  rng: RngFn = Math.random,
  previousSignature?: string
): ScienceUnit04Stage4Round {
  const [picked] = generateFreshProcedural<ScienceUnit04Stage4Round>({
    deckKey: 'science-4a-unit04:s4',
    count: 1,
    rng,
    prevSignatures: previousSignature ? new Set([previousSignature]) : undefined,
    maxAttemptsPerItem: 25,
    maxHistorySize: 10,
    generator: () => {
      const batteries = drawFreshItems({
        deckKey: 'science-4a-unit04:s4:battery-recycle',
        pool: BATTERY_RECYCLE_POOL,
        count: 2,
        getId: (i) => i.id,
        rng,
      });
      const others = drawFreshItems({
        deckKey: 'science-4a-unit04:s4:other-waste',
        pool: OTHER_WASTE_POOL,
        count: 2,
        getId: (i) => i.id,
        rng,
      });
      const items = shuffle([...batteries, ...others], rng);

      const pickedSafety = drawFreshItems({
        deckKey: 'science-4a-unit04:s4:safety',
        pool: SAFETY_SCENARIO_POOL,
        count: 2,
        getId: (s) => s.id,
        rng,
      });
      const safetyTasks: Stage4SafetyTask[] = pickedSafety.map((s) => ({
        ...s,
        kind: 'safety_check',
        options: shuffle(s.options, rng),
      }));

      const sig = `${items.map((i) => i.id).sort().join(',')}|${safetyTasks.map((t) => t.id).join(',')}`;

      return {
        signature: sig,
        tasks: [
          {
            id: `s4-rec-${items.map((i) => i.id).join('-')}`,
            kind: 'battery_recycle',
            title: '任務：廢電池資源分類站',
            story: '賽後整理出 4 樣廢棄物，請把它們正確分類到「廢電池專用回收箱」或「其他資源／一般分類」！',
            items,
          },
          safetyTasks[0],
          safetyTasks[1],
        ],
      };
    },
    getSignature: (r) => r.signature,
  });

  return picked;
}

// ==================== 關卡 5：首席電機工程師邏輯挑戰室 ====================

export type CircuitMythKind =
  | 'bulb_series_brighter'
  | 'led_any_direction'
  | 'battery_parallel_double'
  | 'wet_hand_fast';

export interface Stage5CircuitMythTask {
  id: string;
  kind: 'myth_detective';
  mythKind: CircuitMythKind;
  title: string;
  technicianClaim: string;
  expectedVerdict: 'correct' | 'wrong';
  reasons: { id: string; text: string; isCorrect: boolean }[];
  correctReasonId: string;
}

export type FaultCircuitKind =
  | 'insulator_clip'
  | 'led_reversed'
  | 'series_broken_bulb'
  | 'same_bulb_contact';

export interface Stage5FaultInferTask {
  id: string;
  kind: 'fault_infer';
  faultKind: FaultCircuitKind;
  title: string;
  story: string;
  symptom: string;
  /** 畫面上標記為 ① ② ③ 的三個檢修點選項，唯一正解 */
  probes: { id: string; label: string; isFault: boolean; explanation: string }[];
  correctProbeId: string;
}

export interface Stage5StadiumDirectorTask {
  id: string;
  kind: 'stadium_director';
  title: string;
  story: string;
  spec: StadiumPowerSpec;
  validPlanCount: number;
}

export interface ScienceUnit04Stage5Round {
  signature: string;
  mythTask: Stage5CircuitMythTask;
  faultTask: Stage5FaultInferTask;
  directorTask: Stage5StadiumDirectorTask;
}

const CIRCUIT_MYTH_BANK: Omit<Stage5CircuitMythTask, 'kind'>[] = [
  {
    id: 'myth-bulb-series',
    mythKind: 'bulb_series_brighter',
    title: '菜鳥技師抓錯偵探：兩顆燈泡串聯會更亮？',
    technicianClaim:
      '菜鳥技師說：「用同一顆電池，把兩顆小燈泡串聯在一起，燈泡就會變成原本的兩倍亮！」',
    expectedVerdict: 'wrong',
    correctReasonId: 'r-series-dimmer',
    reasons: [
      {
        id: 'r-series-dimmer',
        text: '同一顆電池串聯兩顆燈泡時電力要平分，兩顆燈泡反而會比單顆燈泡更暗',
        isCorrect: true,
      },
      {
        id: 'r-series-explode',
        text: '兩顆燈泡串聯後只有第一顆會亮，第二顆永遠不會發光',
        isCorrect: false,
      },
      {
        id: 'r-series-same',
        text: '燈泡數量不管接幾顆，亮度永遠完全一模一樣',
        isCorrect: false,
      },
    ],
  },
  {
    id: 'myth-bulb-series-remove',
    mythKind: 'bulb_series_brighter',
    title: '菜鳥技師抓錯偵探：串聯拔一顆另一顆照亮？',
    technicianClaim:
      '菜鳥技師說：「把兩顆燈泡串聯接好後，就算拆掉第 1 顆燈泡，第 2 顆燈泡還是會自己繼續發亮！」',
    expectedVerdict: 'wrong',
    correctReasonId: 'r-series-all-off',
    reasons: [
      {
        id: 'r-series-all-off',
        text: '燈泡串聯共用同一條迴路，拔掉任一顆就會整條斷路，另一顆也會熄滅；並聯才會繼續亮',
        isCorrect: true,
      },
      {
        id: 'r-series-brighter-left',
        text: '拔掉第 1 顆後電力都集中到第 2 顆，所以第 2 顆會變得更刺眼',
        isCorrect: false,
      },
      {
        id: 'r-series-need-no-wire',
        text: '只要電池還有電，不用形成迴路燈泡也能隔空發亮',
        isCorrect: false,
      },
    ],
  },
  {
    id: 'myth-led-polarity',
    mythKind: 'led_any_direction',
    title: '菜鳥技師抓錯偵探：LED 不分正負極？',
    technicianClaim:
      '菜鳥技師說：「LED 跟普通小燈泡一樣，長腳和短腳隨便接在電池哪一邊都一定會發亮！」',
    expectedVerdict: 'wrong',
    correctReasonId: 'r-led-polarity',
    reasons: [
      {
        id: 'r-led-polarity',
        text: 'LED 有方向性，必須把長腳（正極）接電池正極、短腳（負極）接電池負極才會亮',
        isCorrect: true,
      },
      {
        id: 'r-led-two-batteries',
        text: 'LED 只要換成塑膠電線接起來就不會分正負極',
        isCorrect: false,
      },
      {
        id: 'r-led-short-positive',
        text: 'LED 剛好相反，要短腳接正極、長腳接負極才會發亮',
        isCorrect: false,
      },
    ],
  },
  {
    id: 'myth-led-short-pos',
    mythKind: 'led_any_direction',
    title: '菜鳥技師抓錯偵探：LED 短腳要接正極？',
    technicianClaim:
      '菜鳥技師說：「我記得 LED 比較短的那隻腳才是正極，所以短腳接電池正極、長腳接負極才會亮！」',
    expectedVerdict: 'wrong',
    correctReasonId: 'r-led-long-is-pos',
    reasons: [
      {
        id: 'r-led-long-is-pos',
        text: '記反囉！LED 是「長腳為正極（＋）、短腳為負極（－）」，必須長腳接電池正極才會發光',
        isCorrect: true,
      },
      {
        id: 'r-led-both-same',
        text: 'LED 兩隻腳其實都是正極，只要隨便接其中一隻就會亮',
        isCorrect: false,
      },
      {
        id: 'r-led-no-battery',
        text: 'LED 只要放在檯燈下面照光就會發亮，完全不需要接電池',
        isCorrect: false,
      },
    ],
  },
  {
    id: 'myth-bat-parallel',
    mythKind: 'battery_parallel_double',
    title: '菜鳥技師抓錯偵探：電池並聯會變兩倍亮？',
    technicianClaim:
      '菜鳥技師說：「把兩顆電池並聯（正極接正極、負極接負極），小燈泡就會立刻變兩倍亮！」',
    expectedVerdict: 'wrong',
    correctReasonId: 'r-bat-parallel-normal',
    reasons: [
      {
        id: 'r-bat-parallel-normal',
        text: '電池並聯時燈泡亮度跟單顆電池一樣維持標準亮（只是電力撐更久），串聯才會變更亮',
        isCorrect: true,
      },
      {
        id: 'r-bat-parallel-off',
        text: '兩顆電池並聯在一起會互相抵消，燈泡完全不會亮',
        isCorrect: false,
      },
      {
        id: 'r-bat-parallel-dim',
        text: '兩顆電池並聯會讓燈泡比單顆電池還要更暗',
        isCorrect: false,
      },
    ],
  },
  {
    id: 'myth-bat-series-reverse',
    mythKind: 'battery_parallel_double',
    title: '菜鳥技師抓錯偵探：電池正對正也能變亮？',
    technicianClaim:
      '菜鳥技師說：「把兩顆電池串聯時，只要兩顆正極緊緊頂著正極放進電池盒，燈泡就會變更亮！」',
    expectedVerdict: 'wrong',
    correctReasonId: 'r-bat-series-order',
    reasons: [
      {
        id: 'r-bat-series-order',
        text: '電池串聯必須「一顆正極接下一顆負極」同方向排列才能加成變亮，正對正會互相抵消不亮',
        isCorrect: true,
      },
      {
        id: 'r-bat-any-order',
        text: '只要有裝兩顆電池，不管方向怎麼放燈泡都會變兩倍亮',
        isCorrect: false,
      },
      {
        id: 'r-bat-plastic-wrap',
        text: '把電池中間夾一張厚紙板才能讓電流順利通過',
        isCorrect: false,
      },
    ],
  },
  {
    id: 'myth-wet-hand',
    mythKind: 'wet_hand_fast',
    title: '菜鳥技師抓錯偵探：手濕動作快不觸電？',
    technicianClaim:
      '菜鳥技師說：「剛洗完手雖然濕濕的，但只要動作夠快、一秒內把插頭拔掉就絕對不會觸電！」',
    expectedVerdict: 'wrong',
    correctReasonId: 'r-water-conducts',
    reasons: [
      {
        id: 'r-water-conducts',
        text: '自來水容易導電且電流極快，不管動作多快，手濕碰插頭都有觸電危險，必須先擦乾手',
        isCorrect: true,
      },
      {
        id: 'r-only-hot-water',
        text: '只有熱水會導電，冷水洗手後碰插頭就完全沒事',
        isCorrect: false,
      },
      {
        id: 'r-unplug-safe',
        text: '插頭只要準備拔下來就不會有電，所以濕手拔插頭很安全',
        isCorrect: false,
      },
    ],
  },
  {
    id: 'myth-yank-cord-ok',
    mythKind: 'wet_hand_fast',
    title: '菜鳥技師抓錯偵探：拉電線拔插頭更快？',
    technicianClaim:
      '菜鳥技師說：「拔插頭時直接握著遠處的電線用力往外一拉，不但最省力而且完全不會傷到電線！」',
    expectedVerdict: 'wrong',
    correctReasonId: 'r-hold-plug-not-cord',
    reasons: [
      {
        id: 'r-hold-plug-not-cord',
        text: '拉扯電線會讓內部銅線斷裂或絕緣層受損引起短路走火，拔插頭必須握住插頭本體',
        isCorrect: true,
      },
      {
        id: 'r-cord-unbreakable',
        text: '電線外皮是鋼鐵做的，用力拉扯反而會讓電線更牢固',
        isCorrect: false,
      },
      {
        id: 'r-pull-from-far',
        text: '拉電線拔插頭比握插頭本體更能保護插座不受損',
        isCorrect: false,
      },
    ],
  },
];

const FAULT_INFER_BANK: Omit<Stage5FaultInferTask, 'kind'>[] = [
  {
    id: 'fault-insulator-clip',
    faultKind: 'insulator_clip',
    title: '故障電路除錯逆推：通電卻整組暗黑',
    story: '檢查這張實驗電路圖！電池有電、燈泡也是好的、兩端接點都接穩了，但通電後燈泡卻完全不亮。真正故障點在哪一處？',
    symptom: '現象：通電後小燈泡完全不亮，電池也沒有發燙。',
    correctProbeId: 'probe-2',
    probes: [
      {
        id: 'probe-1',
        label: '① 電池正負極方向',
        isFault: false,
        explanation: '一般小燈泡沒有正負極之分，電池方向沒問題喔！',
      },
      {
        id: 'probe-2',
        label: '② 測試夾中間夾著塑膠尺',
        isFault: true,
        explanation: '答對了！塑膠尺是不良導體，把電流擋住形成斷路，換成導體才通電！',
      },
      {
        id: 'probe-3',
        label: '③ 燈泡螺紋與底部錫點接線',
        isFault: false,
        explanation: '兩條線已正確分開接在側邊螺紋與底部錫點，不是這裡出錯！',
      },
    ],
  },
  {
    id: 'fault-insulator-rubber',
    faultKind: 'insulator_clip',
    title: '故障電路除錯逆推：橡皮筋無法通電',
    story: '實驗組想用生活用品接起電路缺口，但電池與燈泡都正常，接上待測物後燈泡卻一點反應都沒有！找出故障點。',
    symptom: '現象：接妥迴路後燈泡完全不亮，電池維持室溫。',
    correctProbeId: 'probe-2',
    probes: [
      {
        id: 'probe-1',
        label: '① 電池盒金屬彈片',
        isFault: false,
        explanation: '金屬彈片是良導體且緊貼電池兩極，沒有問題喔！',
      },
      {
        id: 'probe-2',
        label: '② 缺口中間夾了乾燥橡皮擦',
        isFault: true,
        explanation: '精準找到！乾燥橡皮擦是不良導體（絕緣體），電流過不去才形成斷路！',
      },
      {
        id: 'probe-3',
        label: '③ 連接燈座的銅線',
        isFault: false,
        explanation: '銅線是優良導體且兩端接牢，不是這裡出問題！',
      },
    ],
  },
  {
    id: 'fault-led-reversed',
    faultKind: 'led_reversed',
    title: '故障電路除錯逆推：彩色 LED 不肯亮',
    story: '這組電路用的是彩色 LED，開關已經壓下閉合、銅線也全都接緊，但通電後 LED 卻一點光也沒有。找出唯一的問題點！',
    symptom: '現象：開關已壓下、電池滿電，LED 卻完全熄滅。',
    correctProbeId: 'probe-3',
    probes: [
      {
        id: 'probe-1',
        label: '① 壓下閉合的金屬開關',
        isFault: false,
        explanation: '開關已經壓下導通了，電流可以通過開關喔！',
      },
      {
        id: 'probe-2',
        label: '② 連接開關的銅導線',
        isFault: false,
        explanation: '銅導線是優良導體，兩端都接得很穩喔！',
      },
      {
        id: 'probe-3',
        label: '③ LED 長腳接到電池負極（極性反接）',
        isFault: true,
        explanation: '完全正確！LED 長腳必須接電池正極（＋）、短腳接負極（－），反接就會不亮！',
      },
    ],
  },
  {
    id: 'fault-led-short-pos',
    faultKind: 'led_reversed',
    title: '故障電路除錯逆推：記分板紅光 LED 熄火',
    story: '記分板換上全新紅光 LED 後，電源與導線都已檢查正常，按開關卻完全沒反應！哪一處接錯了？',
    symptom: '現象：電源滿電且迴路封閉，但紅光 LED 不發光。',
    correctProbeId: 'probe-3',
    probes: [
      {
        id: 'probe-1',
        label: '① 兩顆串聯的新電池',
        isFault: false,
        explanation: '兩顆新電池正負極依序串聯，電力供應正常喔！',
      },
      {
        id: 'probe-2',
        label: '② 鱷魚夾金屬夾口',
        isFault: false,
        explanation: '金屬夾口能良好導電且夾緊接腳，不是這裡故障！',
      },
      {
        id: 'probe-3',
        label: '③ LED 短腳連到了電池正極（方向接反）',
        isFault: true,
        explanation: '抓到了！LED 短腳是負極，應該改接電池負極、長腳接正極才會亮起來！',
      },
    ],
  },
  {
    id: 'fault-series-bulb',
    faultKind: 'series_broken_bulb',
    title: '故障電路除錯逆推：雙燈為何同時全滅？',
    story: '兩顆小燈泡原本串聯亮著，結果 1 號燈泡不小心鬆脫熄滅後，連原本完好的 2 號燈泡也一起變黑了！問題關鍵在哪裡？',
    symptom: '現象：1 號燈泡鬆脫後，完好的 2 號燈泡跟著瞬間熄滅。',
    correctProbeId: 'probe-2',
    probes: [
      {
        id: 'probe-1',
        label: '① 電池沒電了',
        isFault: false,
        explanation: '電池剛剛還能同時點亮兩顆燈泡，並不是電池突然沒電喔！',
      },
      {
        id: 'probe-2',
        label: '② 兩顆燈泡採串聯接法，1 號鬆脫讓整條通路斷開',
        isFault: true,
        explanation: '精準推理！串聯只有一條路徑，任一顆燈泡鬆脫或燒壞就會讓整個迴路變成斷路！',
      },
      {
        id: 'probe-3',
        label: '③ 2 號燈泡被傳染燒壞了',
        isFault: false,
        explanation: '2 號燈泡其實完好無缺，只是串聯路徑被 1 號斷開了！',
      },
    ],
  },
  {
    id: 'fault-series-burnt-filament',
    faultKind: 'series_broken_bulb',
    title: '故障電路除錯逆推：聖誕小燈串整排熄燈',
    story: '教室裝飾用的串聯小燈串原本全亮，其中一顆燈泡燈絲燒斷後，整串燈泡竟全部熄滅！關鍵原因是什麼？',
    symptom: '現象：單顆燈泡燈絲燒斷，整排燈串同時熄滅。',
    correctProbeId: 'probe-2',
    probes: [
      {
        id: 'probe-1',
        label: '① 插頭自己掉了出來',
        isFault: false,
        explanation: '電源仍穩穩接好，並不是插頭脫落喔！',
      },
      {
        id: 'probe-2',
        label: '② 燈串採串聯單一迴路，一顆燒斷使整條變成斷路',
        isFault: true,
        explanation: '完全正確！串聯電路只要一處斷開，電流就無法流通，整排燈泡都會熄滅！',
      },
      {
        id: 'probe-3',
        label: '③ 其他燈泡太累同時休眠',
        isFault: false,
        explanation: '其他燈泡本身沒壞，只要換好燒斷的那顆或改採並聯就能亮起！',
      },
    ],
  },
  {
    id: 'fault-same-contact',
    faultKind: 'same_bulb_contact',
    title: '故障電路除錯逆推：燈不亮但電池好燙！',
    story: '通電不到幾秒，小燈泡完全沒有亮，手摸旁邊的電池卻發現開始發燙！趕快從圖中找出造成危險短路的關鍵點！',
    symptom: '現象：燈泡不亮，電池卻迅速發燙！',
    correctProbeId: 'probe-3',
    probes: [
      {
        id: 'probe-1',
        label: '① 開關沒有壓下去',
        isFault: false,
        explanation: '如果開關沒壓下是斷路，電池不會發燙喔！',
      },
      {
        id: 'probe-2',
        label: '② 電線太長了',
        isFault: false,
        explanation: '電線長度不會造成燈泡不亮又電池發燙喔！',
      },
      {
        id: 'probe-3',
        label: '③ 兩條導線同時接在燈泡側邊螺紋，沒經過燈絲形成短路',
        isFault: true,
        explanation: '太厲害了！兩線同接側邊螺紋會讓正負極直接短接、電流不經燈絲造成短路發燙！',
      },
    ],
  },
  {
    id: 'fault-same-bottom-tip',
    faultKind: 'same_bulb_contact',
    title: '故障電路除錯逆推：底部錫點同接發熱',
    story: '檢修台接通電源後，燈泡絲毫沒亮，但導線與電池卻很快變熱！找出哪一個檢修點造成短路。',
    symptom: '現象：燈泡不亮，導線與電池迅速升溫發燙！',
    correctProbeId: 'probe-3',
    probes: [
      {
        id: 'probe-1',
        label: '① 玻璃燈罩太厚了',
        isFault: false,
        explanation: '玻璃燈罩不會影響電流是否通過燈絲喔！',
      },
      {
        id: 'probe-2',
        label: '② 電池裝反了方向',
        isFault: false,
        explanation: '傳統小燈泡不分正負極，電池反過來裝一樣會亮且不會短路！',
      },
      {
        id: 'probe-3',
        label: '③ 正負極兩條線都壓在底部錫點上，形成短路',
        isFault: true,
        explanation: '答對了！兩線同壓底部錫點使電流繞過燈絲直接回電池造成短路，應一接螺紋一接錫點！',
      },
    ],
  },
];

export function generateScienceUnit04Stage5Round(
  rng: RngFn = Math.random,
  previousSignature?: string
): ScienceUnit04Stage5Round {
  const conductors = MATERIAL_CATALOG.filter((m) => m.isConductor);
  const insulators = MATERIAL_CATALOG.filter((m) => !m.isConductor);

  const [picked] = generateFreshProcedural<ScienceUnit04Stage5Round>({
    deckKey: 'science-4a-unit04:s5',
    count: 1,
    rng,
    prevSignatures: previousSignature ? new Set([previousSignature]) : undefined,
    maxAttemptsPerItem: 25,
    maxHistorySize: 10,
    generator: () => {
      const [mythRaw] = drawFreshItems({
        deckKey: 'science-4a-unit04:s5:myth',
        pool: CIRCUIT_MYTH_BANK,
        count: 1,
        getId: (m) => m.id,
        rng,
      });
      const mythTask: Stage5CircuitMythTask = {
        ...mythRaw,
        kind: 'myth_detective',
        reasons: shuffle(mythRaw.reasons, rng),
      };

      const [faultRaw] = drawFreshItems({
        deckKey: 'science-4a-unit04:s5:fault',
        pool: FAULT_INFER_BANK,
        count: 1,
        getId: (f) => f.id,
        rng,
      });
      const faultTask: Stage5FaultInferTask = {
        ...faultRaw,
        kind: 'fault_infer',
        probes: faultRaw.probes,
      };

      const requiredBrightness: 'normal' | 'bright' = rng() < 0.55 ? 'bright' : 'normal';
      const pickedConductors = drawFreshItems({
        deckKey: 'science-4a-unit04:s5:cond',
        pool: conductors,
        count: 2,
        getId: (m) => m.id,
        rng,
      });
      const pickedInsulators = drawFreshItems({
        deckKey: 'science-4a-unit04:s5:ins',
        pool: insulators,
        count: 2,
        getId: (m) => m.id,
        rng,
      });
      const materialChoices: MaterialId[] = shuffle(
        [...pickedConductors, ...pickedInsulators],
        rng
      ).map((m) => m.id);

      const spec: StadiumPowerSpec = {
        id: `stadium-${requiredBrightness}-${materialChoices.join('-')}`,
        title: requiredBrightness === 'bright' ? '冠軍夜賽超強照明配電' : '例行夜賽標準防黑配電',
        requiredBrightness,
        requireFaultTolerance: true,
        materialChoices,
      };

      const validPlans = findValidStadiumPlans(spec);
      if (validPlans.length < 2) {
        throw new Error(`棒球場配電總監題 ${spec.id} 合法解少於 2 組`);
      }

      const directorTask: Stage5StadiumDirectorTask = {
        id: `s5-dir-${spec.id}`,
        kind: 'stadium_director',
        title: `棒球場配電總監：${spec.title}`,
        story:
          requiredBrightness === 'bright'
            ? '夜間冠軍戰開打！球場需要「超強亮」雙燈塔照明、其中 1 顆燈泡燒壞時另一顆絕不能熄滅，並從 4 種材料挑 1 種導體做開關！配好後按「送電＋單燈故障驗收」！'
            : '夜間例行賽需要至少「標準亮」雙燈塔照明、其中 1 顆燈泡燒壞時另一顆仍須照亮，並從 4 種材料挑 1 種導體做開關！配好後按「送電＋單燈故障驗收」！',
        spec,
        validPlanCount: validPlans.length,
      };

      const sig = `${mythTask.id}|${faultTask.id}|${requiredBrightness}|${pickedConductors
        .map((c) => c.id)
        .sort()
        .join(',')}`;

      return {
        signature: sig,
        mythTask,
        faultTask,
        directorTask,
      };
    },
    getSignature: (r) => r.signature,
  });

  return picked;
}

export type Sci4Stage5NewTask = ContradictionCourtQuestion | CausalDominoQuestion;
export type Sci4Stage5ClassicTask =
  | { kind: 'myth'; task: Stage5CircuitMythTask }
  | { kind: 'fault'; task: Stage5FaultInferTask };

export interface Sci4Stage5DynamicRound {
  signature: string;
  newKind: CausalThinkingGameKind;
  classicSlot: ClassicLogicSlot;
  newTask: Sci4Stage5NewTask;
  classicTask: Sci4Stage5ClassicTask;
  directorTask: Stage5StadiumDirectorTask;
}

/**
 * 自然 U4《電路好好玩》第 5 關「動態 5 選 3」輪替池出題器：
 * 1. 新思維題（矛盾法庭 ↔ 因果骨牌排序，相鄰輪次優先切換）
 * 2. 既有經典邏輯題（菜鳥技師抓錯偵探 或 故障電路除錯逆推 隨機抽）
 * 3. 既有開放式多解棒球場配電總監壓軸（100% 保留）
 */
export function generateScienceUnit04Stage5DynamicRound(
  rng: RngFn = Math.random,
  options: CausalStage5PoolOptions = {}
): Sci4Stage5DynamicRound {
  const [newTask, classicTask, directorTask] = composeCausalStage5DynamicRound<
    ContradictionCourtQuestion,
    CausalDominoQuestion,
    { kind: 'myth'; task: Stage5CircuitMythTask },
    { kind: 'fault'; task: Stage5FaultInferTask },
    Stage5StadiumDirectorTask
  >(
    rng,
    {
      buildContradictionCourt: () => generateSci4ContradictionCourt(rng, options.prevSignatures),
      buildCausalDomino: () => generateSci4CausalDomino(rng, options.prevSignatures),
      buildClassicRound: () => {
        const classic = generateScienceUnit04Stage5Round(rng);
        return [
          { kind: 'myth', task: classic.mythTask },
          { kind: 'fault', task: classic.faultTask },
          classic.directorTask,
        ] as const;
      },
    },
    options
  );

  const classicSlot: ClassicLogicSlot =
    classicTask.kind === 'myth' ? 'detective' : 'reverse_or_elim';

  return {
    signature: `${newTask.signature}||${classicTask.task.id}||${directorTask.id}`,
    newKind: newTask.kind,
    classicSlot,
    newTask,
    classicTask,
    directorTask,
  };
}

// 供型別引用確認
export type { BulbBrightness };
