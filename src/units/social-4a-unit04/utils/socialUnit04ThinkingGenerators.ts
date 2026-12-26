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
 * 康軒四上社會第 4 單元《家鄉的作息、節慶與節日》高階思維題庫
 * 嚴格遵守 design_principles.md：全中文零 TTS、全中文日期零斜線數字、零紅叉
 * - 6 組 4 步因果骨牌鏈
 * - 6 組雙見證唯一衝突矛盾法庭模板
 * ========================================================================== */

export type Soc4DominoTemplateId =
  | 'soc4_cd_daily_shift'
  | 'soc4_cd_flying_fish'
  | 'soc4_cd_festival_respect'
  | 'soc4_cd_dragonboat_hygiene'
  | 'soc4_cd_qingming_eco'
  | 'soc4_cd_indigenous_name_day';

export type Soc4CcTemplateId =
  | 'soc4_cc_midautumn_date'
  | 'soc4_cc_flying_fish_mountain'
  | 'soc4_cc_modern_24h_stop'
  | 'soc4_cc_respect_intrude'
  | 'soc4_cc_national_day_lunar'
  | 'soc4_cc_songkran_fight';

const SOC4_DOMINO_IDS: readonly Soc4DominoTemplateId[] = [
  'soc4_cd_daily_shift',
  'soc4_cd_flying_fish',
  'soc4_cd_festival_respect',
  'soc4_cd_dragonboat_hygiene',
  'soc4_cd_qingming_eco',
  'soc4_cd_indigenous_name_day',
];

const SOC4_CC_IDS: readonly Soc4CcTemplateId[] = [
  'soc4_cc_midautumn_date',
  'soc4_cc_flying_fish_mountain',
  'soc4_cc_modern_24h_stop',
  'soc4_cc_respect_intrude',
  'soc4_cc_national_day_lunar',
  'soc4_cc_songkran_fight',
];

const EDITOR_NAMES = ['小涵', '小柏', '小儀', '小齊', '小棠', '小恩'] as const;
const EXHIBIT_NAMES = ['歲時特展', '文化月曆牆', '家鄉故事展', '節慶探索館', '生活記憶館'] as const;

