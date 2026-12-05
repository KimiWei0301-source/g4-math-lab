/**
 * 南一四上自然 第 3 單元《光和能源》純光學與能源模擬核心（零 UI 相依）
 *
 * 嚴格遵守 108 課綱南一四上 3-1～3-3：
 * - 光直線行進與影子方向（永遠與光源相反）、長短（光源高低）與大小（物體遠近）
 * - 平面鏡反射（5×5 神殿格點光束追蹤，支援 '/' 45° 與 '\' 135° 鏡面轉向與障礙石牆）
 * - 太陽能板迎光與遮陰檢核、低碳小鎮供電策略多解檢核
 * 絕不含光的折射或國中入射角公式計算。
 */

// ==================== 1. 影子方向、長短與遠近大小模型 ====================

export type LightPosition = 'left_low' | 'left_high' | 'top' | 'right_high' | 'right_low';
export type ShadowSide = 'left' | 'center' | 'right';
export type ShadowLengthLevel = 'short' | 'medium' | 'long';
export type ObjectDistance = 'near' | 'medium' | 'far';
export type ShadowSizeLevel = 'large' | 'medium' | 'small';

export interface Point2D {
  x: number;
  y: number;
}

export interface ShadowModelResult {
  lightPos: LightPosition;
  lightLabel: string;
  lightCoord: Point2D;
  objectBase: Point2D;
  objectTop: Point2D;
  shadowSide: ShadowSide;
  lengthLevel: ShadowLengthLevel;
  shadowStartX: number;
  shadowEndX: number;
  shadowLengthPx: number;
  /** 光源 ➔ 物體頂端 ➔ 影子末端三點一直線光束（僅於驗證或答錯因果呈現） */
  rayPoints: [Point2D, Point2D, Point2D];
}

export const SHADOW_STAGE_WIDTH = 560;
export const SHADOW_STAGE_HEIGHT = 240;
export const SHADOW_GROUND_Y = 200;
export const SHADOW_OBJECT_X = 280;
export const SHADOW_OBJECT_HEIGHT = 54;
export const SHADOW_OBJECT_TOP_Y = SHADOW_GROUND_Y - SHADOW_OBJECT_HEIGHT;

export const LIGHT_POSITION_META: Record<
  LightPosition,
  { label: string; shortLabel: string; coord: Point2D }
> = {
  left_low: { label: '左低處', shortLabel: '左低', coord: { x: 118, y: 104 } },
  left_high: { label: '左高處', shortLabel: '左高', coord: { x: 184, y: 56 } },
  top: { label: '正上方', shortLabel: '正上方', coord: { x: 280, y: 32 } },
  right_high: { label: '右高處', shortLabel: '右高', coord: { x: 376, y: 56 } },
  right_low: { label: '右低處', shortLabel: '右低', coord: { x: 442, y: 104 } },
};

export const ALL_LIGHT_POSITIONS: LightPosition[] = [
  'left_low',
  'left_high',
  'top',
  'right_high',
  'right_low',
];

/**
 * 依據光源位置計算影子方向、長短與「光源 ➔ 物體頂端 ➔ 影子末端」三點共線座標。
 * 幾何保證：光源在左 ➔ 影子必在右；光源在右 ➔ 影子必在左；光源在正上方 ➔ 影子在腳下最短。
 */
