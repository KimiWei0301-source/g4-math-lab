import {
  buildShuffledCausalDominoQuestion,
  buildShuffledContradictionQuestion,
  thinkingPickOne,
  validateCausalDominoQuestion,
  validateContradictionCourtQuestion,
  verifyUniqueContradictionWitness,
  type CausalDominoQuestion,
  type ContradictionCourtQuestion,
  type ThinkingRngFn,
  type WitnessCluePredicate,
} from '../../../components/thinking/thinkingGamesEngine';
import { drawFreshItems, generateFreshProcedural } from '../../../utils/antiRepeatDeck';

/* ============================================================================
 * 康軒四上社會第 3 單元《家鄉的傳統信仰與老街》高階思維題庫（全中文零 TTS、零斜線、零紅叉）
 * - 6 組 4 步因果骨牌鏈（老街興起、沒落活化、環保信仰、騎樓避雨、廟口聚落、多元尊重）
 * - 6 組雙見證唯一衝突矛盾法庭模板
 * ========================================================================== */

export type Soc3DominoTemplateId =
  | 'soc3_cd_street_rise'
  | 'soc3_cd_decline_revive'
  | 'soc3_cd_eco_faith'
  | 'soc3_cd_arcade_design'
  | 'soc3_cd_temple_hub'
  | 'soc3_cd_multi_respect';

export type Soc3CcTemplateId =
  | 'soc3_cc_arcade_rain'
  | 'soc3_cc_demolish_preserve'
  | 'soc3_cc_eco_ban_pray'
  | 'soc3_cc_fisherman_exam'
  | 'soc3_cc_front_home_back_shop'
  | 'soc3_cc_port_mountain_origin';

const SOC3_DOMINO_IDS: readonly Soc3DominoTemplateId[] = [
  'soc3_cd_street_rise',
  'soc3_cd_decline_revive',
  'soc3_cd_eco_faith',
  'soc3_cd_arcade_design',
  'soc3_cd_temple_hub',
  'soc3_cd_multi_respect',
];

const SOC3_CC_IDS: readonly Soc3CcTemplateId[] = [
  'soc3_cc_arcade_rain',
  'soc3_cc_demolish_preserve',
  'soc3_cc_eco_ban_pray',
  'soc3_cc_fisherman_exam',
  'soc3_cc_front_home_back_shop',
  'soc3_cc_port_mountain_origin',
];

const STREET_NAMES = ['青溪老街', '古渡老街', '紅磚老街', '榕樹廟口街'] as const;
const GUIDE_NAMES = ['小文', '阿明', '小筑', '小恩', '小宇'] as const;
const TEMPLE_NAMES = ['安瀾宮', '福安宮', '保安廟', '順風宮'] as const;

