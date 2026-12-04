/**
 * 康軒四上第 6 單元《三角形》零浮點誤差純幾何判定引擎：
 * - 所有格點與邊角分類一律使用整數平方距離（dx² + dy²）、整數外積與整數點積，完全避免浮點誤差
 * - 嚴守四上課綱範圍（6-1～6-5）：以邊分類、以角分類（90° 直角比對）、畫三角形、全等與對應關係
 * - 絕不引入五年級內角和 180° 計算
 */

export interface GridPoint {
  x: number;
  y: number;
}

export interface VecPoint {
  x: number;
  y: number;
}

export type SideType = 'equilateral' | 'isosceles' | 'scalene';
export type AngleType = 'acute' | 'right' | 'obtuse';
export type VertexAngleRelation = 'acute' | 'right' | 'obtuse';

export type GridTriangle = [GridPoint, GridPoint, GridPoint];

export interface GridTriangleAnalysis {
  valid: true;
  sideType: SideType;
  angleType: AngleType;
  /** 與頂點 0、1、2 相對之對邊整數平方長 */
  oppositeSideSquares: [number, number, number];
  /** 排序後（由小到大）的三邊平方長 */
  sortedSquares: [number, number, number];
  /** 頂點 0、1、2 各自與 90° 的大小關係 */
  vertexRelations: [VertexAngleRelation, VertexAngleRelation, VertexAngleRelation];
  /** 最大角所在的頂點索引（即最長對邊所對應的頂點） */
  largestAngleVertexIndex: 0 | 1 | 2;
}

export interface InvalidTriangleAnalysis {
  valid: false;
  reason: 'duplicate_point' | 'collinear';
}

export type GridTriangleResult = GridTriangleAnalysis | InvalidTriangleAnalysis;

export const SIDE_TYPE_LABELS: Record<SideType, string> = {
  equilateral: '正三角形',
  isosceles: '等腰三角形',
  scalene: '不等邊三角形',
};

export const ANGLE_TYPE_LABELS: Record<AngleType, string> = {
  acute: '銳角三角形',
  right: '直角三角形',
  obtuse: '鈍角三角形',
};

/** 兩整數格點間的整數平方距離（dx² + dy²） */
export function distSq(p: GridPoint, q: GridPoint): number {
  const dx = p.x - q.x;
  const dy = p.y - q.y;
  return dx * dx + dy * dy;
}

