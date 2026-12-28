import {
  drawFreshItems,
  generateFreshProcedural,
} from '../../../utils/antiRepeatDeck';
import { buildStorySkinSchedule } from '../../../utils/g4s2MathStorySkins';
import {
  composeStage5DynamicRound,
  type Stage5PoolOptions,
} from '../../../components/thinking';
import {
  generateUnit06ContradictionCourt,
  generateUnit06QuestionAsker,
  U6_SKIN_MAP,
  U6_STORY_SKIN_IDS,
  U6_STORY_SKINS,
  type U6StorySkinId,
  type Unit06ContradictionCourtQuestion,
  type Unit06QuestionAskerQuestion,
} from './unit06ThinkingGenerators';
import {
  areGridTrianglesCongruent,
  canFormTriangleByLengths,
  classifyBySideLengths,
  classifyGridTriangle,
  findUniqueCongruentVertexMap,
  hasAxisAlignedEdge,
  hasUniqueSideLengths,
  isPureTranslationOf,
  touchesGridBottom,
  transformGridTriangle,
  type AngleType,
  type GridPoint,
  type GridTriangle,
  type SideType,
  type VertexAngleRelation,
} from '../../../utils/triangleGeometry';

export { U6_STORY_SKIN_IDS, type U6StorySkinId };

export type Unit06RngFn = () => number;

/** 互動釘板格點尺寸（7×7，座標 0..6，確保每顆格點觸控熱區 >= 48×48px） */
export const PEGBOARD_SIZE = 7;
export const PEGBOARD_MAX_COORD = PEGBOARD_SIZE - 1;

function randInt(min: number, max: number, rng: Unit06RngFn): number {
  return min + Math.floor(rng() * (max - min + 1));
}

function pickOne<T>(items: readonly T[], rng: Unit06RngFn): T {
  return items[Math.floor(rng() * items.length)];
}

function shuffle<T>(items: readonly T[], rng: Unit06RngFn): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/** 避開接近 0°／360° 正放，避免孩子死背「尖尖朝上、底邊水平」 */
function randomTiltedAngle(rng: Unit06RngFn): number {
  return randInt(25, 335, rng);
}

/* ============================================================================
 * 關卡 1：護盾邊長鍛造爐（每輪 4 題：正／等腰／不等邊分類各 1 題 ＋ 能量棒拼裝 1 題）
 * ========================================================================== */

export interface Stage1ClassifyQuestion {
  kind: 'classify_sides';
  id: string;
  signature: string;
  skinId: U6StorySkinId;
  /** 三邊整數公分長：[sideAB, sideBC, sideCA] */
  sides: [number, number, number];
  expectedSideType: SideType;
  initialRotationDeg: number;
  storyContext: string;
}

export interface EnergyRodItem {
  id: string;
  lengthCm: number;
}

export interface Stage1ForgeRodsQuestion {
  kind: 'forge_rods';
  id: string;
  signature: string;
  skinId: U6StorySkinId;
  targetSideType: 'equilateral' | 'isosceles';
  rods: EnergyRodItem[];
  storyContext: string;
}

export type Unit06Stage1Question = Stage1ClassifyQuestion | Stage1ForgeRodsQuestion;

export interface Stage1RodEvaluation {
  passed: boolean;
  reasonKey: 'passed' | 'need_3_rods' | 'cannot_close' | 'wrong_side_type';
  actualSideType?: SideType;
}

export function evaluateStage1Rods(
  targetSideType: 'equilateral' | 'isosceles',
  selectedLengths: readonly number[]
): Stage1RodEvaluation {
  if (selectedLengths.length !== 3) {
    return { passed: false, reasonKey: 'need_3_rods' };
  }
  const [a, b, c] = selectedLengths;
  if (!canFormTriangleByLengths(a, b, c)) {
    return { passed: false, reasonKey: 'cannot_close' };
  }
  const res = classifyBySideLengths(a, b, c);
  if (!res.valid || !res.sideType) {
    return { passed: false, reasonKey: 'cannot_close' };
  }
  if (res.sideType !== targetSideType) {
    return { passed: false, reasonKey: 'wrong_side_type', actualSideType: res.sideType };
  }
  return { passed: true, reasonKey: 'passed', actualSideType: res.sideType };
}

const EQUILATERAL_POOL: readonly [number, number, number][] = [
  [5, 5, 5],
  [6, 6, 6],
  [7, 7, 7],
  [8, 8, 8],
  [9, 9, 9],
];

const ISOSCELES_POOL: readonly [number, number, number][] = [
  [7, 7, 4],
  [8, 8, 5],
  [9, 9, 6],
  [6, 6, 9],
  [7, 7, 10],
  [8, 8, 11],
  [9, 9, 5],
];

const SCALENE_POOL: readonly [number, number, number][] = [
  [5, 7, 9],
  [6, 8, 10],
  [5, 8, 11],
  [4, 6, 8],
  [6, 9, 12],
  [5, 9, 11],
  [7, 9, 12],
];

export function generateUnit06Stage1Round(
  rng: Unit06RngFn = Math.random,
  prevSignatures: Set<string> = new Set(),
  excludeFirstSkinId?: U6StorySkinId
): [
  Stage1ClassifyQuestion,
  Stage1ClassifyQuestion,
  Stage1ClassifyQuestion,
  Stage1ForgeRodsQuestion,
] {
  const defaultSkin = U6_STORY_SKINS[0];
  const generated = generateFreshProcedural<Unit06Stage1Question>({
    deckKey: 'math-4a-unit06:stage1',
    count: 4,
    rng,
    prevSignatures,
    maxAttemptsPerItem: 40,
    getSignature: (q) => q.signature,
    generator: (r, index) => {
      if (index === 0) {
        const sides = pickOne(EQUILATERAL_POOL, r);
        const rot = randomTiltedAngle(r);
        const sig = `u6-s1-eq-${sides[0]}-${Math.floor(rot / 30)}`;
        return {
          kind: 'classify_sides' as const,
          id: sig,
          signature: sig,
          skinId: defaultSkin.id,
          sides: [...sides] as [number, number, number],
          expectedSideType: 'equilateral' as const,
          initialRotationDeg: rot,
          storyContext: defaultSkin.s1ClassifyContext,
        };
      }
      if (index === 1) {
        const raw = pickOne(ISOSCELES_POOL, r);
        const sides = shuffle(raw, r) as [number, number, number];
        const rot = randomTiltedAngle(r);
        const sig = `u6-s1-iso-${raw.join('-')}-${Math.floor(rot / 30)}`;
        return {
          kind: 'classify_sides' as const,
          id: sig,
          signature: sig,
          skinId: defaultSkin.id,
          sides,
          expectedSideType: 'isosceles' as const,
          initialRotationDeg: rot,
          storyContext: defaultSkin.s1ClassifyContext,
        };
      }
      if (index === 2) {
        const raw = pickOne(SCALENE_POOL, r);
        const sides = shuffle(raw, r) as [number, number, number];
        const rot = randomTiltedAngle(r);
        const sig = `u6-s1-sca-${raw.join('-')}-${Math.floor(rot / 30)}`;
        return {
          kind: 'classify_sides' as const,
          id: sig,
          signature: sig,
          skinId: defaultSkin.id,
          sides,
          expectedSideType: 'scalene' as const,
          initialRotationDeg: rot,
          storyContext: defaultSkin.s1ClassifyContext,
        };
      }

      // Q4：自選 3 根能量棒拼出指定護盾（從 5 根中挑，含三角不等式陷阱棒）
      const targetSideType = r() < 0.5 ? ('equilateral' as const) : ('isosceles' as const);
      let rawLengths: number[];
      if (targetSideType === 'equilateral') {
        const s = randInt(5, 8, r);
        const shortTrap = Math.max(2, s - 3);
        const longTrap = s * 2 + 1;
        rawLengths = [s, s, s, shortTrap, longTrap];
      } else {
        const pair = pickOne(
          [
            { leg: 6, base: 4, shortTrap: 2, longTrap: 13 },
            { leg: 7, base: 5, shortTrap: 2, longTrap: 15 },
            { leg: 8, base: 5, shortTrap: 3, longTrap: 17 },
            { leg: 7, base: 9, shortTrap: 2, longTrap: 15 },
            { leg: 8, base: 10, shortTrap: 2, longTrap: 17 },
          ] as const,
          r
        );
        rawLengths = [pair.leg, pair.leg, pair.base, pair.shortTrap, pair.longTrap];
      }

      const shuffled = shuffle(rawLengths, r);
      const rods: EnergyRodItem[] = shuffled.map((len, idx) => ({
        id: `rod-${idx}`,
        lengthCm: len,
      }));
      const sig = `u6-s1-forge-${targetSideType}-${rawLengths.join('-')}`;
      return {
        kind: 'forge_rods' as const,
        id: sig,
        signature: sig,
        skinId: defaultSkin.id,
        targetSideType,
        rods,
        storyContext: defaultSkin.s1ForgeContext,
      };
    },
  });

  const classifyShuffled = shuffle(
    [
      generated[0] as Stage1ClassifyQuestion,
      generated[1] as Stage1ClassifyQuestion,
      generated[2] as Stage1ClassifyQuestion,
    ],
    rng
  );
  const skinSchedule = buildStorySkinSchedule(U6_STORY_SKINS, 4, rng, excludeFirstSkinId);
  const forgeQ = generated[3] as Stage1ForgeRodsQuestion;
  return [
    { ...classifyShuffled[0], skinId: skinSchedule[0].id, storyContext: skinSchedule[0].s1ClassifyContext },
    { ...classifyShuffled[1], skinId: skinSchedule[1].id, storyContext: skinSchedule[1].s1ClassifyContext },
    { ...classifyShuffled[2], skinId: skinSchedule[2].id, storyContext: skinSchedule[2].s1ClassifyContext },
    { ...forgeQ, skinId: skinSchedule[3].id, storyContext: skinSchedule[3].s1ForgeContext },
  ];
}

