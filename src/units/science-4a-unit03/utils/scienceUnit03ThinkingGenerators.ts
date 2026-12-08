import {
  buildShuffledCausalDominoQuestion,
  buildShuffledContradictionQuestion,
  thinkingPickDistinct,
  thinkingPickOne,
  validateCausalDominoQuestion,
  validateContradictionCourtQuestion,
  verifyUniqueContradictionWitness,
  type CausalDominoQuestion,
  type ContradictionCourtQuestion,
  type ThinkingRngFn,
  type WitnessCluePredicate,
} from '../../../components/thinking/thinkingGamesEngine';

/* ============================================================================
 * 南一四上自然第 3 單元《光和能源》高階思維題庫（全中文零 TTS、零斜線、零紅叉）
 * - 3 組 4 步因果骨牌鏈（影子直線遮擋鏈、平面鏡反射鏈、太陽能減碳鏈）
 * - 4 組雙見證唯一衝突矛盾法庭模板
 * ========================================================================== */

export type Sci3DominoTemplateId = 'sci3_cd_shadow' | 'sci3_cd_mirror' | 'sci3_cd_solar';
export type Sci3CcTemplateId =
  | 'sci3_cc_shadow_same_side'
  | 'sci3_cc_darkroom_see'
  | 'sci3_cc_noon_long_shadow'
  | 'sci3_cc_fossil_renewable';

const SCI3_DOMINO_IDS: readonly Sci3DominoTemplateId[] = [
  'sci3_cd_shadow',
  'sci3_cd_mirror',
  'sci3_cd_solar',
];

const SCI3_CC_IDS: readonly Sci3CcTemplateId[] = [
  'sci3_cc_shadow_same_side',
  'sci3_cc_darkroom_see',
  'sci3_cc_noon_long_shadow',
  'sci3_cc_fossil_renewable',
];

const OPAQUE_OBJECTS = ['木頭積木', '陶瓷馬克杯', '紙偶模型', '鐵製水壺'] as const;
const STUDENT_NAMES = ['小光', '小晴', '阿哲', '小希', '小禾'] as const;
const TOWN_NAMES = ['向陽小鎮', '微風社區', '綠光小學', '海風新村'] as const;
const FOSSIL_FUELS = ['煤和石油', '石油和天然氣', '煤炭'] as const;