export function computeShadowModel(lightPos: LightPosition): ShadowModelResult {
  const meta = LIGHT_POSITION_META[lightPos];
  const lx = meta.coord.x;
  const ly = meta.coord.y;
  const objectBase: Point2D = { x: SHADOW_OBJECT_X, y: SHADOW_GROUND_Y };
  const objectTop: Point2D = { x: SHADOW_OBJECT_X, y: SHADOW_OBJECT_TOP_Y };

  const dyToTop = SHADOW_OBJECT_TOP_Y - ly;
  const dyToGround = SHADOW_GROUND_Y - ly;
  const dxToObj = SHADOW_OBJECT_X - lx;

  if (lightPos === 'top' || dxToObj === 0) {
    return {
      lightPos,
      lightLabel: meta.label,
      lightCoord: meta.coord,
      objectBase,
      objectTop,
      shadowSide: 'center',
      lengthLevel: 'short',
      shadowStartX: SHADOW_OBJECT_X - 18,
      shadowEndX: SHADOW_OBJECT_X + 18,
      shadowLengthPx: 36,
      rayPoints: [meta.coord, objectTop, objectBase],
    };
  }

  const ratio = dyToGround / dyToTop;
  const tipX = Math.round(lx + ratio * dxToObj);
  const shadowSide: ShadowSide = tipX > SHADOW_OBJECT_X ? 'right' : 'left';
  const rawLength = Math.abs(tipX - SHADOW_OBJECT_X);
  const lengthLevel: ShadowLengthLevel =
    lightPos === 'left_low' || lightPos === 'right_low' ? 'long' : 'medium';

  const shadowStartX = shadowSide === 'right' ? SHADOW_OBJECT_X : tipX;
  const shadowEndX = shadowSide === 'right' ? tipX : SHADOW_OBJECT_X;

  return {
    lightPos,
    lightLabel: meta.label,
    lightCoord: meta.coord,
    objectBase,
    objectTop,
    shadowSide,
    lengthLevel,
    shadowStartX,
    shadowEndX,
    shadowLengthPx: rawLength,
    rayPoints: [meta.coord, objectTop, { x: tipX, y: SHADOW_GROUND_Y }],
  };
}

export interface DistanceShadowResult {
  distance: ObjectDistance;
  distanceLabel: string;
  flashlightCoord: Point2D;
  objectX: number;
  objectHalfHeight: number;
  screenX: number;
  shadowHalfHeightPx: number;
  shadowHeightPx: number;
  sizeLevel: ShadowSizeLevel;
  topRay: [Point2D, Point2D, Point2D];
  bottomRay: [Point2D, Point2D, Point2D];
}

export const DISTANCE_FLASHLIGHT_COORD: Point2D = { x: 64, y: 126 };
export const DISTANCE_SCREEN_X = 480;
export const DISTANCE_OBJECT_HALF_H = 18;

export const OBJECT_DISTANCE_META: Record<
  ObjectDistance,
  { label: string; objectX: number; sizeLevel: ShadowSizeLevel }
> = {
  near: { label: '靠近手電筒', objectX: 160, sizeLevel: 'large' },
  medium: { label: '軌道正中間', objectX: 256, sizeLevel: 'medium' },
  far: { label: '遠離手電筒', objectX: 368, sizeLevel: 'small' },
};

/**
 * 依據物體離手電筒的遠近，依直線發散光錐計算右側投影幕上的影子大小。
 * 幾何保證：物體越靠近光源，擋住的光束張角越大 ➔ 影子越大；越遠離光源 ➔ 影子越小。
 */
export function computeDistanceShadow(distance: ObjectDistance): DistanceShadowResult {
  const meta = OBJECT_DISTANCE_META[distance];
  const lx = DISTANCE_FLASHLIGHT_COORD.x;
  const ly = DISTANCE_FLASHLIGHT_COORD.y;
  const dxObj = meta.objectX - lx;
  const dxScreen = DISTANCE_SCREEN_X - lx;
  const magnification = dxScreen / dxObj;
  const shadowHalfHeightPx = Math.round(DISTANCE_OBJECT_HALF_H * magnification);

  const objTop: Point2D = { x: meta.objectX, y: ly - DISTANCE_OBJECT_HALF_H };
  const objBottom: Point2D = { x: meta.objectX, y: ly + DISTANCE_OBJECT_HALF_H };
  const screenTop: Point2D = { x: DISTANCE_SCREEN_X, y: ly - shadowHalfHeightPx };
  const screenBottom: Point2D = { x: DISTANCE_SCREEN_X, y: ly + shadowHalfHeightPx };

  return {
    distance,
    distanceLabel: meta.label,
    flashlightCoord: DISTANCE_FLASHLIGHT_COORD,
    objectX: meta.objectX,
    objectHalfHeight: DISTANCE_OBJECT_HALF_H,
    screenX: DISTANCE_SCREEN_X,
    shadowHalfHeightPx,
    shadowHeightPx: shadowHalfHeightPx * 2,
    sizeLevel: meta.sizeLevel,
    topRay: [DISTANCE_FLASHLIGHT_COORD, objTop, screenTop],
    bottomRay: [DISTANCE_FLASHLIGHT_COORD, objBottom, screenBottom],
  };
}