/* ============================================================================
 * 關卡 2：角度雷達道館（每輪 3 題：銳角、直角、鈍角各 1 題，隨機旋轉）
 * ========================================================================== */

export interface Unit06Stage2Question {
  id: string;
  signature: string;
  skinId: U6StorySkinId;
  /** 嚴格整數基準格點座標，確保 90° 點積判定零誤差 */
  basePoints: GridTriangle;
  expectedAngleType: AngleType;
  vertexRelations: [VertexAngleRelation, VertexAngleRelation, VertexAngleRelation];
  largestAngleVertexIndex: 0 | 1 | 2;
  rotationDeg: number;
  storyContext: string;
}

// 精選角度視覺辨識度極高的整數格點基準池（銳角最大角 <= 76°，鈍角最大角 >= 112°，直角精確 90°）
const ACUTE_GRID_POOL: readonly GridTriangle[] = [
  [
    { x: 1, y: 5 },
    { x: 5, y: 5 },
    { x: 3, y: 1 },
  ],
  [
    { x: 1, y: 5 },
    { x: 6, y: 5 },
    { x: 3, y: 1 },
  ],
  [
    { x: 0, y: 5 },
    { x: 5, y: 5 },
    { x: 3, y: 1 },
  ],
  [
    { x: 1, y: 5 },
    { x: 5, y: 4 },
    { x: 2, y: 1 },
  ],
  [
    { x: 1, y: 4 },
    { x: 5, y: 5 },
    { x: 4, y: 1 },
  ],
];

const RIGHT_GRID_POOL: readonly GridTriangle[] = [
  [
    { x: 1, y: 1 },
    { x: 5, y: 1 },
    { x: 1, y: 5 },
  ],
  [
    { x: 1, y: 1 },
    { x: 5, y: 1 },
    { x: 1, y: 4 },
  ],
  [
    { x: 1, y: 1 },
    { x: 6, y: 1 },
    { x: 1, y: 4 },
  ],
  [
    { x: 1, y: 1 },
    { x: 4, y: 1 },
    { x: 1, y: 5 },
  ],
  [
    { x: 3, y: 1 },
    { x: 5, y: 3 },
    { x: 1, y: 3 },
  ],
];

const OBTUSE_GRID_POOL: readonly GridTriangle[] = [
  [
    { x: 0, y: 4 },
    { x: 6, y: 4 },
    { x: 3, y: 2 },
  ], // 13, 13, 36 (等腰鈍角)
  [
    { x: 0, y: 4 },
    { x: 6, y: 4 },
    { x: 2, y: 2 },
  ], // 8, 20, 36 (不等邊鈍角)
  [
    { x: 0, y: 4 },
    { x: 6, y: 4 },
    { x: 4, y: 2 },
  ], // 8, 20, 36 (不等邊鈍角)
  [
    { x: 0, y: 5 },
    { x: 6, y: 5 },
    { x: 2, y: 4 },
  ], // 5, 17, 36 (不等邊鈍角)
  [
    { x: 1, y: 5 },
    { x: 6, y: 5 },
    { x: 3, y: 4 },
  ], // 5, 10, 25 (不等邊鈍角)
];

export function generateUnit06Stage2Round(
  rng: Unit06RngFn = Math.random,
  prevSignatures: Set<string> = new Set(),
  excludeFirstSkinId?: U6StorySkinId
): [Unit06Stage2Question, Unit06Stage2Question, Unit06Stage2Question] {
  const defaultSkin = U6_STORY_SKINS[0];
  const slots: readonly { pool: readonly GridTriangle[]; tag: AngleType }[] = [
    { pool: ACUTE_GRID_POOL, tag: 'acute' },
    { pool: RIGHT_GRID_POOL, tag: 'right' },
    { pool: OBTUSE_GRID_POOL, tag: 'obtuse' },
  ];

  const generated = generateFreshProcedural<Unit06Stage2Question>({
    deckKey: 'math-4a-unit06:stage2',
    count: 3,
    rng,
    prevSignatures,
    maxAttemptsPerItem: 40,
    getSignature: (q) => q.signature,
    generator: (r, index) => {
      const { pool, tag } = slots[index];
      const basePoints = pickOne(pool, r);
      const analysis = classifyGridTriangle(basePoints);
      if (!analysis.valid || analysis.angleType !== tag) {
        throw new Error(`Stage 2 模板不符預期角度類型 ${tag}`);
      }
      const rotationDeg = randomTiltedAngle(r);
      const sig = `u6-s2-${tag}-${basePoints.map((p) => `${p.x}${p.y}`).join('-')}-${Math.floor(rotationDeg / 30)}`;
      return {
        id: sig,
        signature: sig,
        skinId: defaultSkin.id,
        basePoints,
        expectedAngleType: tag,
        vertexRelations: analysis.vertexRelations,
        largestAngleVertexIndex: analysis.largestAngleVertexIndex,
        rotationDeg,
        storyContext: defaultSkin.s2Context,
      };
    },
  });

  const ordered = shuffle(generated, rng);
  const skinSchedule = buildStorySkinSchedule(U6_STORY_SKINS, 3, rng, excludeFirstSkinId);
  return [
    { ...ordered[0], skinId: skinSchedule[0].id, storyContext: skinSchedule[0].s2Context },
    { ...ordered[1], skinId: skinSchedule[1].id, storyContext: skinSchedule[1].s2Context },
    { ...ordered[2], skinId: skinSchedule[2].id, storyContext: skinSchedule[2].s2Context },
  ];
}