/** 產出社會 U4【因果骨牌排序】題目（6 組 4 步鏈，防原序洗牌驗證 + 防膩牌庫） */
export function generateSoc4CausalDomino(
  rng: ThinkingRngFn = Math.random,
  prevSignatures?: ReadonlySet<string>,
  forceTemplateId?: Soc4DominoTemplateId
): CausalDominoQuestion {
  const [picked] = generateFreshProcedural<CausalDominoQuestion>({
    deckKey: 'soc4_s5_causal_domino',
    count: 1,
    rng,
    prevSignatures,
    maxAttemptsPerItem: 24,
    maxHistorySize: 12,
    generator: () => {
      const tid =
        forceTemplateId ??
        drawFreshItems({
          deckKey: 'soc4_s5_causal_domino_tpl',
          pool: SOC4_DOMINO_IDS,
          count: 1,
          getId: (id) => id,
          rng,
        })[0];
      let q: CausalDominoQuestion;

      if (tid === 'soc4_cd_daily_shift') {
        const exhibit = thinkingPickOne(EXHIBIT_NAMES, rng);
        q = buildShuffledCausalDominoQuestion({
          id: `soc4-cd-daily-${exhibit}`,
          signature: `soc4_cd_daily_shift:${exhibit}`,
          templateId: 'soc4_cd_daily_shift',
          chainBadge: '作息演變鏈',
          chainTitle: `排出「${exhibit}：古今生活作息轉變」的 4 步因果順序！`,
          orderedSteps: [
            { id: 'd1', tag: '早期環境', text: '早期農業社會缺乏電燈照明，農事耕作主要依賴陽光。' },
            { id: 'd2', tag: '早期作息', text: '先民養成「日出而作、日入而息」的生活節奏。' },
            { id: 'd3', tag: '科技轉變', text: '現代電力照明普及，且出現工商業與輪班服務業。' },
            { id: 'd4', tag: '現代生活', text: '夜晚也能有急診醫院、超商與多元的夜間活動。' },
          ],
          slotHints: [
            '第 1 步先從「早期農業社會的環境條件」開始看喔！',
            '因為早期沒電燈又靠陽光耕作，先民養成了什麼作息？',
            '後來是什麼科技與產業變化，打破了天黑就休息的限制？',
            '最後一步才是我們現在看到的現代多元夜間生活喔！',
          ],
          summaryText: '早期靠陽光耕作而日出而作；現代因電力普及與輪班服務，夜晚生活更便利多元！',
          rng,
        });
      } else if (tid === 'soc4_cd_flying_fish') {
        const seasonTag = thinkingPickOne(['春夏時節', '每年春夏'] as const, rng);
        q = buildShuffledCausalDominoQuestion({
          id: `soc4-cd-fish-${seasonTag}`,
          signature: `soc4_cd_flying_fish:${seasonTag}`,
          templateId: 'soc4_cd_flying_fish',
          chainBadge: '海洋生態鏈',
          chainTitle: '排出「蘭嶼達悟族飛魚季生態循環」的 4 步因果順序！',
          orderedSteps: [
            { id: 'y1', tag: '洄游', text: `${seasonTag}黑潮暖流帶來大量飛魚，洄游到蘭嶼周邊海域。` },
            { id: 'y2', tag: '招魚祭', text: '達悟族舉行莊嚴的招魚祭，並依傳統規定方式捕撈飛魚。' },
            { id: 'y3', tag: '保存', text: '族人分工處理並將飛魚曝曬成魚乾，保存為重要食物。' },
            { id: 'y4', tag: '永續', text: '飛魚季結束後停止捕撈飛魚，讓海洋魚群休養生息。' },
          ],
          slotHints: [
            '第 1 步要先有大自然海流把飛魚帶到蘭嶼附近喔！',
            '飛魚來到海域後，達悟族人展開捕撈前會先舉行什麼祭儀？',
            '捕到飛魚之後，為了之後也能食用，族人會怎麼分工處理？',
            '最後一步是在季節結束後，如何守護海洋永續循環喔！',
          ],
          summaryText: '順應黑潮飛魚洄游 ➔ 祭儀與合規捕撈 ➔ 曝曬保存 ➔ 季末停捕，展現海洋永續智慧！',
          rng,
        });
      } else if (tid === 'soc4_cd_festival_respect') {
        const visitor = thinkingPickOne(['小學生參訪團', '全家人旅遊', '文化小記者'] as const, rng);
        q = buildShuffledCausalDominoQuestion({
          id: `soc4-cd-respect-${visitor}`,
          signature: `soc4_cd_festival_respect:${visitor}`,
          templateId: 'soc4_cd_festival_respect',
          chainBadge: '祭典禮儀鏈',
          chainTitle: `排出「${visitor}尊重傳統祭典」的 4 步因果順序！`,
          orderedSteps: [
            { id: 'p1', tag: '行前', text: '出發參觀原住民族歲時祭典前，先查詢相關禮儀與禁忌。' },
            { id: 'p2', tag: '抵達', text: '抵達現場後，仔細聆聽並遵守主辦單位與長輩的指引。' },
            { id: 'p3', tag: '互動', text: '拍照前先徵求同意，不任意闖進祭場或觸碰祭品。' },
            { id: 'p4', tag: '傳承', text: '以友善尊重態度交流學習，讓珍貴傳統文化得以延續。' },
          ],
          slotHints: [
            '第 1 步應該在「還沒出發前」就先做好哪項功課？',
            '做好行前準備、剛抵達祭典現場時，要先配合誰的指引？',
            '在現場觀禮與想拍照留念時，要守住哪個具體禮儀？',
            '最後一步才是彼此尊重帶來的文化延續成果喔！',
          ],
          summaryText: '行前查禮儀 ➔ 到場聽指引 ➔ 拍照先詢問不闖祭場 ➔ 共同守護珍貴多元文化！',
          rng,
        });
      } else if (tid === 'soc4_cd_dragonboat_hygiene') {
        const town = thinkingPickOne(['家鄉聚落', '老街社區', '河岸村莊'] as const, rng);
        q = buildShuffledCausalDominoQuestion({
          id: `soc4-cd-dragonboat-${town}`,
          signature: `soc4_cd_dragonboat_hygiene:${town}`,
          templateId: 'soc4_cd_dragonboat_hygiene',
          chainBadge: '節氣保健鏈',
          chainTitle: `排出「${town}端午節順應初夏氣候」的 4 步因果順序！`,
          orderedSteps: [
            { id: 'db1', tag: '氣候', text: '農曆五月進入悶熱多雨的初夏，蚊蟲蛇蟻開始頻繁出沒。' },
            { id: 'db2', tag: '習俗', text: '先民在門口懸掛艾草與菖蒲，並為孩子配戴芳香香包。' },
            { id: 'db3', tag: '行動', text: '同時整理居家環境與划龍舟鍛鍊體能，增強身體抵抗力。' },
            { id: 'db4', tag: '智慧', text: '把防蚊保健與強身觀念融入節慶，成為代代相傳的生活智慧。' },
          ],
          slotHints: [
            '第 1 步先看初夏大自然發生了什麼氣候與蚊蟲變化！',
            '面對濕熱多蚊蟲，先民在門口與身上採取了哪種傳統習俗？',
            '除了艾草香包，人們還搭配哪項清潔與鍛鍊行動？',
            '最後一步才是這套做法如何變成流傳至今的節慶生活智慧！',
          ],
          summaryText: '初夏濕熱多蚊蟲 ➔ 掛艾草戴香包 ➔ 整理環境並鍛鍊體能 ➔ 形成端午防蚊保健智慧！',
          rng,
        });
      } else if (tid === 'soc4_cd_qingming_eco') {
        const family = thinkingPickOne(['小晴一家人', '社區鄰居', '掃墓家族'] as const, rng);
        q = buildShuffledCausalDominoQuestion({
          id: `soc4-cd-qingming-${family}`,
          signature: `soc4_cd_qingming_eco:${family}`,
          templateId: 'soc4_cd_qingming_eco',
          chainBadge: '環保追思鏈',
          chainTitle: `排出「${family}清明節轉向環保追思」的 4 步因果順序！`,
          orderedSteps: [
            { id: 'qm1', tag: '問題', text: '早年掃墓常焚燒成堆紙錢，容易產生刺鼻濃煙與飄散火星。' },
            { id: 'qm2', tag: '風險', text: '乾燥春季若未注意餘燼，可能造成空氣汙染或引發山林火警。' },
            { id: 'qm3', tag: '轉變', text: '現代改採鮮花素果追思、紙錢集中代燒或以功代金做公益。' },
            { id: 'qm4', tag: '永續', text: '既保有慎終追遠的誠心敬意，又共同守護清新空氣與山林安全。' },
          ],
          slotHints: [
            '第 1 步先找出傳統大量燒紙錢在現場會出現什麼現象！',
            '濃煙與火星如果飄到乾燥雜草上，會帶來什麼環境與安全風險？',
            '為了減少風險，現代家庭改用了哪些更環保的新做法？',
            '最後一步才是兼顧敬意與守護山林的永續成果喔！',
          ],
          summaryText: '傳統燒紙錢生煙起火風險 ➔ 改用鮮花與以功代金 ➔ 兼顧慎終追遠與山林安全！',
          rng,
        });
      } else {
        const exhibit = thinkingPickOne(EXHIBIT_NAMES, rng);
        q = buildShuffledCausalDominoQuestion({
          id: `soc4-cd-indday-${exhibit}`,
          signature: `soc4_cd_indigenous_name_day:${exhibit}`,
          templateId: 'soc4_cd_indigenous_name_day',
          chainBadge: '正名歷史鏈',
          chainTitle: `排出「${exhibit}：八月一日原住民族日由來」的 4 步因果順序！`,
          orderedSteps: [
            { id: 'in1', tag: '過去', text: '過去社會曾使用不夠尊重的舊稱呼，忽略原住民族原有主體性。' },
            { id: 'in2', tag: '推動', text: '原住民族與關心多元文化的夥伴共同努力推動正名運動。' },
            { id: 'in3', tag: '正名', text: '政府正式正名為原住民，並將每年國曆八月一日訂為原住民族日。' },
            { id: 'in4', tag: '共融', text: '提醒全民認識並尊重各族語言與文化，打造平等友善的多元社會。' },
          ],
          slotHints: [
            '第 1 步先回顧過去在稱呼上發生了什麼不夠尊重的狀況！',
            '發現稱呼不尊重之後，大家發起了什麼社會行動來爭取改變？',
            '這場努力促成了政府做出什麼正式決定與節日設立？',
            '最後一步是這個紀念日希望帶給台灣社會什麼長遠價值！',
          ],
          summaryText: '反省舊稱呼 ➔ 推動正名運動 ➔ 設立八月一日原住民族日 ➔ 促進多元平等共融！',
          rng,
        });
      }

      const check = validateCausalDominoQuestion(q);
      if (!check.valid) {
        throw new Error(`Soc4 causal domino invalid: ${check.errors.join('; ')}`);
      }
      return q;
    },
    getSignature: (q) => q.signature,
  });
  return picked;
}