// ==================== 2. 5×5 神殿格點光束反射追蹤引擎 ====================

export const TEMPLE_GRID_SIZE = 5;

export type BeamDir = 'R' | 'L' | 'U' | 'D';
/** '/' 代表左下往右上 45° 平面鏡；'\\' 代表左上往右下 135° 平面鏡 */
export type MirrorAngle = '/' | '\\';

export interface GridCoord {
  row: number;
  col: number;
}

export interface TempleMirrorSlot {
  id: string;
  row: number;
  col: number;
  initialAngle: MirrorAngle;
  solutionAngle: MirrorAngle;
}

export interface TempleMazeSpec {
  id: string;
  gridSize: number;
  emitter: { row: number; col: number; dir: BeamDir };
  crystal: GridCoord;
  walls: GridCoord[];
  mirrors: TempleMirrorSlot[];
}

export interface BeamPathPoint {
  /** 可為半格值（例如撞牆表面或射出邊界） */
  row: number;
  col: number;
}

export type BeamOutcome = 'hit_crystal' | 'hit_wall' | 'out_of_bounds' | 'hit_emitter' | 'loop';

export interface BeamTraceResult {
  outcome: BeamOutcome;
  hitCrystal: boolean;
  path: BeamPathPoint[];
  hitMirrorIds: string[];
  lastCell: GridCoord;
}

export const BEAM_DIR_DELTAS: Record<BeamDir, { dr: number; dc: number }> = {
  R: { dr: 0, dc: 1 },
  L: { dr: 0, dc: -1 },
  U: { dr: -1, dc: 0 },
  D: { dr: 1, dc: 0 },
};

/** 平面鏡反射方向表：嚴格對應 '/' (45°) 與 '\\' (135°) 鏡面光路轉向 */
export function reflectDirection(dir: BeamDir, angle: MirrorAngle): BeamDir {
  if (angle === '/') {
    switch (dir) {
      case 'R':
        return 'U';
      case 'U':
        return 'R';
      case 'L':
        return 'D';
      case 'D':
        return 'L';
    }
  }
  switch (dir) {
    case 'R':
      return 'D';
    case 'D':
      return 'R';
    case 'L':
      return 'U';
    case 'U':
      return 'L';
  }
}

export function flipMirrorAngle(angle: MirrorAngle): MirrorAngle {
  return angle === '/' ? '\\' : '/';
}

/**
 * 在 5×5 神殿格點中追蹤光束前進與平面鏡反射路徑。
 */
