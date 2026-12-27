import {
  composeStage5DynamicRound,
  type ContradictionCourtQuestion,
  type Stage5PoolOptions,
} from '../../../components/thinking';
import { drawFreshItems, generateFreshProcedural } from '../../../utils/antiRepeatDeck';
import {
  generateUnit10ContradictionCourt,
  generateUnit10QuestionAsker,
  type Unit10QuestionAskerQuestion,
} from './unit10ThinkingGenerators';

export type Unit10RngFn = () => number;

function randInt(min: number, max: number, rng: Unit10RngFn): number {
  return min + Math.floor(rng() * (max - min + 1));
}

function pickOne<T>(items: readonly T[], rng: Unit10RngFn): T {
  return items[Math.floor(rng() * items.length)];
}

function shuffle<T>(items: readonly T[], rng: Unit10RngFn): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function pickDistinct<T>(
  deckKey: string,
  generator: () => T,
  signatureOf: (item: T) => string,
  avoidSignatures: Set<string>,
  maxAttempts: number = 40
): T {
  const [picked] = generateFreshProcedural<T>({
    deckKey,
    count: 1,
    generator: () => generator(),
    getSignature: signatureOf,
    prevSignatures: avoidSignatures,
    maxAttemptsPerItem: maxAttempts,
    maxHistorySize: 12,
  });
  return picked;
}

const PLAYER_GROUPS: readonly [string, string, string, string][] = [
  ['阿傑', '小豪', '大宇', '志明'],
  ['小翔', '阿凱', '承恩', '子軒'],
  ['威廷', '柏翰', '冠宇', '宥辰'],
  ['品睿', '彥廷', '柏宇', '晨曦'],
  ['宇軒', '家豪', '明哲', '奕辰'],
  ['子謙', '峻熙', '哲瑋', '浩宇'],
];

/* ============================================================================
 * 關卡 1：球探看圖入門（每輪 3 題：1 格多單位直式、含縱軸省略符號直式、橫式長條圖）
 * ========================================================================== */

export type Stage1ChartKind =
  | 'multi_unit_vertical'
  | 'omission_symbol_vertical'
  | 'horizontal_bar';

export interface Stage1ChartQuestion {
  id: string;
  signature: string;
  kind: Stage1ChartKind;
  chartTitle: string;
  unitLabel: string;
  categories: [string, string, string, string];
  values: [number, number, number, number];
  /** 每一大格代表數值（例如 2、5、10） */
  step: number;
  /** 若有省略符號，代表波浪後第一個刻度值（null 代表從 0 起算） */
  omitStart: number | null;
  maxTick: number;
  targetIndex: number;
  answer: number;
  promptText: string;
}

export function generateUnit10Stage1Round(
  rng: Unit10RngFn = Math.random,
  avoidSignatures: Set<string> = new Set()
): Stage1ChartQuestion[] {
  const used = new Set(avoidSignatures);
  const groups = drawFreshItems({
    deckKey: 'math-u10:s1:player-groups',
    pool: PLAYER_GROUPS,
    count: 3,
    getId: (g) => g.join('-'),
    rng,
  });

  // 1. 1 格多單位直式長條圖（step = 2 或 5）
  const qMulti = pickDistinct<Stage1ChartQuestion>(
    'math-u10:s1:multi',
    () => {
      const step = pickOne([2, 5] as const, rng);
      const mults = shuffle([1, 2, 3, 4, 5], rng).slice(0, 4);
      const values = mults.map((m) => m * step) as [number, number, number, number];
      const cats = groups[0];
      const targetIndex = randInt(0, 3, rng);
      const answer = values[targetIndex];
      return {
        id: 'u10-s1-multi',
        signature: `s1-multi-${step}-${values.join('-')}-${targetIndex}`,
        kind: 'multi_unit_vertical',
        chartTitle: '熱身賽球員安打數統計圖',
        unitLabel: '支',
        categories: cats,
        values,
        step,
        omitStart: null,
        maxTick: step * 5,
        targetIndex,
        answer,
        promptText: `請看右邊長條圖（注意縱軸 1 格代表幾支！），請問「${cats[targetIndex]}」一共打出幾支安打？`,
      };
    },
    (q) => q.signature,
    used
  );
  used.add(qMulti.signature);

  // 2. 含縱軸波浪省略符號直式長條圖
  const qOmit = pickDistinct<Stage1ChartQuestion>(
    'math-u10:s1:omit',
    () => {
      const omitStart = pickOne([60, 80, 100] as const, rng);
      const step = pickOne([5, 10] as const, rng);
      const offsets = shuffle([1, 2, 3, 4], rng);
      const values = offsets.map((k) => omitStart + k * step) as [number, number, number, number];
      const cats = groups[1];
      const targetIndex = randInt(0, 3, rng);
      const answer = values[targetIndex];
      return {
        id: 'u10-s1-omit',
        signature: `s1-omit-${omitStart}-${step}-${values.join('-')}-${targetIndex}`,
        kind: 'omission_symbol_vertical',
        chartTitle: '球員單月揮棒練習次數統計圖',
        unitLabel: '次',
        categories: cats,
        values,
        step,
        omitStart,
        maxTick: omitStart + step * 4,
        targetIndex,
        answer,
        promptText: `請對齊縱軸刻度讀圖，請問「${cats[targetIndex]}」這個月一共練習揮棒幾次？`,
      };
    },
    (q) => q.signature,
    used
  );
  used.add(qOmit.signature);

  // 3. 橫式長條圖（橫軸 1 格代表 2 或 5）
  const qHoriz = pickDistinct<Stage1ChartQuestion>(
    'math-u10:s1:horiz',
    () => {
      const step = pickOne([2, 5] as const, rng);
      const mults = shuffle([1, 2, 3, 4, 5], rng).slice(0, 4);
      const values = mults.map((m) => m * step) as [number, number, number, number];
      const cats = groups[2];
      const targetIndex = randInt(0, 3, rng);
      const answer = values[targetIndex];
      return {
        id: 'u10-s1-horiz',
        signature: `s1-horiz-${step}-${values.join('-')}-${targetIndex}`,
        kind: 'horizontal_bar',
        chartTitle: '球團例行賽接殺次數橫式長條圖',
        unitLabel: '次',
        categories: cats,
        values,
        step,
        omitStart: null,
        maxTick: step * 5,
        targetIndex,
        answer,
        promptText: `這是一張橫式長條圖！請對齊下方橫軸刻度，請問「${cats[targetIndex]}」共有幾次成功接殺？`,
      };
    },
    (q) => q.signature,
    used
  );

  return shuffle([qMulti, qOmit, qHoriz], rng).map((q, idx) => ({
    ...q,
    id: `u10-s1-q${idx + 1}`,
  }));
}

