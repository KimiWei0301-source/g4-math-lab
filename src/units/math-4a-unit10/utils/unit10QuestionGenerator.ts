import {
  composeStage5DynamicRound,
  type Stage5PoolOptions,
} from '../../../components/thinking';
import { drawFreshItems, generateFreshProcedural } from '../../../utils/antiRepeatDeck';
import { buildStorySkinSchedule } from '../../../utils/g4s2MathStorySkins';
import {
  U10_SKIN_MAP,
  U10_STORY_SKINS,
  U10_STORY_SKIN_IDS,
  generateUnit10ContradictionCourt,
  generateUnit10QuestionAsker,
  type U10StorySkinId,
  type U10StorySkinSpec,
  type Unit10ContradictionCourtQuestion,
  type Unit10QuestionAskerQuestion,
} from './unit10ThinkingGenerators';

export { U10_STORY_SKIN_IDS };
export type { U10StorySkinId };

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
  rng: Unit10RngFn,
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
    rng,
  });
  return picked;
}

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
  skinId: U10StorySkinId;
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
  avoidSignatures: Set<string> = new Set(),
  excludeFirstSkinId?: U10StorySkinId
): Stage1ChartQuestion[] {
  const used = new Set(avoidSignatures);
  const schedule = buildStorySkinSchedule(U10_STORY_SKINS, 3, rng, excludeFirstSkinId);
  const kindOrder = shuffle<Stage1ChartKind>(
    ['multi_unit_vertical', 'omission_symbol_vertical', 'horizontal_bar'],
    rng
  );

  const buildByKind = (
    kind: Stage1ChartKind,
    skin: U10StorySkinSpec,
    idx: number
  ): Stage1ChartQuestion => {
    const [cats] = drawFreshItems({
      deckKey: `math-u10:s1:cats:${skin.id}`,
      pool: skin.categoryGroups,
      count: 1,
      getId: (g) => g.join('-'),
      rng,
    });

    if (kind === 'multi_unit_vertical') {
      return pickDistinct<Stage1ChartQuestion>(
        'math-u10:s1:multi',
        () => {
          const step = pickOne([2, 5] as const, rng);
          const mults = shuffle([1, 2, 3, 4, 5], rng).slice(0, 4);
          const values = mults.map((m) => m * step) as [number, number, number, number];
          const targetIndex = randInt(0, 3, rng);
          const answer = values[targetIndex];
          return {
            id: `u10-s1-q${idx + 1}`,
            signature: `s1-multi-${step}-${values.join('-')}-${targetIndex}`,
            skinId: skin.id,
            kind: 'multi_unit_vertical',
            chartTitle: skin.s1MultiTitle,
            unitLabel: skin.s1MultiUnit,
            categories: cats,
            values,
            step,
            omitStart: null,
            maxTick: step * 5,
            targetIndex,
            answer,
            promptText: skin.s1MultiPrompt(cats[targetIndex]),
          };
        },
        (q) => q.signature,
        used,
        rng
      );
    }

    if (kind === 'omission_symbol_vertical') {
      return pickDistinct<Stage1ChartQuestion>(
        'math-u10:s1:omit',
        () => {
          const omitStart = pickOne([60, 80, 100] as const, rng);
          const step = pickOne([5, 10] as const, rng);
          const offsets = shuffle([1, 2, 3, 4], rng);
          const values = offsets.map((k) => omitStart + k * step) as [
            number,
            number,
            number,
            number,
          ];
          const targetIndex = randInt(0, 3, rng);
          const answer = values[targetIndex];
          return {
            id: `u10-s1-q${idx + 1}`,
            signature: `s1-omit-${omitStart}-${step}-${values.join('-')}-${targetIndex}`,
            skinId: skin.id,
            kind: 'omission_symbol_vertical',
            chartTitle: skin.s1OmitTitle,
            unitLabel: skin.s1OmitUnit,
            categories: cats,
            values,
            step,
            omitStart,
            maxTick: omitStart + step * 4,
            targetIndex,
            answer,
            promptText: skin.s1OmitPrompt(cats[targetIndex]),
          };
        },
        (q) => q.signature,
        used,
        rng
      );
    }

    return pickDistinct<Stage1ChartQuestion>(
      'math-u10:s1:horiz',
      () => {
        const step = pickOne([2, 5] as const, rng);
        const mults = shuffle([1, 2, 3, 4, 5], rng).slice(0, 4);
        const values = mults.map((m) => m * step) as [number, number, number, number];
        const targetIndex = randInt(0, 3, rng);
        const answer = values[targetIndex];
        return {
          id: `u10-s1-q${idx + 1}`,
          signature: `s1-horiz-${step}-${values.join('-')}-${targetIndex}`,
          skinId: skin.id,
          kind: 'horizontal_bar',
          chartTitle: skin.s1HorizTitle,
          unitLabel: skin.s1HorizUnit,
          categories: cats,
          values,
          step,
          omitStart: null,
          maxTick: step * 5,
          targetIndex,
          answer,
          promptText: skin.s1HorizPrompt(cats[targetIndex]),
        };
      },
      (q) => q.signature,
      used,
      rng
    );
  };

  const results: Stage1ChartQuestion[] = [];
  for (let idx = 0; idx < 3; idx++) {
    const q = buildByKind(kindOrder[idx], schedule[idx], idx);
    used.add(q.signature);
    results.push(q);
  }
  return results;
}