/** 產出自然 U3【因果骨牌排序】題目（3 組 4 步鏈，防原序洗牌驗證） */
export function generateSci3CausalDomino(
  rng: ThinkingRngFn = Math.random,
  prevSignatures?: ReadonlySet<string>,
  forceTemplateId?: Sci3DominoTemplateId
): CausalDominoQuestion {
  return thinkingPickDistinct(
    () => {
      const tid = forceTemplateId ?? thinkingPickOne(SCI3_DOMINO_IDS, rng);
      let q: CausalDominoQuestion;

      if (tid === 'sci3_cd_shadow') {
        const obj = thinkingPickOne(OPAQUE_OBJECTS, rng);
        const light = thinkingPickOne(['手電筒', '檯燈', '探照燈'] as const, rng);
        q = buildShuffledCausalDominoQuestion({
          id: `sci3-cd-shadow-${obj}`,
          signature: `sci3_cd_shadow:${light}:${obj}`,
          templateId: 'sci3_cd_shadow',
          chainBadge: '光影因果鏈',
          chainTitle: `排出「${obj}的影子怎麼形成」的 4 步因果順序！`,
          orderedSteps: [
            { id: 's1', tag: '光源', text: `打開${light}開關，讓光源發出明亮的光線。` },
            { id: 's2', tag: '傳播', text: '光線離開光源後，沿著直線向前傳播。' },
            { id: 's3', tag: '物體', text: `直線前進的光被不透明的${obj}擋住，無法穿過去。` },
            { id: 's4', tag: '光影', text: `在${obj}背對${light}的另一側，形成暗暗的影子。` },
          ],
          slotHints: [
            '第 1 步要先有「發出光線」的源頭，想想看影子實驗最先要做什麼？',
            '有了光線之後，光會用什麼方式往物體的方向前進呢？',
            '光直線往前走時，遇到不透明物體會發生什麼事？',
            '最後一步才是我們看到的「影子形成結果」喔！',
          ],
          summaryText: `先有光源發光 ➔ 光直線前進 ➔ 被不透明的${obj}擋住 ➔ 才會在背光側形成影子！`,
          rng,
        });
      } else if (tid === 'sci3_cd_mirror') {
        const target = thinkingPickOne(['神殿寶石', '轉角標靶', '牆上星星'] as const, rng);
        const mirrorLabel = thinkingPickOne(['光滑的平面鏡', '調整好角度的平面鏡'] as const, rng);
        q = buildShuffledCausalDominoQuestion({
          id: `sci3-cd-mirror-${target}`,
          signature: `sci3_cd_mirror:${target}:${mirrorLabel}`,
          templateId: 'sci3_cd_mirror',
          chainBadge: '反射因果鏈',
          chainTitle: `排出「平面鏡照亮${target}」的 4 步因果順序！`,
          orderedSteps: [
            { id: 'm1', tag: '光源', text: '手電筒朝前方射出一道直線光束。' },
            { id: 'm2', tag: '接觸', text: `直線光束往前照射到${mirrorLabel}表面。` },
            { id: 'm3', tag: '反射', text: '光滑鏡面把光束改變方向，沿直線反射出去。' },
            { id: 'm4', tag: '照亮', text: `反射後的光束順利照亮轉角後的${target}。` },
          ],
          slotHints: [
            '第 1 步要先有光源射出光束，鏡子本身不會自己發光喔！',
            '光束射出後，要先碰到哪個光滑表面才會改變方向？',
            '光束照到平面鏡之後，鏡面會對光束做什麼事？',
            `最後一步才是反射光照亮「${target}」的結果喔！`,
          ],
          summaryText: `光先射向平面鏡，經光滑鏡面改變方向反射後，就能沿直線照亮${target}！`,
          rng,
        });
      } else {
        const town = thinkingPickOne(TOWN_NAMES, rng);
        q = buildShuffledCausalDominoQuestion({
          id: `sci3-cd-solar-${town}`,
          signature: `sci3_cd_solar:${town}`,
          templateId: 'sci3_cd_solar',
          chainBadge: '綠能因果鏈',
          chainTitle: `排出「${town}太陽能減碳」的 4 步因果順序！`,
          orderedSteps: [
            { id: 'e1', tag: '陽光', text: `晴朗的白天，充足陽光照射到${town}屋頂的太陽能板。` },
            { id: 'e2', tag: '發電', text: '太陽能板吸收陽光，將光能轉換成乾淨的電能。' },
            { id: 'e3', tag: '調度', text: '社區白天改用太陽能供電，減少燃燒煤炭火力發電。' },
            { id: 'e4', tag: '減碳', text: '空氣中的二氧化碳與廢氣排放量隨之降低。' },
          ],
          slotHints: [
            '第 1 步要先有大自然的能量照到屋頂，太陽能板才能工作喔！',
            '陽光照到太陽能板後，接下來會先轉換成什麼？',
            '有了太陽能發出的電，社區的傳統發電方式可以怎麼調整？',
            '最後一步才是對空氣與地球帶來的減碳結果喔！',
          ],
          summaryText: `陽光照在太陽能板 ➔ 轉成電能 ➔ 減少燃煤發電 ➔ 空氣中的二氧化碳就跟著降低！`,
          rng,
        });
      }

      const check = validateCausalDominoQuestion(q);
      if (!check.valid) {
        throw new Error(`Sci3 causal domino invalid: ${check.errors.join('; ')}`);
      }
      return q;
    },
    (q) => q.signature,
    prevSignatures,
    18
  );
}