/* ============================================================================
 * 關卡 2：安打長條繪圖師（每輪 2 題：1 題整格刻度、1 題含半格數據）
 * ========================================================================== */

export type Stage2DrawKind = 'whole_grid' | 'half_grid';

export interface Stage2DrawQuestion {
  id: string;
  signature: string;
  kind: Stage2DrawKind;
  chartTitle: string;
  unitLabel: string;
  categories: [string, string, string, string];
  targetValues: [number, number, number, number];
  /** 縱軸一大格代表的數值 */
  step: number;
  /** 每次點擊調整的最小間距（整格題等於 step；半格題等於 step / 2） */
  increment: number;
  maxTick: number;
}

export function generateUnit10Stage2Round(
  rng: Unit10RngFn = Math.random,
  avoidSignatures: Set<string> = new Set()
): Stage2DrawQuestion[] {
  const used = new Set(avoidSignatures);
  const groups = drawFreshItems({
    deckKey: 'math-u10:s2:player-groups',
    pool: PLAYER_GROUPS,
    count: 2,
    getId: (g) => g.join('-'),
    rng,
  });

  // 題 1：整格刻度（1 格＝2 或 5）
  const qWhole = pickDistinct<Stage2DrawQuestion>(
    'math-u10:s2:whole',
    () => {
      const step = pickOne([2, 5] as const, rng);
      const mults = shuffle([1, 2, 3, 4, 5], rng).slice(0, 4);
      const targetValues = mults.map((m) => m * step) as [number, number, number, number];
      return {
        id: 'u10-s2-q1',
        signature: `s2-whole-${step}-${targetValues.join('-')}`,
        kind: 'whole_grid',
        chartTitle: '季前賽球員安打數長條圖（整格刻度）',
        unitLabel: '支',
        categories: groups[0],
        targetValues,
        step,
        increment: step,
        maxTick: step * 5,
      };
    },
    (q) => q.signature,
    used
  );
  used.add(qWhole.signature);

  // 題 2：含半格數據（1 格＝10，至少 2 位球員為 15 / 25 / 35 / 45 半格數值）
  const qHalf = pickDistinct<Stage2DrawQuestion>(
    'math-u10:s2:half',
    () => {
      const halfChoices = shuffle([15, 25, 35, 45], rng).slice(0, 2);
      const wholeChoices = shuffle([10, 20, 30, 40, 50], rng).slice(0, 2);
      const combined = shuffle([...halfChoices, ...wholeChoices], rng) as [
        number,
        number,
        number,
        number,
      ];
      return {
        id: 'u10-s2-q2',
        signature: `s2-half-${combined.join('-')}`,
        kind: 'half_grid',
        chartTitle: '春訓打擊練習安打數長條圖（含半格數據）',
        unitLabel: '支',
        categories: groups[1],
        targetValues: combined,
        step: 10,
        increment: 5,
        maxTick: 50,
      };
    },
    (q) => q.signature,
    used
  );

  return [qWhole, qHalf];
}

export function evaluateStage2Bars(
  q: Stage2DrawQuestion,
  userValues: number[]
): { passed: boolean; wrongIndices: number[]; hint?: string } {
  const wrongIndices: number[] = [];
  for (let i = 0; i < q.targetValues.length; i++) {
    if ((userValues[i] ?? 0) !== q.targetValues[i]) {
      wrongIndices.push(i);
    }
  }

  if (wrongIndices.length === 0) {
    return { passed: true, wrongIndices: [] };
  }

  const wrongNames = wrongIndices.map((idx) => q.categories[idx]).join('、');
  if (q.kind === 'half_grid') {
    return {
      passed: false,
      wrongIndices,
      hint: `標亮出來的「${wrongNames}」高度還沒對準喔！記得縱軸 1 大格代表 10，尾數是 5 的數據要精準停在兩條實線的正中間！`,
    };
  }
  return {
    passed: false,
    wrongIndices,
    hint: `標亮出來的「${wrongNames}」高度和左邊統計表還不一樣喔！再核對一下縱軸 1 格代表 ${q.step} 調整高度！`,
  };
}

/* ============================================================================
 * 關卡 3：王牌投手球速折線圖（每輪 3 題：讀點／高低差、變化最大唯一解、持平／趨勢）
 * ========================================================================== */

export type Stage3LineKind = 'range_diff' | 'steepest_change' | 'flat_or_trend';

export interface Stage3ChoiceOption {
  id: string;
  label: string;
}

