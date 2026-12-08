import {
  ALL_LIGHT_POSITIONS,
  computeDistanceShadow,
  computeShadowModel,
  evaluateTownPowerPlan,
  findValidTownPlans,
  flipMirrorAngle,
  LIGHT_POSITION_META,
  solveMysteryBoxMirror,
  TEMPLE_GRID_SIZE,
  traceTempleBeam,
  transformTempleMaze,
  type BoxPort,
  type LightPosition,
  type MirrorAngle,
  type ObjectDistance,
  type ShadowModelResult,
  type SolarPanelTilt,
  type SunDirection,
  type TempleMazeSpec,
  type TownPowerChallengeSpec,
  type TownPowerCounts,
} from '../../../utils/lightOpticsEngine';
import {
  composeCausalStage5DynamicRound,
  type CausalDominoQuestion,
  type CausalStage5PoolOptions,
  type CausalThinkingGameKind,
  type ClassicLogicSlot,
  type ContradictionCourtQuestion,
} from '../../../components/thinking';
import {
  generateSci3CausalDomino,
  generateSci3ContradictionCourt,
} from './scienceUnit03ThinkingGenerators';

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

// ==================== 關卡 1：影子方向實驗桌（3-1） ====================

export interface Stage1MoveLightTask {
  id: string;
  kind: 'move_light';
  title: string;
  story: string;
  targetDescription: string;
  expectedLightPos: LightPosition;
  targetShadow: ShadowModelResult;
}

export interface Stage1MoveDistanceTask {
  id: string;
  kind: 'move_distance';
  title: string;
  story: string;
  targetSize: 'large' | 'small';
  expectedDistance: ObjectDistance;
  initialDistance: ObjectDistance;
}

export interface Stage1InferLightTask {
  id: string;
  kind: 'infer_light';
  title: string;
  story: string;
  expectedLightPos: LightPosition;
  shownShadow: ShadowModelResult;
}

export type ScienceStage1Task =
  | Stage1MoveLightTask
  | Stage1MoveDistanceTask
  | Stage1InferLightTask;

const SHADOW_TARGET_COPY: Record<
  LightPosition,
  { targetDesc: string; story: string; inferStory: string }
> = {
  left_low: {
    targetDesc: '右側長影子',
    story: '舞台導演想在木偶「右邊」照出一條長長的影子！手電筒應該放在哪個支架上？',
    inferStory: '實驗桌上只留下木偶「右邊長長的影子」！請反推手電筒原本開在哪個位置？',
  },
  left_high: {
    targetDesc: '右側中短影子',
    story: '模型師需要木偶「右邊」出現一條比較短的影子！請把光擺在正確的支架位置。',
    inferStory: '地上出現木偶「右邊短短的影子」，請推論剛剛的手電筒是從哪個高處照下來的？',
  },
  top: {
    targetDesc: '腳下最短影子',
    story: '中午到了！請幫木偶把影子縮到「腳下最短」，手電筒應該架在哪一個位置？',
    inferStory: '木偶的影子縮成小小一圈躲在「正腳下」！請反推光源正在哪個位置照下來？',
  },
  right_high: {
    targetDesc: '左側中短影子',
    story: '這次任務要在木偶「左邊」照出一條短短的影子！請點選正確的手電筒支架。',
    inferStory: '實驗桌上出現木偶「左邊短短的影子」！光源原本是從哪個位置照過去的呢？',
  },
  right_low: {
    targetDesc: '左側長影子',
    story: '夕陽劇場準備開場！請在木偶「左邊」照出一條長長的影子，手電筒該放哪裡？',
    inferStory: '地面上拉出一條朝向「左邊長長的影子」！請反推手電筒原本開在哪裡？',
  },
};

export interface ScienceStage1Round {
  signature: string;
  tasks: ScienceStage1Task[];
}

export function generateScienceStage1Round(
  rng: RngFn = Math.random,
  previousSignature?: string
): ScienceStage1Round {
  for (let attempt = 0; attempt < 25; attempt++) {
    const shuffledPos = shuffle(ALL_LIGHT_POSITIONS, rng);
    const movePos = shuffledPos[0];
    const inferPos = shuffledPos[1];
    const targetSize: 'large' | 'small' = rng() < 0.5 ? 'large' : 'small';

    const sig = `${movePos}|${targetSize}|${inferPos}`;
    if (sig === previousSignature && attempt < 20) continue;

    const moveTask: Stage1MoveLightTask = {
      id: `s1-move-${movePos}`,
      kind: 'move_light',
      title: '任務：調出目標影子',
      story: SHADOW_TARGET_COPY[movePos].story,
      targetDescription: SHADOW_TARGET_COPY[movePos].targetDesc,
      expectedLightPos: movePos,
      targetShadow: computeShadowModel(movePos),
    };

    const distanceTask: Stage1MoveDistanceTask = {
      id: `s1-dist-${targetSize}`,
      kind: 'move_distance',
      title: '任務：調整立牌遠近變大小',
      story:
        targetSize === 'large'
          ? '皮影戲要派出「超大巨人影子」登場！手電筒固定在左邊，立牌要移到哪一格才能讓右側布幕影子最大？'
          : '皮影戲需要「迷你小巧影子」躲過追兵！手電筒固定在左邊，立牌要移到哪一格才能讓右側布幕影子最小？',
      targetSize,
      expectedDistance: targetSize === 'large' ? 'near' : 'far',
      initialDistance: 'medium',
    };

    const inferTask: Stage1InferLightTask = {
      id: `s1-infer-${inferPos}`,
      kind: 'infer_light',
      title: '任務：看影子反推光源',
      story: SHADOW_TARGET_COPY[inferPos].inferStory,
      expectedLightPos: inferPos,
      shownShadow: computeShadowModel(inferPos),
    };

    // 驗證距離模型不變量
    const nearShadow = computeDistanceShadow('near');
    const farShadow = computeDistanceShadow('far');
    if (nearShadow.shadowHeightPx <= farShadow.shadowHeightPx) {
      throw new Error('距離影子模型不變量異常');
    }

    return {
      signature: sig,
      tasks: [moveTask, distanceTask, inferTask],
    };
  }

  return generateScienceStage1Round(rng);
}

// ==================== 關卡 2：精靈神殿鏡面迷宮（3-2） ====================

const ONE_MIRROR_PROTOTYPES: TempleMazeSpec[] = [
  {
    id: 'm1-corner',
    gridSize: TEMPLE_GRID_SIZE,
    emitter: { row: 2, col: 0, dir: 'R' },
    crystal: { row: 0, col: 3 },
    walls: [
      { row: 2, col: 4 },
      { row: 3, col: 3 },
      { row: 1, col: 1 },
    ],
    mirrors: [{ id: 'm1', row: 2, col: 3, initialAngle: '\\', solutionAngle: '/' }],
  },
  {
    id: 'm1-long',
    gridSize: TEMPLE_GRID_SIZE,
    emitter: { row: 4, col: 0, dir: 'R' },
    crystal: { row: 0, col: 4 },
    walls: [
      { row: 2, col: 2 },
      { row: 3, col: 2 },
      { row: 1, col: 3 },
    ],
    mirrors: [{ id: 'm1', row: 4, col: 4, initialAngle: '\\', solutionAngle: '/' }],
  },
  {
    id: 'm1-down',
    gridSize: TEMPLE_GRID_SIZE,
    emitter: { row: 0, col: 1, dir: 'D' },
    crystal: { row: 3, col: 4 },
    walls: [
      { row: 4, col: 1 },
      { row: 3, col: 0 },
      { row: 1, col: 3 },
    ],
    mirrors: [{ id: 'm1', row: 3, col: 1, initialAngle: '/', solutionAngle: '\\' }],
  },
];