function buildSci3CcShadowSameSide(rng: ThinkingRngFn): ContradictionCourtQuestion {
  const obj = thinkingPickOne(OPAQUE_OBJECTS, rng);
  const name = thinkingPickOne(STUDENT_NAMES, rng);

  interface World {
    shadowSide: 'opposite' | 'same';
    isOpaque: boolean;
    lightStraight: boolean;
  }
  const predicates: WitnessCluePredicate<World>[] = [
    { id: 'c-rule', satisfies: (w) => w.isOpaque && w.shadowSide === 'opposite' },
    { id: 'c-same', satisfies: (w) => w.shadowSide === 'same' },
    { id: 'c-light', satisfies: (w) => w.lightStraight },
    { id: 'c-dist', satisfies: (w) => w.isOpaque },
  ];
  const sampleWorlds: World[] = [
    { shadowSide: 'opposite', isOpaque: true, lightStraight: true },
    { shadowSide: 'same', isOpaque: true, lightStraight: true },
  ];
  const witness = verifyUniqueContradictionWitness(
    predicates,
    ['c-rule', 'c-same'],
    { shadowSide: 'opposite', isOpaque: true, lightStraight: true },
    { shadowSide: 'same', isOpaque: true, lightStraight: true },
    sampleWorlds
  );
  if (!witness.valid) {
    throw new Error(`sci3_cc_shadow_same_side witness failed: ${witness.errors.join('; ')}`);
  }

  return buildShuffledContradictionQuestion({
    id: `sci3-cc-shadow-${obj}`,
    signature: `sci3_cc_shadow_same_side:${obj}:${name}`,
    templateId: 'sci3_cc_shadow_same_side',
    caseBadge: '光影矛盾案',
    caseTitle: `${name} 的「${obj}影子實驗紀錄」有 2 張互相打架！`,
    rawClues: [
      {
        id: 'c-rule',
        speaker: '實驗原理卡',
        badgeText: '原理',
        text: `手電筒從左邊照向不透明的${obj}，光被擋住後，影子會出現在背光的「右邊」。`,
      },
      {
        id: 'c-same',
        speaker: `${name} 的紀錄單`,
        badgeText: '紀錄',
        text: `觀察畫圖寫著：「影子出現在和手電筒同一側的左邊。」`,
      },
      {
        id: 'c-light',
        speaker: '光源檢查表',
        badgeText: '器材',
        text: '實驗室只開了左邊這 1 支手電筒，光沿著直線前進。',
      },
      {
        id: 'c-dist',
        speaker: '物體材質卡',
        badgeText: '材質',
        text: `這個${obj}完全不透光，平穩放在白色桌墊正中央。`,
      },
    ],
    conflictPair: ['c-rule', 'c-same'],
    rawReasons: [
      {
        id: 'r-ok',
        text: '光沿直線前進，被不透明物體擋住後，影子一定出現在「背對光源的另一側」，不會和光源在同一側！',
        isCorrect: true,
      },
      {
        id: 'r-w1',
        text: '白色桌墊會把光全部吸光，所以完全不會產生任何影子。',
        isCorrect: false,
      },
      {
        id: 'r-w2',
        text: '只有同時打開 2 支手電筒，光才會沿著直線前進。',
        isCorrect: false,
      },
    ],
    resolutionSummary: `單一光源照射不透明的${obj}時，影子必定在背光側，絕不會出現在同側！`,
    witnessVerified: true,
    rng,
  });
}

function buildSci3CcDarkroomSee(rng: ThinkingRngFn): ContradictionCourtQuestion {
  const item = thinkingPickOne(['彩色海報', '紅色蘋果', '英文故事書', '黃色小鴨'] as const, rng);
  const name = thinkingPickOne(STUDENT_NAMES, rng);

  interface World {
    hasAnyLight: boolean;
    canSeeColor: boolean;
    eyesOpen: boolean;
  }
  const predicates: WitnessCluePredicate<World>[] = [
    { id: 'c-dark', satisfies: (w) => !w.hasAnyLight && !w.canSeeColor },
    { id: 'c-see', satisfies: (w) => w.canSeeColor },
    { id: 'c-eyes', satisfies: (w) => w.eyesOpen },
    { id: 'c-item', satisfies: (w) => w.eyesOpen },
  ];
  const sampleWorlds: World[] = [
    { hasAnyLight: false, canSeeColor: false, eyesOpen: true },
    { hasAnyLight: true, canSeeColor: true, eyesOpen: true },
  ];
  const witness = verifyUniqueContradictionWitness(
    predicates,
    ['c-dark', 'c-see'],
    { hasAnyLight: false, canSeeColor: false, eyesOpen: true },
    { hasAnyLight: true, canSeeColor: true, eyesOpen: true },
    sampleWorlds
  );
  if (!witness.valid) {
    throw new Error(`sci3_cc_darkroom_see witness failed: ${witness.errors.join('; ')}`);
  }

  return buildShuffledContradictionQuestion({
    id: `sci3-cc-darkroom-${item}`,
    signature: `sci3_cc_darkroom_see:${item}:${name}`,
    templateId: 'sci3_cc_darkroom_see',
    caseBadge: '暗房矛盾案',
    caseTitle: `${name} 的「全黑暗房挑戰紀錄」有 2 張互相打架！`,
    rawClues: [
      {
        id: 'c-dark',
        speaker: '暗房感測器',
        badgeText: '環境',
        text: '密閉暗房完全封死門縫、關閉所有燈光，裡面沒有任何一絲光線能反射進眼睛。',
      },
      {
        id: 'c-see',
        speaker: `${name} 的筆記`,
        badgeText: '筆記',
        text: `筆記寫著：「只要睜大眼睛等 3 分鐘，就能看清桌上${item}的顏色和細節。」`,
      },
      {
        id: 'c-eyes',
        speaker: '實驗步驟卡',
        badgeText: '步驟',
        text: `${name} 進入暗房後全程保持雙眼張開，沒有戴眼罩。`,
      },
      {
        id: 'c-item',
        speaker: '物品清單',
        badgeText: '物品',
        text: `暗房桌上放著不會自己發光的${item}。`,
      },
    ],
    conflictPair: ['c-dark', 'c-see'],
    rawReasons: [
      {
        id: 'r-ok',
        text: '人眼不會自己發光！一定要有光線照到物體再反射進眼睛才看得見，完全零微光時瞪再久也看不到。',
        isCorrect: true,
      },
      {
        id: 'r-w1',
        text: `只要把${item}拿靠近眼睛一點，不發光的物品就會自己開始發光。`,
        isCorrect: false,
      },
      {
        id: 'r-w2',
        text: '實驗時應該閉上眼睛才能看到物體顏色。',
        isCorrect: false,
      },
    ],
    resolutionSummary: '眼睛必須接收到物體反射（或發出）的光線才能看見，全黑零微光房裡無法看清物品！',
    witnessVerified: true,
    rng,
  });
}