export function traceTempleBeam(
  maze: TempleMazeSpec,
  mirrorAngles: Record<string, MirrorAngle>
): BeamTraceResult {
  const size = maze.gridSize;
  const wallKeys = new Set(maze.walls.map((w) => `${w.row},${w.col}`));
  const mirrorByCell = new Map<string, TempleMirrorSlot>();
  for (const m of maze.mirrors) {
    mirrorByCell.set(`${m.row},${m.col}`, m);
  }

  let row = maze.emitter.row;
  let col = maze.emitter.col;
  let dir = maze.emitter.dir;

  const path: BeamPathPoint[] = [{ row, col }];
  const hitMirrorIds: string[] = [];
  const visitedStates = new Set<string>([`${row},${col},${dir}`]);
  const maxSteps = size * size + 6;

  for (let step = 0; step < maxSteps; step++) {
    const delta = BEAM_DIR_DELTAS[dir];
    const nextRow = row + delta.dr;
    const nextCol = col + delta.dc;

    // 1. 射出神殿邊界
    if (nextRow < 0 || nextRow >= size || nextCol < 0 || nextCol >= size) {
      path.push({ row: row + delta.dr * 0.55, col: col + delta.dc * 0.55 });
      return {
        outcome: 'out_of_bounds',
        hitCrystal: false,
        path,
        hitMirrorIds,
        lastCell: { row, col },
      };
    }

    // 2. 撞上石牆（停在牆面邊緣）
    if (wallKeys.has(`${nextRow},${nextCol}`)) {
      path.push({ row: row + delta.dr * 0.52, col: col + delta.dc * 0.52 });
      return {
        outcome: 'hit_wall',
        hitCrystal: false,
        path,
        hitMirrorIds,
        lastCell: { row: nextRow, col: nextCol },
      };
    }

    row = nextRow;
    col = nextCol;
    path.push({ row, col });

    // 3. 命中目標能量水晶
    if (row === maze.crystal.row && col === maze.crystal.col) {
      return {
        outcome: 'hit_crystal',
        hitCrystal: true,
        path,
        hitMirrorIds,
        lastCell: { row, col },
      };
    }

    // 4. 反射回發射口本身
    if (row === maze.emitter.row && col === maze.emitter.col) {
      return {
        outcome: 'hit_emitter',
        hitCrystal: false,
        path,
        hitMirrorIds,
        lastCell: { row, col },
      };
    }

    // 5. 遇到平面鏡反射
    const mirrorSlot = mirrorByCell.get(`${row},${col}`);
    if (mirrorSlot) {
      const currentAngle = mirrorAngles[mirrorSlot.id] ?? mirrorSlot.initialAngle;
      hitMirrorIds.push(mirrorSlot.id);
      dir = reflectDirection(dir, currentAngle);
    }

    const stateKey = `${row},${col},${dir}`;
    if (visitedStates.has(stateKey)) {
      return {
        outcome: 'loop',
        hitCrystal: false,
        path,
        hitMirrorIds,
        lastCell: { row, col },
      };
    }
    visitedStates.add(stateKey);
  }

  return {
    outcome: 'loop',
    hitCrystal: false,
    path,
    hitMirrorIds,
    lastCell: { row, col },
  };
}

function rotateCoordCW(coord: GridCoord, size: number): GridCoord {
  return { row: coord.col, col: size - 1 - coord.row };
}

function rotateDirCW(dir: BeamDir): BeamDir {
  switch (dir) {
    case 'R':
      return 'D';
    case 'D':
      return 'L';
    case 'L':
      return 'U';
    case 'U':
      return 'R';
  }
}

function flipCoordH(coord: GridCoord, size: number): GridCoord {
  return { row: coord.row, col: size - 1 - coord.col };
}

function flipDirH(dir: BeamDir): BeamDir {
  if (dir === 'R') return 'L';
  if (dir === 'L') return 'R';
  return dir;
}

/**
 * 將 5×5 神殿迷宮進行順時針旋轉（0~3 次 90°）與選擇性水平鏡像，
 * 並同步正確翻轉鏡面角度，確保原解與新解 100% 等價。
 */