/* ============================================================================
 * 關卡 2：安打長條繪圖師（每輪 2 題：1 題整格刻度、1 題含半格數據）
 * ========================================================================== */

export type Stage2DrawKind = 'whole_grid' | 'half_grid';

export interface Stage2DrawQuestion {
  id: string;
  signature: string;
  skinId: U10StorySkinId;
  storyContext: string;
  kind: Stage2DrawKind;
  chartTitle: string;
  unitLabel: string;
  categories: [string, string, string, string];
  targetValues: [number, number, number, number];
  /** 縱軸一大格代表的數值 */
  step: number;
  /** 每次點擊調整的最小間距（整格題等於 step；半格題等於 step ÷ 2） */
  increment: number;
  maxTick: number;
}

export function generateUnit10Stage2Round(
  rng: Unit10RngFn = Math.random,
  avoidSignatures: Set<string> = new Set(),
  excludeFirstSkinId?: U10StorySkinId
): Stage2DrawQuestion[] {
  const used = new Set(avoidSignatures);
  const [skin1, skin2] = buildStorySkinSchedule(U10_STORY_SKINS, 2, rng, excludeFirstSkinId);

  const [cats1] = drawFreshItems({
    deckKey: `math-u10:s2:cats:${skin1.id}`,
    pool: skin1.categoryGroups,
    count: 1,
    getId: (g) => g.join('-'),
    rng,
  });
  const [cats2] = drawFreshItems({
    deckKey: `math-u10:s2:cats:${skin2.id}`,
    pool: skin2.categoryGroups,
    count: 1,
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
        skinId: skin1.id,
        storyContext: `${skin1.worldLabel}：對照統計表畫出整格長條圖！`,
        kind: 'whole_grid',
        chartTitle: skin1.s2WholeTitle,
        unitLabel: skin1.s2WholeUnit,
        categories: cats1,
        targetValues,
        step,
        increment: step,
        maxTick: step * 5,
      };
    },
    (q) => q.signature,
    used,
    rng
  );
  used.add(qWhole.signature);

  // 題 2：含半格數據（1 格＝10，至少 2 筆為 15、25、35、45 半格數值）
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
        skinId: skin2.id,
        storyContext: `${skin2.worldLabel}：畫出含半格刻度的長條圖！`,
        kind: 'half_grid',
        chartTitle: skin2.s2HalfTitle,
        unitLabel: skin2.s2HalfUnit,
        categories: cats2,
        targetValues: combined,
        step: 10,
        increment: 5,
        maxTick: 50,
      };
    },
    (q) => q.signature,
    used,
    rng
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

  const hintLead = U10_SKIN_MAP[q.skinId]?.hintLead ?? '';
  const wrongNames = wrongIndices.map((idx) => q.categories[idx]).join('、');
  if (q.kind === 'half_grid') {
    return {
      passed: false,
      wrongIndices,
      hint: `${hintLead}標亮出來的「${wrongNames}」高度還沒對準喔！縱軸 1 大格代表 10，尾數 5 要停在兩條實線正中間！`,
    };
  }
  return {
    passed: false,
    wrongIndices,
    hint: `${hintLead}標亮出來的「${wrongNames}」高度和左邊統計表還不一樣喔！再核對縱軸 1 格代表 ${q.step} 調整高度！`,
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
  skinId: U10StorySkinId;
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

function buildIntervalOptions(
  labels: readonly [string, string, string, string, string]
): Stage3ChoiceOption[] {
  return [
    { id: '0-1', label: `${labels[0]} → ${labels[1]}` },
    { id: '1-2', label: `${labels[1]} → ${labels[2]}` },
    { id: '2-3', label: `${labels[2]} → ${labels[3]}` },
    { id: '3-4', label: `${labels[3]} → ${labels[4]}` },
  ];
}

function buildSpanOptions(
  labels: readonly [string, string, string, string, string]
): Stage3ChoiceOption[] {
  return [
    { id: 'span-1-3', label: `${labels[0]} → ${labels[2]}` },
    { id: 'span-2-4', label: `${labels[1]} → ${labels[3]}` },
    { id: 'span-3-5', label: `${labels[2]} → ${labels[4]}` },
  ];
}

export function generateUnit10Stage3Round(
  rng: Unit10RngFn = Math.random,
  avoidSignatures: Set<string> = new Set(),
  excludeFirstSkinId?: U10StorySkinId
): Stage3LineQuestion[] {
  const used = new Set(avoidSignatures);
  const omitStart = 110;
  const step = 5;
  const maxTick = 145;
  const schedule = buildStorySkinSchedule(U10_STORY_SKINS, 3, rng, excludeFirstSkinId);
  const kindOrder = shuffle<Stage3LineKind>(
    ['range_diff', 'steepest_change', 'flat_or_trend'],
    rng
  );

  const buildByKind = (
    kind: Stage3LineKind,
    skin: U10StorySkinSpec,
    idx: number
  ): Stage3LineQuestion => {
    if (kind === 'range_diff') {
      return pickDistinct<Stage3LineQuestion>(
        'math-u10:s3:range',
        () => {
          const pool = [115, 120, 125, 130, 135, 140, 145];
          const chosen = shuffle(pool, rng).slice(0, 5) as [number, number, number, number, number];
          const maxSp = Math.max(...chosen);
          const minSp = Math.min(...chosen);
          const askDiff = rng() < 0.65;
          if (askDiff) {
            return {
              id: `u10-s3-q${idx + 1}`,
              signature: `s3-diff-${chosen.join('-')}`,
              skinId: skin.id,
              kind: 'range_diff',
              chartTitle: skin.s3SpeedTitle,
              innings: skin.s3SpeedLabels,
              speeds: chosen,
              omitStart,
              step,
              maxTick,
              inputMode: 'number',
              expectedNumber: maxSp - minSp,
              promptText: `${skin.worldLabel}：讀出最高與最低${skin.s3SpeedMetric}，兩者相差幾公里／時？`,
            };
          }
          const targetInning = randInt(0, 4, rng);
          return {
            id: `u10-s3-q${idx + 1}`,
            signature: `s3-read-${chosen.join('-')}-${targetInning}`,
            skinId: skin.id,
            kind: 'range_diff',
            chartTitle: skin.s3SpeedTitle,
            innings: skin.s3SpeedLabels,
            speeds: chosen,
            omitStart,
            step,
            maxTick,
            inputMode: 'number',
            expectedNumber: chosen[targetInning],
            promptText: `${skin.worldLabel}：對齊縱軸，「${skin.s3SpeedLabels[targetInning]}」是幾公里／時？`,
          };
        },
        (q) => q.signature,
        used,
        rng
      );
    }

    if (kind === 'steepest_change') {
      return pickDistinct<Stage3LineQuestion>(
        'math-u10:s3:steep',
        () => {
          const templates: {
            speeds: [number, number, number, number, number];
            steepestIdx: number;
          }[] = [
            { speeds: [140, 120, 125, 135, 145], steepestIdx: 0 },
            { speeds: [120, 125, 145, 140, 135], steepestIdx: 1 },
            { speeds: [130, 135, 140, 120, 125], steepestIdx: 2 },
            { speeds: [125, 135, 140, 145, 125], steepestIdx: 3 },
            { speeds: [135, 120, 125, 130, 140], steepestIdx: 0 },
            { speeds: [120, 125, 140, 145, 135], steepestIdx: 1 },
          ];
          const [picked] = drawFreshItems({
            deckKey: 'math-u10:s3:steep-tpl',
            pool: templates,
            count: 1,
            getId: (t) => t.speeds.join('-'),
            rng,
          });
          const options = buildIntervalOptions(skin.s3TrendLabels);
          return {
            id: `u10-s3-q${idx + 1}`,
            signature: `s3-steep-${picked.speeds.join('-')}`,
            skinId: skin.id,
            kind: 'steepest_change',
            chartTitle: skin.s3TrendTitle,
            innings: skin.s3TrendLabels,
            speeds: picked.speeds,
            omitStart,
            step,
            maxTick,
            inputMode: 'choice',
            options,
            expectedChoiceId: options[picked.steepestIdx].id,
            promptText: `${skin.worldLabel}：觀察折線斜度，哪兩段之間${skin.s3TrendMetric}變化最大？`,
          };
        },
        (q) => q.signature,
        used,
        rng
      );
    }

    return pickDistinct<Stage3LineQuestion>(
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
          const options = buildIntervalOptions(skin.s3TrendLabels);
          return {
            id: `u10-s3-q${idx + 1}`,
            signature: `s3-flat-${picked.speeds.join('-')}`,
            skinId: skin.id,
            kind: 'flat_or_trend',
            chartTitle: skin.s3TrendTitle,
            innings: skin.s3TrendLabels,
            speeds: picked.speeds,
            omitStart,
            step,
            maxTick,
            inputMode: 'choice',
            options,
            expectedChoiceId: options[picked.flatIdx].id,
            promptText: `${skin.worldLabel}：哪兩段之間${skin.s3TrendMetric}完全持平（呈水平線）？`,
          };
        }

        const spanOptions = buildSpanOptions(skin.s3TrendLabels);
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
          id: `u10-s3-q${idx + 1}`,
          signature: `s3-trend-${picked.speeds.join('-')}-${picked.expectedId}`,
          skinId: skin.id,
          kind: 'flat_or_trend',
          chartTitle: skin.s3TrendTitle,
          innings: skin.s3TrendLabels,
          speeds: picked.speeds,
          omitStart,
          step,
          maxTick,
          inputMode: 'choice',
          options: spanOptions,
          expectedChoiceId: picked.expectedId,
          promptText: `${skin.worldLabel}：觀察折線走勢，${skin.s3TrendMetric}哪段「${picked.direction}」？`,
        };
      },
      (q) => q.signature,
      used,
      rng
    );
  };

  const results: Stage3LineQuestion[] = [];
  for (let idx = 0; idx < 3; idx++) {
    const q = buildByKind(kindOrder[idx], schedule[idx], idx);
    used.add(q.signature);
    results.push(q);
  }
  return results;
}