export interface Stage3LineQuestion {
  id: string;
  signature: string;
  kind: Stage3LineKind;
  chartTitle: string;
  innings: [string, string, string, string, string];
  speeds: [number, number, number, number, number];
  omitStart: number;
  step: number;
  maxTick: number;
  /** 'number' 用 NumberPad；'choice' 用 4 選 1 區間按鈕 */
  inputMode: 'number' | 'choice';
  options?: Stage3ChoiceOption[];
  expectedNumber?: number;
  expectedChoiceId?: string;
  promptText: string;
}

const INNING_LABELS: [string, string, string, string, string] = [
  '第 1 局',
  '第 2 局',
  '第 3 局',
  '第 4 局',
  '第 5 局',
];

const INTERVAL_OPTIONS: Stage3ChoiceOption[] = [
  { id: '0-1', label: '第 1 局 → 第 2 局' },
  { id: '1-2', label: '第 2 局 → 第 3 局' },
  { id: '2-3', label: '第 3 局 → 第 4 局' },
  { id: '3-4', label: '第 4 局 → 第 5 局' },
];

export function generateUnit10Stage3Round(
  rng: Unit10RngFn = Math.random,
  avoidSignatures: Set<string> = new Set()
): Stage3LineQuestion[] {
  const used = new Set(avoidSignatures);
  const omitStart = 110;
  const step = 5;
  const maxTick = 145;

  // 1. 讀點與最高最低球速差
  const qRange = pickDistinct<Stage3LineQuestion>(
    'math-u10:s3:range',
    () => {
      const pool = [115, 120, 125, 130, 135, 140, 145];
      const chosen = shuffle(pool, rng).slice(0, 5) as [number, number, number, number, number];
      const maxSp = Math.max(...chosen);
      const minSp = Math.min(...chosen);
      const askDiff = rng() < 0.65;
      if (askDiff) {
        return {
          id: 'u10-s3-range',
          signature: `s3-diff-${chosen.join('-')}`,
          kind: 'range_diff',
          chartTitle: '王牌投手五局平均球速折線圖（公里／時）',
          innings: INNING_LABELS,
          speeds: chosen,
          omitStart,
          step,
          maxTick,
          inputMode: 'number',
          expectedNumber: maxSp - minSp,
          promptText:
            '請讀出折線圖中「最高球速」和「最低球速」，算一算兩者相差幾公里／時？',
        };
      }
      const targetInning = randInt(0, 4, rng);
      return {
        id: 'u10-s3-read',
        signature: `s3-read-${chosen.join('-')}-${targetInning}`,
        kind: 'range_diff',
        chartTitle: '王牌投手五局平均球速折線圖（公里／時）',
        innings: INNING_LABELS,
        speeds: chosen,
        omitStart,
        step,
        maxTick,
        inputMode: 'number',
        expectedNumber: chosen[targetInning],
        promptText: `請對齊左邊縱軸刻度，王牌投手在「${INNING_LABELS[targetInning]}」的平均球速是多少公里／時？`,
      };
    },
    (q) => q.signature,
    used
  );
  used.add(qRange.signature);

  // 2. 找哪兩局之間球速變化最大（折線最陡），演算法嚴格保證唯一最大值！
  const qSteep = pickDistinct<Stage3LineQuestion>(
    'math-u10:s3:steep',
    () => {
      const templates: { speeds: [number, number, number, number, number]; steepestIdx: number }[] =
        [
          { speeds: [140, 120, 125, 135, 145], steepestIdx: 0 }, // diffs: 20, 5, 10, 10 (最高點在 5 局，最陡在 1->2!)
          { speeds: [120, 125, 145, 140, 135], steepestIdx: 1 }, // diffs: 5, 20, 5, 5
          { speeds: [130, 135, 140, 120, 125], steepestIdx: 2 }, // diffs: 5, 5, 20, 5
          { speeds: [125, 135, 140, 145, 125], steepestIdx: 3 }, // diffs: 10, 5, 5, 20
          { speeds: [135, 120, 125, 130, 140], steepestIdx: 0 }, // diffs: 15, 5, 5, 10
          { speeds: [120, 125, 140, 145, 135], steepestIdx: 1 }, // diffs: 5, 15, 5, 10 (最高點 145 在 4 局，最陡在 2->3!)
        ];
      const [picked] = drawFreshItems({
        deckKey: 'math-u10:s3:steep-tpl',
        pool: templates,
        count: 1,
        getId: (t) => t.speeds.join('-'),
        rng,
      });
      return {
        id: 'u10-s3-steep',
        signature: `s3-steep-${picked.speeds.join('-')}`,
        kind: 'steepest_change',
        chartTitle: '王牌投手五局平均球速折線圖（公里／時）',
        innings: INNING_LABELS,
        speeds: picked.speeds,
        omitStart,
        step,
        maxTick,
        inputMode: 'choice',
        options: INTERVAL_OPTIONS,
        expectedChoiceId: INTERVAL_OPTIONS[picked.steepestIdx].id,
        promptText: '觀察每一段折線的斜度與落差，請問「哪兩局之間」球速變化最大？',
      };
    },
    (q) => q.signature,
    used
  );
  used.add(qSteep.signature);

  // 3. 找持平區間（水平線）或連續上升／下降趨勢（嚴格唯一解）
  const qFlatOrTrend = pickDistinct<Stage3LineQuestion>(
    'math-u10:s3:flat-or-trend',
    () => {
      const useFlat = rng() < 0.6;
      if (useFlat) {
        const flatTemplates: {
          speeds: [number, number, number, number, number];
          flatIdx: number;
        }[] = [
          { speeds: [125, 125, 135, 140, 130], flatIdx: 0 },
          { speeds: [120, 130, 130, 140, 135], flatIdx: 1 },
          { speeds: [140, 135, 125, 125, 135], flatIdx: 2 },
          { speeds: [120, 130, 140, 135, 135], flatIdx: 3 },
        ];
        const picked = pickOne(flatTemplates, rng);
        return {
          id: 'u10-s3-flat',
          signature: `s3-flat-${picked.speeds.join('-')}`,
          kind: 'flat_or_trend',
          chartTitle: '王牌投手五局平均球速折線圖（公里／時）',
          innings: INNING_LABELS,
          speeds: picked.speeds,
          omitStart,
          step,
          maxTick,
          inputMode: 'choice',
          options: INTERVAL_OPTIONS,
          expectedChoiceId: INTERVAL_OPTIONS[picked.flatIdx].id,
          promptText: '請問「哪兩局之間」投手的球速完全持平（折線呈水平沒變化）？',
        };
      }

      const spanOptions: Stage3ChoiceOption[] = [
        { id: 'span-1-3', label: '第 1 局 → 第 3 局' },
        { id: 'span-2-4', label: '第 2 局 → 第 4 局' },
        { id: 'span-3-5', label: '第 3 局 → 第 5 局' },
      ];
      const trendTemplates: {
        speeds: [number, number, number, number, number];
        expectedId: string;
        direction: '連續上升' | '連續下降';
      }[] = [
        { speeds: [120, 130, 140, 135, 135], expectedId: 'span-1-3', direction: '連續上升' },
        { speeds: [135, 120, 130, 145, 140], expectedId: 'span-2-4', direction: '連續上升' },
        { speeds: [135, 130, 120, 130, 145], expectedId: 'span-3-5', direction: '連續上升' },
        { speeds: [145, 135, 125, 130, 135], expectedId: 'span-1-3', direction: '連續下降' },
        { speeds: [125, 145, 135, 120, 130], expectedId: 'span-2-4', direction: '連續下降' },
        { speeds: [125, 135, 145, 130, 120], expectedId: 'span-3-5', direction: '連續下降' },
      ];
      const picked = pickOne(trendTemplates, rng);
      return {
        id: 'u10-s3-trend',
        signature: `s3-trend-${picked.speeds.join('-')}-${picked.expectedId}`,
        kind: 'flat_or_trend',
        chartTitle: '王牌投手五局平均球速折線圖（公里／時）',
        innings: INNING_LABELS,
        speeds: picked.speeds,
        omitStart,
        step,
        maxTick,
        inputMode: 'choice',
        options: spanOptions,
        expectedChoiceId: picked.expectedId,
        promptText: `請觀察折線走勢，球速在哪一段呈現「${picked.direction}」的趨勢？`,
      };
    },
    (q) => q.signature,
    used
  );

  return shuffle([qRange, qSteep, qFlatOrTrend], rng).map((q, idx) => ({
    ...q,
    id: `u10-s3-q${idx + 1}`,
  }));
}