function buildSoc4CcMidautumnDate(rng: ThinkingRngFn): ContradictionCourtQuestion {
  const editor = thinkingPickOne(EDITOR_NAMES, rng);
  const exhibit = thinkingPickOne(EXHIBIT_NAMES, rng);

  interface World {
    midAutumnCalendar: 'lunar_8_15_shifts_solar' | 'fixed_solar_9_15';
    newYearFixedSolar: boolean;
    mooncakeTradition: boolean;
  }
  const predicates: WitnessCluePredicate<World>[] = [
    { id: 'c-lunar', satisfies: (w) => w.midAutumnCalendar === 'lunar_8_15_shifts_solar' },
    { id: 'c-fixed', satisfies: (w) => w.midAutumnCalendar === 'fixed_solar_9_15' },
    { id: 'c-nyd', satisfies: (w) => w.newYearFixedSolar },
    { id: 'c-custom', satisfies: (w) => w.mooncakeTradition },
  ];
  const sampleWorlds: World[] = [
    {
      midAutumnCalendar: 'lunar_8_15_shifts_solar',
      newYearFixedSolar: true,
      mooncakeTradition: true,
    },
    {
      midAutumnCalendar: 'fixed_solar_9_15',
      newYearFixedSolar: true,
      mooncakeTradition: true,
    },
  ];
  const witness = verifyUniqueContradictionWitness(
    predicates,
    ['c-lunar', 'c-fixed'],
    {
      midAutumnCalendar: 'lunar_8_15_shifts_solar',
      newYearFixedSolar: true,
      mooncakeTradition: true,
    },
    {
      midAutumnCalendar: 'fixed_solar_9_15',
      newYearFixedSolar: true,
      mooncakeTradition: true,
    },
    sampleWorlds
  );
  if (!witness.valid) {
    throw new Error(`soc4_cc_midautumn_date witness failed: ${witness.errors.join('; ')}`);
  }

  return buildShuffledContradictionQuestion({
    id: `soc4-cc-midautumn-${editor}`,
    signature: `soc4_cc_midautumn_date:${editor}:${exhibit}`,
    templateId: 'soc4_cc_midautumn_date',
    caseBadge: '曆法矛盾案',
    caseTitle: `${editor} 編輯的「${exhibit}節日曆法卡」有 2 張互相打架！`,
    rawClues: [
      {
        id: 'c-lunar',
        speaker: '傳統曆法說明',
        badgeText: '農曆',
        text: '中秋節是依照「農曆八月十五」計算，每年對應到的國曆日期都會前後移動（約在九月或十月）。',
      },
      {
        id: 'c-fixed',
        speaker: `${editor} 的活動看板`,
        badgeText: '看板',
        text: '看板寫著：「中秋節每年的國曆日期都完全固定在九月十五日！」',
      },
      {
        id: 'c-nyd',
        speaker: '國曆節日對照',
        badgeText: '對照',
        text: '元旦依照國曆計算，每年固定在國曆一月一日。',
      },
      {
        id: 'c-custom',
        speaker: '習俗小知識',
        badgeText: '習俗',
        text: '中秋節常見賞月、吃月餅與品嘗柚子等團圓活動。',
      },
    ],
    conflictPair: ['c-lunar', 'c-fixed'],
    rawReasons: [
      {
        id: 'r-ok',
        text: '中秋節看的是「農曆八月十五」，因為農曆和國曆算法不同，每年對應的國曆日期不會固定在九月十五日！',
        isCorrect: true,
      },
      {
        id: 'r-w1',
        text: '元旦也是看農曆，所以每年不在國曆一月一日。',
        isCorrect: false,
      },
      {
        id: 'r-w2',
        text: '農曆八月十五和國曆八月十五永遠是同一天。',
        isCorrect: false,
      },
    ],
    resolutionSummary: '中秋節依農曆八月十五計算，因此每年對應的國曆日期會變動，並非固定國曆九月十五日！',
    witnessVerified: true,
    rng,
  });
}