/** 產出社會 U3【因果骨牌排序】題目（6 組 4 步鏈，接上防膩牌庫與防原序洗牌驗證） */
export function generateSoc3CausalDomino(
  rng: ThinkingRngFn = Math.random,
  prevSignatures?: ReadonlySet<string>,
  forceTemplateId?: Soc3DominoTemplateId
): CausalDominoQuestion {
  const [picked] = generateFreshProcedural<CausalDominoQuestion>({
    deckKey: 'social-4a-unit03:stage5:causal-domino',
    count: 1,
    rng,
    prevSignatures,
    maxAttemptsPerItem: 18,
    generator: () => {
      const tid =
        forceTemplateId ??
        drawFreshItems({
          deckKey: 'social-4a-unit03:stage5:cd-template',
          pool: SOC3_DOMINO_IDS,
          count: 1,
          getId: (id) => id,
          rng,
        })[0];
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
      } else if (tid === 'soc3_cd_eco_faith') {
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
      } else if (tid === 'soc3_cd_arcade_design') {
        const street = thinkingPickOne(STREET_NAMES, rng);
        q = buildShuffledCausalDominoQuestion({
          id: `soc3-cd-arcade-${street}`,
          signature: `soc3_cd_arcade_design:${street}`,
          templateId: 'soc3_cd_arcade_design',
          chainBadge: '建築智慧鏈',
          chainTitle: `排出「${street}蓋出連通騎樓」的 4 步因果順序！`,
          orderedSteps: [
            { id: 'a1', tag: '氣候', text: '台灣夏季日照強烈又常下雷陣雨，出門易曬傷淋濕。' },
            { id: 'a2', tag: '發想', text: `${street}店家為方便客人雨天採買，在前方留出走廊。` },
            { id: 'a3', tag: '興建', text: '各家前廊串聯加蓋遮頂，形成整排相連的騎樓。' },
            { id: 'a4', tag: '便利', text: '行人逛街能一路遮陽避雨，商店生意更熱絡。' },
          ],
          slotHints: [
            '第 1 步要先看台灣的「自然氣候特色」，為什麼逛街會不方便？',
            '面對炎熱多雨的天氣，店家為了方便客人上門有了什麼想法？',
            '把各家前廊相連並加屋頂後，建出了什麼經典建築構造？',
            '最後一步才是連通騎樓為行人和商店帶來的好處喔！',
          ],
          summaryText: '台灣炎熱多雨 ➔ 店家留出遮蔽走廊 ➔ 串聯成騎樓 ➔ 行人遮陽避雨安心逛街！',
          rng,
        });
      } else if (tid === 'soc3_cd_temple_hub') {
        const temple = thinkingPickOne(TEMPLE_NAMES, rng);
        q = buildShuffledCausalDominoQuestion({
          id: `soc3-cd-hub-${temple}`,
          signature: `soc3_cd_temple_hub:${temple}`,
          templateId: 'soc3_cd_temple_hub',
          chainBadge: '廟口聚落鏈',
          chainTitle: `排出「${temple}成為早年社區中心」的 4 步因果順序！`,
          orderedSteps: [
            { id: 'h1', tag: '建廟', text: `先民在聚落中心興建${temple}，祈求平安與心靈寄託。` },
            { id: 'h2', tag: '聚集', text: '每逢初一十五與節慶，鄉親都會前來參拜停留。' },
            { id: 'h3', tag: '活動', text: '廣場衍生市集買賣、討論水圳公事與夜晚看戲。' },
            { id: 'h4', tag: '核心', text: `${temple}廟口自然成為凝聚感情與交流的社區中心。` },
          ],
          slotHints: [
            '第 1 步先民最早為什麼要在聚落中蓋起這座廟宇？',
            '廟宇蓋好後，平常與節慶時會吸引誰前來廣場？',
            '人潮聚集在廟前廣場後，跟著出現了哪些市集、議事或看戲活動？',
            '最後一步才是廟口扮演社區核心角色的總結喔！',
          ],
          summaryText: '建廟祈福 ➔ 鄉親聚集廣場 ➔ 衍生市集議事與戲台 ➔ 成為早年社區生活核心！',
          rng,
        });
      } else {
        const group = thinkingPickOne(['校園園遊會', '社區同樂會', '家鄉交流日'] as const, rng);
        q = buildShuffledCausalDominoQuestion({
          id: `soc3-cd-multi-${group}`,
          signature: `soc3_cd_multi_respect:${group}`,
          templateId: 'soc3_cd_multi_respect',
          chainBadge: '多元共融鏈',
          chainTitle: `排出「${group}實踐多元信仰尊重」的 4 步因果順序！`,
          orderedSteps: [
            { id: 'm1', tag: '了解', text: `籌辦${group}前，先認識各宗教的飲食與禮儀習慣。` },
            { id: 'm2', tag: '準備', text: '貼心準備清楚標示的素食與清真友善餐點。' },
            { id: 'm3', tag: '交流', text: '活動中彼此友善分享文化，不嘲笑也不強迫信仰。' },
            { id: 'm4', tag: '共融', text: '每個人都感到被接納，家鄉成為溫暖多元社會。' },
          ],
          slotHints: [
            '籌辦多元活動時，第 1 步要先做哪一件事才不會疏忽別人的需要？',
            '了解大家的習慣後，接下來在餐點與說明上要怎麼準備？',
            '活動進行當中，大家互動交流時應抱持什麼態度？',
            '最後一步才是彼此尊重帶來的「溫暖共融結果」喔！',
          ],
          summaryText: '主動了解差異 ➔ 貼心準備友善安排 ➔ 平等交流不嘲笑 ➔ 打造和諧多元社會！',
          rng,
        });
      }

      const check = validateCausalDominoQuestion(q);
      if (!check.valid) {
        throw new Error(`Soc3 causal domino invalid: ${check.errors.join('; ')}`);
      }
      return q;
    },
    getSignature: (q) => q.signature,
  });

  return picked;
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