/* ============================================================================
 * 關卡 3：雙重屬性進化釘板（7×7 整數格點，每輪 3 題保證格點可解且不限位置方向）
 * ========================================================================== */

export interface Unit06Stage3Question {
  id: string;
  signature: string;
  skinId: U6StorySkinId;
  targetSideType: 'isosceles' | 'scalene';
  targetAngleType: AngleType;
  targetTitle: string;
  /** 1 組保證合法範例（供測試驗證與內部保障，絕不提前顯示給學生） */
  sampleSolution: GridTriangle;
  storyContext: string;
}

export interface Stage3PegboardEvaluation {
  passed: boolean;
  reasonKey:
    | 'passed'
    | 'need_3_points'
    | 'collinear'
    | 'wrong_both'
    | 'wrong_side_only'
    | 'wrong_angle_only';
  actualSideType?: SideType;
  actualAngleType?: AngleType;
}

export function evaluateStage3Pegboard(
  question: Unit06Stage3Question,
  points: readonly GridPoint[]
): Stage3PegboardEvaluation {
  if (points.length !== 3) {
    return { passed: false, reasonKey: 'need_3_points' };
  }
  const analysis = classifyGridTriangle([points[0], points[1], points[2]]);
  if (!analysis.valid) {
    return { passed: false, reasonKey: 'collinear' };
  }
  const sideOk = analysis.sideType === question.targetSideType;
  const angleOk = analysis.angleType === question.targetAngleType;
  if (sideOk && angleOk) {
    return {
      passed: true,
      reasonKey: 'passed',
      actualSideType: analysis.sideType,
      actualAngleType: analysis.angleType,
    };
  }
  if (!sideOk && !angleOk) {
    return {
      passed: false,
      reasonKey: 'wrong_both',
      actualSideType: analysis.sideType,
      actualAngleType: analysis.angleType,
    };
  }
  if (!sideOk) {
    return {
      passed: false,
      reasonKey: 'wrong_side_only',
      actualSideType: analysis.sideType,
      actualAngleType: analysis.angleType,
    };
  }
  return {
    passed: false,
    reasonKey: 'wrong_angle_only',
    actualSideType: analysis.sideType,
    actualAngleType: analysis.angleType,
  };
}

const STAGE3_ARCHETYPES: readonly {
  side: 'isosceles' | 'scalene';
  angle: AngleType;
  title: string;
  sample: GridTriangle;
}[] = [
  {
    side: 'isosceles',
    angle: 'right',
    title: '等腰直角三角形',
    sample: [
      { x: 1, y: 1 },
      { x: 5, y: 1 },
      { x: 1, y: 5 },
    ],
  },
  {
    side: 'isosceles',
    angle: 'acute',
    title: '等腰銳角三角形',
    sample: [
      { x: 1, y: 5 },
      { x: 5, y: 5 },
      { x: 3, y: 1 },
    ],
  },
  {
    side: 'isosceles',
    angle: 'obtuse',
    title: '等腰鈍角三角形',
    sample: [
      { x: 0, y: 4 },
      { x: 6, y: 4 },
      { x: 3, y: 2 },
    ],
  },
  {
    side: 'scalene',
    angle: 'right',
    title: '不等邊直角三角形',
    sample: [
      { x: 1, y: 1 },
      { x: 5, y: 1 },
      { x: 1, y: 4 },
    ],
  },
  {
    side: 'scalene',
    angle: 'acute',
    title: '不等邊銳角三角形',
    sample: [
      { x: 1, y: 5 },
      { x: 6, y: 4 },
      { x: 2, y: 1 },
    ],
  },
  {
    side: 'scalene',
    angle: 'obtuse',
    title: '不等邊鈍角三角形',
    sample: [
      { x: 0, y: 5 },
      { x: 6, y: 5 },
      { x: 2, y: 4 },
    ],
  },
];

export function generateUnit06Stage3Round(
  rng: Unit06RngFn = Math.random,
  prevSignatures: Set<string> = new Set(),
  excludeFirstSkinId?: U6StorySkinId
): [Unit06Stage3Question, Unit06Stage3Question, Unit06Stage3Question] {
  const defaultSkin = U6_STORY_SKINS[0];
  // 修正單題簽章對齊：統一使用單題簽章 u6-s3-{side}-{angle} 並透過 generateFreshProcedural 跨輪去重
  const isoArchetypes = STAGE3_ARCHETYPES.filter((a) => a.side === 'isosceles');
  const scaArchetypes = STAGE3_ARCHETYPES.filter((a) => a.side === 'scalene');

  const generated = generateFreshProcedural<Unit06Stage3Question>({
    deckKey: 'math-4a-unit06:stage3',
    count: 3,
    rng,
    prevSignatures,
    maxHistorySize: 6,
    maxAttemptsPerItem: 40,
    getSignature: (q) => q.signature,
    generator: (r, index) => {
      const pool = index === 0 ? isoArchetypes : index === 1 ? scaArchetypes : STAGE3_ARCHETYPES;
      const item = pickOne(pool, r);
      const sig = `u6-s3-${item.side}-${item.angle}`;
      return {
        id: sig,
        signature: sig,
        skinId: defaultSkin.id,
        targetSideType: item.side,
        targetAngleType: item.angle,
        targetTitle: item.title,
        sampleSolution: item.sample,
        storyContext: defaultSkin.s3Context,
      };
    },
  });

  const ordered = shuffle(generated, rng);
  const skinSchedule = buildStorySkinSchedule(U6_STORY_SKINS, 3, rng, excludeFirstSkinId);
  return [
    { ...ordered[0], skinId: skinSchedule[0].id, storyContext: skinSchedule[0].s3Context },
    { ...ordered[1], skinId: skinSchedule[1].id, storyContext: skinSchedule[1].s3Context },
    { ...ordered[2], skinId: skinSchedule[2].id, storyContext: skinSchedule[2].s3Context },
  ];
}

/* ============================================================================
 * 關卡 4：全等護盾疊合祭壇（每輪 4 題：前 2 題手動旋轉翻轉疊合，後 2 題空間推理）
 * ========================================================================== */

export type VertexLabelSrc = 'A' | 'B' | 'C';
export type VertexLabelDst = 'D' | 'E' | 'F';

export interface Unit06Stage4Question {
  id: string;
  signature: string;
  skinId: U6StorySkinId;
  /** 前 2 題提供旋轉／翻轉／疊合按鈕，後 2 題純空間推理（答錯才播自動疊合動畫） */
  allowManualTools: boolean;
  /** 本體頂點 A, B, C 座標（位於 0..5 格點，保證三邊平方長互異） */
  sourceTriangle: GridTriangle;
  /** 分身頂點 D, E, F 座標（經旋轉或鏡像翻轉＋頂點字母打散） */
  cloneTriangle: GridTriangle;
  /** 分身相對於本體所套用的轉換參數（供自動疊合還原動畫使用） */
  transformRotQuarters: 0 | 1 | 2 | 3;
  transformFlipX: boolean;
  /** 唯一對應映射：A -> D/E/F, B -> ..., C -> ... */
  vertexMap: Record<VertexLabelSrc, VertexLabelDst>;
  /** 小題 1：找出指定頂點的對應頂點 */
  askVertex: VertexLabelSrc;
  expectedVertex: VertexLabelDst;
  /** 小題 2：找出指定邊的對應邊（已標準化字母順序如 'DE'） */
  askEdge: 'AB' | 'BC' | 'CA';
  expectedEdge: 'DE' | 'EF' | 'DF';
  storyContext: string;
}

