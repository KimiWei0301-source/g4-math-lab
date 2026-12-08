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
 * 康軒四上社會第 3 單元《家鄉的傳統信仰與老街》高階思維題庫（全中文零 TTS、零斜線、零紅叉）
 * - 3 組 4 步因果骨牌鏈（老街興起建築鏈、老街沒落與活化鏈、現代環保信仰轉變鏈）
 * - 4 組雙見證唯一衝突矛盾法庭模板
 * ========================================================================== */

export type Soc3DominoTemplateId =
  | 'soc3_cd_street_rise'
  | 'soc3_cd_decline_revive'
  | 'soc3_cd_eco_faith';

export type Soc3CcTemplateId =
  | 'soc3_cc_arcade_rain'
  | 'soc3_cc_demolish_preserve'
  | 'soc3_cc_eco_ban_pray'
  | 'soc3_cc_fisherman_exam';

const SOC3_DOMINO_IDS: readonly Soc3DominoTemplateId[] = [
  'soc3_cd_street_rise',
  'soc3_cd_decline_revive',
  'soc3_cd_eco_faith',
];

const SOC3_CC_IDS: readonly Soc3CcTemplateId[] = [
  'soc3_cc_arcade_rain',
  'soc3_cc_demolish_preserve',
  'soc3_cc_eco_ban_pray',
  'soc3_cc_fisherman_exam',
];

const STREET_NAMES = ['青溪老街', '古渡老街', '紅磚老街', '榕樹廟口街'] as const;
const GUIDE_NAMES = ['小文', '阿明', '小筑', '小恩', '小宇'] as const;
const TEMPLE_NAMES = ['安瀾宮', '福安宮', '保安廟', '順風宮'] as const;

/** 產出社會 U3【因果骨牌排序】題目（3 組 4 步鏈，防原序洗牌驗證） */
export function generateSoc3CausalDomino(
  rng: ThinkingRngFn = Math.random,
  prevSignatures?: ReadonlySet<string>,
  forceTemplateId?: Soc3DominoTemplateId
): CausalDominoQuestion {
  return thinkingPickDistinct(
    () => {
      const tid = forceTemplateId ?? thinkingPickOne(SOC3_DOMINO_IDS, rng);
      let q: CausalDominoQuestion;

      if (tid === 'soc3_cd_street_rise') {
        const street = thinkingPickOne(STREET_NAMES, rng);
        q = buildShuffledCausalDominoQuestion({
          id: `soc3-cd-rise-${street}`,
          signature: `soc3_cd_street_rise:${street}`,
          templateId: 'soc3_cd_street_rise',
          chainBadge: '老街興起鏈',
          chainTitle: `排出「${street}怎麼興起並蓋出街屋」的 4 步因果順序！`,
          orderedSteps: [
            { id: 'r1', tag: '選址', text: '早期先民在交通便利的河港渡口或廟口周邊聚集定居。' },
            { id: 'r2', tag: '人潮', text: '往來商船與參拜信徒增多，帶來熱絡的買賣交易人潮。' },
            {
              id: 'r3',
              tag: '建築',
              text: '店家沿街蓋起「前店後住」街屋，並加上遮陽擋雨的騎樓。',
            },
            { id: 'r4', tag: '繁榮', text: `商店越聚越多，逐漸發展成家鄉熱鬧的${street}商圈。` },
          ],
          slotHints: [
            '第 1 步要先想：為什麼人們最早會挑選這個地方落腳定居？',
            '有了便利的渡口或廟口後，商船和信徒會先帶來什麼？',
            '為了做生意又方便自己居住、幫客人擋雨，店家接著蓋了什麼建築？',
            '最後一步才是整條街變成熱鬧商圈的結果喔！',
          ],
          summaryText: '便利選址聚集人潮 ➔ 帶動買賣交易 ➔ 蓋出前店後住與騎樓街屋 ➔ 形成繁榮老街！',
          rng,
        });
      } else if (tid === 'soc3_cd_decline_revive') {
        const street = thinkingPickOne(STREET_NAMES, rng);
        q = buildShuffledCausalDominoQuestion({
          id: `soc3-cd-revive-${street}`,
          signature: `soc3_cd_decline_revive:${street}`,
          templateId: 'soc3_cd_decline_revive',
          chainBadge: '老街活化鏈',
          chainTitle: `排出「${street}沒落與活化再生」的 4 步因果順序！`,
          orderedSteps: [
            { id: 'v1', tag: '變遷', text: '後來河港泥沙淤積，新公路與鐵路也改道到其他區域。' },
            { id: 'v2', tag: '沒落', text: '往來商旅減少、年輕人口外移，老街生意一度冷清沒落。' },
            { id: 'v3', tag: '修繕', text: '居民與團隊攜手修繕古蹟老屋，融入文創小店與故事導覽。' },
            { id: 'v4', tag: '再生', text: '吸引遊客重返體驗歷史風華，老街成功活化再生。' },
          ],
          slotHints: [
            '第 1 步是老街轉變的環境與交通原因，想想看河港和公路怎麼了？',
            '交通不再經過這裡之後，人潮和老街生意先發生什麼變化？',
            '面對老街沒落，在地居民採取了哪個「活化行動」？',
            '最後一步才是修繕與導覽帶來的「再生結果」喔！',
          ],
          summaryText: '交通改道與港淤導致沒落 ➔ 居民保留修繕並說故事 ➔ 讓老街重新活化再生！',
          rng,
        });
      } else {
        const temple = thinkingPickOne(TEMPLE_NAMES, rng);
        q = buildShuffledCausalDominoQuestion({
          id: `soc3-cd-eco-${temple}`,
          signature: `soc3_cd_eco_faith:${temple}`,
          templateId: 'soc3_cd_eco_faith',
          chainBadge: '環保信仰鏈',
          chainTitle: `排出「${temple}現代環保祭拜轉變」的 4 步因果順序！`,
          orderedSteps: [
            { id: 'f1', tag: '早期', text: '過去節慶祭拜時，常一次大量焚燒線香與成疊紙錢。' },
            { id: 'f2', tag: '影響', text: '濃煙飄散影響廟宇周邊的空氣品質與居民呼吸道健康。' },
            { id: 'f3', tag: '改善', text: `${temple}與信眾推動減香、以米代金與紙錢集中清運。` },
            { id: 'f4', tag: '共好', text: '既保有誠心敬意與傳統文化，也讓社區空氣更加清新。' },
          ],
          slotHints: [
            '第 1 步要先看「早期原本怎麼做」，才有後來的反思與改善喔！',
            '大量焚燒線香與紙錢之後，對周邊環境與居民造成什麼影響？',
            '發現空氣變差後，廟方和信眾決定採取什麼友善做法？',
            '最後一步才是兼顧誠心與清新的「共好結果」喔！',
          ],
          summaryText: '看見大量焚香影響空氣 ➔ 推動減香與以米代金 ➔ 兼顧誠心祈福與社區健康！',
          rng,
        });
      }

      const check = validateCausalDominoQuestion(q);
      if (!check.valid) {
        throw new Error(`Soc3 causal domino invalid: ${check.errors.join('; ')}`);
      }
      return q;
    },
    (q) => q.signature,
    prevSignatures,
    18
  );
}