export function transformTempleMaze(
  base: TempleMazeSpec,
  rotationsCW: 0 | 1 | 2 | 3,
  flipHorizontal: boolean
): TempleMazeSpec {
  const size = base.gridSize;

  const transformPoint = (pt: GridCoord): GridCoord => {
    let cur = { ...pt };
    for (let i = 0; i < rotationsCW; i++) {
      cur = rotateCoordCW(cur, size);
    }
    if (flipHorizontal) {
      cur = flipCoordH(cur, size);
    }
    return cur;
  };

  let emitterDir = base.emitter.dir;
  for (let i = 0; i < rotationsCW; i++) {
    emitterDir = rotateDirCW(emitterDir);
  }
  if (flipHorizontal) {
    emitterDir = flipDirH(emitterDir);
  }

  const shouldFlipMirror = (rotationsCW % 2 === 1) !== flipHorizontal;
  const transformAngle = (angle: MirrorAngle): MirrorAngle =>
    shouldFlipMirror ? flipMirrorAngle(angle) : angle;

  const newEmitterPos = transformPoint({ row: base.emitter.row, col: base.emitter.col });

  return {
    id: `${base.id}-r${rotationsCW}${flipHorizontal ? 'f' : ''}`,
    gridSize: size,
    emitter: { row: newEmitterPos.row, col: newEmitterPos.col, dir: emitterDir },
    crystal: transformPoint(base.crystal),
    walls: base.walls.map(transformPoint),
    mirrors: base.mirrors.map((m) => {
      const pos = transformPoint({ row: m.row, col: m.col });
      return {
        id: m.id,
        row: pos.row,
        col: pos.col,
        initialAngle: transformAngle(m.initialAngle),
        solutionAngle: transformAngle(m.solutionAngle),
      };
    }),
  };
}

// ==================== 3. 暗箱單鏡逆向推理核心 ====================

export type BoxPort = 'left' | 'right' | 'top' | 'bottom';

export interface MysteryBoxEval {
  entryPort: BoxPort;
  exitPort: BoxPort;
  entryDir: BeamDir;
  expectedExitDir: BeamDir;
  uniqueMirror: MirrorAngle;
}

const PORT_TO_ENTRY_DIR: Record<BoxPort, BeamDir> = {
  left: 'R',
  right: 'L',
  top: 'D',
  bottom: 'U',
};

const EXIT_DIR_TO_PORT: Record<BeamDir, BoxPort> = {
  R: 'right',
  L: 'left',
  U: 'top',
  D: 'bottom',
};

/** 給定暗箱入射口與鏡面角度，計算出射口 */
export function traceMysteryBoxExit(entryPort: BoxPort, angle: MirrorAngle): BoxPort {
  const entryDir = PORT_TO_ENTRY_DIR[entryPort];
  const exitDir = reflectDirection(entryDir, angle);
  return EXIT_DIR_TO_PORT[exitDir];
}

/** 給定暗箱入射口與出射口，回傳唯一符合的平面鏡角度（若無解或非單一解回傳 null） */
export function solveMysteryBoxMirror(entryPort: BoxPort, exitPort: BoxPort): MirrorAngle | null {
  const candidates: MirrorAngle[] = ['/', '\\'];
  const matches = candidates.filter((angle) => traceMysteryBoxExit(entryPort, angle) === exitPort);
  return matches.length === 1 ? matches[0] : null;
}

// ==================== 4. 太陽能賽車與低碳小鎮供電檢核 ====================

export type SunDirection = 'left' | 'top' | 'right';
export type SolarPanelTilt = 'left' | 'flat' | 'right';

export interface SolarCarEvaluation {
  isAligned: boolean;
  isClearOfShade: boolean;
  canFinishRace: boolean;
  powerPercent: number;
  failureReason: 'shade_blocked' | 'wrong_angle' | 'both' | null;
}

/** 檢核 F1 太陽能賽車面板迎光角度與遮蔽物是否移除 */
export function evaluateSolarCar(
  sunDir: SunDirection,
  panelTilt: SolarPanelTilt,
  shadeRemoved: boolean
): SolarCarEvaluation {
  const expectedTilt: SolarPanelTilt = sunDir === 'top' ? 'flat' : sunDir;
  const isAligned = panelTilt === expectedTilt;
  const isClearOfShade = shadeRemoved;

  if (isAligned && isClearOfShade) {
    return {
      isAligned: true,
      isClearOfShade: true,
      canFinishRace: true,
      powerPercent: 100,
      failureReason: null,
    };
  }

  if (!isAligned && !isClearOfShade) {
    return {
      isAligned: false,
      isClearOfShade: false,
      canFinishRace: false,
      powerPercent: 20,
      failureReason: 'both',
    };
  }

  if (!isClearOfShade) {
    return {
      isAligned: true,
      isClearOfShade: false,
      canFinishRace: false,
      powerPercent: 35,
      failureReason: 'shade_blocked',
    };
  }

  return {
    isAligned: false,
    isClearOfShade: true,
    canFinishRace: false,
    powerPercent: 50,
    failureReason: 'wrong_angle',
  };
}