function buildSci3CcNoonLongShadow(rng: ThinkingRngFn): ContradictionCourtQuestion {
  const pole = thinkingPickOne(['操場旗桿', '籃球架', '校園立牌'] as const, rng);
  const name = thinkingPickOne(STUDENT_NAMES, rng);

  interface World {
    sunHigh: boolean;
    shadowLength: 'short' | 'very_long';
    sunnyDay: boolean;
  }
  const predicates: WitnessCluePredicate<World>[] = [
    { id: 'c-noon', satisfies: (w) => w.sunHigh && w.shadowLength === 'short' },
    { id: 'c-long', satisfies: (w) => w.shadowLength === 'very_long' },
    { id: 'c-sunny', satisfies: (w) => w.sunnyDay },
    { id: 'c-pole', satisfies: (w) => w.sunnyDay },
  ];
  const sampleWorlds: World[] = [
    { sunHigh: true, shadowLength: 'short', sunnyDay: true },
    { sunHigh: false, shadowLength: 'very_long', sunnyDay: true },
  ];
  const witness = verifyUniqueContradictionWitness(
    predicates,
    ['c-noon', 'c-long'],
    { sunHigh: true, shadowLength: 'short', sunnyDay: true },
    { sunHigh: false, shadowLength: 'very_long', sunnyDay: true },
    sampleWorlds
  );
  if (!witness.valid) {
    throw new Error(`sci3_cc_noon_long_shadow witness failed: ${witness.errors.join('; ')}`);
  }

  return buildShuffledContradictionQuestion({
    id: `sci3-cc-noon-${pole}`,
    signature: `sci3_cc_noon_long_shadow:${pole}:${name}`,
    templateId: 'sci3_cc_noon_long_shadow',
    caseBadge: '影長矛盾案',
    caseTitle: `${name} 的「${pole}太陽影長觀測單」有 2 張互相打架！`,
    rawClues: [
      {
        id: 'c-noon',
        speaker: '太陽高度紀錄',
        badgeText: '時間',
        text: '中午十二點整，太陽幾乎高掛在正頭頂上方（照射角度很高，影子最短）。',
      },
      {
        id: 'c-long',
        speaker: '捲尺量測紀錄',
        badgeText: '影長',
        text: `紀錄寫著：「此時${pole}的影子拉得斜斜的、變成一天當中最長的『超長影子』。」`,
      },
      {
        id: 'c-sunny',
        speaker: '天氣觀測欄',
        badgeText: '天氣',
        text: '觀測當天萬里無雲，陽光非常明亮清楚。',
      },
      {
        id: 'c-pole',
        speaker: '器材備註',
        badgeText: '器材',
        text: `${pole}筆直立在平坦的操場地面上，沒有歪斜。`,
      },
    ],
    conflictPair: ['c-noon', 'c-long'],
    rawReasons: [
      {
        id: 'r-ok',
        text: '光源越接近正頭頂（角度越高），影子越短！只有在清晨或傍晚太陽斜照時，才會出現超長影子。',
        isCorrect: true,
      },
      {
        id: 'r-w1',
        text: '中午陽光太亮，會把筆直的桿子照到彎曲變長。',
        isCorrect: false,
      },
      {
        id: 'r-w2',
        text: '只有陰天沒有太陽時，影子才會變短。',
        isCorrect: false,
      },
    ],
    resolutionSummary: '太陽在正頭頂時影子最短；太陽斜照（清晨／傍晚）時影子才最長！',
    witnessVerified: true,
    rng,
  });
}