function buildSoc3CcArcadeRain(rng: ThinkingRngFn): ContradictionCourtQuestion {
  const street = thinkingPickOne(STREET_NAMES, rng);
  const guide = thinkingPickOne(GUIDE_NAMES, rng);

  interface World {
    hasCoveredArcade: boolean;
    blocksRain: boolean;
    frontShopBackHome: boolean;
  }
  const predicates: WitnessCluePredicate<World>[] = [
    { id: 'c-arcade', satisfies: (w) => w.hasCoveredArcade && w.blocksRain },
    { id: 'c-no-rain', satisfies: (w) => !w.blocksRain },
    { id: 'c-layout', satisfies: (w) => w.frontShopBackHome },
    { id: 'c-facade', satisfies: (w) => w.frontShopBackHome },
  ];
  const sampleWorlds: World[] = [
    { hasCoveredArcade: true, blocksRain: true, frontShopBackHome: true },
    { hasCoveredArcade: false, blocksRain: false, frontShopBackHome: true },
  ];
  const witness = verifyUniqueContradictionWitness(
    predicates,
    ['c-arcade', 'c-no-rain'],
    { hasCoveredArcade: true, blocksRain: true, frontShopBackHome: true },
    { hasCoveredArcade: false, blocksRain: false, frontShopBackHome: true },
    sampleWorlds
  );
  if (!witness.valid) {
    throw new Error(`soc3_cc_arcade_rain witness failed: ${witness.errors.join('; ')}`);
  }

  return buildShuffledContradictionQuestion({
    id: `soc3-cc-arcade-${street}`,
    signature: `soc3_cc_arcade_rain:${street}:${guide}`,
    templateId: 'soc3_cc_arcade_rain',
    caseBadge: '建築矛盾案',
    caseTitle: `${guide} 寫的「${street}建築導覽卡」有 2 張互相打架！`,
    rawClues: [
      {
        id: 'c-arcade',
        speaker: '建築剖面圖',
        badgeText: '構造',
        text: `${street}整排街屋前方都蓋了相連的有頂騎樓（亭仔腳），上方有完整屋頂與二樓遮蔽。`,
      },
      {
        id: 'c-no-rain',
        speaker: `${guide} 的簡介卡`,
        badgeText: '簡介',
        text: '簡介寫著：「騎樓是為了讓雨水直接淋進來，下雨天走裡面完全無法擋雨。」',
      },
      {
        id: 'c-layout',
        speaker: '空間配置卡',
        badgeText: '格局',
        text: '傳統街屋常採「前店後住」，前半部做生意、後半部供家人起居。',
      },
      {
        id: 'c-facade',
        speaker: '外觀特色卡',
        badgeText: '外觀',
        text: '部分老屋上方保留雕花精美的牌樓立面，展現早期商號特色。',
      },
    ],
    conflictPair: ['c-arcade', 'c-no-rain'],
    rawReasons: [
      {
        id: 'r-ok',
        text: '台灣多雨又炎熱，先民興建相連的有頂騎樓正是為了幫行人遮陽擋雨、方便逛街買東西！',
        isCorrect: true,
      },
      {
        id: 'r-w1',
        text: '「前店後住」是指前面住人、後面當作馬路讓車子開過去。',
        isCorrect: false,
      },
      {
        id: 'r-w2',
        text: '有雕花牌樓的老屋規定一定不能做生意。',
        isCorrect: false,
      },
    ],
    resolutionSummary: '騎樓（亭仔腳）上方有遮蔽屋頂，是台灣老街順應多雨炎熱氣候、遮陽擋雨的智慧設計！',
    witnessVerified: true,
    rng,
  });
}