function buildSoc4CcFlyingFishMountain(rng: ThinkingRngFn): ContradictionCourtQuestion {
  const editor = thinkingPickOne(EDITOR_NAMES, rng);

  interface World {
    flyingFishVenue: 'lanyu_ocean_fishing' | 'high_mountain_hunting';
    bununRefOk: boolean;
    respectNature: boolean;
  }
  const predicates: WitnessCluePredicate<World>[] = [
    { id: 'c-ocean', satisfies: (w) => w.flyingFishVenue === 'lanyu_ocean_fishing' },
    { id: 'c-mtn', satisfies: (w) => w.flyingFishVenue === 'high_mountain_hunting' },
    { id: 'c-bunun', satisfies: (w) => w.bununRefOk },
    { id: 'c-nature', satisfies: (w) => w.respectNature },
  ];
  const sampleWorlds: World[] = [
    { flyingFishVenue: 'lanyu_ocean_fishing', bununRefOk: true, respectNature: true },
    { flyingFishVenue: 'high_mountain_hunting', bununRefOk: true, respectNature: true },
  ];
  const witness = verifyUniqueContradictionWitness(
    predicates,
    ['c-ocean', 'c-mtn'],
    { flyingFishVenue: 'lanyu_ocean_fishing', bununRefOk: true, respectNature: true },
    { flyingFishVenue: 'high_mountain_hunting', bununRefOk: true, respectNature: true },
    sampleWorlds
  );
  if (!witness.valid) {
    throw new Error(`soc4_cc_flying_fish_mountain witness failed: ${witness.errors.join('; ')}`);
  }

  return buildShuffledContradictionQuestion({
    id: `soc4-cc-fish-${editor}`,
    signature: `soc4_cc_flying_fish_mountain:${editor}`,
    templateId: 'soc4_cc_flying_fish_mountain',
    caseBadge: '祭典矛盾案',
    caseTitle: `${editor} 撰寫的「原住民族祭典展板」有 2 張互相打架！`,
    rawClues: [
      {
        id: 'c-ocean',
        speaker: '文化檔案卡',
        badgeText: '海洋',
        text: '飛魚季屬於蘭嶼達悟族的海洋文化祭典，與拼板舟和黑潮飛魚洄游密不可分。',
      },
      {
        id: 'c-mtn',
        speaker: `${editor} 的簡介卡`,
        badgeText: '簡介',
        text: '簡介寫著：「飛魚季是在高山森林裡舉辦的傳統打獵射耳活動。」',
      },
      {
        id: 'c-bunun',
        speaker: '族群對照卡',
        badgeText: '對照',
        text: '居住在山區的布農族則有傳承狩獵技藝的打耳祭（射耳祭）。',
      },
      {
        id: 'c-nature',
        speaker: '策展備註',
        badgeText: '永續',
        text: '各族群歲時祭典都展現出順應自然環境與珍惜資源的智慧。',
      },
    ],
    conflictPair: ['c-ocean', 'c-mtn'],
    rawReasons: [
      {
        id: 'r-ok',
        text: '飛魚季是蘭嶼達悟族的「海洋捕魚文化」，射耳活動則是山區布農族的打耳祭，地點與文化不能混在一起！',
        isCorrect: true,
      },
      {
        id: 'r-w1',
        text: '台灣所有原住民族都住在同一座小島上，祭典完全一樣。',
        isCorrect: false,
      },
      {
        id: 'r-w2',
        text: '達悟族的拼板舟是用來在高山森林滑草的。',
        isCorrect: false,
      },
    ],
    resolutionSummary: '蘭嶼達悟族以海洋飛魚季聞名；山區布農族則以打耳祭（射耳祭）傳承狩獵文化！',
    witnessVerified: true,
    rng,
  });
}