/* ============================================================================
 * 關卡 4：主客場雙強對決圖（每輪 3 題：讀單隊數據、最大差距唯一場次、單場兩隊合計）
 * ========================================================================== */

export type Stage4GroupedKind = 'read_single_team' | 'max_gap_game' | 'game_total';

export interface Stage4GroupedQuestion {
  id: string;
  signature: string;
  skinId: U10StorySkinId;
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
  avoidSignatures: Set<string> = new Set(),
  excludeFirstSkinId?: U10StorySkinId
): Stage4GroupedQuestion[] {
  const used = new Set(avoidSignatures);
  const schedule = buildStorySkinSchedule(U10_STORY_SKINS, 3, rng, excludeFirstSkinId);
  const kindOrder = shuffle<Stage4GroupedKind>(
    ['read_single_team', 'max_gap_game', 'game_total'],
    rng
  );

  const buildByKind = (
    kind: Stage4GroupedKind,
    skin: U10StorySkinSpec,
    idx: number
  ): Stage4GroupedQuestion => {
    if (kind === 'read_single_team') {
      return pickDistinct<Stage4GroupedQuestion>(
        'math-u10:s4:single',
        () => {
          const data = buildUniqueGapPairData(rng);
          const gIdx = randInt(0, 3, rng);
          // 盡量挑紅藍不同分的那一組，更能測出有沒有看懂圖例顏色
          const targetGame =
            data.redValues[gIdx] !== data.blueValues[gIdx] ? gIdx : data.maxGapIdx;
          const targetTeam: 'red' | 'blue' = rng() < 0.5 ? 'red' : 'blue';
          const teamName = targetTeam === 'red' ? '紅隊' : '藍隊';
          const expected =
            targetTeam === 'red' ? data.redValues[targetGame] : data.blueValues[targetGame];

          return {
            id: `u10-s4-q${idx + 1}`,
            signature: `s4-single-${data.step}-${data.redValues.join(',')}-${data.blueValues.join(',')}-${targetGame}-${targetTeam}`,
            skinId: skin.id,
            kind: 'read_single_team',
            chartTitle: skin.s4Title,
            unitLabel: skin.s4Unit,
            games: skin.s4Games,
            redValues: data.redValues,
            blueValues: data.blueValues,
            step: data.step,
            maxTick: data.maxTick,
            inputMode: 'number',
            targetGameIndex: targetGame,
            targetTeam,
            expectedNumber: expected,
            promptText: `${skin.worldLabel}：對照圖例，「${skin.s4Games[targetGame]}」的${teamName}是幾${skin.s4Unit}？`,
          };
        },
        (q) => q.signature,
        used,
        rng
      );
    }

    if (kind === 'max_gap_game') {
      return pickDistinct<Stage4GroupedQuestion>(
        'math-u10:s4:gap',
        () => {
          const data = buildUniqueGapPairData(rng);
          return {
            id: `u10-s4-q${idx + 1}`,
            signature: `s4-gap-${data.step}-${data.redValues.join(',')}-${data.blueValues.join(',')}`,
            skinId: skin.id,
            kind: 'max_gap_game',
            chartTitle: skin.s4Title,
            unitLabel: skin.s4Unit,
            games: skin.s4Games,
            redValues: data.redValues,
            blueValues: data.blueValues,
            step: data.step,
            maxTick: data.maxTick,
            inputMode: 'choice',
            expectedGameIndex: data.maxGapIdx,
            promptText: `${skin.worldLabel}：比較紅藍兩柱高度，哪一組${skin.s4Metric}差距最大？`,
          };
        },
        (q) => q.signature,
        used,
        rng
      );
    }

    return pickDistinct<Stage4GroupedQuestion>(
      'math-u10:s4:total',
      () => {
        const data = buildUniqueGapPairData(rng);
        const targetGame = randInt(0, 3, rng);
        const expected = data.redValues[targetGame] + data.blueValues[targetGame];
        return {
          id: `u10-s4-q${idx + 1}`,
          signature: `s4-total-${data.step}-${data.redValues.join(',')}-${data.blueValues.join(',')}-${targetGame}`,
          skinId: skin.id,
          kind: 'game_total',
          chartTitle: skin.s4Title,
          unitLabel: skin.s4Unit,
          games: skin.s4Games,
          redValues: data.redValues,
          blueValues: data.blueValues,
          step: data.step,
          maxTick: data.maxTick,
          inputMode: 'number',
          targetGameIndex: targetGame,
          expectedNumber: expected,
          promptText: `${skin.worldLabel}：算一算「${skin.s4Games[targetGame]}」紅藍兩隊合計共幾${skin.s4Unit}？`,
        };
      },
      (q) => q.signature,
      used,
      rng
    );
  };

  const results: Stage4GroupedQuestion[] = [];
  for (let idx = 0; idx < 3; idx++) {
    const q = buildByKind(kindOrder[idx], schedule[idx], idx);
    used.add(q.signature);
    results.push(q);
  }
  return results;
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
  skinId: U10StorySkinId;
  storyContext: string;
  errorType: AnnouncerErrorType;
  claimQuote: string;
  chart: Stage5ChartPayload;
  reasons: Stage5AnnouncerReason[];
}