function buildSoc3CcDemolishPreserve(rng: ThinkingRngFn): ContradictionCourtQuestion {
  const street = thinkingPickOne(STREET_NAMES, rng);
  const guide = thinkingPickOne(GUIDE_NAMES, rng);

  interface World {
    buildingsPreserved: boolean;
    budgetRecorded: boolean;
    hasSigns: boolean;
  }
  const predicates: WitnessCluePredicate<World>[] = [
    { id: 'c-demo', satisfies: (w) => !w.buildingsPreserved },
    { id: 'c-keep', satisfies: (w) => w.buildingsPreserved },
    { id: 'c-budget', satisfies: (w) => w.budgetRecorded },
    { id: 'c-sign', satisfies: (w) => w.hasSigns },
  ];
  const sampleWorlds: World[] = [
    { buildingsPreserved: false, budgetRecorded: true, hasSigns: true },
    { buildingsPreserved: true, budgetRecorded: true, hasSigns: true },
  ];
  const witness = verifyUniqueContradictionWitness(
    predicates,
    ['c-demo', 'c-keep'],
    { buildingsPreserved: false, budgetRecorded: true, hasSigns: true },
    { buildingsPreserved: true, budgetRecorded: true, hasSigns: true },
    sampleWorlds
  );
  if (!witness.valid) {
    throw new Error(`soc3_cc_demolish_preserve witness failed: ${witness.errors.join('; ')}`);
  }

  return buildShuffledContradictionQuestion({
    id: `soc3-cc-demo-${street}`,
    signature: `soc3_cc_demolish_preserve:${street}:${guide}`,
    templateId: 'soc3_cc_demolish_preserve',
    caseBadge: '活化矛盾案',
    caseTitle: `${guide} 彙整的「${street}改造報告」有 2 張互相打架！`,
    rawClues: [
      {
        id: 'c-demo',
        speaker: '工程施工單',
        badgeText: '工程',
        text: `甲方案規劃將${street}上所有的百年紅磚老屋全部拆除，改建成大型露天停車場。`,
      },
      {
        id: 'c-keep',
        speaker: '成果摘要卡',
        badgeText: '摘要',
        text: '摘要寫著：「甲方案成功完整保留每一棟珍貴的百年歷史建築！」',
      },
      {
        id: 'c-budget',
        speaker: '會議紀錄',
        badgeText: '會議',
        text: '鎮公所舉辦公聽會，邀請在地居民一起討論老街未來方向。',
      },
      {
        id: 'c-sign',
        speaker: '交通備註',
        badgeText: '交通',
        text: '也可考慮在老街外圍規劃接駁車與停車空間，減少街內塞車。',
      },
    ],
    conflictPair: ['c-demo', 'c-keep'],
    rawReasons: [
      {
        id: 'r-ok',
        text: '把百年老屋全部拆除改成停車場，歷史建築就永遠消失了，不可能同時「成功保留歷史建築」！',
        isCorrect: true,
      },
      {
        id: 'r-w1',
        text: '舉辦居民公聽會會讓老街馬上倒塌。',
        isCorrect: false,
      },
      {
        id: 'r-w2',
        text: '在外圍設停車場與接駁車代表一定要拆光老屋。',
        isCorrect: false,
      },
    ],
    resolutionSummary: '歷史建築一旦拆除就無法找回！老街復興可將停車規劃在外圍，並用心修繕保留老屋！',
    witnessVerified: true,
    rng,
  });
}