function buildSoc4CcModern24hStop(rng: ThinkingRngFn): ContradictionCourtQuestion {
  const editor = thinkingPickOne(EDITOR_NAMES, rng);
  const worker = thinkingPickOne(['急診醫護人員', '超商大夜班店員', '消防隊員'] as const, rng);

  interface World {
    hasNightServices: boolean;
    hasElectricLight: boolean;
    ancientFarmSolar: boolean;
  }
  const predicates: WitnessCluePredicate<World>[] = [
    { id: 'c-24h', satisfies: (w) => w.hasNightServices },
    { id: 'c-stop', satisfies: (w) => !w.hasNightServices },
    { id: 'c-elec', satisfies: (w) => w.hasElectricLight },
    { id: 'c-old', satisfies: (w) => w.ancientFarmSolar },
  ];
  const sampleWorlds: World[] = [
    { hasNightServices: true, hasElectricLight: true, ancientFarmSolar: true },
    { hasNightServices: false, hasElectricLight: true, ancientFarmSolar: true },
  ];
  const witness = verifyUniqueContradictionWitness(
    predicates,
    ['c-24h', 'c-stop'],
    { hasNightServices: true, hasElectricLight: true, ancientFarmSolar: true },
    { hasNightServices: false, hasElectricLight: true, ancientFarmSolar: true },
    sampleWorlds
  );
  if (!witness.valid) {
    throw new Error(`soc4_cc_modern_24h_stop witness failed: ${witness.errors.join('; ')}`);
  }

  return buildShuffledContradictionQuestion({
    id: `soc4-cc-24h-${worker}`,
    signature: `soc4_cc_modern_24h_stop:${editor}:${worker}`,
    templateId: 'soc4_cc_modern_24h_stop',
    caseBadge: '作息矛盾案',
    caseTitle: `${editor} 整理的「現代生活作息展板」有 2 張互相打架！`,
    rawClues: [
      {
        id: 'c-24h',
        speaker: '現代城市調查',
        badgeText: '現代',
        text: `現代台灣有全天候二十四小時運作的醫院急診與便利商店，夜間仍有${worker}輪班守護大家。`,
      },
      {
        id: 'c-stop',
        speaker: `${editor} 的總結卡`,
        badgeText: '總結',
        text: '總結寫著：「現在全台灣所有人依然日出而作，太陽一下山就全部停工關門！」',
      },
      {
        id: 'c-elec',
        speaker: '照明發展卡',
        badgeText: '科技',
        text: '電燈與路燈的普及，讓人們晚上也能安全工作與學習。',
      },
      {
        id: 'c-old',
        speaker: '阿公回憶錄',
        badgeText: '早期',
        text: '早期農業社會多依陽光作息，天黑後大多待在家裡早早休息。',
      },
    ],
    conflictPair: ['c-24h', 'c-stop'],
    rawReasons: [
      {
        id: 'r-ok',
        text: '既然現代有二十四小時醫院急診、超商與輪班人員，就不可能「全台灣天黑就全部停工」！',
        isCorrect: true,
      },
      {
        id: 'r-w1',
        text: '早期農業社會每條田間小路都裝滿了二十四小時超商。',
        isCorrect: false,
      },
      {
        id: 'r-w2',
        text: '電燈和路燈在晚上沒有辦法提供照明。',
        isCorrect: false,
      },
    ],
    resolutionSummary: '現代社會因電力與服務業發展，作息趨於多元，有許多夜間輪班人員提供全天候服務！',
    witnessVerified: true,
    rng,
  });
}