function buildSoc3CcFrontHomeBackShop(rng: ThinkingRngFn): ContradictionCourtQuestion {
  const street = thinkingPickOne(STREET_NAMES, rng);
  const guide = thinkingPickOne(GUIDE_NAMES, rng);

  interface World {
    frontIsShop: boolean;
    claimFrontIsBedroom: boolean;
    narrowLongLayout: boolean;
  }
  const predicates: WitnessCluePredicate<World>[] = [
    { id: 'c-layout', satisfies: (w) => w.frontIsShop && !w.claimFrontIsBedroom },
    { id: 'c-flip', satisfies: (w) => w.claimFrontIsBedroom },
    { id: 'c-shape', satisfies: (w) => w.narrowLongLayout },
    { id: 'c-arcade', satisfies: () => true },
  ];
  const sampleWorlds: World[] = [
    { frontIsShop: true, claimFrontIsBedroom: false, narrowLongLayout: true },
    { frontIsShop: false, claimFrontIsBedroom: true, narrowLongLayout: true },
  ];
  const witness = verifyUniqueContradictionWitness(
    predicates,
    ['c-layout', 'c-flip'],
    { frontIsShop: true, claimFrontIsBedroom: false, narrowLongLayout: true },
    { frontIsShop: false, claimFrontIsBedroom: true, narrowLongLayout: true },
    sampleWorlds
  );
  if (!witness.valid) {
    throw new Error(`soc3_cc_front_home_back_shop witness failed: ${witness.errors.join('; ')}`);
  }

  return buildShuffledContradictionQuestion({
    id: `soc3-cc-layout-${street}`,
    signature: `soc3_cc_front_home_back_shop:${street}:${guide}`,
    templateId: 'soc3_cc_front_home_back_shop',
    caseBadge: '格局矛盾案',
    caseTitle: `${guide} 繪製的「${street}街屋平面圖」有 2 張互相打架！`,
    rawClues: [
      {
        id: 'c-layout',
        speaker: '老屋測繪圖',
        badgeText: '測繪',
        text: `${street}傳統街屋採「前店後住」，靠近馬路的前半部擺設貨架做生意，遠離喧囂的後半部才當家人臥室。`,
      },
      {
        id: 'c-flip',
        speaker: `${guide} 的導覽卡`,
        badgeText: '導覽',
        text: '導覽卡寫著：「臨馬路的前半部用來睡覺休息，客人要穿過臥室走到最裡面才能買東西。」',
      },
      {
        id: 'c-shape',
        speaker: '地籍資料卡',
        badgeText: '地籍',
        text: '老街地段寸土寸金，因此街屋多呈面寬較窄、進深狹長的長條格局。',
      },
      {
        id: 'c-arcade',
        speaker: '騎樓備註卡',
        badgeText: '騎樓',
        text: '街屋一樓臨街外緣設有連通騎樓，方便顧客遮陽避雨。',
      },
    ],
    conflictPair: ['c-layout', 'c-flip'],
    rawReasons: [
      {
        id: 'r-ok',
        text: '傳統街屋是「前店後住」！前面臨馬路方便招攬客人做生意，後面遠離街道才安靜適合全家人居住！',
        isCorrect: true,
      },
      {
        id: 'r-w1',
        text: '老街街屋全部都是圓形帳篷，根本不分前面和後面。',
        isCorrect: false,
      },
      {
        id: 'r-w2',
        text: '騎樓原本是蓋在房子最裡面的臥室裡面。',
        isCorrect: false,
      },
    ],
    resolutionSummary: '老街街屋「前店後住」讓前面臨街做生意、後面鬧中取靜住家人，空間規劃超有智慧！',
    witnessVerified: true,
    rng,
  });
}