export const CONGRUENT_GRID_MAX = 5;

// 8 組三邊平方長明顯互異之不等邊三角形（0..5 格點內）
const SCALENE_CONGRUENT_POOL: readonly GridTriangle[] = [
  [
    { x: 1, y: 1 },
    { x: 4, y: 1 },
    { x: 1, y: 5 },
  ], // 9, 16, 25
  [
    { x: 0, y: 1 },
    { x: 5, y: 1 },
    { x: 1, y: 3 },
  ], // 5, 20, 25
  [
    { x: 1, y: 1 },
    { x: 5, y: 1 },
    { x: 0, y: 3 },
  ], // 5, 16, 29
  [
    { x: 0, y: 1 },
    { x: 4, y: 1 },
    { x: 5, y: 4 },
  ], // 10, 16, 34
  [
    { x: 0, y: 1 },
    { x: 3, y: 1 },
    { x: 5, y: 4 },
  ], // 9, 13, 34
  [
    { x: 0, y: 1 },
    { x: 3, y: 0 },
    { x: 5, y: 4 },
  ], // 10, 20, 34
  [
    { x: 0, y: 2 },
    { x: 3, y: 0 },
    { x: 5, y: 4 },
  ], // 13, 20, 29
  [
    { x: 1, y: 1 },
    { x: 5, y: 2 },
    { x: 1, y: 4 },
  ], // 9, 17, 20
];

function normalizeDstEdge(v1: VertexLabelDst, v2: VertexLabelDst): 'DE' | 'EF' | 'DF' {
  const pair = [v1, v2].sort().join('');
  if (pair === 'DE') return 'DE';
  if (pair === 'EF') return 'EF';
  return 'DF';
}

export function generateUnit06Stage4Round(
  rng: Unit06RngFn = Math.random,
  prevSignatures: Set<string> = new Set(),
  excludeFirstSkinId?: U6StorySkinId
): [
  Unit06Stage4Question,
  Unit06Stage4Question,
  Unit06Stage4Question,
  Unit06Stage4Question,
] {
  const skinSchedule = buildStorySkinSchedule(U6_STORY_SKINS, 4, rng, excludeFirstSkinId);
  const srcLabels: readonly VertexLabelSrc[] = ['A', 'B', 'C'];
  const dstLabels: readonly VertexLabelDst[] = ['D', 'E', 'F'];
  const edges: readonly ('AB' | 'BC' | 'CA')[] = ['AB', 'BC', 'CA'];

  const nonIdentityTransforms: readonly { rot: 0 | 1 | 2 | 3; flip: boolean }[] = [
    { rot: 1, flip: false },
    { rot: 2, flip: false },
    { rot: 3, flip: false },
    { rot: 0, flip: true },
    { rot: 1, flip: true },
    { rot: 2, flip: true },
    { rot: 3, flip: true },
  ];

  const results = generateFreshProcedural<Unit06Stage4Question>({
    deckKey: 'math-4a-unit06:stage4',
    count: 4,
    rng,
    prevSignatures,
    maxAttemptsPerItem: 40,
    getSignature: (item) => item.signature,
    generator: (r, i) => {
      const skin = skinSchedule[i];
      const allowManualTools = i < 2;
      const sourceTriangle = pickOne(SCALENE_CONGRUENT_POOL, r);
      if (!hasUniqueSideLengths(sourceTriangle)) {
        throw new Error('Stage 4 模板必須三邊不等長以保證唯一對應');
      }
      // 前 2 題涵蓋 1 題純旋轉、1 題含鏡像翻轉；後 2 題亦然
      const wantFlip = i % 2 === 1;
      const tfPool = nonIdentityTransforms.filter((t) => t.flip === wantFlip);
      const tf = pickOne(tfPool, r);

      const rawClone = transformGridTriangle(
        sourceTriangle,
        CONGRUENT_GRID_MAX,
        tf.rot,
        tf.flip
      );
      // 隨機打散 D/E/F 對應頂點順序，防止孩子背「A 永遠對 D」
      const perm = shuffle([0, 1, 2] as const, r);
      const cloneTriangle: GridTriangle = [
        rawClone[perm[0]],
        rawClone[perm[1]],
        rawClone[perm[2]],
      ];

      const idxMap = findUniqueCongruentVertexMap(sourceTriangle, cloneTriangle);
      if (!idxMap) {
        throw new Error('無法取得唯一全等頂點對應');
      }

      const vertexMap: Record<VertexLabelSrc, VertexLabelDst> = {
        A: dstLabels[idxMap[0]],
        B: dstLabels[idxMap[1]],
        C: dstLabels[idxMap[2]],
      };

      const askVertex = pickOne(srcLabels, r);
      const expectedVertex = vertexMap[askVertex];
      const askEdge = pickOne(edges, r);
      const edgeEndpoints: Record<'AB' | 'BC' | 'CA', [VertexLabelSrc, VertexLabelSrc]> = {
        AB: ['A', 'B'],
        BC: ['B', 'C'],
        CA: ['C', 'A'],
      };
      const [e1, e2] = edgeEndpoints[askEdge];
      const expectedEdge = normalizeDstEdge(vertexMap[e1], vertexMap[e2]);

      const sig = `u6-s4-${sourceTriangle.map((p) => `${p.x}${p.y}`).join('')}-r${tf.rot}-f${tf.flip ? 1 : 0}-${askVertex}-${askEdge}`;
      return {
        id: sig,
        signature: sig,
        skinId: skin.id,
        allowManualTools,
        sourceTriangle,
        cloneTriangle,
        transformRotQuarters: tf.rot,
        transformFlipX: tf.flip,
        vertexMap,
        askVertex,
        expectedVertex,
        askEdge,
        expectedEdge,
        storyContext: skin.s4Context,
      };
    },
  });

  return [results[0], results[1], results[2], results[3]];
}

/* ============================================================================
 * 關卡 5：道館館主邏輯挑戰室（每輪 3 種動態邏輯題各 1 題）
 * - 題型 1：菜鳥訓練家抓錯偵探（4 則經典幾何迷思斷言）
 * - 題型 2：神秘護盾線索推理（排除法，4 護盾＋2~3 條線索保證唯一解）
 * - 題型 3：釘板多條件鍛造總監（開放式非唯一解，保證多組合法畫法）
 * ========================================================================== */

export type Unit06MythType =
  | 'two_acute_means_acute'
  | 'two_isosceles_congruent'
  | 'two_right_angles'
  | 'upside_down_equilateral';

export interface Unit06MythReason {
  id: string;
  isCorrect: boolean;
  text: string;
}

export interface Unit06Stage5MythQuestion {
  kind: 'myth_detective';
  id: string;
  signature: string;
  skinId: U6StorySkinId;
  storyContext: string;
  mythType: Unit06MythType;
  rookieClaim: string;
  /** 菜鳥斷言是否正確（此 4 類迷思皆為 false「有漏洞」） */
  claimIsTrue: boolean;
  reasons: Unit06MythReason[];
}

export interface ClueShieldCard {
  id: string;
  code: string; // 例如 '甲', '乙', '丙', '丁'
  archetypeId: string;
  sideType: SideType;
  angleType: AngleType;
  /** 展示用三邊長（或基準格點）與隨機旋轉角 */
  sides: [number, number, number];
  rotationDeg: number;
}

export interface Unit06Stage5ClueQuestion {
  kind: 'clue_elimination';
  id: string;
  signature: string;
  skinId: U6StorySkinId;
  storyContext: string;
  cards: [ClueShieldCard, ClueShieldCard, ClueShieldCard, ClueShieldCard];
  clues: string[];
  targetCardId: string;
}