/* ============================================================================
 * 關卡 4：主客場雙強對決圖（每輪 3 題：讀單隊數據、最大差距唯一場次、單場兩隊合計）
 * ========================================================================== */

export type Stage4GroupedKind = 'read_single_team' | 'max_gap_game' | 'game_total';

export interface Stage4GroupedQuestion {
  id: string;
  signature: string;
  kind: Stage4GroupedKind;
  chartTitle: string;
  unitLabel: string;
  games: [string, string, string, string];
  redValues: [number, number, number, number];
  blueValues: [number, number, number, number];
  step: number;
  maxTick: number;
  inputMode: 'number' | 'choice';
  targetGameIndex?: number;
  targetTeam?: 'red' | 'blue';
  expectedNumber?: number;
  expectedGameIndex?: number;
  promptText: string;
}

const GAME_LABELS: [string, string, string, string] = ['第 1 場', '第 2 場', '第 3 場', '第 4 場'];

function buildUniqueGapPairData(rng: Unit10RngFn): {
  step: number;
  maxTick: number;
  redValues: [number, number, number, number];
  blueValues: [number, number, number, number];
  maxGapIdx: number;
} {
  const step = pickOne([2, 5] as const, rng);
  const maxGapIdx = randInt(0, 3, rng);
  const redValues: number[] = [];
  const blueValues: number[] = [];

  for (let i = 0; i < 4; i++) {
    if (i === maxGapIdx) {
      // 最大差距固定 3 格或 4 格
      const big = pickOne([4, 5] as const, rng);
      const small = 1;
      if (rng() < 0.5) {
        redValues.push(big * step);
        blueValues.push(small * step);
      } else {
        redValues.push(small * step);
        blueValues.push(big * step);
      }
    } else {
      // 其他場差距嚴格 <= 2 格
      const gapUnits = pickOne([0, 1, 2] as const, rng);
      const low = randInt(1, 5 - gapUnits, rng);
      const high = low + gapUnits;
      if (rng() < 0.5) {
        redValues.push(high * step);
        blueValues.push(low * step);
      } else {
        redValues.push(low * step);
        blueValues.push(high * step);
      }
    }
  }

  return {
    step,
    maxTick: step * 5,
    redValues: redValues as [number, number, number, number],
    blueValues: blueValues as [number, number, number, number],
    maxGapIdx,
  };
}