function buildSoc4CcRespectIntrude(rng: ThinkingRngFn): ContradictionCourtQuestion {
  const editor = thinkingPickOne(EDITOR_NAMES, rng);
  const exhibit = thinkingPickOne(EXHIBIT_NAMES, rng);

  interface World {
    respectsSacredArea: boolean;
    checksGuideBefore: boolean;
    keepsQuiet: boolean;
  }
  const predicates: WitnessCluePredicate<World>[] = [
    { id: 'c-respect', satisfies: (w) => w.respectsSacredArea },
    { id: 'c-intrude', satisfies: (w) => !w.respectsSacredArea },
    { id: 'c-guide', satisfies: (w) => w.checksGuideBefore },
    { id: 'c-quiet', satisfies: (w) => w.keepsQuiet },
  ];
  const sampleWorlds: World[] = [
    { respectsSacredArea: true, checksGuideBefore: true, keepsQuiet: true },
    { respectsSacredArea: false, checksGuideBefore: true, keepsQuiet: true },
  ];
  const witness = verifyUniqueContradictionWitness(
    predicates,
    ['c-respect', 'c-intrude'],
    { respectsSacredArea: true, checksGuideBefore: true, keepsQuiet: true },
    { respectsSacredArea: false, checksGuideBefore: true, keepsQuiet: true },
    sampleWorlds
  );
  if (!witness.valid) {
    throw new Error(`soc4_cc_respect_intrude witness failed: ${witness.errors.join('; ')}`);
  }

  return buildShuffledContradictionQuestion({
    id: `soc4-cc-respect-${editor}`,
    signature: `soc4_cc_respect_intrude:${editor}:${exhibit}`,
    templateId: 'soc4_cc_respect_intrude',
    caseBadge: '禮儀矛盾案',
    caseTitle: `${editor} 印製的「${exhibit}觀禮須知」有 2 張互相打架！`,
    rawClues: [
      {
        id: 'c-respect',
        speaker: '文化禮儀守則',
        badgeText: '守則',
        text: '參觀原住民族祭典要尊重莊嚴的文化規範，待在開放觀禮區，不可隨意進入祭儀場地。',
      },
      {
        id: 'c-intrude',
        speaker: `${editor} 的拍照小卡`,
        badgeText: '小卡',
        text: '小卡寫著：「為了拍到最清楚的打卡照，訪客可以隨意闖進祭場中間並觸碰祭品！」',
      },
      {
        id: 'c-guide',
        speaker: '行前提醒',
        badgeText: '準備',
        text: '出發前可先上網閱讀部落公布的活動時間與參觀注意事項。',
      },
      {
        id: 'c-quiet',
        speaker: '現場觀察卡',
        badgeText: '態度',
        text: '儀式進行時放低音量、垃圾不落地，是有禮貌的小旅人表現。',
      },
    ],
    conflictPair: ['c-respect', 'c-intrude'],
    rawReasons: [
      {
        id: 'r-ok',
        text: '祭典不是遊樂園表演！尊重原住民族文化就必須遵守管制界線，不能隨意闖進祭場或觸碰祭品。',
        isCorrect: true,
      },
      {
        id: 'r-w1',
        text: '出發前先查閱部落注意事項是不禮貌的行為。',
        isCorrect: false,
      },
      {
        id: 'r-w2',
        text: '參觀活動時垃圾隨手丟在地上才代表熱情。',
        isCorrect: false,
      },
    ],
    resolutionSummary: '尊重原住民族歲時祭典，務必待在開放觀禮區、拍照前先詢問、不任意闖入祭場！',
    witnessVerified: true,
    rng,
  });
}

