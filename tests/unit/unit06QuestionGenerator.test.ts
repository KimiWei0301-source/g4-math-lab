import { describe, expect, it } from 'vitest';
import {
  areGridTrianglesCongruent,
  classifyBySideLengths,
  classifyGridTriangle,
  findUniqueCongruentVertexMap,
  hasUniqueSideLengths,
  transformGridTriangle,
  type GridTriangle,
} from '../../src/utils/triangleGeometry';
import {
  CONGRUENT_GRID_MAX,
  evaluateStage1Rods,
  evaluateStage3Pegboard,
  evaluateUnit06MasterPegboard,
  generateUnit06Stage1Round,
  generateUnit06Stage2Round,
  generateUnit06Stage3Round,
  generateUnit06Stage4Round,
  generateUnit06Stage5Round,
  PEGBOARD_MAX_COORD,
  type Unit06RngFn,
} from '../../src/units/math-4a-unit06/utils/unit06QuestionGenerator';

function createSeededRng(seed: number): Unit06RngFn {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

describe('第 6 單元《三角形》受控隨機出題引擎（100 輪連續壓力測試）', () => {
  it('關卡 1【護盾邊長鍛造爐】：100 輪驗證每輪必含正／等腰／不等邊各 1 題、隨機旋轉避正放，且能量棒題必有正解與三角不等式陷阱', () => {
    const rng = createSeededRng(6101);
    let prevSigs = new Set<string>();

    for (let round = 0; round < 100; round++) {
      const [q1, q2, q3, q4] = generateUnit06Stage1Round(rng, prevSigs);
      const classifyList = [q1, q2, q3];
      expect(new Set(classifyList.map((q) => q.expectedSideType))).toEqual(
        new Set(['equilateral', 'isosceles', 'scalene'])
      );

      for (const q of classifyList) {
        expect(q.initialRotationDeg).toBeGreaterThanOrEqual(25);
        expect(q.initialRotationDeg).toBeLessThanOrEqual(335);
        const check = classifyBySideLengths(q.sides[0], q.sides[1], q.sides[2]);
        expect(check.valid).toBe(true);
        expect(check.sideType).toBe(q.expectedSideType);
      }

      // Q4：5 根能量棒，檢查存在至少 1 組合法解且存在至少 1 組無法圍成三角形的組合
      expect(q4.kind).toBe('forge_rods');
      expect(q4.rods).toHaveLength(5);
      let validCount = 0;
      let cannotCloseCount = 0;
      for (let i = 0; i < 5; i++) {
        for (let j = i + 1; j < 5; j++) {
          for (let k = j + 1; k < 5; k++) {
            const ev = evaluateStage1Rods(q4.targetSideType, [
              q4.rods[i].lengthCm,
              q4.rods[j].lengthCm,
              q4.rods[k].lengthCm,
            ]);
            if (ev.passed) validCount++;
            if (ev.reasonKey === 'cannot_close') cannotCloseCount++;
          }
        }
      }
      expect(validCount).toBeGreaterThanOrEqual(1);
      expect(cannotCloseCount).toBeGreaterThanOrEqual(1);

      prevSigs = new Set([q1.signature, q2.signature, q3.signature, q4.signature]);
    }
  });

  it('關卡 2【角度雷達道館】：100 輪驗證必含銳角、直角、鈍角各 1 題，不共線且整數點積判定精準', () => {
    const rng = createSeededRng(6202);
    let prevSigs = new Set<string>();

    for (let round = 0; round < 100; round++) {
      const qs = generateUnit06Stage2Round(rng, prevSigs);
      expect(qs).toHaveLength(3);
      expect(new Set(qs.map((q) => q.expectedAngleType))).toEqual(
        new Set(['acute', 'right', 'obtuse'])
      );

      for (const q of qs) {
        const analysis = classifyGridTriangle(q.basePoints);
        expect(analysis.valid).toBe(true);
        if (analysis.valid) {
          expect(analysis.angleType).toBe(q.expectedAngleType);
          expect(analysis.vertexRelations).toEqual(q.vertexRelations);
          expect(analysis.largestAngleVertexIndex).toBe(q.largestAngleVertexIndex);
        }
        expect(q.rotationDeg).toBeGreaterThanOrEqual(25);
        expect(q.rotationDeg).toBeLessThanOrEqual(335);
      }

      prevSigs = new Set(qs.map((q) => q.signature));
    }
  });

  it('關卡 3【雙重屬性進化釘板】：100 輪驗證絕不出格點無解的正三角形，且不限方向皆可通關', () => {
    const rng = createSeededRng(6303);
    let prevSigs = new Set<string>();

    for (let round = 0; round < 100; round++) {
      const qs = generateUnit06Stage3Round(rng, prevSigs);
      expect(qs).toHaveLength(3);

      for (const q of qs) {
        expect(['isosceles', 'scalene']).toContain(q.targetSideType);
        expect(evaluateStage3Pegboard(q, q.sampleSolution).passed).toBe(true);

        // 旋轉 90° 後放在釘板不同方向也必須判定過關
        const rotatedSample = transformGridTriangle(q.sampleSolution, PEGBOARD_MAX_COORD, 1, false);
        expect(evaluateStage3Pegboard(q, rotatedSample).passed).toBe(true);
      }

      prevSigs = new Set(qs.map((q) => q.signature));
    }
  });

  it('關卡 4【全等護盾疊合祭壇】：100 輪驗證三邊不等長確保對應唯一、前 2 題有工具後 2 題無工具、D4 逆變換必精準重合', () => {
    const rng = createSeededRng(6404);
    let prevSigs = new Set<string>();

    for (let round = 0; round < 100; round++) {
      const qs = generateUnit06Stage4Round(rng, prevSigs);
      expect(qs).toHaveLength(4);
      expect(qs[0].allowManualTools).toBe(true);
      expect(qs[1].allowManualTools).toBe(true);
      expect(qs[2].allowManualTools).toBe(false);
      expect(qs[3].allowManualTools).toBe(false);

      for (const q of qs) {
        expect(hasUniqueSideLengths(q.sourceTriangle)).toBe(true);
        expect(areGridTrianglesCongruent(q.sourceTriangle, q.cloneTriangle)).toBe(true);

        const idxMap = findUniqueCongruentVertexMap(q.sourceTriangle, q.cloneTriangle);
        expect(idxMap).not.toBeNull();

        // 驗證 D4 逆變換能讓分身與本體三頂點精準點對點重合
        const invRot = q.transformFlipX
          ? q.transformRotQuarters
          : (((4 - q.transformRotQuarters) % 4) as 0 | 1 | 2 | 3);
        const aligned = transformGridTriangle(
          q.cloneTriangle,
          CONGRUENT_GRID_MAX,
          invRot,
          q.transformFlipX
        );
        expect(aligned[idxMap![0]]).toEqual(q.sourceTriangle[0]);
        expect(aligned[idxMap![1]]).toEqual(q.sourceTriangle[1]);
        expect(aligned[idxMap![2]]).toEqual(q.sourceTriangle[2]);
      }

      prevSigs = new Set(qs.map((q) => q.signature));
    }
  });

  it('關卡 5【道館館主邏輯挑戰室】：100 輪驗證 4 則迷思全覆蓋、線索推理嚴格唯一解、釘板多條件必存在多組畫法', () => {
    const rng = createSeededRng(6505);
    let prevSigs = new Set<string>();
    const seenMyths = new Set<string>();
    const seenConstraints = new Set<string>();

    for (let round = 0; round < 100; round++) {
      const [q1, q2, q3] = generateUnit06Stage5Round(rng, prevSigs);

      // 題型 1：幾何抓錯偵探
      expect(q1.kind).toBe('myth_detective');
      expect(q1.reasons).toHaveLength(3);
      expect(q1.reasons.filter((r) => r.isCorrect)).toHaveLength(1);
      seenMyths.add(q1.mythType);

      // 題型 2：線索推理排除法（4 張不同護盾＋2~3 條線索＋目標必存在且唯一）
      expect(q2.kind).toBe('clue_elimination');
      expect(q2.cards).toHaveLength(4);
      expect(new Set(q2.cards.map((c) => c.archetypeId)).size).toBe(4);
      expect(q2.clues.length).toBeGreaterThanOrEqual(2);
      expect(q2.clues.length).toBeLessThanOrEqual(3);
      expect(q2.cards.some((c) => c.id === q2.targetCardId)).toBe(true);

      // 題型 3：釘板多條件鍛造總監（2 組不同合法畫法皆須通過檢驗）
      expect(q3.kind).toBe('pegboard_director');
      expect(evaluateUnit06MasterPegboard(q3, q3.sampleSolutions[0]).passed).toBe(true);
      expect(evaluateUnit06MasterPegboard(q3, q3.sampleSolutions[1]).passed).toBe(true);
      expect(q3.sampleSolutions[0]).not.toEqual(q3.sampleSolutions[1]);

      if (q3.constraintType === 'congruent_diff_orientation' && q3.referenceTriangle) {
        // 純平移 1 格應違反條件 2（方向相同）
        const shifted: GridTriangle = [
          { x: q3.referenceTriangle[0].x + 1, y: q3.referenceTriangle[0].y + 1 },
          { x: q3.referenceTriangle[1].x + 1, y: q3.referenceTriangle[1].y + 1 },
          { x: q3.referenceTriangle[2].x + 1, y: q3.referenceTriangle[2].y + 1 },
        ];
        expect(evaluateUnit06MasterPegboard(q3, shifted).reasonKey).toBe('failed_condition_2');
      }

      seenConstraints.add(q3.constraintType);
      prevSigs = new Set([q1.signature, q2.signature, q3.signature]);
    }

    expect(seenMyths).toEqual(
      new Set([
        'two_acute_means_acute',
        'two_isosceles_congruent',
        'two_right_angles',
        'upside_down_equilateral',
      ])
    );
    expect(seenConstraints).toEqual(
      new Set([
        'congruent_diff_orientation',
        'isosceles_obtuse_no_bottom',
        'isosceles_right_no_bottom',
        'scalene_right_tilted',
      ])
    );
  });
});