function buildSoc3CcPortMountainOrigin(rng: ThinkingRngFn): ContradictionCourtQuestion {
  const street = thinkingPickOne(STREET_NAMES, rng);
  const guide = thinkingPickOne(GUIDE_NAMES, rng);

  interface World {
    originByWaterway: boolean;
    claimIsolatedPeak: boolean;
    hadMerchants: boolean;
  }
  const predicates: WitnessCluePredicate<World>[] = [
    { id: 'c-port', satisfies: (w) => w.originByWaterway && !w.claimIsolatedPeak },
    { id: 'c-peak', satisfies: (w) => w.claimIsolatedPeak },
    { id: 'c-shop', satisfies: (w) => w.hadMerchants },
    { id: 'c-map', satisfies: () => true },
  ];
  const sampleWorlds: World[] = [
    { originByWaterway: true, claimIsolatedPeak: false, hadMerchants: true },
    { originByWaterway: false, claimIsolatedPeak: true, hadMerchants: true },
  ];
  const witness = verifyUniqueContradictionWitness(
    predicates,
    ['c-port', 'c-peak'],
    { originByWaterway: true, claimIsolatedPeak: false, hadMerchants: true },
    { originByWaterway: false, claimIsolatedPeak: true, hadMerchants: true },
    sampleWorlds
  );
  if (!witness.valid) {
    throw new Error(`soc3_cc_port_mountain_origin witness failed: ${witness.errors.join('; ')}`);
  }

  return buildShuffledContradictionQuestion({
    id: `soc3-cc-origin-${street}`,
    signature: `soc3_cc_port_mountain_origin:${street}:${guide}`,
    templateId: 'soc3_cc_port_mountain_origin',
    caseBadge: '選址矛盾案',
    caseTitle: `${guide} 整理的「${street}起源檔案」有 2 張互相打架！`,
    rawClues: [
      {
        id: 'c-port',
        speaker: '百年古地圖',
        badgeText: '古圖',
        text: `${street}早年緊鄰河港渡口，靠商船往來裝卸貨物與集結人潮而興起。`,
      },
      {
        id: 'c-peak',
        speaker: `${guide} 的手抄卡`,
        badgeText: '手抄',
        text: `手抄卡寫著：「${street}刻意蓋在沒有道路、沒有河運、完全沒人經過的偏遠山頂上。」`,
      },
      {
        id: 'c-shop',
        speaker: '商號名冊',
        badgeText: '名冊',
        text: '繁盛時期街上聚集了米行、茶行、布莊與南北雜貨鋪。',
      },
      {
        id: 'c-map',
        speaker: '地方誌附註',
        badgeText: '附註',
        text: '早年家鄉老街多半興起於渡口、廟口或重要陸路交會處。',
      },
    ],
    conflictPair: ['c-port', 'c-peak'],
    rawReasons: [
      {
        id: 'r-ok',
        text: '老街需要交通便利與交易人潮才能興起，緊鄰河港渡口與「無路偏遠山頂」完全互相矛盾！',
        isCorrect: true,
      },
      {
        id: 'r-w1',
        text: '商船可以直接開到沒有水的偏遠高山頂上停靠。',
        isCorrect: false,
      },
      {
        id: 'r-w2',
        text: '開商店最怕客人上門，所以早年老街都故意選沒人的地方。',
        isCorrect: false,
      },
    ],
    resolutionSummary: '早年老街多興起於河港渡口、廟口或交通要道等方便貨物與人潮匯集的地方！',
    witnessVerified: true,
    rng,
  });
}

/** 產出社會 U3【矛盾法庭】題目（6 組模板 × 雙見證唯一衝突證明 × 防膩牌庫） */
export function generateSoc3ContradictionCourt(
  rng: ThinkingRngFn = Math.random,
  prevSignatures?: ReadonlySet<string>,
  forceTemplateId?: Soc3CcTemplateId
): ContradictionCourtQuestion {
  const [picked] = generateFreshProcedural<ContradictionCourtQuestion>({
    deckKey: 'social-4a-unit03:stage5:contradiction-court',
    count: 1,
    rng,
    prevSignatures,
    maxAttemptsPerItem: 24,
    generator: () => {
      const tid =
        forceTemplateId ??
        drawFreshItems({
          deckKey: 'social-4a-unit03:stage5:cc-template',
          pool: SOC3_CC_IDS,
          count: 1,
          getId: (id) => id,
          rng,
        })[0];
      const q =
        tid === 'soc3_cc_arcade_rain'
          ? buildSoc3CcArcadeRain(rng)
          : tid === 'soc3_cc_demolish_preserve'
            ? buildSoc3CcDemolishPreserve(rng)
            : tid === 'soc3_cc_eco_ban_pray'
              ? buildSoc3CcEcoBanPray(rng)
              : tid === 'soc3_cc_fisherman_exam'
                ? buildSoc3CcFishermanExam(rng)
                : tid === 'soc3_cc_front_home_back_shop'
                  ? buildSoc3CcFrontHomeBackShop(rng)
                  : buildSoc3CcPortMountainOrigin(rng);
      const check = validateContradictionCourtQuestion(q);
      if (!check.valid) {
        throw new Error(`Soc3 contradiction court invalid: ${check.errors.join('; ')}`);
      }
      return q;
    },
    getSignature: (q) => q.signature,
  });
  return picked;
}