const TWO_MIRROR_PROTOTYPES: TempleMazeSpec[] = [
  {
    id: 'm2-zigzag',
    gridSize: TEMPLE_GRID_SIZE,
    emitter: { row: 4, col: 0, dir: 'R' },
    crystal: { row: 1, col: 4 },
    walls: [
      { row: 4, col: 3 },
      { row: 1, col: 0 },
      { row: 2, col: 4 },
      { row: 0, col: 2 },
    ],
    mirrors: [
      { id: 'm1', row: 4, col: 2, initialAngle: '\\', solutionAngle: '/' },
      { id: 'm2', row: 1, col: 2, initialAngle: '\\', solutionAngle: '/' },
    ],
  },
  {
    id: 'm2-uturn',
    gridSize: TEMPLE_GRID_SIZE,
    emitter: { row: 0, col: 0, dir: 'R' },
    crystal: { row: 3, col: 1 },
    walls: [
      { row: 1, col: 2 },
      { row: 2, col: 2 },
      { row: 4, col: 4 },
      { row: 3, col: 0 },
    ],
    mirrors: [
      { id: 'm1', row: 0, col: 4, initialAngle: '/', solutionAngle: '\\' },
      { id: 'm2', row: 3, col: 4, initialAngle: '\\', solutionAngle: '/' },
    ],
  },
  {
    id: 'm2-step',
    gridSize: TEMPLE_GRID_SIZE,
    emitter: { row: 3, col: 0, dir: 'R' },
    crystal: { row: 0, col: 0 },
    walls: [
      { row: 3, col: 4 },
      { row: 4, col: 3 },
      { row: 2, col: 1 },
      { row: 1, col: 1 },
    ],
    mirrors: [
      { id: 'm1', row: 3, col: 3, initialAngle: '\\', solutionAngle: '/' },
      { id: 'm2', row: 0, col: 3, initialAngle: '/', solutionAngle: '\\' },
    ],
  },
  {
    id: 'm2-detour',
    gridSize: TEMPLE_GRID_SIZE,
    emitter: { row: 1, col: 0, dir: 'R' },
    crystal: { row: 4, col: 4 },
    walls: [
      { row: 1, col: 2 },
      { row: 2, col: 2 },
      { row: 3, col: 2 },
      { row: 0, col: 1 },
      { row: 4, col: 0 },
    ],
    mirrors: [
      { id: 'm1', row: 1, col: 1, initialAngle: '/', solutionAngle: '\\' },
      { id: 'm2', row: 4, col: 1, initialAngle: '/', solutionAngle: '\\' },
    ],
  },
];

export interface ScienceStage2Puzzle {
  id: string;
  mirrorCount: 1 | 2;
  title: string;
  story: string;
  maze: TempleMazeSpec;
}

export interface ScienceStage2Round {
  signature: string;
  puzzles: ScienceStage2Puzzle[];
}

function buildTransformedPuzzle(
  prototype: TempleMazeSpec,
  rng: RngFn,
  label: string,
  story: string
): ScienceStage2Puzzle {
  const rotations = Math.floor(rng() * 4) as 0 | 1 | 2 | 3;
  const flipH = rng() < 0.5;
  const transformed = transformTempleMaze(prototype, rotations, flipH);

  // 對於 2 面鏡迷宮，隨機決定初始錯開模式（全部錯開或其中 1 面錯開），並嚴格保證初始不命中水晶
  if (transformed.mirrors.length === 2) {
    const mode = Math.floor(rng() * 3);
    const m0 = transformed.mirrors[0];
    const m1 = transformed.mirrors[1];
    const candAngles: Record<string, MirrorAngle> =
      mode === 0
        ? { [m0.id]: flipMirrorAngle(m0.solutionAngle), [m1.id]: flipMirrorAngle(m1.solutionAngle) }
        : mode === 1
          ? { [m0.id]: flipMirrorAngle(m0.solutionAngle), [m1.id]: m1.solutionAngle }
          : { [m0.id]: m0.solutionAngle, [m1.id]: flipMirrorAngle(m1.solutionAngle) };

    if (!traceTempleBeam(transformed, candAngles).hitCrystal) {
      transformed.mirrors[0] = { ...m0, initialAngle: candAngles[m0.id] };
      transformed.mirrors[1] = { ...m1, initialAngle: candAngles[m1.id] };
    }
  }

  return {
    id: transformed.id,
    mirrorCount: transformed.mirrors.length === 1 ? 1 : 2,
    title: label,
    story,
    maze: transformed,
  };
}

export function generateScienceStage2Round(
  rng: RngFn = Math.random,
  previousSignature?: string
): ScienceStage2Round {
  for (let attempt = 0; attempt < 25; attempt++) {
    const p1Proto = pickOne(ONE_MIRROR_PROTOTYPES, rng);
    const twoProtos = shuffle(TWO_MIRROR_PROTOTYPES, rng);
    const p1 = buildTransformedPuzzle(
      p1Proto,
      rng,
      '單鏡引光殿堂',
      '精靈神殿裡有一面平面鏡還沒轉對方向！點擊鏡子切換斜度，再按下「發射光束！」照亮能量水晶。'
    );
    const p2 = buildTransformedPuzzle(
      twoProtos[0],
      rng,
      '雙鏡折射迴廊',
      '前面有神殿石牆擋路！善用 2 面平面鏡連續轉彎，調整好角度再按下「發射光束！」試試看。'
    );
    const p3 = buildTransformedPuzzle(
      twoProtos[1],
      rng,
      '深處水晶密室',
      '最後一座神殿機關！先用眼睛沿著光路想清楚兩面鏡子的方向，調好再發射光束點亮水晶。'
    );

    const sig = `${p1.id}|${p2.id}|${p3.id}`;
    if (sig === previousSignature && attempt < 20) continue;

    return { signature: sig, puzzles: [p1, p2, p3] };
  }

  return generateScienceStage2Round(rng);
}

// ==================== 關卡 3：太陽能賽車充電站（3-3） ====================

export interface Stage3SolarCarTask {
  id: string;
  kind: 'solar_car';
  title: string;
  story: string;
  sunDir: SunDirection;
  expectedTilt: SolarPanelTilt;
  initialTilt: SolarPanelTilt;
  shadeLabel: string;
  shadeKind: 'canopy' | 'leaves' | 'board';
}

export interface SolarDeviceCard {
  id: string;
  name: string;
  hintDesc: string;
  isSolar: boolean;
  actualPowerExplain: string;
}