function buildSoc3CcEcoBanPray(rng: ThinkingRngFn): ContradictionCourtQuestion {
  const temple = thinkingPickOne(TEMPLE_NAMES, rng);
  const guide = thinkingPickOne(GUIDE_NAMES, rng);

  interface World {
    sincerePrayAllowed: boolean;
    usesEcoMeasure: boolean;
    riceDonated: boolean;
  }
  const predicates: WitnessCluePredicate<World>[] = [
    { id: 'c-eco', satisfies: (w) => w.usesEcoMeasure && w.sincerePrayAllowed },
    { id: 'c-ban', satisfies: (w) => !w.sincerePrayAllowed },
    { id: 'c-rice', satisfies: (w) => w.riceDonated },
    { id: 'c-air', satisfies: (w) => w.usesEcoMeasure },
  ];
  const sampleWorlds: World[] = [
    { sincerePrayAllowed: true, usesEcoMeasure: true, riceDonated: true },
    { sincerePrayAllowed: false, usesEcoMeasure: true, riceDonated: true },
  ];
  const witness = verifyUniqueContradictionWitness(
    predicates,
    ['c-eco', 'c-ban'],
    { sincerePrayAllowed: true, usesEcoMeasure: true, riceDonated: true },
    { sincerePrayAllowed: false, usesEcoMeasure: true, riceDonated: true },
    sampleWorlds
  );
  if (!witness.valid) {
    throw new Error(`soc3_cc_eco_ban_pray witness failed: ${witness.errors.join('; ')}`);
  }

  return buildShuffledContradictionQuestion({
    id: `soc3-cc-eco-${temple}`,
    signature: `soc3_cc_eco_ban_pray:${temple}:${guide}`,
    templateId: 'soc3_cc_eco_ban_pray',
    caseBadge: '信仰矛盾案',
    caseTitle: `${guide} 整理的「${temple}環保祭拜公告」有 2 張互相打架！`,
    rawClues: [
      {
        id: 'c-eco',
        speaker: '廟方正式公告',
        badgeText: '公告',
        text: `${temple}推動「減香、雙手合十」與「以米代金」，歡迎信眾用誠心祈福並愛護環境。`,
      },
      {
        id: 'c-ban',
        speaker: '傳聞便條紙',
        badgeText: '便條',
        text: '便條寫著：「因為推行減香與以米代金，廟方完全禁止民眾誠心祈福！」',
      },
      {
        id: 'c-rice',
        speaker: '公益說明卡',
        badgeText: '公益',
        text: '「以米代金」的平安米祭拜後可帶回家吃，也能捐贈幫助弱勢家庭。',
      },
      {
        id: 'c-air',
        speaker: '環保小提醒',
        badgeText: '環境',
        text: '減少焚燒大量線香與紙錢，有助於降低廟口煙霧與空氣汙染。',
      },
    ],
    conflictPair: ['c-eco', 'c-ban'],
    rawReasons: [
      {
        id: 'r-ok',
        text: '減香與以米代金是改用更環保的方式表達敬意，絕不是「禁止誠心祈福」；心誠最重要！',
        isCorrect: true,
      },
      {
        id: 'r-w1',
        text: '平安米不能吃，一定要丟進金爐裡面燒掉才行。',
        isCorrect: false,
      },
      {
        id: 'r-w2',
        text: '減少焚燒紙錢會讓廟口煙霧變得更濃。',
        isCorrect: false,
      },
    ],
    resolutionSummary: '推行減香與以米代金是讓傳統信仰與環境保護並存，依然歡迎民眾雙手合十誠心祈福！',
    witnessVerified: true,
    rng,
  });
}