function buildSoc4CcNationalDayLunar(rng: ThinkingRngFn): ContradictionCourtQuestion {
  const editor = thinkingPickOne(EDITOR_NAMES, rng);
  const exhibit = thinkingPickOne(EXHIBIT_NAMES, rng);

  interface World {
    nationalDayFixedSolar: boolean;
    dragonBoatLunar: boolean;
    childrenDaySolar: boolean;
  }
  const predicates: WitnessCluePredicate<World>[] = [
    { id: 'c-solar', satisfies: (w) => w.nationalDayFixedSolar },
    { id: 'c-lunar', satisfies: (w) => !w.nationalDayFixedSolar },
    { id: 'c-db', satisfies: (w) => w.dragonBoatLunar },
    { id: 'c-child', satisfies: (w) => w.childrenDaySolar },
  ];
  const sampleWorlds: World[] = [
    { nationalDayFixedSolar: true, dragonBoatLunar: true, childrenDaySolar: true },
    { nationalDayFixedSolar: false, dragonBoatLunar: true, childrenDaySolar: true },
  ];
  const witness = verifyUniqueContradictionWitness(
    predicates,
    ['c-solar', 'c-lunar'],
    { nationalDayFixedSolar: true, dragonBoatLunar: true, childrenDaySolar: true },
    { nationalDayFixedSolar: false, dragonBoatLunar: true, childrenDaySolar: true },
    sampleWorlds
  );
  if (!witness.valid) {
    throw new Error(`soc4_cc_national_day_lunar witness failed: ${witness.errors.join('; ')}`);
  }

  return buildShuffledContradictionQuestion({
    id: `soc4-cc-natday-${editor}`,
    signature: `soc4_cc_national_day_lunar:${editor}:${exhibit}`,
    templateId: 'soc4_cc_national_day_lunar',
    caseBadge: '節日矛盾案',
    caseTitle: `${editor} 整理的「${exhibit}國定節日表」有 2 張互相打架！`,
    rawClues: [
      {
        id: 'c-solar',
        speaker: '國定節日檔案',
        badgeText: '國曆',
        text: '國慶日屬於現代國定紀念日，每年固定在國曆十月十日舉行慶祝活動。',
      },
      {
        id: 'c-lunar',
        speaker: `${editor} 的手抄筆記`,
        badgeText: '筆記',
        text: '筆記寫著：「國慶日是依農曆計算的，每年對應到的國曆日期都會前後移動！」',
      },
      {
        id: 'c-db',
        speaker: '傳統節慶卡',
        badgeText: '農曆',
        text: '端午節依農曆五月初五計算，每年對應的國曆日期會跟著變動。',
      },
      {
        id: 'c-child',
        speaker: '行事曆對照',
        badgeText: '對照',
        text: '兒童節與原住民族日也都是依國曆固定日期設立的現代節日。',
      },
    ],
    conflictPair: ['c-solar', 'c-lunar'],
    rawReasons: [
      {
        id: 'r-ok',
        text: '國慶日依「國曆」每年固定十月十日，不可能又說它依農曆計算而每年變動國曆日期！',
        isCorrect: true,
      },
      {
        id: 'r-w1',
        text: '端午節和中秋節每年國曆日期都完全固定不變。',
        isCorrect: false,
      },
      {
        id: 'r-w2',
        text: '台灣一年當中完全沒有依國曆設立的紀念節日。',
        isCorrect: false,
      },
    ],
    resolutionSummary: '現代國定紀念日（如元旦、國慶日、原住民族日）皆依國曆固定日期設立喔！',
    witnessVerified: true,
    rng,
  });
}