export interface Stage3DevicePickTask {
  id: string;
  kind: 'solar_devices';
  title: string;
  story: string;
  cards: SolarDeviceCard[];
  expectedIds: string[];
}

export interface Stage3WeatherCauseTask {
  id: string;
  kind: 'shade_cause';
  title: string;
  story: string;
  sceneKind: 'tunnel' | 'clouds' | 'tree_shade' | 'sunset';
  options: { id: string; text: string; isCorrect: boolean; feedback: string }[];
  correctOptionId: string;
}

export type ScienceStage3Task =
  | Stage3SolarCarTask
  | Stage3DevicePickTask
  | Stage3WeatherCauseTask;

export interface ScienceStage3Round {
  signature: string;
  tasks: ScienceStage3Task[];
}

const SOLAR_CAR_SUN_META: Record<
  SunDirection,
  { expectedTilt: SolarPanelTilt; sunLabel: string; wrongTilts: SolarPanelTilt[] }
> = {
  left: { expectedTilt: 'left', sunLabel: '左上方', wrongTilts: ['flat', 'right'] },
  top: { expectedTilt: 'flat', sunLabel: '正上方', wrongTilts: ['left', 'right'] },
  right: { expectedTilt: 'right', sunLabel: '右上方', wrongTilts: ['left', 'flat'] },
};

const SHADE_OBSTACLES: { kind: 'canopy' | 'leaves' | 'board'; label: string }[] = [
  { kind: 'canopy', label: '維修遮陽布' },
  { kind: 'leaves', label: '賽道落葉堆' },
  { kind: 'board', label: '擋光廣告板' },
];

const TRUE_SOLAR_DEVICES: SolarDeviceCard[] = [
  {
    id: 'dev-heater',
    name: '屋頂太陽能熱水器',
    hintDesc: '屋頂斜斜的集熱板',
    isSolar: true,
    actualPowerExplain: '利用集熱板吸收太陽的熱能把水加熱！',
  },
  {
    id: 'dev-streetlight',
    name: '太陽能公園路燈',
    hintDesc: '燈柱上方有藍色光電板',
    isSolar: true,
    actualPowerExplain: '白天靠太陽能板吸收陽光發電存起來，晚上亮燈！',
  },
  {
    id: 'dev-calculator',
    name: '太陽能計算機',
    hintDesc: '螢幕旁有深色長條小光電板',
    isSolar: true,
    actualPowerExplain: '靠上方的小太陽能板把光轉換成電能就能運算！',
  },
  {
    id: 'dev-satellite',
    name: '太空人造衛星',
    hintDesc: '兩側張開大大的光電翅膀',
    isSolar: true,
    actualPowerExplain: '在太空中張開太陽能板直接吸收陽光供電！',
  },
  {
    id: 'dev-garden',
    name: '太陽能庭園感應燈',
    hintDesc: '頂端透明面板白天曬太陽',
    isSolar: true,
    actualPowerExplain: '白天曬太陽蓄電，晚上自動發亮照亮步道！',
  },
];

const NON_SOLAR_DEVICES: SolarDeviceCard[] = [
  {
    id: 'dev-flashlight',
    name: '乾電池手電筒',
    hintDesc: '裝入 3 號乾電池發光',
    isSolar: false,
    actualPowerExplain: '這是靠乾電池裡面的化學能供電，不是太陽能喔！',
  },
  {
    id: 'dev-microwave',
    name: '家用插電微波爐',
    hintDesc: '插上牆壁插座加熱食物',
    isSolar: false,
    actualPowerExplain: '這是插家用插座的電器，沒有太陽能板喔！',
  },
  {
    id: 'dev-scooter',
    name: '傳統汽油機車',
    hintDesc: '到加油站加汽油發動',
    isSolar: false,
    actualPowerExplain: '這是燃燒汽油（石油提煉）產生動力，不是太陽能！',
  },
  {
    id: 'dev-fan',
    name: '家用插電立扇',
    hintDesc: '插電讓葉片轉動吹風',
    isSolar: false,
    actualPowerExplain: '一般家用電風扇是插插座用電，沒有太陽能板喔！',
  },
  {
    id: 'dev-clock',
    name: '發條機械鬧鐘',
    hintDesc: '轉緊後方發條推動指針',
    isSolar: false,
    actualPowerExplain: '這是靠發條彈力轉動的鬧鐘，不需要太陽光發電！',
  },
];

const WEATHER_CAUSE_POOL: Omit<Stage3WeatherCauseTask, 'kind'>[] = [
  {
    id: 'cause-tunnel',
    title: '情境判斷：開進黑漆漆的隧道',
    story: '一台沒有裝備用電池的太陽能玩具車，原本在陽光下跑得飛快，突然開進一條全黑的長隧道，接下來會發生什麼事？',
    sceneKind: 'tunnel',
    correctOptionId: 'stop_no_light',
    options: [
      {
        id: 'stop_no_light',
        text: '失去太陽光照射，太陽能板無法發電，車子很快停下來',
        isCorrect: true,
        feedback: '沒錯！沒有陽光也沒有備用電池時，太陽能板就沒辦法產生電力！',
      },
      {
        id: 'faster_dark',
        text: '隧道裡比較涼快，太陽能車會越跑越快',
        isCorrect: false,
        feedback: '太陽能車靠的是太陽光發電，並不是越涼快就越快喔！',
      },
      {
        id: 'same_speed',
        text: '太陽能板會自己發光，所以速度完全不會改變',
        isCorrect: false,
        feedback: '太陽能板是接收陽光轉換成電，不會自己憑空發光發電喔！',
      },
    ],
  },
  {
    id: 'cause-clouds',
    title: '情境判斷：大片厚烏雲飄過來',
    story: '操場上正在比太陽能車直線賽，突然飄來一大片厚厚的黑烏雲遮住太陽，賽車會有什麼變化？',
    sceneKind: 'clouds',
    correctOptionId: 'slower_less_light',
    options: [
      {
        id: 'slower_less_light',
        text: '照到太陽能板的陽光變弱了，發電變少，賽車明顯變慢甚至停住',
        isCorrect: true,
        feedback: '答對了！陽光越強發電越多，烏雲遮光後電量跟著變少！',
      },
      {
        id: 'rain_charge',
        text: '烏雲代表快下雨了，賽車會自動加速衝過終點',
        isCorrect: false,
        feedback: '太陽能板需要陽光不是雨水，光線變弱時發電會減少喔！',
      },
      {
        id: 'no_effect',
        text: '只要在白天，有沒有烏雲對太陽能發電都沒有差別',
        isCorrect: false,
        feedback: '厚烏雲會擋掉許多太陽光，發電效率會明顯下降喔！',
      },
    ],
  },
  {
    id: 'cause-tree',
    title: '情境判斷：停在大樹濃密樹蔭下',
    story: '工程師把太陽能充電車停在大榕樹濃密的樹蔭下充電，結果儀表幾乎沒有進電，最可能的原因是什麼？',
    sceneKind: 'tree_shade',
    correctOptionId: 'shade_blocks',
    options: [
      {
        id: 'shade_blocks',
        text: '樹葉擋住了直射陽光，太陽能板照不到足夠的光線',
        isCorrect: true,
        feedback: '完全正確！樹蔭把光線擋住了，移到陽光直射處才能好好充電！',
      },
      {
        id: 'tree_takes_elec',
        text: '大樹把車子裡的電力全部吸走了',
        isCorrect: false,
        feedback: '大樹不會吸走電，真正的原因是樹蔭擋住了陽光喔！',
      },
      {
        id: 'need_water',
        text: '太陽能板太乾燥了，潑一點水就會立刻充滿電',
        isCorrect: false,
        feedback: '太陽能板需要的是陽光照射，潑水並不能幫助發電喔！',
      },
    ],
  },
  {
    id: 'cause-sunset',
    title: '情境判斷：傍晚太陽下山後',
    story: '陽台有一台直接連接太陽能板、沒有電池的迷你電風扇，到了晚上太陽下山、陽台一片漆黑時會怎樣？',
    sceneKind: 'sunset',
    correctOptionId: 'fan_stops',
    options: [
      {
        id: 'fan_stops',
        text: '沒有光線照到太陽能板，也沒存電，小風扇會停止轉動',
        isCorrect: true,
        feedback: '答對了！太陽能板晚上沒光就無法即時發電，所以路燈才需要蓄電池存電！',
      },
      {
        id: 'wind_spins',
        text: '太陽能板會自動變成風力發電機，繼續轉不停',
        isCorrect: false,
        feedback: '太陽能板只能把光轉成電，不會自己變成風力發電機喔！',
      },
      {
        id: 'faster_night',
        text: '晚上比較冷，太陽能板效率反而加倍',
        isCorrect: false,
        feedback: '沒有光線照射時，太陽能板就沒辦法產生電力喔！',
      },
    ],
  },
];