function buildSoc3CcFishermanExam(rng: ThinkingRngFn): ContradictionCourtQuestion {
  const harbor = thinkingPickOne(['白沙漁港', '南寮渡口', '海安漁村'] as const, rng);
  const guide = thinkingPickOne(GUIDE_NAMES, rng);

  interface World {
    prayerPurpose: 'safe_voyage' | 'pass_exam';
    livesBySea: boolean;
    respectDiverse: boolean;
  }
  const predicates: WitnessCluePredicate<World>[] = [
    { id: 'c-fisher', satisfies: (w) => w.livesBySea && w.prayerPurpose === 'safe_voyage' },
    { id: 'c-exam', satisfies: (w) => w.prayerPurpose === 'pass_exam' },
    { id: 'c-sea', satisfies: (w) => w.livesBySea },
    { id: 'c-div', satisfies: (w) => w.respectDiverse },
  ];
  const sampleWorlds: World[] = [
    { prayerPurpose: 'safe_voyage', livesBySea: true, respectDiverse: true },
    { prayerPurpose: 'pass_exam', livesBySea: true, respectDiverse: true },
  ];
  const witness = verifyUniqueContradictionWitness(
    predicates,
    ['c-fisher', 'c-exam'],
    { prayerPurpose: 'safe_voyage', livesBySea: true, respectDiverse: true },
    { prayerPurpose: 'pass_exam', livesBySea: true, respectDiverse: true },
    sampleWorlds
  );
  if (!witness.valid) {
    throw new Error(`soc3_cc_fisherman_exam witness failed: ${witness.errors.join('; ')}`);
  }

  return buildShuffledContradictionQuestion({
    id: `soc3-cc-fisher-${harbor}`,
    signature: `soc3_cc_fisherman_exam:${harbor}:${guide}`,
    templateId: 'soc3_cc_fisherman_exam',
    caseBadge: '情境矛盾案',
    caseTitle: `${guide} 寫的「${harbor}生活信仰筆記」有 2 張互相打架！`,
    rawClues: [
      {
        id: 'c-fisher',
        speaker: '漁村訪談紀錄',
        badgeText: '生活',
        text: `早期${harbor}漁民每次出海捕魚最擔心海上大風浪，因此出海前專程到媽祖廟祈求「航行平安、豐收返航」。`,
      },
      {
        id: 'c-exam',
        speaker: `${guide} 的結論卡`,
        badgeText: '結論',
        text: '結論寫著：「漁民因為怕海上風浪，所以出海前去拜拜唯一的心願是祈求『考試金榜題名』。」',
      },
      {
        id: 'c-sea',
        speaker: '地理環境卡',
        badgeText: '環境',
        text: `${harbor}緊鄰大海，多數居民早期以捕魚和養殖為主要生計。`,
      },
      {
        id: 'c-div',
        speaker: '多元信仰備註',
        badgeText: '備註',
        text: '不同地區的居民會依生活環境與需要，形成各自特色的精神寄託。',
      },
    ],
    conflictPair: ['c-fisher', 'c-exam'],
    rawReasons: [
      {
        id: 'r-ok',
        text: '漁民出海怕風浪是祈求「出海平安與漁獲豐收」；祈求「金榜題名」通常是考生拜文昌帝君的情境，兩者錯置了！',
        isCorrect: true,
      },
      {
        id: 'r-w1',
        text: '住在海邊的居民早期一定全部在高山種茶，不會捕魚。',
        isCorrect: false,
      },
      {
        id: 'r-w2',
        text: '傳統信仰和當地居民的生活環境完全沒有關係。',
        isCorrect: false,
      },
    ],
    resolutionSummary: '信仰常反映居民生活需求：漁民出海祈求風調雨順與平安，考生才祈求金榜題名！',
    witnessVerified: true,
    rng,
  });
}

/** 產出社會 U3【矛盾法庭】題目（4 組模板 × 雙見證唯一衝突證明） */
export function generateSoc3ContradictionCourt(
  rng: ThinkingRngFn = Math.random,
  prevSignatures?: ReadonlySet<string>,
  forceTemplateId?: Soc3CcTemplateId
): ContradictionCourtQuestion {
  return thinkingPickDistinct(
    () => {
      const tid = forceTemplateId ?? thinkingPickOne(SOC3_CC_IDS, rng);
      const q =
        tid === 'soc3_cc_arcade_rain'
          ? buildSoc3CcArcadeRain(rng)
          : tid === 'soc3_cc_demolish_preserve'
            ? buildSoc3CcDemolishPreserve(rng)
            : tid === 'soc3_cc_eco_ban_pray'
              ? buildSoc3CcEcoBanPray(rng)
              : buildSoc3CcFishermanExam(rng);
      const check = validateContradictionCourtQuestion(q);
      if (!check.valid) {
        throw new Error(`Soc3 contradiction court invalid: ${check.errors.join('; ')}`);
      }
      return q;
    },
    (q) => q.signature,
    prevSignatures,
    24
  );
}