export type PowerFacilityId = 'solar' | 'wind' | 'hydro' | 'coal';

export interface PowerFacilitySpec {
  id: PowerFacilityId;
  name: string;
  powerPerUnit: number;
  carbonPerUnit: number;
  isRenewable: boolean;
  nightCapable: boolean;
  maxCount: number;
}

export interface TownPowerChallengeSpec {
  id: string;
  title: string;
  minTotalPower: number;
  maxTotalCarbon: number;
  minNightPower: number;
  minRenewableTypes: number;
  maxTotalFacilities: number;
  facilities: PowerFacilitySpec[];
}

export type TownPowerCounts = Record<PowerFacilityId, number>;

export interface TownPowerEvalResult {
  totalPower: number;
  totalCarbon: number;
  nightPower: number;
  totalFacilities: number;
  renewableTypesUsed: number;
  meetsPower: boolean;
  meetsCarbon: boolean;
  meetsNight: boolean;
  meetsDiversity: boolean;
  meetsFacilityCap: boolean;
  isValid: boolean;
}

/**
 * 檢核低碳小鎮供電配置是否同時滿足所有條件（僅於按下「啟動小鎮供電檢驗」後呼叫呈現）。
 */
export function evaluateTownPowerPlan(
  counts: TownPowerCounts,
  spec: TownPowerChallengeSpec
): TownPowerEvalResult {
  let totalPower = 0;
  let totalCarbon = 0;
  let nightPower = 0;
  let totalFacilities = 0;
  let renewableTypesUsed = 0;

  for (const fac of spec.facilities) {
    const qty = Math.max(0, Math.min(fac.maxCount, counts[fac.id] ?? 0));
    totalFacilities += qty;
    totalPower += qty * fac.powerPerUnit;
    totalCarbon += qty * fac.carbonPerUnit;
    if (fac.nightCapable) {
      nightPower += qty * fac.powerPerUnit;
    }
    if (fac.isRenewable && qty > 0) {
      renewableTypesUsed += 1;
    }
  }

  const meetsPower = totalPower >= spec.minTotalPower;
  const meetsCarbon = totalCarbon <= spec.maxTotalCarbon;
  const meetsNight = nightPower >= spec.minNightPower;
  const meetsDiversity = renewableTypesUsed >= spec.minRenewableTypes;
  const meetsFacilityCap = totalFacilities <= spec.maxTotalFacilities;

  return {
    totalPower,
    totalCarbon,
    nightPower,
    totalFacilities,
    renewableTypesUsed,
    meetsPower,
    meetsCarbon,
    meetsNight,
    meetsDiversity,
    meetsFacilityCap,
    isValid: meetsPower && meetsCarbon && meetsNight && meetsDiversity && meetsFacilityCap,
  };
}

/** 窮舉搜尋該小鎮供電題的所有合法組合，供產題驗證與 100 輪壓力測試使用 */
export function findValidTownPlans(spec: TownPowerChallengeSpec): TownPowerCounts[] {
  const byId = Object.fromEntries(spec.facilities.map((f) => [f.id, f])) as Record<
    PowerFacilityId,
    PowerFacilitySpec
  >;
  const results: TownPowerCounts[] = [];

  for (let s = 0; s <= byId.solar.maxCount; s++) {
    for (let w = 0; w <= byId.wind.maxCount; w++) {
      for (let h = 0; h <= byId.hydro.maxCount; h++) {
        for (let c = 0; c <= byId.coal.maxCount; c++) {
          const plan: TownPowerCounts = { solar: s, wind: w, hydro: h, coal: c };
          if (evaluateTownPowerPlan(plan, spec).isValid) {
            results.push(plan);
          }
        }
      }
    }
  }
  return results;
}