function buildSci3CcFossilRenewable(rng: ThinkingRngFn): ContradictionCourtQuestion {
  const fuel = thinkingPickOne(FOSSIL_FUELS, rng);
  const town = thinkingPickOne(TOWN_NAMES, rng);

  interface World {
    fuelType: 'non_renewable' | 'fast_renewable';
    solarIsRenewable: boolean;
    saveEnergyGood: boolean;
  }
  const predicates: WitnessCluePredicate<World>[] = [
    { id: 'c-non', satisfies: (w) => w.fuelType === 'non_renewable' },
    { id: 'c-fast', satisfies: (w) => w.fuelType === 'fast_renewable' },
    { id: 'c-solar', satisfies: (w) => w.solarIsRenewable },
    { id: 'c-save', satisfies: (w) => w.saveEnergyGood },
  ];
  const sampleWorlds: World[] = [
    { fuelType: 'non_renewable', solarIsRenewable: true, saveEnergyGood: true },
    { fuelType: 'fast_renewable', solarIsRenewable: true, saveEnergyGood: true },
  ];
  const witness = verifyUniqueContradictionWitness(
    predicates,
    ['c-non', 'c-fast'],
    { fuelType: 'non_renewable', solarIsRenewable: true, saveEnergyGood: true },
    { fuelType: 'fast_renewable', solarIsRenewable: true, saveEnergyGood: true },
    sampleWorlds
  );
  if (!witness.valid) {
    throw new Error(`sci3_cc_fossil_renewable witness failed: ${witness.errors.join('; ')}`);
  }

  return buildShuffledContradictionQuestion({
    id: `sci3-cc-fossil-${fuel}`,
    signature: `sci3_cc_fossil_renewable:${fuel}:${town}`,
    templateId: 'sci3_cc_fossil_renewable',
    caseBadge: '能源矛盾案',
    caseTitle: `${town} 的「能源分類簡報」有 2 張互相打架！`,
    rawClues: [
      {
        id: 'c-non',
        speaker: '科學百科卡',
        badgeText: '分類',
        text: `${fuel}埋藏在地底、需經過極漫長時間才能形成，屬於「非再生能源」，用完會枯竭。`,
      },
      {
        id: 'c-fast',
        speaker: '簡報手寫卡',
        badgeText: '簡報',
        text: `簡報寫著：「${fuel}來自大自然，挖完後短短幾天就會很快自動再生、永遠用不完。」`,
      },
      {
        id: 'c-solar',
        speaker: '綠能對照卡',
        badgeText: '對照',
        text: '太陽能與風力可不斷獲得補充，屬於再生能源。',
      },
      {
        id: 'c-save',
        speaker: '生活行動卡',
        badgeText: '節約',
        text: '隨手關燈、多搭大眾運輸能有效節約能源並減少碳排。',
      },
    ],
    conflictPair: ['c-non', 'c-fast'],
    rawReasons: [
      {
        id: 'r-ok',
        text: `${fuel}是非再生能源，形成極慢、開採完短時間無法再生，並不會「挖完很快再生」！`,
        isCorrect: true,
      },
      {
        id: 'r-w1',
        text: '太陽能與風力才是挖完就沒了的非再生能源。',
        isCorrect: false,
      },
      {
        id: 'r-w2',
        text: '隨手關燈沒有辦法幫忙節約任何能源。',
        isCorrect: false,
      },
    ],
    resolutionSummary: `煤、石油與天然氣皆屬非再生能源，存量有限且無法快速再生，必須珍惜節約！`,
    witnessVerified: true,
    rng,
  });
}

/** 產出自然 U3【矛盾法庭】題目（4 組模板 × 雙見證唯一衝突證明） */
export function generateSci3ContradictionCourt(
  rng: ThinkingRngFn = Math.random,
  prevSignatures?: ReadonlySet<string>,
  forceTemplateId?: Sci3CcTemplateId
): ContradictionCourtQuestion {
  return thinkingPickDistinct(
    () => {
      const tid = forceTemplateId ?? thinkingPickOne(SCI3_CC_IDS, rng);
      const q =
        tid === 'sci3_cc_shadow_same_side'
          ? buildSci3CcShadowSameSide(rng)
          : tid === 'sci3_cc_darkroom_see'
            ? buildSci3CcDarkroomSee(rng)
            : tid === 'sci3_cc_noon_long_shadow'
              ? buildSci3CcNoonLongShadow(rng)
              : buildSci3CcFossilRenewable(rng);
      const check = validateContradictionCourtQuestion(q);
      if (!check.valid) {
        throw new Error(`Sci3 contradiction court invalid: ${check.errors.join('; ')}`);
      }
      return q;
    },
    (q) => q.signature,
    prevSignatures,
    24
  );
}