export function generateUnit10Stage4Round(
  rng: Unit10RngFn = Math.random,
  avoidSignatures: Set<string> = new Set()
): Stage4GroupedQuestion[] {
  const used = new Set(avoidSignatures);

  // 1. 讀特定場次單隊數據
  const qSingle = pickDistinct<Stage4GroupedQuestion>(
    'math-u10:s4:single',
    () => {
      const data = buildUniqueGapPairData(rng);
      const gIdx = randInt(0, 3, rng);
      // 盡量挑紅藍不同分的那一場，更能測出有沒有看懂圖例顏色
      const targetGame =
        data.redValues[gIdx] !== data.blueValues[gIdx] ? gIdx : data.maxGapIdx;
      const targetTeam: 'red' | 'blue' = rng() < 0.5 ? 'red' : 'blue';
      const teamName = targetTeam === 'red' ? '紅隊' : '藍隊';
      const expected =
        targetTeam === 'red' ? data.redValues[targetGame] : data.blueValues[targetGame];

      return {
        id: 'u10-s4-single',
        signature: `s4-single-${data.step}-${data.redValues.join(',')}-${data.blueValues.join(',')}-${targetGame}-${targetTeam}`,
        kind: 'read_single_team',
        chartTitle: '主客場系列賽：紅隊 vs 藍隊得分並列長條圖',
        unitLabel: '分',
        games: GAME_LABELS,
        redValues: data.redValues,
        blueValues: data.blueValues,
        step: data.step,
        maxTick: data.maxTick,
        inputMode: 'number',
        targetGameIndex: targetGame,
        targetTeam,
        expectedNumber: expected,
        promptText: `請先看圖例顏色再讀刻度！請問「${GAME_LABELS[targetGame]}」的「${teamName}」得了幾分？`,
      };
    },
    (q) => q.signature,
    used
  );
  used.add(qSingle.signature);

  // 2. 找兩隊差距最大場次（保證唯一最大差距）
  const qMaxGap = pickDistinct<Stage4GroupedQuestion>(
    'math-u10:s4:gap',
    () => {
      const data = buildUniqueGapPairData(rng);
      return {
        id: 'u10-s4-gap',
        signature: `s4-gap-${data.step}-${data.redValues.join(',')}-${data.blueValues.join(',')}`,
        kind: 'max_gap_game',
        chartTitle: '主客場系列賽：紅隊 vs 藍隊得分並列長條圖',
        unitLabel: '分',
        games: GAME_LABELS,
        redValues: data.redValues,
        blueValues: data.blueValues,
        step: data.step,
        maxTick: data.maxTick,
        inputMode: 'choice',
        expectedGameIndex: data.maxGapIdx,
        promptText: '觀察每一場紅隊和藍隊兩支長條的高低落差，請問「哪一場比賽」兩隊分數差距最大？',
      };
    },
    (q) => q.signature,
    used
  );
  used.add(qMaxGap.signature);

  // 3. 算單場兩隊合計
  const qTotal = pickDistinct<Stage4GroupedQuestion>(
    'math-u10:s4:total',
    () => {
      const data = buildUniqueGapPairData(rng);
      const targetGame = randInt(0, 3, rng);
      const expected = data.redValues[targetGame] + data.blueValues[targetGame];
      return {
        id: 'u10-s4-total',
        signature: `s4-total-${data.step}-${data.redValues.join(',')}-${data.blueValues.join(',')}-${targetGame}`,
        kind: 'game_total',
        chartTitle: '主客場系列賽：紅隊 vs 藍隊得分並列長條圖',
        unitLabel: '分',
        games: GAME_LABELS,
        redValues: data.redValues,
        blueValues: data.blueValues,
        step: data.step,
        maxTick: data.maxTick,
        inputMode: 'number',
        targetGameIndex: targetGame,
        expectedNumber: expected,
        promptText: `請讀出「${GAME_LABELS[targetGame]}」紅隊和藍隊各自的分數，算算看這場兩隊合計共得幾分？`,
      };
    },
    (q) => q.signature,
    used
  );

  return shuffle([qSingle, qMaxGap, qTotal], rng).map((q, idx) => ({
    ...q,
    id: `u10-s4-q${idx + 1}`,
  }));
}

/* ============================================================================
 * 關卡 5：球團總經理邏輯挑戰室（播報員抓錯偵探 ＋ 墨水汙損倒推 ＋ 訓練目標規劃總監）
 * ========================================================================== */

export type AnnouncerErrorType =
  | 'ignore_omission_double'
  | 'peak_vs_steepest'
  | 'wrong_grid_scale'
  | 'swapped_legend';

export interface Stage5AnnouncerReason {
  id: string;
  text: string;
  isCorrect: boolean;
}

export type Stage5ChartPayload =
  | {
      chartType: 'vertical_bar';
      title: string;
      unitLabel: string;
      categories: [string, string, string, string];
      values: [number, number, number, number];
      step: number;
      omitStart: number | null;
      maxTick: number;
    }
  | {
      chartType: 'line';
      title: string;
      innings: [string, string, string, string, string];
      speeds: [number, number, number, number, number];
      omitStart: number;
      step: number;
      maxTick: number;
    }
  | {
      chartType: 'grouped_bar';
      title: string;
      unitLabel: string;
      games: [string, string, string, string];
      redValues: [number, number, number, number];
      blueValues: [number, number, number, number];
      step: number;
      maxTick: number;
    };

export interface Stage5AnnouncerQuestion {
  kind: 'announcer_detective';
  id: string;
  signature: string;
  errorType: AnnouncerErrorType;
  claimQuote: string;
  chart: Stage5ChartPayload;
  reasons: Stage5AnnouncerReason[];
}

export interface Stage5InkBlotQuestion {
  kind: 'ink_blot_reverse';
  id: string;
  signature: string;
  chartTitle: string;
  unitLabel: string;
  categories: [string, string, string, string];
  values: [number, number, number, number];
  step: number;
  maxTick: number;
  inkBlotIndex: 0 | 1 | 2 | 3;
  teamTotal: number;
  answer: number;
}

export interface Stage5TrainingPlanQuestion {
  kind: 'training_planner';
  id: string;
  signature: string;
  categories: [string, string, string, string];
  step: number;
  increment: number;
  maxTick: number;
  totalTarget: number;
  minPerPlayer: number;
  maxSpread: number;
  aceMin: number;
  sampleSolutions: [number[], number[]];
  validSolutionCount: number;
}