export type Unit06MasterConstraintType =
  | 'congruent_diff_orientation'
  | 'isosceles_obtuse_no_bottom'
  | 'isosceles_right_no_bottom'
  | 'scalene_right_tilted';

export interface Unit06Stage5PegboardQuestion {
  kind: 'pegboard_director';
  id: string;
  signature: string;
  skinId: U6StorySkinId;
  storyContext: string;
  constraintType: Unit06MasterConstraintType;
  title: string;
  condition1Text: string;
  condition2Text: string;
  /** 當 constraintType === 'congruent_diff_orientation' 時提供左側參考護盾 */
  referenceTriangle?: GridTriangle;
  /** 保證存在至少 2 組不同合法畫法（用於自動化測試驗證，絕不顯示給學生） */
  sampleSolutions: [GridTriangle, GridTriangle];
}

export type Unit06Stage5Question =
  | Unit06Stage5MythQuestion
  | Unit06Stage5ClueQuestion
  | Unit06Stage5PegboardQuestion;

export interface MasterPegboardEvaluation {
  passed: boolean;
  reasonKey:
    | 'passed'
    | 'need_3_points'
    | 'collinear'
    | 'failed_condition_1'
    | 'failed_condition_2';
  hintText: string;
}

/** 檢驗關卡 5 題型 3 開放多條件釘板護盾是否同時達成全部條件 */
export function evaluateUnit06MasterPegboard(
  question: Unit06Stage5PegboardQuestion,
  points: readonly GridPoint[]
): MasterPegboardEvaluation {
  const skin = U6_SKIN_MAP[question.skinId];
  const lead = skin.hintLead;
  if (points.length !== 3) {
    return {
      passed: false,
      reasonKey: 'need_3_points',
      hintText: `${lead}請先在釘板上點選 3 個格點圍出${skin.shortItem}，再啟動檢驗喔！`,
    };
  }
  const tri: GridTriangle = [points[0], points[1], points[2]];
  const analysis = classifyGridTriangle(tri);
  if (!analysis.valid) {
    return {
      passed: false,
      reasonKey: 'collinear',
      hintText: `${lead}這三個點排成一條直線了，圍不成三角形！把其中一個點移開試試看！`,
    };
  }

  if (question.constraintType === 'congruent_diff_orientation') {
    const ref = question.referenceTriangle!;
    if (!areGridTrianglesCongruent(ref, tri)) {
      return {
        passed: false,
        reasonKey: 'failed_condition_1',
        hintText: `${lead}大小或形狀還跟左邊${skin.shortItem}不一樣喔！數數看左邊各邊跨了幾格，畫出完全全等的大小！`,
      };
    }
    if (isPureTranslationOf(ref, tri)) {
      return {
        passed: false,
        reasonKey: 'failed_condition_2',
        hintText: `${lead}形狀大小全等對囉！不過目前跟左邊方向完全一樣（只是平移），試著旋轉或翻轉再畫一次！`,
      };
    }
    return { passed: true, reasonKey: 'passed', hintText: '' };
  }

  if (question.constraintType === 'isosceles_obtuse_no_bottom') {
    if (analysis.sideType !== 'isosceles' || analysis.angleType !== 'obtuse') {
      return {
        passed: false,
        reasonKey: 'failed_condition_1',
        hintText:
          analysis.sideType !== 'isosceles'
            ? `${lead}目前三邊長都不一樣喔！先畫出兩條一樣長的腰，並讓頂角張開大於 90°！`
            : `${lead}等腰對囉！但目前最大角還不到大於 90° 的鈍角，試著把頂角拉矮拉寬一點！`,
      };
    }
    if (touchesGridBottom(tri, PEGBOARD_MAX_COORD)) {
      return {
        passed: false,
        reasonKey: 'failed_condition_2',
        hintText: `${lead}等腰鈍角畫對囉！不過有頂點碰到最底下那一排了，試著整個往上移一格不要貼底邊！`,
      };
    }
    return { passed: true, reasonKey: 'passed', hintText: '' };
  }

  if (question.constraintType === 'isosceles_right_no_bottom') {
    if (analysis.sideType !== 'isosceles' || analysis.angleType !== 'right') {
      return {
        passed: false,
        reasonKey: 'failed_condition_1',
        hintText:
          analysis.sideType !== 'isosceles'
            ? `${lead}兩條腰還不一樣長喔！畫出兩條一樣長且互相垂直（90°）的邊！`
            : `${lead}等腰對囉！但目前沒有剛好 90° 的直角，檢查一下垂直格數喔！`,
      };
    }
    if (touchesGridBottom(tri, PEGBOARD_MAX_COORD)) {
      return {
        passed: false,
        reasonKey: 'failed_condition_2',
        hintText: `${lead}等腰直角畫對囉！不過有頂點碰到最底排了，把整個${skin.shortItem}往上抬一排避開最底邊！`,
      };
    }
    return { passed: true, reasonKey: 'passed', hintText: '' };
  }

  // scalene_right_tilted
  if (analysis.sideType !== 'scalene' || analysis.angleType !== 'right') {
    return {
      passed: false,
      reasonKey: 'failed_condition_1',
      hintText:
        analysis.angleType !== 'right'
          ? `${lead}目前還沒形成 90° 直角喔！可以試試看讓兩條斜邊垂直交會做出斜放直角！`
          : `${lead}直角對囉！但目前兩條直角邊一樣長變等腰了，把其中一條直角邊拉長一點變成不等邊！`,
    };
  }
  if (hasAxisAlignedEdge(tri)) {
    return {
      passed: false,
      reasonKey: 'failed_condition_2',
      hintText: `${lead}不等邊直角畫對囉！但目前還有水平或垂直的邊，挑戰把三條邊全部「斜斜地」畫出來吧！`,
    };
  }
  return { passed: true, reasonKey: 'passed', hintText: '' };
}