function buildSoc4CcSongkranFight(rng: ThinkingRngFn): ContradictionCourtQuestion {
  const editor = thinkingPickOne(EDITOR_NAMES, rng);
  const exhibit = thinkingPickOne(EXHIBIT_NAMES, rng);

  interface World {
    songkranCleanBlessing: boolean;
    eidSharing: boolean;
    respectDiversity: boolean;
  }
  const predicates: WitnessCluePredicate<World>[] = [
    { id: 'c-bless', satisfies: (w) => w.songkranCleanBlessing },
    { id: 'c-fight', satisfies: (w) => !w.songkranCleanBlessing },
    { id: 'c-eid', satisfies: (w) => w.eidSharing },
    { id: 'c-div', satisfies: (w) => w.respectDiversity },
  ];
  const sampleWorlds: World[] = [
    { songkranCleanBlessing: true, eidSharing: true, respectDiversity: true },
    { songkranCleanBlessing: false, eidSharing: true, respectDiversity: true },
  ];
  const witness = verifyUniqueContradictionWitness(
    predicates,
    ['c-bless', 'c-fight'],
    { songkranCleanBlessing: true, eidSharing: true, respectDiversity: true },
    { songkranCleanBlessing: false, eidSharing: true, respectDiversity: true },
    sampleWorlds
  );
  if (!witness.valid) {
    throw new Error(`soc4_cc_songkran_fight witness failed: ${witness.errors.join('; ')}`);
  }

  return buildShuffledContradictionQuestion({
    id: `soc4-cc-songkran-${editor}`,
    signature: `soc4_cc_songkran_fight:${editor}:${exhibit}`,
    templateId: 'soc4_cc_songkran_fight',
    caseBadge: '多元文化矛盾案',
    caseTitle: `${editor} 製作的「${exhibit}新住民文化角」有 2 張互相打架！`,
    rawClues: [
      {
        id: 'c-bless',
        speaker: '文化導覽卡',
        badgeText: '祝福',
        text: '東南亞潑水節在四月中旬舉行，人們以乾淨清水輕灑肩上，象徵洗去不順、送上新年祝福。',
      },
      {
        id: 'c-fight',
        speaker: `${editor} 的簡介卡`,
        badgeText: '簡介',
        text: '簡介寫著：「潑水節是因為大家互相生氣吵架，故意把髒水倒在別人頭上的活動！」',
      },
      {
        id: 'c-eid',
        speaker: '印尼文化卡',
        badgeText: '開齋節',
        text: '伊斯蘭開齋節在齋戒月結束後舉辦，親友盛裝祈禱並分享美食。',
      },
      {
        id: 'c-div',
        speaker: '友善小叮嚀',
        badgeText: '尊重',
        text: '認識不同族群的節慶與飲食習慣，能讓家鄉多元文化交流更溫暖。',
      },
    ],
    conflictPair: ['c-bless', 'c-fight'],
    rawReasons: [
      {
        id: 'r-ok',
        text: '潑水節是用乾淨清水互相傳遞純淨的新年祝福，絕不是生氣吵架故意潑髒水！',
        isCorrect: true,
      },
      {
        id: 'r-w1',
        text: '開齋節時大家會互相生氣，不會和親友分享美食。',
        isCorrect: false,
      },
      {
        id: 'r-w2',
        text: '台灣完全沒有來自東南亞的新住民朋友與多元節慶。',
        isCorrect: false,
      },
    ],
    resolutionSummary: '潑水節以乾淨清水象徵洗去不順並送上新年祝福，是東南亞充滿喜悅與禮貌的節慶！',
    witnessVerified: true,
    rng,
  });
}

/** 產出社會 U4【矛盾法庭】題目（6 組模板 × 雙見證唯一衝突證明 + 防膩牌庫） */
export function generateSoc4ContradictionCourt(
  rng: ThinkingRngFn = Math.random,
  prevSignatures?: ReadonlySet<string>,
  forceTemplateId?: Soc4CcTemplateId
): ContradictionCourtQuestion {
  const [picked] = generateFreshProcedural<ContradictionCourtQuestion>({
    deckKey: 'soc4_s5_contradiction_court',
    count: 1,
    rng,
    prevSignatures,
    maxAttemptsPerItem: 24,
    maxHistorySize: 12,
    generator: () => {
      const tid =
        forceTemplateId ??
        drawFreshItems({
          deckKey: 'soc4_s5_contradiction_court_tpl',
          pool: SOC4_CC_IDS,
          count: 1,
          getId: (id) => id,
          rng,
        })[0];
      const q =
        tid === 'soc4_cc_midautumn_date'
          ? buildSoc4CcMidautumnDate(rng)
          : tid === 'soc4_cc_flying_fish_mountain'
            ? buildSoc4CcFlyingFishMountain(rng)
            : tid === 'soc4_cc_modern_24h_stop'
              ? buildSoc4CcModern24hStop(rng)
              : tid === 'soc4_cc_respect_intrude'
                ? buildSoc4CcRespectIntrude(rng)
                : tid === 'soc4_cc_national_day_lunar'
                  ? buildSoc4CcNationalDayLunar(rng)
                  : buildSoc4CcSongkranFight(rng);
      const check = validateContradictionCourtQuestion(q);
      if (!check.valid) {
        throw new Error(`Soc4 contradiction court invalid: ${check.errors.join('; ')}`);
      }
      return q;
    },
    getSignature: (q) => q.signature,
  });
  return picked;
}