export function generateScienceStage3Round(
  rng: RngFn = Math.random,
  previousSignature?: string
): ScienceStage3Round {
  for (let attempt = 0; attempt < 25; attempt++) {
    const sunDir = pickOne<SunDirection>(['left', 'top', 'right'], rng);
    const sunMeta = SOLAR_CAR_SUN_META[sunDir];
    const initialTilt = pickOne(sunMeta.wrongTilts, rng);
    const obstacle = pickOne(SHADE_OBSTACLES, rng);

    const chosenSolar = shuffle(TRUE_SOLAR_DEVICES, rng).slice(0, 2);
    const chosenNonSolar = shuffle(NON_SOLAR_DEVICES, rng).slice(0, 2);
    const cards = shuffle([...chosenSolar, ...chosenNonSolar], rng);
    const expectedIds = chosenSolar.map((c) => c.id).sort();

    const weatherRaw = pickOne(WEATHER_CAUSE_POOL, rng);
    const weatherTask: Stage3WeatherCauseTask = {
      ...weatherRaw,
      kind: 'shade_cause',
      options: shuffle(weatherRaw.options, rng),
    };

    const sig = `${sunDir}|${obstacle.kind}|${expectedIds.join(',')}|${weatherTask.id}`;
    if (sig === previousSignature && attempt < 20) continue;

    const carTask: Stage3SolarCarTask = {
      id: `s3-car-${sunDir}-${obstacle.kind}`,
      kind: 'solar_car',
      title: '任務：幫太陽能 F1 賽車充滿電',
      story: `太陽正從「${sunMeta.sunLabel}」照耀賽道！請調整車頂太陽能板角度迎向陽光，並移開擋光的「${obstacle.label}」，再啟動衝線！`,
      sunDir,
      expectedTilt: sunMeta.expectedTilt,
      initialTilt,
      shadeLabel: obstacle.label,
      shadeKind: obstacle.kind,
    };

    const deviceTask: Stage3DevicePickTask = {
      id: `s3-dev-${expectedIds.join('-')}`,
      kind: 'solar_devices',
      title: '任務：找出真正的太陽能科技',
      story: '展示間擺了 4 種生活用品，其中「恰好 2 種」是真正靠太陽能運作的！請點選它們並檢驗清單。',
      cards,
      expectedIds,
    };

    return {
      signature: sig,
      tasks: [carTask, deviceTask, weatherTask],
    };
  }

  return generateScienceStage3Round(rng);
}

// ==================== 關卡 4：低碳小鎮能源調度（3-3） ====================

export type EnergyCategory = 'renewable' | 'non_renewable';

export interface EnergyCardItem {
  id: string;
  name: string;
  clue: string;
  category: EnergyCategory;
  explain: string;
}

export interface Stage4ClassifyTask {
  id: string;
  kind: 'energy_classify';
  title: string;
  story: string;
  items: EnergyCardItem[];
}

export interface CarbonDecisionOption {
  id: string;
  label: string;
  carbonLevel: 'low' | 'medium' | 'high';
  meterScore: number; // 越小越低碳（例如 20 清淨晴天、65 偏高、92 嚴重超標）
  isBest: boolean;
  outcomeText: string;
}

export interface Stage4DecisionTask {
  id: string;
  kind: 'carbon_decision';
  title: string;
  story: string;
  options: CarbonDecisionOption[];
  bestOptionId: string;
}

export type ScienceStage4Task = Stage4ClassifyTask | Stage4DecisionTask;

export interface ScienceStage4Round {
  signature: string;
  tasks: ScienceStage4Task[];
}

const RENEWABLE_POOL: EnergyCardItem[] = [
  {
    id: 'en-solar',
    name: '太陽能',
    clue: '每天從太陽照射而來',
    category: 'renewable',
    explain: '陽光每天都會升起、取之不盡，屬於再生能源！',
  },
  {
    id: 'en-wind',
    name: '風力',
    clue: '吹動大風車葉片發電',
    category: 'renewable',
    explain: '大自然的風會持續循環流動，屬於再生能源！',
  },
  {
    id: 'en-hydro',
    name: '水力',
    clue: '高處水流推動水輪發電',
    category: 'renewable',
    explain: '水會透過降雨不斷自然循環補充，屬於再生能源！',
  },
  {
    id: 'en-geo',
    name: '地熱',
    clue: '利用地底深處的天然熱氣',
    category: 'renewable',
    explain: '地球內部的熱能可長期持續補充，屬於再生能源！',
  },
];

const NON_RENEWABLE_POOL: EnergyCardItem[] = [
  {
    id: 'en-coal',
    name: '煤炭',
    clue: '遠古植物埋在地底形成的黑石',
    category: 'non_renewable',
    explain: '煤炭需要千萬年形成，挖完短時間補不回來，是非再生能源！',
  },
  {
    id: 'en-oil',
    name: '石油',
    clue: '地底開採的化石燃料，可提煉汽油',
    category: 'non_renewable',
    explain: '石油存量有限、用完難以再生，是非再生能源！',
  },
  {
    id: 'en-gas',
    name: '天然氣',
    clue: '埋藏在地層中的可燃氣體',
    category: 'non_renewable',
    explain: '天然氣屬於化石燃料，用完短時間內無法補充，是非再生能源！',
  },
];