function generateUnit06MythQuestion(
  rng: Unit06RngFn,
  used: Set<string>,
  skinId: U6StorySkinId
): Unit06Stage5MythQuestion {
  const skin = U6_SKIN_MAP[skinId];
  const mythTemplates: readonly {
    variantId: string;
    type: Unit06MythType;
    claim: string;
    correctReason: string;
    d1: string;
    d2: string;
  }[] = [
    {
      variantId: 'two-acute-1',
      type: 'two_acute_means_acute',
      claim: `「這片${skin.objectName}有兩個銳角，我一眼就確定它一定是銳角三角形！」`,
      correctReason:
        '直角三角形和鈍角三角形也都有兩個銳角！必須檢查「三個角全部都小於 90°」才是銳角三角形！',
      d1: '只要三角形有任意一個銳角，它就一定是銳角三角形，所以說法沒錯。',
      d2: '銳角三角形必須三條邊都一樣長，沒有寫出公分數就不能分類。',
    },
    {
      variantId: 'two-acute-2',
      type: 'two_acute_means_acute',
      claim: `「${skin.worldLabel}量出兩個角都是銳角，第三角不用量一定是銳角三角形！」`,
      correctReason:
        '任何三角形都至少有兩個銳角！第三個角可能是 90° 直角或大於 90° 的鈍角，三個角都要看才準！',
      d1: `${skin.shortItem}只要固定在架上，第三個角就會自動變成小於 90° 的銳角。`,
      d2: '只要有兩個角一樣大，就一定屬於銳角三角形，不必量第三個角。',
    },
    {
      variantId: 'two-iso-1',
      type: 'two_isosceles_congruent',
      claim: `「這兩片${skin.objectName}都是等腰三角形，所以它們一定全等能完全疊合！」`,
      correctReason:
        '兩個等腰三角形的大小或張開寬度可能完全不同，邊長不一樣就無法完全疊合！',
      d1: '等腰三角形只有一種固定形狀，只要翻轉過去就一定能完全疊合。',
      d2: '只有直角三角形才可能有全等圖形，等腰三角形不會有全等圖形。',
    },
    {
      variantId: 'two-iso-2',
      type: 'two_isosceles_congruent',
      claim: `「${skin.worldLabel}做了大小兩片等腰${skin.shortItem}，都是等腰所以一定全等！」`,
      correctReason:
        '全等必須「形狀與大小都完全相同」；大塊和小塊邊長不同，疊起來會多出一截，不是全等圖形！',
      d1: `只要兩片${skin.shortItem}的兩條腰各自相等，就算大小差兩倍也叫做全等。`,
      d2: '只有邊長全部都一樣長的正三角形才有可能變成全等圖形。',
    },
    {
      variantId: 'two-right-1',
      type: 'two_right_angles',
      claim: `「底邊兩端各畫一條 90° 直角往上，就能做出有兩個直角的${skin.shortItem}！」`,
      correctReason:
        '底邊兩端都畫 90° 往上會變成兩條平行線，上面永遠碰不到一起，根本圍不成三角形！',
      d1: '三角形最多可以有兩個直角，只是線要畫得非常長才會接在一起。',
      d2: '正三角形就是同時擁有三個直角的三角形，所以兩個直角當然畫得出來。',
    },
    {
      variantId: 'two-right-2',
      type: 'two_right_angles',
      claim: `「${skin.worldLabel}想做雙 90° 直角三角${skin.shortItem}，把兩邊拉長就能封口！」`,
      correctReason:
        '從同一條底邊垂直往上畫出兩個 90° 直角，左右兩邊會筆直平行向上，永遠無法交會封成三角形！',
      d1: '把底邊畫得越短，兩個 90° 直角的邊就越容易在上方碰在一起。',
      d2: '三角形同時可以有一個直角和一個鈍角，所以兩個直角也沒問題。',
    },
    {
      variantId: 'upside-eq-1',
      type: 'upside_down_equilateral',
      claim: `「正三角形${skin.shortItem}要尖尖朝上才算，倒過來尖尖朝下就不是正三角形！」`,
      correctReason:
        '旋轉或倒過來放不會改變三條邊的長度，只要三條邊一樣長，不管怎麼轉都還是正三角形！',
      d1: '倒過來放的時候底邊變到上面，所以就變成等腰三角形而不是正三角形了。',
      d2: '只要三角形沒有水平貼齊地面，就不能用邊長來幫它分類。',
    },
    {
      variantId: 'upside-eq-2',
      type: 'upside_down_equilateral',
      claim: `「這片${skin.objectName}三邊都 8 公分，因為斜放著就不算是正三角形！」`,
      correctReason:
        `不管斜放、旋轉或翻面，這片${skin.shortItem}三條邊依然都是 8 公分，三邊等長就一定是正三角形！`,
      d1: '斜放會讓兩條邊看起來比較短，所以要改叫不等邊三角形。',
      d2: '正三角形一定要有一條邊水平放著，斜著放就只能算是銳角三角形。',
    },
  ];

  const filtered = mythTemplates.filter((t) => !used.has(`u6-s5-myth-${t.variantId}`));
  const pool = filtered.length > 0 ? filtered : mythTemplates;
  const [chosen] = drawFreshItems({
    deckKey: 'math-4a-unit06:stage5:myth',
    pool,
    getId: (t) => t.variantId,
    count: 1,
    rng,
  });
  const sig = `u6-s5-myth-${chosen.variantId}`;
  return {
    kind: 'myth_detective' as const,
    id: sig,
    signature: sig,
    skinId: skin.id,
    storyContext: `${skin.worldLabel}的${skin.craftRole}提出幾何說法，找出漏洞與理由！`,
    mythType: chosen.type,
    rookieClaim: chosen.claim,
    claimIsTrue: false,
    reasons: shuffle<Unit06MythReason>(
      [
        { id: 'reason-correct', isCorrect: true, text: chosen.correctReason },
        { id: 'reason-d1', isCorrect: false, text: chosen.d1 },
        { id: 'reason-d2', isCorrect: false, text: chosen.d2 },
      ],
      rng
    ),
  };
}

interface ClueArchetype {
  archetypeId: string;
  sideType: SideType;
  angleType: AngleType;
  sides: [number, number, number];
}

const CLUE_ARCHETYPES: readonly ClueArchetype[] = [
  { archetypeId: 'eq-acute', sideType: 'equilateral', angleType: 'acute', sides: [7, 7, 7] },
  { archetypeId: 'iso-acute', sideType: 'isosceles', angleType: 'acute', sides: [8, 8, 5] },
  { archetypeId: 'iso-right', sideType: 'isosceles', angleType: 'right', sides: [7, 7, 9.9] },
  { archetypeId: 'iso-obtuse', sideType: 'isosceles', angleType: 'obtuse', sides: [6, 6, 10] },
  { archetypeId: 'sca-acute', sideType: 'scalene', angleType: 'acute', sides: [6, 7, 8] },
  { archetypeId: 'sca-right', sideType: 'scalene', angleType: 'right', sides: [6, 8, 10] },
  { archetypeId: 'sca-obtuse', sideType: 'scalene', angleType: 'obtuse', sides: [5, 7, 10] },
];

interface CluePredicate {
  id: string;
  text: string;
  test: (a: ClueArchetype) => boolean;
}

const CLUE_PREDICATES: readonly CluePredicate[] = [
  {
    id: 'has-two-equal',
    text: '我有兩條邊一樣長（但三條邊沒有全部一樣長）。',
    test: (a) => a.sideType === 'isosceles',
  },
  {
    id: 'all-diff-sides',
    text: '我的三條邊長通通不一樣。',
    test: (a) => a.sideType === 'scalene',
  },
  {
    id: 'not-all-equal',
    text: '我不是正三角形（三條邊沒有全部相等）。',
    test: (a) => a.sideType !== 'equilateral',
  },
  {
    id: 'has-at-least-two-equal',
    text: '我至少有兩條邊一樣長。',
    test: (a) => a.sideType === 'isosceles' || a.sideType === 'equilateral',
  },
  {
    id: 'has-right',
    text: '我藏著一個剛好等於 90° 的直角。',
    test: (a) => a.angleType === 'right',
  },
  {
    id: 'has-obtuse',
    text: '我最大的角張得特別開，大於 90°（是鈍角）。',
    test: (a) => a.angleType === 'obtuse',
  },
  {
    id: 'all-acute',
    text: '我的三個角全部都小於 90°。',
    test: (a) => a.angleType === 'acute',
  },
  {
    id: 'no-right',
    text: '我裡面沒有 90° 的直角。',
    test: (a) => a.angleType !== 'right',
  },
  {
    id: 'no-obtuse',
    text: '我裡面沒有大於 90° 的鈍角。',
    test: (a) => a.angleType !== 'obtuse',
  },
];