export interface Stage5InkBlotQuestion {
  kind: 'ink_blot_reverse';
  id: string;
  signature: string;
  skinId: U10StorySkinId;
  storyContext: string;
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
  skinId: U10StorySkinId;
  storyContext: string;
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
  rng: Unit10RngFn,
  skin: U10StorySkinSpec
): Stage5AnnouncerQuestion {
  const players = pickOne(skin.categoryGroups, rng);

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
          text: `縱軸有「波浪省略符號」跳過了 0 到 ${omitStart}！實際數字是 ${big} 和 ${small}，並不是 2 倍關係，只是視覺上高兩倍！`,
          isCorrect: true,
        },
        {
          id: 'r-d1',
          text: '只要長條圖沒有寫出橫軸名稱，就不能比較任何兩項數據的大小。',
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
      skinId: skin.id,
      storyContext: `${skin.worldLabel}：抓出省略符號雙倍高度的判讀漏洞！`,
      errorType,
      claimQuote: `「${players[0]}的柱子是${players[1]}的 2 倍高，所以${skin.s5AnnouncerOmitMetric}一定是 2 倍！」`,
      chart: {
        chartType: 'vertical_bar',
        title: skin.s5AnnouncerOmitTitle,
        unitLabel: skin.s5AnnouncerOmitUnit,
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
    const [, l2, l3, l4, l5] = skin.s3TrendLabels;
    const reasons = shuffle<Stage5AnnouncerReason>(
      [
        {
          id: 'r-ok',
          text: `找增加最多要看「線段最陡、相鄰落差最大」的那一段！${l2}→${l3}暴增 20，${l4}→${l5}只是最高點、其實只加 5。`,
          isCorrect: true,
        },
        {
          id: 'r-d1',
          text: `折線圖只能看出哪裡最低，沒辦法用來比較哪一段${skin.s3TrendMetric}增加最多。`,
          isCorrect: false,
        },
        {
          id: 'r-d2',
          text: `因為${l5}在最右邊，所以${l5}永遠不會是最高點。`,
          isCorrect: false,
        },
      ],
      rng
    );

    return {
      kind: 'announcer_detective',
      id: 'u10-s5-q1',
      signature: `s5-ann-peak-${speeds.join('-')}`,
      skinId: skin.id,
      storyContext: `${skin.worldLabel}：抓出最高點與變化最大段的混淆！`,
      errorType,
      claimQuote: `「${l5}在整張圖最高點，所以一定是『${l4}到${l5}』增加最多！」`,
      chart: {
        chartType: 'line',
        title: skin.s3TrendTitle,
        innings: skin.s3TrendLabels,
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
          text: `縱軸標示每 1 格代表 ${step} ${skin.ccBarUnit}不是 1！${players[0]}佔了 ${targetBoxes} 格，實際應是 ${targetBoxes * step} ${skin.ccBarUnit}！`,
          isCorrect: true,
        },
        {
          id: 'r-d1',
          text: '長條圖的格子數應該要再除以 2，所以實際只有一半的數值。',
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
      skinId: skin.id,
      storyContext: `${skin.worldLabel}：抓出忽略縱軸一格多單位的錯誤！`,
      errorType,
      claimQuote: `「${players[0]}的柱子高 ${targetBoxes} 格，所以總共只有 ${targetBoxes} ${skin.ccBarUnit}！」`,
      chart: {
        chartType: 'vertical_bar',
        title: skin.s5AnnouncerBarTitle,
        unitLabel: skin.ccBarUnit,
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
  const g3 = skin.s4Games[2];
  const reasons = shuffle<Stage5AnnouncerReason>(
    [
      {
        id: 'r-ok',
        text: `圖例顏色看反了！${g3}衝到 ${5 * step} ${skin.s4Unit}的是「藍色（藍隊）」，紅色（紅隊）其實只有 ${1 * step} ${skin.s4Unit}！`,
        isCorrect: true,
      },
      {
        id: 'r-d1',
        text: '並列長條圖永遠是左邊的柱子代表藍隊、右邊的代表紅隊，不用看圖例。',
        isCorrect: false,
      },
      {
        id: 'r-d2',
        text: `因為兩隊合計沒超過 100，所以${g3}應該算平手。`,
        isCorrect: false,
      },
    ],
    rng
  );

  return {
    kind: 'announcer_detective',
    id: 'u10-s5-q1',
    signature: `s5-ann-legend-${step}`,
    skinId: skin.id,
    storyContext: `${skin.worldLabel}：抓出看反紅藍圖例顏色的錯誤！`,
    errorType,
    claimQuote: `「快看${g3}衝到最頂端的柱子！紅隊在${g3}大幅領先藍隊！」`,
    chart: {
      chartType: 'grouped_bar',
      title: skin.s4Title,
      unitLabel: skin.s4Unit,
      games: skin.s4Games,
      redValues,
      blueValues,
      step,
      maxTick: step * 5,
    },
    reasons,
  };
}

function buildInkBlotQuestion(
  rng: Unit10RngFn,
  skin: U10StorySkinSpec
): Stage5InkBlotQuestion {
  const step = pickOne([2, 5] as const, rng);
  const mults = shuffle([1, 2, 3, 4, 5], rng).slice(0, 4);
  const values = mults.map((m) => m * step) as [number, number, number, number];
  const categories = pickOne(skin.categoryGroups, rng);
  const inkBlotIndex = randInt(0, 3, rng) as 0 | 1 | 2 | 3;
  const teamTotal = values[0] + values[1] + values[2] + values[3];
  const answer = values[inkBlotIndex];

  return {
    kind: 'ink_blot_reverse',
    id: 'u10-s5-q2',
    signature: `s5-ink-${step}-${values.join('-')}-${inkBlotIndex}`,
    skinId: skin.id,
    storyContext: `${skin.worldLabel}：用總和反推被墨水蓋住的缺漏數據！`,
    chartTitle: skin.s5InkTitle,
    unitLabel: skin.s5InkUnit,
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
  const hintLead = U10_SKIN_MAP[q.skinId]?.hintLead ?? '';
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
      hint: `${hintLead}目前 4 項加起來一共 ${sum} 顆，距離目標總和 ${q.totalTarget} 顆還${sum < q.totalTarget ? `少了 ${q.totalTarget - sum}` : `多了 ${sum - q.totalTarget}`} 顆喔！`,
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
      hint: `${hintLead}總和剛好 ${q.totalTarget} 顆很棒！但最低只有 ${minVal} 顆，條件要求「每項至少達到 ${q.minPerPlayer} 顆」！`,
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
      hint: `${hintLead}最高（${maxVal}）和最低（${minVal}）相差 ${spread} 顆，超過「最多相差 ${q.maxSpread} 顆」的規定，拉近差距試試！`,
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
      hint: `${hintLead}不能全拉得太平均喔！條件規定「至少有 1 項達到 ${q.aceMin} 顆以上」（目前最高 ${maxVal} 顆），拉高一項並微調其他項！`,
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

function buildTrainingPlanQuestion(
  rng: Unit10RngFn,
  skin: U10StorySkinSpec
): Stage5TrainingPlanQuestion {
  const [preset] = drawFreshItems({
    deckKey: 'math-u10:s5:training-presets',
    pool: TRAINING_PRESETS,
    count: 1,
    getId: (p) => p.id,
    rng,
  });
  const [categories] = drawFreshItems({
    deckKey: `math-u10:s5:training-cats:${skin.id}`,
    pool: skin.categoryGroups,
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
    skinId: skin.id,
    storyContext: `${skin.worldLabel}：調整 4 支柱子滿足全部 4 項統計條件！`,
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

function generateUnit10Stage5RoundWithSkins(
  rng: Unit10RngFn,
  avoidSignatures: Set<string>,
  skins: [U10StorySkinSpec, U10StorySkinSpec, U10StorySkinSpec]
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
      return buildAnnouncerQuestion(errType, rng, skins[0]);
    },
    (q) => q.signature,
    used,
    rng
  );
  used.add(q1.signature);

  const q2 = pickDistinct<Stage5InkBlotQuestion>(
    'math-u10:s5:ink-blot',
    () => buildInkBlotQuestion(rng, skins[1]),
    (q) => q.signature,
    used,
    rng
  );
  used.add(q2.signature);

  const q3 = pickDistinct<Stage5TrainingPlanQuestion>(
    'math-u10:s5:training-plan',
    () => buildTrainingPlanQuestion(rng, skins[2]),
    (q) => q.signature,
    used,
    rng
  );

  return [q1, q2, q3];
}

export function generateUnit10Stage5Round(
  rng: Unit10RngFn = Math.random,
  avoidSignatures: Set<string> = new Set(),
  excludeFirstSkinId?: U10StorySkinId
): Unit10Stage5Round {
  const [skin1, skin2, skin3] = buildStorySkinSchedule(
    U10_STORY_SKINS,
    3,
    rng,
    excludeFirstSkinId
  );
  return generateUnit10Stage5RoundWithSkins(rng, avoidSignatures, [skin1, skin2, skin3]);
}

export type Unit10Stage5DynamicQuestion =
  | Unit10QuestionAskerQuestion
  | Unit10ContradictionCourtQuestion
  | Stage5AnnouncerQuestion
  | Stage5InkBlotQuestion
  | Stage5TrainingPlanQuestion;

export type Unit10Stage5DynamicRound = [
  Unit10QuestionAskerQuestion | Unit10ContradictionCourtQuestion,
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
  options: Stage5PoolOptions & { excludeFirstSkinId?: U10StorySkinId } = {}
): Unit10Stage5DynamicRound {
  const prev = new Set(options.prevSignatures ?? []);
  const [skin1, skin2, skin3] = buildStorySkinSchedule(
    U10_STORY_SKINS,
    3,
    rng,
    options.excludeFirstSkinId
  );
  return composeStage5DynamicRound(
    rng,
    {
      buildQuestionAsker: () => generateUnit10QuestionAsker(rng, prev, { skinId: skin1.id }),
      buildContradictionCourt: () =>
        generateUnit10ContradictionCourt(rng, prev, { skinId: skin1.id }),
      buildClassicRound: () =>
        generateUnit10Stage5RoundWithSkins(rng, prev, [
          U10_SKIN_MAP[skin2.id],
          U10_SKIN_MAP[skin2.id],
          U10_SKIN_MAP[skin3.id],
        ]),
    },
    options
  );
}