const CARBON_DECISION_POOL: Omit<Stage4DecisionTask, 'kind'>[] = [
  {
    id: 'dec-ac',
    title: '小鎮節能決策：炎熱夏天的教室冷氣',
    story: '夏天教室好熱，身為低碳小鎮長，哪一種吹冷氣的方法最能省電又減碳？',
    bestOptionId: 'ac-26-fan',
    options: [
      {
        id: 'ac-26-fan',
        label: '冷氣設定 26～28 度，搭配電風扇讓冷空氣循環',
        carbonLevel: 'low',
        meterScore: 22,
        isBest: true,
        outcomeText: '太棒了！溫度調高 1 度就能省下不少電力，小鎮天空好清淨！',
      },
      {
        id: 'ac-18-open',
        label: '冷氣開 18 度，同時打開窗戶吹自然風',
        carbonLevel: 'high',
        meterScore: 92,
        isBest: false,
        outcomeText: '冷氣一直漏出窗外，壓縮機拼命耗電，碳排儀表衝到紅線了！',
      },
      {
        id: 'ac-20-allday',
        label: '調到 20 度，下課去操場上體育課也不用關',
        carbonLevel: 'high',
        meterScore: 84,
        isBest: false,
        outcomeText: '沒人在教室還猛吹強冷氣，浪費好多電力，碳排變高了！',
      },
    ],
  },
  {
    id: 'dec-commute',
    title: '小鎮節能決策：週末去 800 公尺外的圖書館',
    story: '週末天氣晴朗，全家要去離家走路只要 10 分鐘的社區圖書館，選哪種交通方式最減碳？',
    bestOptionId: 'walk-or-bike',
    options: [
      {
        id: 'walk-or-bike',
        label: '一起散步走路或騎腳踏車前往，順便運動',
        carbonLevel: 'low',
        meterScore: 15,
        isBest: true,
        outcomeText: '零碳排又健康！小鎮空氣清新，大家都給你比讚！',
      },
      {
        id: 'two-cars',
        label: '爸爸開一台汽車、媽媽再騎一台汽油機車分頭去',
        carbonLevel: 'high',
        meterScore: 90,
        isBest: false,
        outcomeText: '短距離還出動兩台燃油車，排放了好多廢氣喔！',
      },
      {
        id: 'idling-car',
        label: '開車去停在門口，不熄火吹冷氣等人出來',
        carbonLevel: 'high',
        meterScore: 86,
        isBest: false,
        outcomeText: '停車怠速不熄火會一直燃燒汽油並排放二氧化碳！',
      },
    ],
  },
  {
    id: 'dec-standby',
    title: '小鎮節能決策：全家出遊三天兩夜',
    story: '全家準備出門旅行三天，出門前檢查客廳的電燈與電視，怎麼做最節能？',
    bestOptionId: 'turn-off-unplug',
    options: [
      {
        id: 'turn-off-unplug',
        label: '隨手關掉全部電燈，並拔掉不需使用的待機電器插頭',
        carbonLevel: 'low',
        meterScore: 18,
        isBest: true,
        outcomeText: '完美節電！關燈加上減少待機耗電，三天省下好多度電！',
      },
      {
        id: 'leave-tv',
        label: '讓電視和客廳主燈開三天，回家比較熱鬧',
        carbonLevel: 'high',
        meterScore: 94,
        isBest: false,
        outcomeText: '電器白白開了三天，電表狂轉、碳排儀表飆升了！',
      },
      {
        id: 'only-one-lamp',
        label: '只關一半的燈，冷氣開著送風不關機',
        carbonLevel: 'medium',
        meterScore: 68,
        isBest: false,
        outcomeText: '沒人在家還開著燈和冷氣送風，還是浪費了不少電喔！',
      },
    ],
  },
  {
    id: 'dec-fridge',
    title: '小鎮節能決策：打開冰箱找飲料',
    story: '放學回家好口渴，打開冰箱時哪一種做法比較省電減碳？',
    bestOptionId: 'quick-close',
    options: [
      {
        id: 'quick-close',
        label: '先想好要拿什麼，快速拿完立刻把冰箱門關緊',
        carbonLevel: 'low',
        meterScore: 20,
        isBest: true,
        outcomeText: '好習慣！減少冷氣外洩，冰箱就不用一直多耗電降溫！',
      },
      {
        id: 'open-stare',
        label: '開著冰箱門吹涼風，慢慢想五分鐘要喝什麼',
        carbonLevel: 'high',
        meterScore: 85,
        isBest: false,
        outcomeText: '熱空氣一直跑進冰箱，冰箱得耗更多電才能變冷喔！',
      },
      {
        id: 'hot-soup-in',
        label: '把剛煮滾、還冒煙的熱湯直接塞進冰箱冰',
        carbonLevel: 'medium',
        meterScore: 72,
        isBest: false,
        outcomeText: '滾燙食物直接放冰箱會讓內部升溫，耗電量會明顯增加！',
      },
    ],
  },
  {
    id: 'dec-appliance',
    title: '小鎮節能決策：汰換老舊耗電電風扇',
    story: '社區活動中心要換新的節能電器，挑選時看什麼標誌最能幫小鎮減碳？',
    bestOptionId: 'energy-label',
    options: [
      {
        id: 'energy-label',
        label: '選擇貼有「節能標章」且能源效率分級第 1 級的省電機種',
        carbonLevel: 'low',
        meterScore: 20,
        isBest: true,
        outcomeText: '內行選擇！一級能效加上節能標章，長期使用最省電減碳！',
      },
      {
        id: 'cheapest-old',
        label: '完全不看耗電量，選最耗電但體積最大的舊機種',
        carbonLevel: 'high',
        meterScore: 88,
        isBest: false,
        outcomeText: '高耗電機型每天都在多吃電，長久下來碳排放好驚人！',
      },
      {
        id: 'buy-extra',
        label: '一口氣買五台同時打開對著空位吹',
        carbonLevel: 'high',
        meterScore: 91,
        isBest: false,
        outcomeText: '沒必要多開那麼多台電器，電力都被白白消耗掉了！',
      },
    ],
  },
  {
    id: 'dec-lights',
    title: '小鎮節能決策：白天陽光充足的閱讀角',
    story: '白天窗外陽光充足明亮，你在靠窗書桌看自然課本時，怎麼做最節能？',
    bestOptionId: 'natural-daylight',
    options: [
      {
        id: 'natural-daylight',
        label: '拉開窗簾善用自然採光，並關掉不需要的日光燈',
        carbonLevel: 'low',
        meterScore: 16,
        isBest: true,
        outcomeText: '聰明！免費又明亮的太陽光就是最好的照明，完全零碳排！',
      },
      {
        id: 'curtain-all-lights',
        label: '把厚窗簾拉起來遮住陽光，再把全室電燈全打開',
        carbonLevel: 'high',
        meterScore: 82,
        isBest: false,
        outcomeText: '明明有自然光卻遮住再花電開燈，對環境太不划算囉！',
      },
      {
        id: 'desk-and-ceiling',
        label: '就算很亮還是同時打開檯燈、吊燈和走廊燈',
        carbonLevel: 'medium',
        meterScore: 70,
        isBest: false,
        outcomeText: '開了多餘的電燈會增加不必要的碳排喔！',
      },
    ],
  },
];