function generateUnit06ClueQuestion(
  rng: Unit06RngFn,
  used: Set<string>,
  skinId: U6StorySkinId
): Unit06Stage5ClueQuestion {
  const skin = U6_SKIN_MAP[skinId];
  const codes = ['甲', '乙', '丙', '丁'] as const;

  const [question] = generateFreshProcedural<Unit06Stage5ClueQuestion>({
    deckKey: 'math-4a-unit06:stage5:clue',
    count: 1,
    rng,
    prevSignatures: used,
    maxAttemptsPerItem: 28,
    getSignature: (q) => q.signature,
    generator: (r) => {
      // 反覆抽 4 個不同護盾＋1 個目標＋2～3 條交集嚴格唯一且需綜合排除的線索
      for (let attempt = 0; attempt < 80; attempt++) {
        const picked4 = shuffle(CLUE_ARCHETYPES, r).slice(0, 4);
        const targetIdx = randInt(0, 3, r);
        const target = picked4[targetIdx];

        // 找出對 target 為真、且不會單靠 1 句就殺光全部 3 個干擾項的線索（逼出多線索排除！）
        const usableClues = shuffle(
          CLUE_PREDICATES.filter((p) => {
            if (!p.test(target)) return false;
            const matchCount = picked4.filter((c) => p.test(c)).length;
            return matchCount >= 2 && matchCount <= 3;
          }),
          r
        );

        // 找 2 條或 3 條線索的組合，使交集嚴格為 [target]
        let chosenClues: CluePredicate[] | null = null;
        for (let i = 0; i < usableClues.length && !chosenClues; i++) {
          for (let j = i + 1; j < usableClues.length && !chosenClues; j++) {
            const pair = [usableClues[i], usableClues[j]];
            const survivors = picked4.filter((c) => pair.every((p) => p.test(c)));
            if (survivors.length === 1 && survivors[0].archetypeId === target.archetypeId) {
              chosenClues = pair;
            }
          }
        }
        if (!chosenClues) {
          for (let i = 0; i < usableClues.length && !chosenClues; i++) {
            for (let j = i + 1; j < usableClues.length && !chosenClues; j++) {
              for (let k = j + 1; k < usableClues.length && !chosenClues; k++) {
                const triple = [usableClues[i], usableClues[j], usableClues[k]];
                const survivors = picked4.filter((c) => triple.every((p) => p.test(c)));
                if (survivors.length === 1 && survivors[0].archetypeId === target.archetypeId) {
                  chosenClues = triple;
                }
              }
            }
          }
        }

        if (chosenClues) {
          const cards = picked4.map((a, idx) => ({
            id: `clue-card-${idx}`,
            code: codes[idx],
            archetypeId: a.archetypeId,
            sideType: a.sideType,
            angleType: a.angleType,
            sides: a.sides,
            rotationDeg: randomTiltedAngle(r),
          })) as [ClueShieldCard, ClueShieldCard, ClueShieldCard, ClueShieldCard];

          const sig = `u6-s5-clue-${target.archetypeId}-${picked4.map((x) => x.archetypeId).sort().join('_')}`;
          return {
            kind: 'clue_elimination' as const,
            id: sig,
            signature: sig,
            skinId: skin.id,
            storyContext: skin.s5ClueContext,
            cards,
            clues: chosenClues.map((c) => c.text),
            targetCardId: cards[targetIdx].id,
          };
        }
      }

      // 數學保底（必唯一解）
      const fallback4 = [
        CLUE_ARCHETYPES[1], // iso-acute
        CLUE_ARCHETYPES[2], // iso-right
        CLUE_ARCHETYPES[3], // iso-obtuse
        CLUE_ARCHETYPES[6], // sca-obtuse
      ];
      const cards = fallback4.map((a, idx) => ({
        id: `clue-card-${idx}`,
        code: codes[idx],
        archetypeId: a.archetypeId,
        sideType: a.sideType,
        angleType: a.angleType,
        sides: a.sides,
        rotationDeg: randomTiltedAngle(r),
      })) as [ClueShieldCard, ClueShieldCard, ClueShieldCard, ClueShieldCard];
      const sig = 'u6-s5-clue-fallback-iso-obtuse';
      return {
        kind: 'clue_elimination' as const,
        id: sig,
        signature: sig,
        skinId: skin.id,
        storyContext: skin.s5ClueContext,
        cards,
        clues: [
          '我有兩條邊一樣長（但三條邊沒有全部一樣長）。',
          '我最大的角張得特別開，大於 90°（是鈍角）。',
        ],
        targetCardId: cards[2].id,
      };
    },
  });
  return question;
}