export type Unit10Stage5Round = [
  Stage5AnnouncerQuestion,
  Stage5InkBlotQuestion,
  Stage5TrainingPlanQuestion,
];

function buildAnnouncerQuestion(
  errorType: AnnouncerErrorType,
  rng: Unit10RngFn
): Stage5AnnouncerQuestion {
  const players = pickOne(PLAYER_GROUPS, rng);

  if (errorType === 'ignore_omission_double') {
    const omitStart = pickOne([60, 80, 100] as const, rng);
    const step = 5;
    const small = omitStart + 10; // 波浪上方 2 格
    const big = omitStart + 20; // 波浪上方 4 格（視覺上剛好 2 倍高！）
    const mid = omitStart + 15;
    const low = omitStart + 5;
    const values: [number, number, number, number] = [big, small, mid, low];
    const reasons = shuffle<Stage5AnnouncerReason>(
      [
        {
          id: 'r-ok',
          text: `縱軸下方有「波浪省略符號」跳過了 0 到 ${omitStart}！實際數字是 ${big} 和 ${small}，並不是 2 倍關係，只是視覺上高兩倍！`,
          isCorrect: true,
        },
        {
          id: 'r-d1',
          text: '只要長條圖沒有寫出橫軸名字，就不能比較任何兩位球員的大小。',
          isCorrect: false,
        },
        {
          id: 'r-d2',
          text: `其實 ${players[0]} 應該是 ${players[1]} 的 4 倍，因為柱子一共佔了 4 格。`,
          isCorrect: false,
        },
      ],
      rng
    );

    return {
      kind: 'announcer_detective',
      id: 'u10-s5-q1',
      signature: `s5-ann-omit-${omitStart}-${players[0]}`,
      errorType,
      claimQuote: `「各位觀眾快看！${players[0]} 的柱子看起來剛好是 ${players[1]} 的 2 倍高，所以 ${players[0]} 的練習次數一定是 ${players[1]} 的 2 倍！」`,
      chart: {
        chartType: 'vertical_bar',
        title: '球員揮棒練習次數統計圖',
        unitLabel: '次',
        categories: players,
        values,
        step,
        omitStart,
        maxTick: omitStart + 20,
      },
      reasons,
    };
  }

  if (errorType === 'peak_vs_steepest') {
    const speeds: [number, number, number, number, number] = drawFreshItems({
      deckKey: 'math-u10:s5:peak-speeds',
      pool: [
        [120, 120, 140, 140, 145],
        [125, 120, 140, 140, 145],
        [130, 120, 140, 140, 145],
        [115, 115, 135, 135, 140],
        [120, 115, 135, 135, 140],
        [125, 115, 135, 135, 140],
      ] as [number, number, number, number, number][],
      count: 1,
      getId: (arr) => arr.join('-'),
      rng,
    })[0];
    const reasons = shuffle<Stage5AnnouncerReason>(
      [
        {
          id: 'r-ok',
          text: '找增加最多要看「線段最陡、相鄰落差最大」的那一段！第 2→3 局一口氣暴增 20，第 4→5 局只是最高點、其實只增加 5 而已。',
          isCorrect: true,
        },
        {
          id: 'r-d1',
          text: '折線圖只能看出哪一局球速最低，沒辦法用來比較哪一段增加最多。',
          isCorrect: false,
        },
        {
          id: 'r-d2',
          text: '因為第 5 局在最右邊，所以第 5 局永遠不會是最高點。',
          isCorrect: false,
        },
      ],
      rng
    );

    return {
      kind: 'announcer_detective',
      id: 'u10-s5-q1',
      signature: `s5-ann-peak-${speeds.join('-')}`,
      errorType,
      claimQuote:
        '「因為第 5 局的球速點在整張圖最高的地方，所以一定是『第 4 局到第 5 局』之間球速增加最多！」',
      chart: {
        chartType: 'line',
        title: '王牌投手五局球速折線圖（公里／時）',
        innings: INNING_LABELS,
        speeds,
        omitStart: 110,
        step: 5,
        maxTick: 145,
      },
      reasons,
    };
  }

  if (errorType === 'wrong_grid_scale') {
    const step = pickOne([5, 10] as const, rng);
    const targetBoxes = pickOne([3, 4] as const, rng);
    const values: [number, number, number, number] = [
      targetBoxes * step,
      2 * step,
      5 * step,
      1 * step,
    ];
    const reasons = shuffle<Stage5AnnouncerReason>(
      [
        {
          id: 'r-ok',
          text: `縱軸標示每 1 格代表 ${step} 支不是 1 支！${players[0]} 佔了 ${targetBoxes} 格，所以實際安打數是 ${targetBoxes * step} 支才對！`,
          isCorrect: true,
        },
        {
          id: 'r-d1',
          text: '長條圖的格子數應該要再除以 2，所以實際只有一半的安打數。',
          isCorrect: false,
        },
        {
          id: 'r-d2',
          text: '因為這張圖沒有省略符號，所以不能從縱軸讀出數字。',
          isCorrect: false,
        },
      ],
      rng
    );

    return {
      kind: 'announcer_detective',
      id: 'u10-s5-q1',
      signature: `s5-ann-scale-${step}-${targetBoxes}-${players[0]}`,
      errorType,
      claimQuote: `「我剛數了一下，${players[0]} 的長條剛好高 ${targetBoxes} 格，所以他這個月總共只打出 ${targetBoxes} 支安打！」`,
      chart: {
        chartType: 'vertical_bar',
        title: '本月球員安打數統計圖',
        unitLabel: '支',
        categories: players,
        values,
        step,
        omitStart: null,
        maxTick: step * 5,
      },
      reasons,
    };
  }

  // swapped_legend
  const step = pickOne([2, 5] as const, rng);
  const redValues: [number, number, number, number] = [2 * step, 3 * step, 1 * step, 4 * step];
  const blueValues: [number, number, number, number] = [3 * step, 2 * step, 5 * step, 3 * step];
  const reasons = shuffle<Stage5AnnouncerReason>(
    [
      {
        id: 'r-ok',
        text: `菜鳥播報員把圖例顏色看反了！第 3 場高高衝到 ${5 * step} 分的是「藍色（藍隊）」，紅色（紅隊）其實只有 ${1 * step} 分！`,
        isCorrect: true,
      },
      {
        id: 'r-d1',
        text: '並列長條圖永遠是左邊的柱子代表藍隊、右邊的代表紅隊，不用看圖例。',
        isCorrect: false,
      },
      {
        id: 'r-d2',
        text: '因為兩隊合計沒超過 100 分，所以第 3 場應該算平手。',
        isCorrect: false,
      },
    ],
    rng
  );

  return {
    kind: 'announcer_detective',
    id: 'u10-s5-q1',
    signature: `s5-ann-legend-${step}`,
    errorType,
    claimQuote:
      '「快看第 3 場比賽，那支衝到最頂端的柱子太驚人了！紅隊在第 3 場大勝藍隊！」',
    chart: {
      chartType: 'grouped_bar',
      title: '系列賽紅隊 vs 藍隊得分並列長條圖',
      unitLabel: '分',
      games: GAME_LABELS,
      redValues,
      blueValues,
      step,
      maxTick: step * 5,
    },
    reasons,
  };
}