export function generateScienceStage4Round(
  rng: RngFn = Math.random,
  previousSignature?: string
): ScienceStage4Round {
  for (let attempt = 0; attempt < 25; attempt++) {
    const ren = shuffle(RENEWABLE_POOL, rng).slice(0, 2);
    const nonRen = shuffle(NON_RENEWABLE_POOL, rng).slice(0, 2);
    const items = shuffle([...ren, ...nonRen], rng);

    const pickedDecisions = shuffle(CARBON_DECISION_POOL, rng).slice(0, 2);
    const decisionTasks: Stage4DecisionTask[] = pickedDecisions.map((d) => ({
      ...d,
      kind: 'carbon_decision',
      options: shuffle(d.options, rng),
    }));

    const sig = `${items.map((i) => i.id).sort().join(',')}|${decisionTasks.map((d) => d.id).join(',')}`;
    if (sig === previousSignature && attempt < 20) continue;

    const classifyTask: Stage4ClassifyTask = {
      id: `s4-cls-${items.map((i) => i.id).join('-')}`,
      kind: 'energy_classify',
      title: '任務：能源分類調度桌',
      story: '請點選每張能源卡片，把它歸類為「再生能源」或「非再生能源」，全部分完再按送出檢驗！',
      items,
    };

    return {
      signature: sig,
      tasks: [classifyTask, decisionTasks[0], decisionTasks[1]],
    };
  }

  return generateScienceStage4Round(rng);
}

// ==================== 關卡 5：首席科學家邏輯挑戰室 ====================

export type MythKind = 'dark_room' | 'afternoon_shadow' | 'fossil_regrow' | 'mirror_wall';

export interface Stage5MythDetectiveTask {
  id: string;
  kind: 'myth_detective';
  mythKind: MythKind;
  title: string;
  assistantClaim: string;
  expectedVerdict: 'correct' | 'wrong';
  reasons: { id: string; text: string; isCorrect: boolean }[];
  correctReasonId: string;
}

export interface Stage5DarkroomMysteryBoxTask {
  id: string;
  kind: 'darkroom_infer';
  subKind: 'mystery_box';
  title: string;
  story: string;
  entryPort: BoxPort;
  exitPort: BoxPort;
  expectedMirror: MirrorAngle;
}

export interface Stage5DarkroomShadowReverseTask {
  id: string;
  kind: 'darkroom_infer';
  subKind: 'shadow_reverse';
  title: string;
  story: string;
  expectedLightPos: LightPosition;
  shownShadow: ShadowModelResult;
}

export type Stage5DarkroomTask = Stage5DarkroomMysteryBoxTask | Stage5DarkroomShadowReverseTask;

export interface Stage5TownPowerDirectorTask {
  id: string;
  kind: 'town_power_director';
  title: string;
  story: string;
  spec: TownPowerChallengeSpec;
  validPlanCount: number;
}

export interface ScienceStage5Round {
  signature: string;
  mythTask: Stage5MythDetectiveTask;
  darkroomTask: Stage5DarkroomTask;
  powerTask: Stage5TownPowerDirectorTask;
}

const MYTH_BANK: Omit<Stage5MythDetectiveTask, 'kind'>[] = [
  {
    id: 'myth-dark-room',
    mythKind: 'dark_room',
    title: '菜鳥助手抓錯偵探：全黑密室之謎',
    assistantClaim:
      '菜鳥助手說：「只要在完全漆黑、一絲光都沒有的密室裡用力瞪大眼睛等久一點，就能看清楚桌上的積木！」',
    expectedVerdict: 'wrong',
    correctReasonId: 'r-need-light',
    reasons: [
      {
        id: 'r-need-light',
        text: '一定要有光線照到物體再反射進眼睛才看得見，完全沒光就什麼都看不到',
        isCorrect: true,
      },
      {
        id: 'r-eye-laser',
        text: '只要把眼睛睜得夠大，眼睛自己就會發出亮光照亮玩具',
        isCorrect: false,
      },
      {
        id: 'r-color-glow',
        text: '只有紅色的積木看不見，白色的積木沒光也會自己發亮',
        isCorrect: false,
      },
    ],
  },
  {
    id: 'myth-afternoon-shadow',
    mythKind: 'afternoon_shadow',
    title: '菜鳥助手抓錯偵探：下午操場旗桿影子',
    assistantClaim:
      '菜鳥助手說：「下午太陽已經走到西邊天空了，所以操場旗桿的影子也會跟著指向西邊喔！」',
    expectedVerdict: 'wrong',
    correctReasonId: 'r-opposite-shadow',
    reasons: [
      {
        id: 'r-opposite-shadow',
        text: '光走直線會被旗桿擋住，影子永遠出現在光源反方向，太陽在西邊影子應指向東邊',
        isCorrect: true,
      },
      {
        id: 'r-same-side',
        text: '下午太陽比較低，所以影子會改跟太陽待在同一邊',
        isCorrect: false,
      },
      {
        id: 'r-no-shadow',
        text: '下午陽光斜斜的，旗桿不會產生任何影子',
        isCorrect: false,
      },
    ],
  },
  {
    id: 'myth-fossil-regrow',
    mythKind: 'fossil_regrow',
    title: '菜鳥助手抓錯偵探：地底能源會再生嗎？',
    assistantClaim:
      '菜鳥助手說：「石油和煤炭都是大自然的東西，挖完後過幾天就會自己重新長出來，不用省著用！」',
    expectedVerdict: 'wrong',
    correctReasonId: 'r-non-renewable',
    reasons: [
      {
        id: 'r-non-renewable',
        text: '石油和煤炭需要千萬年才形成，屬於用完難補回的非再生能源，必須珍惜節能',
        isCorrect: true,
      },
      {
        id: 'r-rain-makes-oil',
        text: '只要多下幾場大雨，地底很快就會補滿新的石油',
        isCorrect: false,
      },
      {
        id: 'r-solar-turns-coal',
        text: '太陽照久了石頭就會自動變成煤炭，永遠用不完',
        isCorrect: false,
      },
    ],
  },
  {
    id: 'myth-mirror-wall',
    mythKind: 'mirror_wall',
    title: '菜鳥助手抓錯偵探：光能繞過石牆嗎？',
    assistantClaim:
      '菜鳥助手說：「既然光只能走直線，那就算我們搬來平面鏡幫忙，也絕對無法讓光束繞過前面這道石牆！」',
    expectedVerdict: 'wrong',
    correctReasonId: 'r-mirror-reflect',
    reasons: [
      {
        id: 'r-mirror-reflect',
        text: '光雖然沿直線前進，但碰到平面鏡會反射轉彎，善用鏡子就能引導光束繞過石牆',
        isCorrect: true,
      },
      {
        id: 'r-light-bends-self',
        text: '光看到石牆會自己彎曲繞過去，根本不需要鏡子',
        isCorrect: false,
      },
      {
        id: 'r-mirror-absorbs',
        text: '平面鏡只能把光全部吸走，無法改變光的行進方向',
        isCorrect: false,
      },
    ],
  },
];

