import { describe, expect, it } from 'vitest';
import {
  ALL_LIGHT_POSITIONS,
  computeDistanceShadow,
  computeShadowModel,
  evaluateSolarCar,
  evaluateTownPowerPlan,
  findValidTownPlans,
  reflectDirection,
  SHADOW_OBJECT_X,
  solveMysteryBoxMirror,
  TEMPLE_GRID_SIZE,
  traceMysteryBoxExit,
  traceTempleBeam,
  transformTempleMaze,
  type BoxPort,
  type MirrorAngle,
  type TempleMazeSpec,
  type TownPowerChallengeSpec,
} from '../../src/utils/lightOpticsEngine';

describe('lightOpticsEngine 純光學與能源模擬核心測試', () => {
  it('影子方向永遠與光源相反，且低角度長於高角度、正上方最短', () => {
    const leftLow = computeShadowModel('left_low');
    const leftHigh = computeShadowModel('left_high');
    const top = computeShadowModel('top');
    const rightHigh = computeShadowModel('right_high');
    const rightLow = computeShadowModel('right_low');

    expect(leftLow.shadowSide).toBe('right');
    expect(leftHigh.shadowSide).toBe('right');
    expect(top.shadowSide).toBe('center');
    expect(rightHigh.shadowSide).toBe('left');
    expect(rightLow.shadowSide).toBe('left');

    expect(leftLow.shadowLengthPx).toBeGreaterThan(leftHigh.shadowLengthPx);
    expect(leftHigh.shadowLengthPx).toBeGreaterThan(top.shadowLengthPx);
    expect(rightLow.shadowLengthPx).toBeGreaterThan(rightHigh.shadowLengthPx);
    expect(rightLow.shadowLengthPx).toBe(leftLow.shadowLengthPx);

    // 驗證三點一直線共線性（斜率一致）
    for (const pos of ALL_LIGHT_POSITIONS) {
      const m = computeShadowModel(pos);
      if (pos === 'top') {
        expect(m.rayPoints[2].x).toBe(SHADOW_OBJECT_X);
      } else {
        const [p0, p1, p2] = m.rayPoints;
        const slope1 = (p1.y - p0.y) / (p1.x - p0.x);
        const slope2 = (p2.y - p0.y) / (p2.x - p0.x);
        expect(Math.abs(slope1 - slope2)).toBeLessThan(0.03);
      }
    }
  });

  it('物體越靠近光源影子越大、越遠離光源影子越小', () => {
    const near = computeDistanceShadow('near');
    const medium = computeDistanceShadow('medium');
    const far = computeDistanceShadow('far');

    expect(near.sizeLevel).toBe('large');
    expect(medium.sizeLevel).toBe('medium');
    expect(far.sizeLevel).toBe('small');
    expect(near.shadowHeightPx).toBeGreaterThan(medium.shadowHeightPx);
    expect(medium.shadowHeightPx).toBeGreaterThan(far.shadowHeightPx);
  });

  it('5×5 神殿反射追蹤引擎正確處理 / 與 \\ 鏡面轉向、石牆阻擋、出界與 8 向旋轉翻轉等價性', () => {
    expect(reflectDirection('R', '/')).toBe('U');
    expect(reflectDirection('U', '/')).toBe('R');
    expect(reflectDirection('L', '/')).toBe('D');
    expect(reflectDirection('D', '/')).toBe('L');

    expect(reflectDirection('R', '\\')).toBe('D');
    expect(reflectDirection('D', '\\')).toBe('R');
    expect(reflectDirection('L', '\\')).toBe('U');
    expect(reflectDirection('U', '\\')).toBe('L');

    const baseMaze: TempleMazeSpec = {
      id: 'test-2m',
      gridSize: TEMPLE_GRID_SIZE,
      emitter: { row: 4, col: 0, dir: 'R' },
      crystal: { row: 1, col: 4 },
      walls: [
        { row: 4, col: 3 },
        { row: 1, col: 0 },
      ],
      mirrors: [
        { id: 'm1', row: 4, col: 2, initialAngle: '\\', solutionAngle: '/' },
        { id: 'm2', row: 1, col: 2, initialAngle: '\\', solutionAngle: '/' },
      ],
    };

    for (const rot of [0, 1, 2, 3] as const) {
      for (const flip of [false, true]) {
        const t = transformTempleMaze(baseMaze, rot, flip);
        const initAngles: Record<string, MirrorAngle> = Object.fromEntries(
          t.mirrors.map((m) => [m.id, m.initialAngle])
        );
        const solAngles: Record<string, MirrorAngle> = Object.fromEntries(
          t.mirrors.map((m) => [m.id, m.solutionAngle])
        );

        const initRes = traceTempleBeam(t, initAngles);
        const solRes = traceTempleBeam(t, solAngles);

        expect(initRes.hitCrystal).toBe(false);
        expect(solRes.hitCrystal).toBe(true);
        expect(solRes.outcome).toBe('hit_crystal');
      }
    }
  });

  it('暗箱單鏡逆向推理對全部 8 組垂直入射出射口皆有唯一解', () => {
    const pairs: [BoxPort, BoxPort, MirrorAngle][] = [
      ['left', 'top', '/'],
      ['left', 'bottom', '\\'],
      ['right', 'bottom', '/'],
      ['right', 'top', '\\'],
      ['top', 'left', '/'],
      ['top', 'right', '\\'],
      ['bottom', 'right', '/'],
      ['bottom', 'left', '\\'],
    ];

    for (const [entry, exit, expected] of pairs) {
      expect(solveMysteryBoxMirror(entry, exit)).toBe(expected);
      expect(traceMysteryBoxExit(entry, expected)).toBe(exit);
    }
  });

  it('太陽能車與低碳小鎮供電檢核正確驗證迎光除陰影及多重供電條件', () => {
    expect(evaluateSolarCar('left', 'left', true).canFinishRace).toBe(true);
    expect(evaluateSolarCar('left', 'left', false).failureReason).toBe('shade_blocked');
    expect(evaluateSolarCar('left', 'right', true).failureReason).toBe('wrong_angle');
    expect(evaluateSolarCar('top', 'left', false).failureReason).toBe('both');

    const spec: TownPowerChallengeSpec = {
      id: 'unit-test-town',
      title: '測試小鎮',
      minTotalPower: 12,
      maxTotalCarbon: 5,
      minNightPower: 6,
      minRenewableTypes: 2,
      maxTotalFacilities: 5,
      facilities: [
        { id: 'solar', name: '太陽能', powerPerUnit: 3, carbonPerUnit: 0, isRenewable: true, nightCapable: false, maxCount: 3 },
        { id: 'wind', name: '風力', powerPerUnit: 2, carbonPerUnit: 0, isRenewable: true, nightCapable: true, maxCount: 3 },
        { id: 'hydro', name: '水力', powerPerUnit: 3, carbonPerUnit: 0, isRenewable: true, nightCapable: true, maxCount: 2 },
        { id: 'coal', name: '火力', powerPerUnit: 5, carbonPerUnit: 5, isRenewable: false, nightCapable: true, maxCount: 3 },
      ],
    };

    const validPlans = findValidTownPlans(spec);
    expect(validPlans.length).toBeGreaterThanOrEqual(3);
    expect(evaluateTownPowerPlan({ solar: 3, wind: 0, hydro: 0, coal: 0 }, spec).isValid).toBe(false);
    expect(evaluateTownPowerPlan({ solar: 0, wind: 0, hydro: 0, coal: 3 }, spec).isValid).toBe(false);
  });
});