function buildInkBlotQuestion(rng: Unit10RngFn): Stage5InkBlotQuestion {
  const step = pickOne([2, 5] as const, rng);
  const mults = shuffle([1, 2, 3, 4, 5], rng).slice(0, 4);
  const values = mults.map((m) => m * step) as [number, number, number, number];
  const categories = pickOne(PLAYER_GROUPS, rng);
  const inkBlotIndex = randInt(0, 3, rng) as 0 | 1 | 2 | 3;
  const teamTotal = values[0] + values[1] + values[2] + values[3];
  const answer = values[inkBlotIndex];

  return {
    kind: 'ink_blot_reverse',
    id: 'u10-s5-q2',
    signature: `s5-ink-${step}-${values.join('-')}-${inkBlotIndex}`,
    chartTitle: '球團單週打點統計圖（遭墨水汙損！）',
    unitLabel: '分',
    categories,
    values,
    step,
    maxTick: step * 5,
    inkBlotIndex,
    teamTotal,
    answer,
  };
}

export interface TrainingPlanEvaluation {
  passed: boolean;
  sum: number;
  minVal: number;
  maxVal: number;
  spread: number;
  reasonKey:
    | 'ok'
    | 'wrong_sum'
    | 'below_min'
    | 'spread_too_wide'
    | 'no_ace';
  hint?: string;
}

export function evaluateStage5TrainingPlan(
  q: Stage5TrainingPlanQuestion,
  bars: number[]
): TrainingPlanEvaluation {
  const vals = [bars[0] ?? 0, bars[1] ?? 0, bars[2] ?? 0, bars[3] ?? 0];
  const sum = vals[0] + vals[1] + vals[2] + vals[3];
  const minVal = Math.min(...vals);
  const maxVal = Math.max(...vals);
  const spread = maxVal - minVal;

  if (sum !== q.totalTarget) {
    return {
      passed: false,
      sum,
      minVal,
      maxVal,
      spread,
      reasonKey: 'wrong_sum',
      hint: `目前 4 位球員加起來一共 ${sum} 顆，距離目標總和 ${q.totalTarget} 顆還${sum < q.totalTarget ? `少了 ${q.totalTarget - sum}` : `多了 ${sum - q.totalTarget}`} 顆喔！`,
    };
  }

  if (minVal < q.minPerPlayer) {
    return {
      passed: false,
      sum,
      minVal,
      maxVal,
      spread,
      reasonKey: 'below_min',
      hint: `總和剛好 ${q.totalTarget} 顆很棒！但最低的那位只有 ${minVal} 顆，條件要求「每人至少要達到 ${q.minPerPlayer} 顆」喔！`,
    };
  }

  if (spread > q.maxSpread) {
    return {
      passed: false,
      sum,
      minVal,
      maxVal,
      spread,
      reasonKey: 'spread_too_wide',
      hint: `最高（${maxVal}）和最低（${minVal}）相差了 ${spread} 顆，超過「最多相差 ${q.maxSpread} 顆」的規定，把高低差距拉近一點！`,
    };
  }

  if (maxVal < q.aceMin) {
    return {
      passed: false,
      sum,
      minVal,
      maxVal,
      spread,
      reasonKey: 'no_ace',
      hint: `不能全部拉得太平均喔！條件規定「至少要有 1 位王牌達到 ${q.aceMin} 顆以上」（目前最高只有 ${maxVal} 顆），拉高一位王牌並調整其他人！`,
    };
  }

  return {
    passed: true,
    sum,
    minVal,
    maxVal,
    spread,
    reasonKey: 'ok',
  };
}

interface TrainingPreset {
  id: string;
  totalTarget: number;
  minPerPlayer: number;
  maxSpread: number;
  aceMin: number;
  maxTick: number;
}

