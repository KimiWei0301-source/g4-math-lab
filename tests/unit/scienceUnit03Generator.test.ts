import { describe, expect, it } from 'vitest';
import {
  computeDistanceShadow,
  computeShadowModel,
  evaluateSolarCar,
  solveMysteryBoxMirror,
  TEMPLE_GRID_SIZE,
  traceTempleBeam,
  type MirrorAngle,
} from '../../src/utils/lightOpticsEngine';
import {
  generateScienceStage1Round,
  generateScienceStage2Round,
  generateScienceStage3Round,
  generateScienceStage4Round,
  generateScienceStage5Round,
  verifyTownPowerSpecInvariants,
} from '../../src/units/science-4a-unit03/utils/scienceUnit03Generator';

function createSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

describe('南一四上自然第 3 單元《光和能源》100 輪連續壓力測試（scienceUnit03Generator）', () => {
  it('關卡 1【影子方向實驗桌】100 輪：涵蓋三類題型、影子永遠與光源相反且相鄰輪不重複', () => {
    const rng = createSeededRng(301);
    let prevSig: string | undefined;

    for (let i = 0; i < 100; i++) {
      const round = generateScienceStage1Round(rng, prevSig);
      expect(round.tasks).toHaveLength(3);
      if (prevSig) {
        expect(round.signature).not.toBe(prevSig);
      }
      prevSig = round.signature;

      const [t1, t2, t3] = round.tasks;
      expect(t1.kind).toBe('move_light');
      expect(t2.kind).toBe('move_distance');
      expect(t3.kind).toBe('infer_light');

      if (t1.kind === 'move_light') {
        const model = computeShadowModel(t1.expectedLightPos);
        if (t1.expectedLightPos.startsWith('left')) expect(model.shadowSide).toBe('right');
        if (t1.expectedLightPos.startsWith('right')) expect(model.shadowSide).toBe('left');
        if (t1.expectedLightPos === 'top') expect(model.shadowSide).toBe('center');
      }

      if (t2.kind === 'move_distance') {
        expect(t2.initialDistance).toBe('medium');
        const expectedRes = computeDistanceShadow(t2.expectedDistance);
        expect(expectedRes.sizeLevel).toBe(t2.targetSize);
      }

      if (t1.kind === 'move_light' && t3.kind === 'infer_light') {
        expect(t3.expectedLightPos).not.toBe(t1.expectedLightPos);
      }
    }
  });

  it('關卡 2【精靈神殿鏡面迷宮】100 輪：每組 5×5 迷宮皆有可達解且初始鏡角絕不直接命中水晶', () => {
    const rng = createSeededRng(302);
    let prevSig: string | undefined;
    let sawOneMirror = false;
    let sawTwoMirror = false;

    for (let i = 0; i < 100; i++) {
      const round = generateScienceStage2Round(rng, prevSig);
      expect(round.puzzles).toHaveLength(3);
      if (prevSig) {
        expect(round.signature).not.toBe(prevSig);
      }
      prevSig = round.signature;

      for (const puzzle of round.puzzles) {
        const { maze } = puzzle;
        expect(maze.gridSize).toBe(TEMPLE_GRID_SIZE);
        if (maze.mirrors.length === 1) sawOneMirror = true;
        if (maze.mirrors.length === 2) sawTwoMirror = true;

        // 所有元件皆位於 5×5 合法格點且彼此不重疊
        const occupied = new Set<string>();
        const claim = (r: number, c: number) => {
          expect(r).toBeGreaterThanOrEqual(0);
          expect(r).toBeLessThan(TEMPLE_GRID_SIZE);
          expect(c).toBeGreaterThanOrEqual(0);
          expect(c).toBeLessThan(TEMPLE_GRID_SIZE);
          const key = `${r},${c}`;
          expect(occupied.has(key)).toBe(false);
          occupied.add(key);
        };
        claim(maze.emitter.row, maze.emitter.col);
        claim(maze.crystal.row, maze.crystal.col);
        maze.walls.forEach((w) => claim(w.row, w.col));
        maze.mirrors.forEach((m) => claim(m.row, m.col));

        // 驗證初始鏡面角度刻意錯開（絕不直接命中水晶）
        const initAngles: Record<string, MirrorAngle> = Object.fromEntries(
          maze.mirrors.map((m) => [m.id, m.initialAngle])
        );
        expect(traceTempleBeam(maze, initAngles).hitCrystal).toBe(false);

        // 驗證正解鏡面必可精準命中水晶
        const solAngles: Record<string, MirrorAngle> = Object.fromEntries(
          maze.mirrors.map((m) => [m.id, m.solutionAngle])
        );
        const solTrace = traceTempleBeam(maze, solAngles);
        expect(solTrace.hitCrystal).toBe(true);
        expect(solTrace.outcome).toBe('hit_crystal');
      }
    }

    expect(sawOneMirror).toBe(true);
    expect(sawTwoMirror).toBe(true);
  });

  it('關卡 3【太陽能賽車充電站】100 輪：賽車初始必未對齊且被遮陰、產品題恰為 2 太陽能＋2 非太陽能', () => {
    const rng = createSeededRng(303);
    let prevSig: string | undefined;

    for (let i = 0; i < 100; i++) {
      const round = generateScienceStage3Round(rng, prevSig);
      expect(round.tasks).toHaveLength(3);
      if (prevSig) {
        expect(round.signature).not.toBe(prevSig);
      }
      prevSig = round.signature;

      const [t1, t2, t3] = round.tasks;
      expect(t1.kind).toBe('solar_car');
      if (t1.kind === 'solar_car') {
        expect(t1.initialTilt).not.toBe(t1.expectedTilt);
        expect(evaluateSolarCar(t1.sunDir, t1.initialTilt, false).canFinishRace).toBe(false);
        expect(evaluateSolarCar(t1.sunDir, t1.expectedTilt, false).canFinishRace).toBe(false);
        expect(evaluateSolarCar(t1.sunDir, t1.expectedTilt, true).canFinishRace).toBe(true);
      }

      expect(t2.kind).toBe('solar_devices');
      if (t2.kind === 'solar_devices') {
        expect(t2.cards).toHaveLength(4);
        expect(t2.cards.filter((c) => c.isSolar)).toHaveLength(2);
        expect(t2.expectedIds).toHaveLength(2);
      }

      expect(t3.kind).toBe('shade_cause');
      if (t3.kind === 'shade_cause') {
        expect(t3.options.filter((o) => o.isCorrect)).toHaveLength(1);
      }
    }
  });

  it('關卡 4【低碳小鎮能源調度】100 輪：分類題恰為 2 再生＋2 非再生，兩題決策皆具唯一低碳正解', () => {
    const rng = createSeededRng(304);
    let prevSig: string | undefined;

    for (let i = 0; i < 100; i++) {
      const round = generateScienceStage4Round(rng, prevSig);
      expect(round.tasks).toHaveLength(3);
      if (prevSig) {
        expect(round.signature).not.toBe(prevSig);
      }
      prevSig = round.signature;

      const [t1, t2, t3] = round.tasks;
      expect(t1.kind).toBe('energy_classify');
      if (t1.kind === 'energy_classify') {
        expect(t1.items).toHaveLength(4);
        expect(t1.items.filter((x) => x.category === 'renewable')).toHaveLength(2);
        expect(t1.items.filter((x) => x.category === 'non_renewable')).toHaveLength(2);
      }

      expect(t2.kind).toBe('carbon_decision');
      expect(t3.kind).toBe('carbon_decision');
      if (t2.kind === 'carbon_decision' && t3.kind === 'carbon_decision') {
        expect(t2.id).not.toBe(t3.id);
        expect(t2.options.filter((o) => o.isBest)).toHaveLength(1);
        expect(t3.options.filter((o) => o.isBest)).toHaveLength(1);
      }
    }
  });

  it('關卡 5【首席科學家邏輯挑戰室】100 輪：抓錯 4 迷思全覆蓋單一正解、暗房唯一解、供電必有多解且全火力/全太陽能必失敗', () => {
    const rng = createSeededRng(305);
    let prevSig: string | undefined;
    const seenMyths = new Set<string>();
    let sawMysteryBox = false;
    let sawShadowReverse = false;

    for (let i = 0; i < 100; i++) {
      const round = generateScienceStage5Round(rng, prevSig);
      if (prevSig) {
        expect(round.signature).not.toBe(prevSig);
      }
      prevSig = round.signature;

      // (a) 抓錯偵探：單一錯誤與唯一正確理由
      seenMyths.add(round.mythTask.mythKind);
      expect(round.mythTask.expectedVerdict).toBe('wrong');
      expect(round.mythTask.reasons.filter((r) => r.isCorrect)).toHaveLength(1);

      // (b) 暗房光影逆向推理：唯一解
      if (round.darkroomTask.subKind === 'mystery_box') {
        sawMysteryBox = true;
        const solved = solveMysteryBoxMirror(
          round.darkroomTask.entryPort,
          round.darkroomTask.exitPort
        );
        expect(solved).toBe(round.darkroomTask.expectedMirror);
      } else {
        sawShadowReverse = true;
        const model = computeShadowModel(round.darkroomTask.expectedLightPos);
        expect(model.shadowSide).toBe(round.darkroomTask.shownShadow.shadowSide);
      }

      // (c) 低碳小鎮供電總監：必存在多組合法解，且全火力超碳排、全太陽能違夜間限制
      const check = verifyTownPowerSpecInvariants(round.powerTask.spec);
      expect(check.validPlans.length).toBeGreaterThanOrEqual(3);
      expect(check.allCoalExceedsCarbon).toBe(true);
      expect(check.allSolarFailsNight).toBe(true);
    }

    expect(seenMyths.size).toBe(4);
    expect(sawMysteryBox).toBe(true);
    expect(sawShadowReverse).toBe(true);
  });
});