const MYSTERY_BOX_PAIRS: { entryPort: BoxPort; exitPort: BoxPort; story: string }[] = [
  {
    entryPort: 'left',
    exitPort: 'top',
    story: '光束從暗箱「左邊」水平射進去，卻從「正上方」射出來！箱子裡藏著哪一種斜度的平面鏡？',
  },
  {
    entryPort: 'left',
    exitPort: 'bottom',
    story: '光束從暗箱「左邊」水平射進去，最後從「正下方」射出來！箱子裡藏著哪一種平面鏡？',
  },
  {
    entryPort: 'right',
    exitPort: 'top',
    story: '光束從暗箱「右邊」水平射進去，結果從「正上方」射出來！裡面藏的是哪一面鏡子？',
  },
  {
    entryPort: 'right',
    exitPort: 'bottom',
    story: '光束從暗箱「右邊」水平射進去，卻從「正下方」射出來！請推論暗箱裡的鏡子角度。',
  },
  {
    entryPort: 'top',
    exitPort: 'left',
    story: '光束從暗箱「正上方」垂直射進去，竟然從「左邊」射出來！裡面藏著哪一種平面鏡？',
  },
  {
    entryPort: 'top',
    exitPort: 'right',
    story: '光束從暗箱「正上方」垂直射進去，卻從「右邊」射出來！請反推暗箱內的鏡子斜度。',
  },
  {
    entryPort: 'bottom',
    exitPort: 'right',
    story: '光束從暗箱「正下方」垂直射上去，從「右邊」射了出來！箱子裡藏的是哪一面鏡子？',
  },
  {
    entryPort: 'bottom',
    exitPort: 'left',
    story: '光束從暗箱「正下方」垂直射上去，從「左邊」射了出來！箱子裡藏著哪一種平面鏡？',
  },
];

const TOWN_POWER_SPECS: TownPowerChallengeSpec[] = [
  {
    id: 'town-coast-a',
    title: '海風低碳鎮供電規劃',
    minTotalPower: 13,
    maxTotalCarbon: 6,
    minNightPower: 6,
    minRenewableTypes: 2,
    maxTotalFacilities: 5,
    facilities: [
      {
        id: 'solar',
        name: '太陽能光電站',
        powerPerUnit: 3,
        carbonPerUnit: 0,
        isRenewable: true,
        nightCapable: false,
        maxCount: 3,
      },
      {
        id: 'wind',
        name: '風力發電站',
        powerPerUnit: 2,
        carbonPerUnit: 0,
        isRenewable: true,
        nightCapable: true,
        maxCount: 3,
      },
      {
        id: 'hydro',
        name: '水力發電站',
        powerPerUnit: 4,
        carbonPerUnit: 0,
        isRenewable: true,
        nightCapable: true,
        maxCount: 2,
      },
      {
        id: 'coal',
        name: '燃煤火力電廠',
        powerPerUnit: 5,
        carbonPerUnit: 6,
        isRenewable: false,
        nightCapable: true,
        maxCount: 3,
      },
    ],
  },
  {
    id: 'town-valley-b',
    title: '山谷綠能鎮供電規劃',
    minTotalPower: 14,
    maxTotalCarbon: 5,
    minNightPower: 7,
    minRenewableTypes: 2,
    maxTotalFacilities: 5,
    facilities: [
      {
        id: 'solar',
        name: '太陽能光電站',
        powerPerUnit: 3,
        carbonPerUnit: 0,
        isRenewable: true,
        nightCapable: false,
        maxCount: 3,
      },
      {
        id: 'wind',
        name: '風力發電站',
        powerPerUnit: 3,
        carbonPerUnit: 0,
        isRenewable: true,
        nightCapable: true,
        maxCount: 2,
      },
      {
        id: 'hydro',
        name: '水力發電站',
        powerPerUnit: 4,
        carbonPerUnit: 0,
        isRenewable: true,
        nightCapable: true,
        maxCount: 2,
      },
      {
        id: 'coal',
        name: '燃煤火力電廠',
        powerPerUnit: 5,
        carbonPerUnit: 5,
        isRenewable: false,
        nightCapable: true,
        maxCount: 3,
      },
    ],
  },
  {
    id: 'town-harbor-c',
    title: '陽光港灣鎮供電規劃',
    minTotalPower: 15,
    maxTotalCarbon: 6,
    minNightPower: 8,
    minRenewableTypes: 2,
    maxTotalFacilities: 5,
    facilities: [
      {
        id: 'solar',
        name: '太陽能光電站',
        powerPerUnit: 4,
        carbonPerUnit: 0,
        isRenewable: true,
        nightCapable: false,
        maxCount: 3,
      },
      {
        id: 'wind',
        name: '風力發電站',
        powerPerUnit: 3,
        carbonPerUnit: 0,
        isRenewable: true,
        nightCapable: true,
        maxCount: 3,
      },
      {
        id: 'hydro',
        name: '水力發電站',
        powerPerUnit: 3,
        carbonPerUnit: 0,
        isRenewable: true,
        nightCapable: true,
        maxCount: 2,
      },
      {
        id: 'coal',
        name: '燃煤火力電廠',
        powerPerUnit: 6,
        carbonPerUnit: 6,
        isRenewable: false,
        nightCapable: true,
        maxCount: 3,
      },
    ],
  },
  {
    id: 'town-plain-d',
    title: '田園清風鎮供電規劃',
    minTotalPower: 12,
    maxTotalCarbon: 5,
    minNightPower: 6,
    minRenewableTypes: 2,
    maxTotalFacilities: 5,
    facilities: [
      {
        id: 'solar',
        name: '太陽能光電站',
        powerPerUnit: 3,
        carbonPerUnit: 0,
        isRenewable: true,
        nightCapable: false,
        maxCount: 3,
      },
      {
        id: 'wind',
        name: '風力發電站',
        powerPerUnit: 2,
        carbonPerUnit: 0,
        isRenewable: true,
        nightCapable: true,
        maxCount: 3,
      },
      {
        id: 'hydro',
        name: '水力發電站',
        powerPerUnit: 3,
        carbonPerUnit: 0,
        isRenewable: true,
        nightCapable: true,
        maxCount: 2,
      },
      {
        id: 'coal',
        name: '燃煤火力電廠',
        powerPerUnit: 5,
        carbonPerUnit: 5,
        isRenewable: false,
        nightCapable: true,
        maxCount: 3,
      },
    ],
  },
  {
    id: 'town-island-e',
    title: '藍海生態鎮供電規劃',
    minTotalPower: 16,
    maxTotalCarbon: 7,
    minNightPower: 8,
    minRenewableTypes: 2,
    maxTotalFacilities: 6,
    facilities: [
      {
        id: 'solar',
        name: '太陽能光電站',
        powerPerUnit: 4,
        carbonPerUnit: 0,
        isRenewable: true,
        nightCapable: false,
        maxCount: 3,
      },
      {
        id: 'wind',
        name: '風力發電站',
        powerPerUnit: 3,
        carbonPerUnit: 0,
        isRenewable: true,
        nightCapable: true,
        maxCount: 3,
      },
      {
        id: 'hydro',
        name: '水力發電站',
        powerPerUnit: 4,
        carbonPerUnit: 0,
        isRenewable: true,
        nightCapable: true,
        maxCount: 2,
      },
      {
        id: 'coal',
        name: '燃煤火力電廠',
        powerPerUnit: 6,
        carbonPerUnit: 7,
        isRenewable: false,
        nightCapable: true,
        maxCount: 3,
      },
    ],
  },
];