function generateUnit06MasterPegboardQuestion(
  rng: Unit06RngFn,
  used: Set<string>,
  skinId: U6StorySkinId
): Unit06Stage5PegboardQuestion {
  const skin = U6_SKIN_MAP[skinId];
  const templates: readonly Unit06Stage5PegboardQuestion[] = [
    {
      kind: 'pegboard_director',
      id: 'u6-s5-peg-cong-1',
      signature: 'u6-s5-peg-cong-1',
      skinId: skin.id,
      storyContext: skin.s5PegContext,
      constraintType: 'congruent_diff_orientation',
      title: `${skin.worldLabel}：全等變身設計（非唯一解）`,
      condition1Text: `與左側參考${skin.shortItem}完全全等（邊長與大小相同）`,
      condition2Text: '方向必須與左側不同（旋轉或翻轉，不可單純平移）',
      referenceTriangle: [
        { x: 1, y: 1 },
        { x: 4, y: 1 },
        { x: 1, y: 5 },
      ],
      sampleSolutions: [
        [
          { x: 5, y: 1 },
          { x: 5, y: 4 },
          { x: 1, y: 1 },
        ],
        [
          { x: 5, y: 5 },
          { x: 2, y: 5 },
          { x: 5, y: 1 },
        ],
      ],
    },
    {
      kind: 'pegboard_director',
      id: 'u6-s5-peg-cong-2',
      signature: 'u6-s5-peg-cong-2',
      skinId: skin.id,
      storyContext: skin.s5PegContext,
      constraintType: 'congruent_diff_orientation',
      title: `${skin.worldLabel}：鏡像全等拼搭（非唯一解）`,
      condition1Text: `與左側參考${skin.shortItem}完全全等（邊長與大小相同）`,
      condition2Text: '方向必須與左側不同（旋轉或翻轉，不可單純平移）',
      referenceTriangle: [
        { x: 1, y: 1 },
        { x: 5, y: 1 },
        { x: 1, y: 3 },
      ],
      sampleSolutions: [
        [
          { x: 5, y: 1 },
          { x: 5, y: 5 },
          { x: 3, y: 1 },
        ],
        [
          { x: 5, y: 5 },
          { x: 1, y: 5 },
          { x: 5, y: 3 },
        ],
      ],
    },
    {
      kind: 'pegboard_director',
      id: 'u6-s5-peg-cong-3',
      signature: 'u6-s5-peg-cong-3',
      skinId: skin.id,
      storyContext: skin.s5PegContext,
      constraintType: 'congruent_diff_orientation',
      title: `${skin.worldLabel}：對稱全等翻轉（非唯一解）`,
      condition1Text: `與左側參考${skin.shortItem}完全全等（邊長與大小相同）`,
      condition2Text: '方向必須與左側不同（旋轉或翻轉，不可單純平移）',
      referenceTriangle: [
        { x: 1, y: 2 },
        { x: 4, y: 2 },
        { x: 1, y: 4 },
      ],
      sampleSolutions: [
        [
          { x: 5, y: 1 },
          { x: 5, y: 4 },
          { x: 3, y: 1 },
        ],
        [
          { x: 5, y: 5 },
          { x: 2, y: 5 },
          { x: 5, y: 3 },
        ],
      ],
    },
    {
      kind: 'pegboard_director',
      id: 'u6-s5-peg-iso-obt-nobot',
      signature: 'u6-s5-peg-iso-obt-nobot',
      skinId: skin.id,
      storyContext: skin.s5PegContext,
      constraintType: 'isosceles_obtuse_no_bottom',
      title: `${skin.worldLabel}：懸浮等腰鈍角${skin.shortItem}（非唯一解）`,
      condition1Text: '必須是「等腰鈍角三角形」',
      condition2Text: '三個頂點都不能碰到釘板最底下那一排',
      sampleSolutions: [
        [
          { x: 0, y: 4 },
          { x: 6, y: 4 },
          { x: 3, y: 2 },
        ],
        [
          { x: 1, y: 3 },
          { x: 5, y: 3 },
          { x: 3, y: 2 },
        ],
      ],
    },
    {
      kind: 'pegboard_director',
      id: 'u6-s5-peg-iso-obt-camp',
      signature: 'u6-s5-peg-iso-obt-camp',
      skinId: skin.id,
      storyContext: skin.s5PegContext,
      constraintType: 'isosceles_obtuse_no_bottom',
      title: `${skin.worldLabel}：等腰鈍角零件（非唯一解）`,
      condition1Text: '必須是「等腰鈍角三角形」',
      condition2Text: '三個頂點都不能碰到釘板最底下那一排',
      sampleSolutions: [
        [
          { x: 0, y: 3 },
          { x: 6, y: 3 },
          { x: 3, y: 1 },
        ],
        [
          { x: 1, y: 4 },
          { x: 5, y: 4 },
          { x: 3, y: 3 },
        ],
      ],
    },
    {
      kind: 'pegboard_director',
      id: 'u6-s5-peg-iso-rt-nobot',
      signature: 'u6-s5-peg-iso-rt-nobot',
      skinId: skin.id,
      storyContext: skin.s5PegContext,
      constraintType: 'isosceles_right_no_bottom',
      title: `${skin.worldLabel}：懸浮等腰直角${skin.shortItem}（非唯一解）`,
      condition1Text: '必須是「等腰直角三角形」',
      condition2Text: '三個頂點都不能碰到釘板最底下那一排',
      sampleSolutions: [
        [
          { x: 1, y: 1 },
          { x: 4, y: 1 },
          { x: 1, y: 4 },
        ],
        [
          { x: 3, y: 1 },
          { x: 5, y: 3 },
          { x: 3, y: 5 },
        ],
      ],
    },
    {
      kind: 'pegboard_director',
      id: 'u6-s5-peg-iso-rt-bakery',
      signature: 'u6-s5-peg-iso-rt-bakery',
      skinId: skin.id,
      storyContext: skin.s5PegContext,
      constraintType: 'isosceles_right_no_bottom',
      title: `${skin.worldLabel}：等腰直角支撐片（非唯一解）`,
      condition1Text: '必須是「等腰直角三角形」',
      condition2Text: '三個頂點都不能碰到釘板最底下那一排',
      sampleSolutions: [
        [
          { x: 2, y: 1 },
          { x: 5, y: 1 },
          { x: 2, y: 4 },
        ],
        [
          { x: 1, y: 2 },
          { x: 3, y: 4 },
          { x: 5, y: 2 },
        ],
      ],
    },
    {
      kind: 'pegboard_director',
      id: 'u6-s5-peg-sca-rt-tilt',
      signature: 'u6-s5-peg-sca-rt-tilt',
      skinId: skin.id,
      storyContext: skin.s5PegContext,
      constraintType: 'scalene_right_tilted',
      title: `${skin.worldLabel}：斜放不等邊直角${skin.shortItem}（非唯一解）`,
      condition1Text: '必須是「不等邊直角三角形」',
      condition2Text: '三條邊都不能是水平或垂直（必須整個斜放！）',
      sampleSolutions: [
        [
          { x: 3, y: 2 },
          { x: 4, y: 3 },
          { x: 1, y: 4 },
        ],
        [
          { x: 3, y: 2 },
          { x: 5, y: 4 },
          { x: 2, y: 3 },
        ],
      ],
    },
  ];

  const filtered = templates.filter((t) => !used.has(t.signature));
  const pool = filtered.length > 0 ? filtered : templates;
  const [picked] = drawFreshItems({
    deckKey: 'math-4a-unit06:stage5:pegboard',
    pool,
    getId: (q) => q.id,
    count: 1,
    rng,
  });
  return picked;
}

function buildUnit06Stage5ClassicSlots(
  rng: Unit06RngFn,
  prevSignatures: Set<string>,
  skinIds: readonly [U6StorySkinId, U6StorySkinId, U6StorySkinId]
): [Unit06Stage5MythQuestion, Unit06Stage5ClueQuestion, Unit06Stage5PegboardQuestion] {
  const used = new Set(prevSignatures);

  const q1 = generateUnit06MythQuestion(rng, used, skinIds[0]);
  used.add(q1.signature);

  const q2 = generateUnit06ClueQuestion(rng, used, skinIds[1]);
  used.add(q2.signature);

  const q3 = generateUnit06MasterPegboardQuestion(rng, used, skinIds[2]);
  return [q1, q2, q3];
}

/**
 * 第 6 單元關卡 5【道館館主邏輯挑戰室】：每輪動態生成 3 種邏輯題各 1 題
 */
export function generateUnit06Stage5Round(
  rng: Unit06RngFn = Math.random,
  prevSignatures: Set<string> = new Set(),
  excludeFirstSkinId?: U6StorySkinId
): [Unit06Stage5MythQuestion, Unit06Stage5ClueQuestion, Unit06Stage5PegboardQuestion] {
  const skinSchedule = buildStorySkinSchedule(U6_STORY_SKINS, 3, rng, excludeFirstSkinId);
  return buildUnit06Stage5ClassicSlots(rng, prevSignatures, [
    skinSchedule[0].id,
    skinSchedule[1].id,
    skinSchedule[2].id,
  ]);
}

export type Unit06Stage5DynamicQuestion =
  | Unit06QuestionAskerQuestion
  | Unit06ContradictionCourtQuestion
  | Unit06Stage5Question;

export type Unit06Stage5DynamicRound = [
  Unit06QuestionAskerQuestion | Unit06ContradictionCourtQuestion,
  Unit06Stage5MythQuestion | Unit06Stage5ClueQuestion,
  Unit06Stage5PegboardQuestion,
];

export type Unit06Stage5PoolOptions = Stage5PoolOptions & {
  excludeFirstSkinId?: U6StorySkinId;
};

/**
 * 第 6 單元關卡 5 升級版「動態 5 選 3 題型輪替池」：
 * 1. 新思維機制（3 問猜真相 ↔ 矛盾法庭，相鄰輪次優先切換）
 * 2. 既有邏輯題（抓錯偵探 或 神秘護盾線索排除 隨機抽）
 * 3. 既有開放式多條件釘板鍛造壓軸
 */
export function generateUnit06Stage5DynamicRound(
  rng: Unit06RngFn = Math.random,
  options: Unit06Stage5PoolOptions = {}
): Unit06Stage5DynamicRound {
  const prev = new Set(options.prevSignatures ?? []);
  const skinSchedule = buildStorySkinSchedule(
    U6_STORY_SKINS,
    3,
    rng,
    options.excludeFirstSkinId
  );
  return composeStage5DynamicRound(
    rng,
    {
      buildQuestionAsker: () =>
        generateUnit06QuestionAsker(rng, prev, { skinId: skinSchedule[0].id }),
      buildContradictionCourt: () =>
        generateUnit06ContradictionCourt(rng, prev, { skinId: skinSchedule[0].id }),
      buildClassicRound: () =>
        buildUnit06Stage5ClassicSlots(rng, prev, [
          skinSchedule[1].id,
          skinSchedule[1].id,
          skinSchedule[2].id,
        ]),
    },
    options
  );
}