/** 二倍有號面積（整數外積）：為 0 代表三點共線 */
export function cross2(a: GridPoint, b: GridPoint, c: GridPoint): number {
  return (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
}

/** 檢查兩點座標是否相同 */
export function samePoint(p: GridPoint, q: GridPoint): boolean {
  return p.x === q.x && p.y === q.y;
}

/** 嚴格整數共線判定 */
export function isCollinear(a: GridPoint, b: GridPoint, c: GridPoint): boolean {
  return cross2(a, b, c) === 0;
}

/** 嚴格整數點積判定單一頂點角與 90° 的關係 */
export function classifyVertexAngleInt(
  prev: GridPoint,
  vertex: GridPoint,
  next: GridPoint
): VertexAngleRelation {
  const dot = (prev.x - vertex.x) * (next.x - vertex.x) + (prev.y - vertex.y) * (next.y - vertex.y);
  if (dot === 0) return 'right';
  if (dot > 0) return 'acute';
  return 'obtuse';
}

/** 由三邊平方長（整數）精準以邊分類 */
export function classifyBySidesSq(s0: number, s1: number, s2: number): SideType {
  const [a, b, c] = [s0, s1, s2].sort((x, y) => x - y);
  if (a === b && b === c) return 'equilateral';
  if (a === b || b === c) return 'isosceles';
  return 'scalene';
}

/** 由三邊平方長（整數）精準以角分類（完全不需三角函式） */
export function classifyByAnglesSq(s0: number, s1: number, s2: number): AngleType {
  const [a, b, c] = [s0, s1, s2].sort((x, y) => x - y);
  const sumTwo = a + b;
  if (sumTwo === c) return 'right';
  if (sumTwo > c) return 'acute';
  return 'obtuse';
}

/** 完整解析整數格點三角形（自動檢測重疊點與共線） */
export function classifyGridTriangle(pts: GridTriangle): GridTriangleResult {
  const [p0, p1, p2] = pts;
  if (samePoint(p0, p1) || samePoint(p1, p2) || samePoint(p0, p2)) {
    return { valid: false, reason: 'duplicate_point' };
  }
  if (isCollinear(p0, p1, p2)) {
    return { valid: false, reason: 'collinear' };
  }

  // 對邊索引：opp0 對應頂點 0（線段 p1-p2）
  const opp0 = distSq(p1, p2);
  const opp1 = distSq(p2, p0);
  const opp2 = distSq(p0, p1);
  const oppositeSideSquares: [number, number, number] = [opp0, opp1, opp2];
  const sorted = [opp0, opp1, opp2].sort((x, y) => x - y) as [number, number, number];

  const sideType = classifyBySidesSq(opp0, opp1, opp2);
  const angleType = classifyByAnglesSq(opp0, opp1, opp2);

  const vertexRelations: [VertexAngleRelation, VertexAngleRelation, VertexAngleRelation] = [
    classifyVertexAngleInt(p1, p0, p2),
    classifyVertexAngleInt(p0, p1, p2),
    classifyVertexAngleInt(p0, p2, p1),
  ];

  let largestIdx: 0 | 1 | 2 = 0;
  if (opp1 >= opp0 && opp1 >= opp2) largestIdx = 1;
  else if (opp2 >= opp0 && opp2 >= opp1) largestIdx = 2;

  return {
    valid: true,
    sideType,
    angleType,
    oppositeSideSquares,
    sortedSquares: sorted,
    vertexRelations,
    largestAngleVertexIndex: largestIdx,
  };
}

/** 驗證三根整數公分能量棒是否能圍成三角形（三角不等式） */
export function canFormTriangleByLengths(l1: number, l2: number, l3: number): boolean {
  if (l1 <= 0 || l2 <= 0 || l3 <= 0) return false;
  return l1 + l2 > l3 && l1 + l3 > l2 && l2 + l3 > l1;
}

/** 由三根整數邊長直接以整數平方判定邊類型與角類型 */
export function classifyBySideLengths(
  l1: number,
  l2: number,
  l3: number
): { valid: boolean; sideType?: SideType; angleType?: AngleType } {
  if (!canFormTriangleByLengths(l1, l2, l3)) {
    return { valid: false };
  }
  const s1 = l1 * l1;
  const s2 = l2 * l2;
  const s3 = l3 * l3;
  return {
    valid: true,
    sideType: classifyBySidesSq(s1, s2, s3),
    angleType: classifyByAnglesSq(s1, s2, s3),
  };
}

/** 嚴格 SSS 全等判定（依排序後整數平方邊長比對） */
export function areGridTrianglesCongruent(t1: GridTriangle, t2: GridTriangle): boolean {
  const a1 = classifyGridTriangle(t1);
  const a2 = classifyGridTriangle(t2);
  if (!a1.valid || !a2.valid) return false;
  return (
    a1.sortedSquares[0] === a2.sortedSquares[0] &&
    a1.sortedSquares[1] === a2.sortedSquares[1] &&
    a1.sortedSquares[2] === a2.sortedSquares[2]
  );
}

/** 檢查三角形是否三邊平方長互異（保證全等對應頂點／對應邊／對應角數學唯一） */
export function hasUniqueSideLengths(t: GridTriangle): boolean {
  const a = classifyGridTriangle(t);
  if (!a.valid) return false;
  return a.sideType === 'scalene';
}

/**
 * 找出兩個「三邊不等長全等三角形」唯一之頂點對應映射：
 * 回傳 [m0, m1, m2]，代表 src[i] 對應到 dst[m_i]。若非唯一全等回傳 null。
 */
export function findUniqueCongruentVertexMap(
  src: GridTriangle,
  dst: GridTriangle
): [0 | 1 | 2, 0 | 1 | 2, 0 | 1 | 2] | null {
  const a1 = classifyGridTriangle(src);
  const a2 = classifyGridTriangle(dst);
  if (!a1.valid || !a2.valid) return null;
  if (a1.sideType !== 'scalene' || a2.sideType !== 'scalene') return null;
  if (
    a1.sortedSquares[0] !== a2.sortedSquares[0] ||
    a1.sortedSquares[1] !== a2.sortedSquares[1] ||
    a1.sortedSquares[2] !== a2.sortedSquares[2]
  ) {
    return null;
  }

  const map: (0 | 1 | 2)[] = [];
  for (let i = 0; i < 3; i++) {
    const oppSq = a1.oppositeSideSquares[i];
    const matchIdx = a2.oppositeSideSquares.indexOf(oppSq);
    if (matchIdx === -1) return null;
    map.push(matchIdx as 0 | 1 | 2);
  }
  return [map[0], map[1], map[2]];
}

const PERMS_3: readonly [number, number, number][] = [
  [0, 1, 2],
  [0, 2, 1],
  [1, 0, 2],
  [1, 2, 0],
  [2, 0, 1],
  [2, 1, 0],
];

/** 判斷 dst 是否僅為 src 的「純平移」（未經過任何旋轉或翻轉） */
export function isPureTranslationOf(src: GridTriangle, dst: GridTriangle): boolean {
  for (const [j0, j1, j2] of PERMS_3) {
    const dx0 = dst[j0].x - src[0].x;
    const dy0 = dst[j0].y - src[0].y;
    if (
      dst[j1].x - src[1].x === dx0 &&
      dst[j1].y - src[1].y === dy0 &&
      dst[j2].x - src[2].x === dx0 &&
      dst[j2].y - src[2].y === dy0
    ) {
      return true;
    }
  }
  return false;
}

/** 檢查三角形是否包含水平邊或垂直邊（供關卡 5 斜放條件檢驗） */
export function hasAxisAlignedEdge(pts: GridTriangle): boolean {
  const pairs: [GridPoint, GridPoint][] = [
    [pts[0], pts[1]],
    [pts[1], pts[2]],
    [pts[2], pts[0]],
  ];
  return pairs.some(([p, q]) => p.x === q.x || p.y === q.y);
}

/** 檢查三角形是否有頂點落在釘板最底邊（y === maxCoord） */
export function touchesGridBottom(pts: GridTriangle, maxCoord: number): boolean {
  return pts.some((p) => p.y === maxCoord);
}

/** 在 [0..maxCoord]×[0..maxCoord] 正方形格點上執行精準整數 90° 旋轉與左右翻轉 */
export function transformGridPoint(
  pt: GridPoint,
  maxCoord: number,
  rotQuarters: 0 | 1 | 2 | 3,
  flipX: boolean
): GridPoint {
  let x = flipX ? maxCoord - pt.x : pt.x;
  let y = pt.y;
  for (let r = 0; r < rotQuarters; r++) {
    // 順時針旋轉 90°：(x, y) -> (maxCoord - y, x)
    const nx = maxCoord - y;
    const ny = x;
    x = nx;
    y = ny;
  }
  return { x, y };
}

export function transformGridTriangle(
  tri: GridTriangle,
  maxCoord: number,
  rotQuarters: 0 | 1 | 2 | 3,
  flipX: boolean
): GridTriangle {
  return [
    transformGridPoint(tri[0], maxCoord, rotQuarters, flipX),
    transformGridPoint(tri[1], maxCoord, rotQuarters, flipX),
    transformGridPoint(tri[2], maxCoord, rotQuarters, flipX),
  ];
}

/**
 * 依據精準三邊長 (sideAB, sideBC, sideCA) 建立置中於原點的展示用向量三角形座標（僅供視覺渲染與旋轉展示）
 */
export function buildCenteredVectorTriangle(
  sideAB: number,
  sideBC: number,
  sideCA: number
): [VecPoint, VecPoint, VecPoint] {
  // 頂點 A=(0, 0), B=(sideAB, 0), C=(cx, -cy)
  const cx = (sideAB * sideAB + sideCA * sideCA - sideBC * sideBC) / (2 * sideAB);
  const cySq = Math.max(0.0001, sideCA * sideCA - cx * cx);
  const cy = Math.sqrt(cySq);
  const raw: [VecPoint, VecPoint, VecPoint] = [
    { x: 0, y: 0 },
    { x: sideAB, y: 0 },
    { x: cx, y: -cy },
  ];
  const avgX = (raw[0].x + raw[1].x + raw[2].x) / 3;
  const avgY = (raw[0].y + raw[1].y + raw[2].y) / 3;
  return [
    { x: raw[0].x - avgX, y: raw[0].y - avgY },
    { x: raw[1].x - avgX, y: raw[1].y - avgY },
    { x: raw[2].x - avgX, y: raw[2].y - avgY },
  ];
}

/** 剛體旋轉向量點集（僅供繪圖呈現，絕不反過來影響分類真值） */
export function rotateVecPoints(
  pts: readonly [VecPoint, VecPoint, VecPoint],
  angleDeg: number
): [VecPoint, VecPoint, VecPoint] {
  const rad = (angleDeg * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  const rot = (p: VecPoint): VecPoint => ({
    x: p.x * cos - p.y * sin,
    y: p.x * sin + p.y * cos,
  });
  return [rot(pts[0]), rot(pts[1]), rot(pts[2])];
}
