import { describe, expect, it } from 'vitest';
import {
  areGridTrianglesCongruent,
  canFormTriangleByLengths,
  classifyBySideLengths,
  classifyGridTriangle,
  distSq,
  findUniqueCongruentVertexMap,
  hasAxisAlignedEdge,
  isCollinear,
  isPureTranslationOf,
  touchesGridBottom,
  transformGridTriangle,
  type GridTriangle,
} from '../../src/utils/triangleGeometry';

describe('triangleGeometry 零浮點誤差整數幾何引擎測試', () => {
  it('正確以整數平方距離與外積判定共線與重疊點', () => {
    expect(distSq({ x: 1, y: 1 }, { x: 4, y: 5 })).toBe(25);
    expect(isCollinear({ x: 0, y: 0 }, { x: 2, y: 2 }, { x: 5, y: 5 })).toBe(true);
    expect(
      classifyGridTriangle([
        { x: 0, y: 3 },
        { x: 3, y: 3 },
        { x: 6, y: 3 },
      ])
    ).toEqual({ valid: false, reason: 'collinear' });

    expect(
      classifyGridTriangle([
        { x: 1, y: 1 },
        { x: 1, y: 1 },
        { x: 4, y: 5 },
      ])
    ).toEqual({ valid: false, reason: 'duplicate_point' });
  });

  it('精準以整數判定正、等腰、不等邊與銳角、直角、鈍角三角形', () => {
    // 正三角形（能量棒整數邊長）
    expect(classifyBySideLengths(6, 6, 6)).toEqual({
      valid: true,
      sideType: 'equilateral',
      angleType: 'acute',
    });
    // 違反三角不等式
    expect(canFormTriangleByLengths(2, 3, 6)).toBe(false);
    expect(classifyBySideLengths(2, 3, 6)).toEqual({ valid: false });

    // 等腰直角（斜放整數格點）
    const isoRight = classifyGridTriangle([
      { x: 3, y: 1 },
      { x: 5, y: 3 },
      { x: 1, y: 3 },
    ]);
    expect(isoRight.valid).toBe(true);
    if (isoRight.valid) {
      expect(isoRight.sideType).toBe('isosceles');
      expect(isoRight.angleType).toBe('right');
      expect(isoRight.vertexRelations).toEqual(['right', 'acute', 'acute']);
      expect(isoRight.largestAngleVertexIndex).toBe(0);
    }

    // 不等邊鈍角（邊平方 5, 17, 36：5 + 17 < 36）
    const scaObtuse = classifyGridTriangle([
      { x: 0, y: 5 },
      { x: 6, y: 5 },
      { x: 2, y: 4 },
    ]);
    expect(scaObtuse.valid).toBe(true);
    if (scaObtuse.valid) {
      expect(scaObtuse.sideType).toBe('scalene');
      expect(scaObtuse.angleType).toBe('obtuse');
    }

    // 等腰銳角
    const isoAcute = classifyGridTriangle([
      { x: 1, y: 5 },
      { x: 5, y: 5 },
      { x: 3, y: 1 },
    ]);
    expect(isoAcute.valid).toBe(true);
    if (isoAcute.valid) {
      expect(isoAcute.sideType).toBe('isosceles');
      expect(isoAcute.angleType).toBe('acute');
    }
  });

  it('全等判定、唯一頂點對應映射、D4 旋轉翻轉逆變換與純平移方向檢查', () => {
    const src: GridTriangle = [
      { x: 1, y: 1 },
      { x: 4, y: 1 },
      { x: 1, y: 5 },
    ];
    // 旋轉 90° + 左右翻轉
    const cloned = transformGridTriangle(src, 5, 1, true);
    const shuffledClone: GridTriangle = [cloned[2], cloned[0], cloned[1]];

    expect(areGridTrianglesCongruent(src, shuffledClone)).toBe(true);
    expect(isPureTranslationOf(src, shuffledClone)).toBe(false);
    // src[0] -> cloned[0] (位於 shuffledClone[1]), src[1] -> shuffledClone[2], src[2] -> shuffledClone[0]
    expect(findUniqueCongruentVertexMap(src, shuffledClone)).toEqual([1, 2, 0]);

    // 純平移應被偵測出來
    const shifted: GridTriangle = [
      { x: 2, y: 2 },
      { x: 5, y: 2 },
      { x: 2, y: 6 },
    ];
    expect(areGridTrianglesCongruent(src, shifted)).toBe(true);
    expect(isPureTranslationOf(src, shifted)).toBe(true);

    // D4 逆變換測試：所有 7 種非單位變換皆能精準還原回 src
    const transforms: { rot: 0 | 1 | 2 | 3; flip: boolean }[] = [
      { rot: 1, flip: false },
      { rot: 2, flip: false },
      { rot: 3, flip: false },
      { rot: 0, flip: true },
      { rot: 1, flip: true },
      { rot: 2, flip: true },
      { rot: 3, flip: true },
    ];
    for (const tf of transforms) {
      const moved = transformGridTriangle(src, 5, tf.rot, tf.flip);
      const invRot = tf.flip ? tf.rot : (((4 - tf.rot) % 4) as 0 | 1 | 2 | 3);
      const restored = transformGridTriangle(moved, 5, invRot, tf.flip);
      expect(restored).toEqual(src);
    }
  });

  it('正確判斷斜放邊（無水平／垂直邊）與是否貼底邊', () => {
    const tilted: GridTriangle = [
      { x: 3, y: 2 },
      { x: 4, y: 3 },
      { x: 1, y: 4 },
    ];
    expect(hasAxisAlignedEdge(tilted)).toBe(false);
    expect(touchesGridBottom(tilted, 6)).toBe(false);

    const onBottom: GridTriangle = [
      { x: 1, y: 6 },
      { x: 5, y: 6 },
      { x: 3, y: 3 },
    ];
    expect(hasAxisAlignedEdge(onBottom)).toBe(true);
    expect(touchesGridBottom(onBottom, 6)).toBe(true);
  });
});