const TRAINING_PRESETS: readonly TrainingPreset[] = [
  { id: 'tp-1', totalTarget: 100, minPerPlayer: 15, maxSpread: 15, aceMin: 30, maxTick: 40 },
  { id: 'tp-2', totalTarget: 90, minPerPlayer: 15, maxSpread: 15, aceMin: 30, maxTick: 40 },
  { id: 'tp-3', totalTarget: 110, minPerPlayer: 20, maxSpread: 15, aceMin: 35, maxTick: 40 },
  { id: 'tp-4', totalTarget: 80, minPerPlayer: 10, maxSpread: 15, aceMin: 25, maxTick: 40 },
  { id: 'tp-5', totalTarget: 95, minPerPlayer: 15, maxSpread: 15, aceMin: 30, maxTick: 40 },
  { id: 'tp-6', totalTarget: 105, minPerPlayer: 20, maxSpread: 15, aceMin: 35, maxTick: 40 },
];

function enumerateValidTrainingPlans(
  preset: TrainingPreset,
  increment: number
): number[][] {
  const results: number[][] = [];
  const ticks: number[] = [];
  for (let v = preset.minPerPlayer; v <= preset.maxTick; v += increment) {
    ticks.push(v);
  }

  for (const a of ticks) {
    for (const b of ticks) {
      for (const c of ticks) {
        const d = preset.totalTarget - a - b - c;
        if (d < preset.minPerPlayer || d > preset.maxTick || d % increment !== 0) continue;
        const mn = Math.min(a, b, c, d);
        const mx = Math.max(a, b, c, d);
        if (mx - mn <= preset.maxSpread && mx >= preset.aceMin) {
          results.push([a, b, c, d]);
        }
      }
    }
  }
  return results;
}

function buildTrainingPlanQuestion(rng: Unit10RngFn): Stage5TrainingPlanQuestion {
  const [preset] = drawFreshItems({
    deckKey: 'math-u10:s5:training-presets',
    pool: TRAINING_PRESETS,
    count: 1,
    getId: (p) => p.id,
    rng,
  });
  const [categories] = drawFreshItems({
    deckKey: 'math-u10:s5:training-players',
    pool: PLAYER_GROUPS,
    count: 1,
    getId: (g) => g.join('-'),
    rng,
  });
  const step = 5;
  const increment = 5;
  const allValid = enumerateValidTrainingPlans(preset, increment);
  const sample0 = allValid[0] ?? [30, 25, 25, 20];
  const sample1 = allValid[allValid.length - 1] ?? [20, 25, 25, 30];

  return {
    kind: 'training_planner',
    id: 'u10-s5-q3',
    signature: `s5-plan-${preset.id}-${categories[0]}`,
    categories,
    step,
    increment,
    maxTick: preset.maxTick,
    totalTarget: preset.totalTarget,
    minPerPlayer: preset.minPerPlayer,
    maxSpread: preset.maxSpread,
    aceMin: preset.aceMin,
    sampleSolutions: [sample0, sample1],
    validSolutionCount: allValid.length,
  };
}

const ALL_ANNOUNCER_ERRORS: readonly AnnouncerErrorType[] = [
  'ignore_omission_double',
  'peak_vs_steepest',
  'wrong_grid_scale',
  'swapped_legend',
];

export function generateUnit10Stage5Round(
  rng: Unit10RngFn = Math.random,
  avoidSignatures: Set<string> = new Set()
): Unit10Stage5Round {
  const used = new Set(avoidSignatures);

  const q1 = pickDistinct<Stage5AnnouncerQuestion>(
    'math-u10:s5:announcer',
    () => {
      const [errType] = drawFreshItems({
        deckKey: 'math-u10:s5:announcer-err',
        pool: ALL_ANNOUNCER_ERRORS,
        count: 1,
        getId: (e) => e,
        rng,
      });
      return buildAnnouncerQuestion(errType, rng);
    },
    (q) => q.signature,
    used
  );
  used.add(q1.signature);

  const q2 = pickDistinct<Stage5InkBlotQuestion>(
    'math-u10:s5:ink-blot',
    () => buildInkBlotQuestion(rng),
    (q) => q.signature,
    used
  );
  used.add(q2.signature);

  const q3 = pickDistinct<Stage5TrainingPlanQuestion>(
    'math-u10:s5:training-plan',
    () => buildTrainingPlanQuestion(rng),
    (q) => q.signature,
    used
  );

  return [q1, q2, q3];
}

export type Unit10Stage5DynamicQuestion =
  | Unit10QuestionAskerQuestion
  | ContradictionCourtQuestion
  | Stage5AnnouncerQuestion
  | Stage5InkBlotQuestion
  | Stage5TrainingPlanQuestion;

export type Unit10Stage5DynamicRound = [
  Unit10QuestionAskerQuestion | ContradictionCourtQuestion,
  Stage5AnnouncerQuestion | Stage5InkBlotQuestion,
  Stage5TrainingPlanQuestion,
];

/**
 * 第 10 單元關卡 5 升級版「動態 5 選 3 題型輪替池」：
 * 1. 新思維機制（3 問猜真相 ↔ 矛盾法庭，相鄰輪次優先切換）
 * 2. 既有邏輯題（播報員抓錯偵探 或 墨水汙損數據倒推 隨機抽）
 * 3. 既有開放式訓練目標長條圖規劃總監壓軸
 */
export function generateUnit10Stage5DynamicRound(
  rng: Unit10RngFn = Math.random,
  options: Stage5PoolOptions = {}
): Unit10Stage5DynamicRound {
  const prev = new Set(options.prevSignatures ?? []);
  return composeStage5DynamicRound(
    rng,
    {
      buildQuestionAsker: () => generateUnit10QuestionAsker(rng, prev),
      buildContradictionCourt: () => generateUnit10ContradictionCourt(rng, prev),
      buildClassicRound: () => generateUnit10Stage5Round(rng, prev),
    },
    options
  );
}