export function verifyTownPowerSpecInvariants(spec: TownPowerChallengeSpec): {
  validPlans: TownPowerCounts[];
  allCoalExceedsCarbon: boolean;
  allSolarFailsNight: boolean;
} {
  const validPlans = findValidTownPlans(spec);
  const coalSpec = spec.facilities.find((f) => f.id === 'coal')!;
  const coalNeeded = Math.ceil(spec.minTotalPower / coalSpec.powerPerUnit);
  const allCoalCarbon = coalNeeded * coalSpec.carbonPerUnit;
  const allCoalExceedsCarbon = allCoalCarbon > spec.maxTotalCarbon;

  const solarSpec = spec.facilities.find((f) => f.id === 'solar')!;
  const allSolarEval = evaluateTownPowerPlan(
    { solar: solarSpec.maxCount, wind: 0, hydro: 0, coal: 0 },
    spec
  );
  const allSolarFailsNight = !allSolarEval.meetsNight && !allSolarEval.meetsDiversity;

  return { validPlans, allCoalExceedsCarbon, allSolarFailsNight };
}

export function generateScienceStage5Round(
  rng: RngFn = Math.random,
  previousSignature?: string
): ScienceStage5Round {
  for (let attempt = 0; attempt < 25; attempt++) {
    const mythRaw = pickOne(MYTH_BANK, rng);
    const mythTask: Stage5MythDetectiveTask = {
      ...mythRaw,
      kind: 'myth_detective',
      reasons: shuffle(mythRaw.reasons, rng),
    };

    const useMysteryBox = rng() < 0.6;
    let darkroomTask: Stage5DarkroomTask;
    if (useMysteryBox) {
      const pair = pickOne(MYSTERY_BOX_PAIRS, rng);
      const uniqueMirror = solveMysteryBoxMirror(pair.entryPort, pair.exitPort);
      if (!uniqueMirror) {
        throw new Error(`暗箱題組 ${pair.entryPort}->${pair.exitPort} 無唯一解`);
      }
      darkroomTask = {
        id: `s5-box-${pair.entryPort}-${pair.exitPort}`,
        kind: 'darkroom_infer',
        subKind: 'mystery_box',
        title: '暗房光影逆向推理：神秘鏡面暗箱',
        story: pair.story,
        entryPort: pair.entryPort,
        exitPort: pair.exitPort,
        expectedMirror: uniqueMirror,
      };
    } else {
      const pos = pickOne(ALL_LIGHT_POSITIONS, rng);
      const meta = LIGHT_POSITION_META[pos];
      darkroomTask = {
        id: `s5-shadow-${pos}`,
        kind: 'darkroom_infer',
        subKind: 'shadow_reverse',
        title: '暗房光影逆向推理：反推隱藏光源',
        story: `暗房燈蓋遮住了上方燈架，只看得見地上留下的影子！請反推是哪一盞燈開著？（提示：檢查方向與長短，共 5 盞燈可選）`,
        expectedLightPos: pos,
        shownShadow: computeShadowModel(pos),
      };
      // 保留 meta 引用避免未使用提示
      void meta;
    }

    const spec = pickOne(TOWN_POWER_SPECS, rng);
    const { validPlans, allCoalExceedsCarbon, allSolarFailsNight } =
      verifyTownPowerSpecInvariants(spec);
    if (validPlans.length < 3 || !allCoalExceedsCarbon || !allSolarFailsNight) {
      throw new Error(`低碳小鎮供電題 ${spec.id} 不符多解或邊界不變量`);
    }

    const powerTask: Stage5TownPowerDirectorTask = {
      id: `s5-power-${spec.id}`,
      kind: 'town_power_director',
      title: `低碳小鎮供電總監：${spec.title}`,
      story: `小鎮需要至少 ${spec.minTotalPower} 格電力、總碳排不超過 ${spec.maxTotalCarbon}，且晚上沒太陽時非太陽能發電至少達 ${spec.minNightPower} 格（至少選 ${spec.minRenewableTypes} 種再生能源、最多蓋 ${spec.maxTotalFacilities} 座電廠）！請自己算好再按檢驗。`,
      spec,
      validPlanCount: validPlans.length,
    };

    const sig = `${mythTask.id}|${darkroomTask.id}|${spec.id}`;
    if (sig === previousSignature && attempt < 20) continue;

    return {
      signature: sig,
      mythTask,
      darkroomTask,
      powerTask,
    };
  }

  return generateScienceStage5Round(rng);
}

export type Sci3Stage5NewTask = ContradictionCourtQuestion | CausalDominoQuestion;
export type Sci3Stage5ClassicTask =
  | { kind: 'myth'; task: Stage5MythDetectiveTask }
  | { kind: 'darkroom'; task: Stage5DarkroomTask };

export interface Sci3Stage5DynamicRound {
  signature: string;
  newKind: CausalThinkingGameKind;
  classicSlot: ClassicLogicSlot;
  newTask: Sci3Stage5NewTask;
  classicTask: Sci3Stage5ClassicTask;
  powerTask: Stage5TownPowerDirectorTask;
}

/**
 * 自然 U3《光和能源》第 5 關「動態 5 選 3」輪替池出題器：
 * 1. 新思維題（矛盾法庭 ↔ 因果骨牌排序，相鄰輪次優先切換）
 * 2. 既有經典邏輯題（菜鳥助手抓錯偵探 或 暗房光影逆向推理 隨機抽）
 * 3. 既有開放式多解低碳小鎮供電總監壓軸（100% 保留）
 */
export function generateScienceUnit03Stage5DynamicRound(
  rng: RngFn = Math.random,
  options: CausalStage5PoolOptions = {}
): Sci3Stage5DynamicRound {
  const [newTask, classicTask, powerTask] = composeCausalStage5DynamicRound<
    ContradictionCourtQuestion,
    CausalDominoQuestion,
    { kind: 'myth'; task: Stage5MythDetectiveTask },
    { kind: 'darkroom'; task: Stage5DarkroomTask },
    Stage5TownPowerDirectorTask
  >(
    rng,
    {
      buildContradictionCourt: () => generateSci3ContradictionCourt(rng, options.prevSignatures),
      buildCausalDomino: () => generateSci3CausalDomino(rng, options.prevSignatures),
      buildClassicRound: () => {
        const classic = generateScienceStage5Round(rng);
        return [
          { kind: 'myth', task: classic.mythTask },
          { kind: 'darkroom', task: classic.darkroomTask },
          classic.powerTask,
        ] as const;
      },
    },
    options
  );

  const classicSlot: ClassicLogicSlot =
    classicTask.kind === 'myth' ? 'detective' : 'reverse_or_elim';

  return {
    signature: `${newTask.signature}||${classicTask.task.id}||${powerTask.id}`,
    newKind: newTask.kind,
    classicSlot,
    newTask,
    classicTask,
    powerTask,
  };
}
