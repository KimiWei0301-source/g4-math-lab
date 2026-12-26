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
 * 南一四上自然第 4 單元《電路好好玩》高階思維題庫（全中文零 TTS、零斜線、零紅叉）
 * - 6 組 4 步因果骨牌鏈（通路點亮、串聯斷路、LED 極性、導體檢測、並聯備援、電池回收）
 * - 6 組雙見證唯一衝突矛盾法庭模板
 * ========================================================================== */

export type Sci4DominoTemplateId =
  | 'sci4_cd_closed_circuit'
  | 'sci4_cd_series_break'
  | 'sci4_cd_led_polarity'
  | 'sci4_cd_conductor_test'
  | 'sci4_cd_parallel_backup'
  | 'sci4_cd_battery_recycle';

export type Sci4CcTemplateId =
  | 'sci4_cc_series_still_lit'
  | 'sci4_cc_eraser_conductor'
  | 'sci4_cc_led_reverse'
  | 'sci4_cc_battery_parallel_double'
  | 'sci4_cc_pencil_lead_insulator'
  | 'sci4_cc_short_circuit_lit';

const SCI4_DOMINO_IDS: readonly Sci4DominoTemplateId[] = [
  'sci4_cd_closed_circuit',
  'sci4_cd_series_break',
  'sci4_cd_led_polarity',
  'sci4_cd_conductor_test',
  'sci4_cd_parallel_backup',
  'sci4_cd_battery_recycle',
];

const SCI4_CC_IDS: readonly Sci4CcTemplateId[] = [
  'sci4_cc_series_still_lit',
  'sci4_cc_eraser_conductor',
  'sci4_cc_led_reverse',
  'sci4_cc_battery_parallel_double',
  'sci4_cc_pencil_lead_insulator',
  'sci4_cc_short_circuit_lit',
];

const ENGINEER_NAMES = ['小電', '阿豪', '小芸', '小廷', '小澄'] as const;
const LED_COLORS = ['紅色', '綠色', '黃色', '藍色'] as const;
const CONDUCTOR_REFS = ['迴紋針', '銅製鑰匙', '鋁箔紙條'] as const;

/** 產出自然 U4【因果骨牌排序】題目（6 組 4 步鏈，接上防膩牌庫與防原序洗牌驗證） */
export function generateSci4CausalDomino(
  rng: ThinkingRngFn = Math.random,
  prevSignatures?: ReadonlySet<string>,
  forceTemplateId?: Sci4DominoTemplateId
): CausalDominoQuestion {
  const [picked] = generateFreshProcedural<CausalDominoQuestion>({
    deckKey: 'science-4a-unit04:stage5:causal-domino',
    count: 1,
    rng,
    prevSignatures,
    maxAttemptsPerItem: 18,
    generator: () => {
      const tid =
        forceTemplateId ??
        drawFreshItems({
          deckKey: 'science-4a-unit04:stage5:cd-template',
          pool: SCI4_DOMINO_IDS,
          count: 1,
          getId: (id) => id,
          rng,
        })[0];
      let q: CausalDominoQuestion;

      if (tid === 'sci4_cd_closed_circuit') {
        const scene = thinkingPickOne(['實驗桌小燈泡', '模型小屋檯燈', '露營小手燈'] as const, rng);
        q = buildShuffledCausalDominoQuestion({
          id: `sci4-cd-closed-${scene}`,
          signature: `sci4_cd_closed_circuit:${scene}`,
          templateId: 'sci4_cd_closed_circuit',
          chainBadge: '通路因果鏈',
          chainTitle: `排出「點亮${scene}」的 4 步因果順序！`,
          orderedSteps: [
            { id: 'c1', tag: '器材', text: '準備有電的乾電池、電線與燈絲完整的小燈泡。' },
            {
              id: 'c2',
              tag: '連接',
              text: '將電線分別接妥電池正負極與燈泡底端、側邊兩個金屬接點。',
            },
            { id: 'c3', tag: '迴路', text: '整組電路形成沒有缺口的完整封閉迴路（通路）。' },
            { id: 'c4', tag: '發亮', text: '電流順利流過燈絲，小燈泡穩定亮起發光。' },
          ],
          slotHints: [
            '第 1 步動手接線前，要先準備好哪些基本且正常的電路器材？',
            '備齊器材後，電線要分別接觸電池與燈泡的哪些金屬位置？',
            '把正負極和兩個接點都接好後，電路會形成什麼狀態？',
            '最後一步才是電流通過燈絲後的發亮結果喔！',
          ],
          summaryText: '備妥正常器材 ➔ 接對正負極與燈泡兩接點 ➔ 形成封閉通路 ➔ 小燈泡就會發亮！',
          rng,
        });
      } else if (tid === 'sci4_cd_series_break') {
        const place = thinkingPickOne(['實驗板', '聖誕小燈串', '走廊測試台'] as const, rng);
        q = buildShuffledCausalDominoQuestion({
          id: `sci4-cd-series-${place}`,
          signature: `sci4_cd_series_break:${place}`,
          templateId: 'sci4_cd_series_break',
          chainBadge: '串聯因果鏈',
          chainTitle: `排出「${place}串聯燈泡熄滅」的 4 步因果順序！`,
          orderedSteps: [
            { id: 'b1', tag: '接法', text: '把 1 號和 2 號小燈泡接在同一條單一迴路上（串聯）並點亮。' },
            { id: 'b2', tag: '拆燈', text: '伸手把其中的 1 號小燈泡從燈座上拔掉。' },
            { id: 'b3', tag: '斷路', text: '唯一一條電流路徑出現缺口，整組電路變成斷路。' },
            { id: 'b4', tag: '熄滅', text: '電流無法繼續通過，原本亮著的 2 號小燈泡也跟著熄滅。' },
          ],
          slotHints: [
            '第 1 步要先說明兩顆燈泡原本是用什麼接法連在一起喔！',
            '燈泡串聯點亮後，實驗中做了哪一個「改變」動作？',
            '拔掉 1 號燈泡後，原本單一的電流路徑發生了什麼變化？',
            '最後一步才是 2 號燈泡看到的結果喔！',
          ],
          summaryText: '燈泡串聯共用唯一路徑，只要拔掉 1 顆形成斷路，另一顆也會立刻熄滅！',
          rng,
        });
      } else if (tid === 'sci4_cd_led_polarity') {
        const ledColor = thinkingPickOne(LED_COLORS, rng);
        q = buildShuffledCausalDominoQuestion({
          id: `sci4-cd-led-${ledColor}`,
          signature: `sci4_cd_led_polarity:${ledColor}`,
          templateId: 'sci4_cd_led_polarity',
          chainBadge: 'LED 因果鏈',
          chainTitle: `排出「點亮${ledColor} LED 燈」的 4 步因果順序！`,
          orderedSteps: [
            { id: 'l1', tag: '辨認', text: `觀察${ledColor} LED 接腳，分辨長腳為正極、短腳為負極。` },
            { id: 'l2', tag: '配對', text: '將 LED 長腳連到電池正極、短腳連到電池負極。' },
            { id: 'l3', tag: '導通', text: '接通完整封閉迴路，電流沿著正確方向通過 LED。' },
            { id: 'l4', tag: '發光', text: `${ledColor} LED 順利發光亮起。` },
          ],
          slotHints: [
            'LED 有正負極方向性！第 1 步接線前要先辨認什麼？',
            '分辨出長腳與短腳後，要怎麼和電池的正負極配對連接？',
            '極性配對接好後，電流會在迴路中怎麼流動？',
            `最後一步才是${ledColor} LED 亮起發光的結果喔！`,
          ],
          summaryText: '先分清 LED 長腳正、短腳負 ➔ 正接正、負接負 ➔ 形成順向通路 ➔ LED 才會亮！',
          rng,
        });
      } else if (tid === 'sci4_cd_conductor_test') {
        const item = thinkingPickOne(['金屬迴紋針', '鉛筆芯石墨', '鋁箔紙條'] as const, rng);
        q = buildShuffledCausalDominoQuestion({
          id: `sci4-cd-cond-${item}`,
          signature: `sci4_cd_conductor_test:${item}`,
          templateId: 'sci4_cd_conductor_test',
          chainBadge: '導體因果鏈',
          chainTitle: `排出「用檢測器驗證${item}能導電」的 4 步因果順序！`,
          orderedSteps: [
            { id: 't1', tag: '準備', text: '架好留有缺口的檢測器，先確認兩夾互碰會亮燈。' },
            { id: 't2', tag: '夾入', text: `將「${item}」兩端穩穩夾在兩支鱷魚夾之間。` },
            { id: 't3', tag: '導通', text: `電流穿過${item}補齊缺口，讓電路重新形成通路。` },
            { id: 't4', tag: '驗證', text: `檢測器小燈泡亮起，證實${item}是良導體。` },
          ],
          slotHints: [
            '測試待測物之前，第 1 步要先怎麼確認檢測器本身是正常的？',
            '確認檢測器正常後，接著要對待測物做什麼操作？',
            `把${item}夾進缺口後，電流與電路發生了什麼變化？`,
            '最後一步才是從燈泡亮起得到的科學結論喔！',
          ],
          summaryText: '確認檢測器正常 ➔ 夾入待測物 ➔ 電流通過形成通路 ➔ 燈泡發亮證明是導體！',
          rng,
        });
      } else if (tid === 'sci4_cd_parallel_backup') {
        const place = thinkingPickOne(['棒球場燈塔', '教室兩排燈', '夜間跑道燈'] as const, rng);
        q = buildShuffledCausalDominoQuestion({
          id: `sci4-cd-par-${place}`,
          signature: `sci4_cd_parallel_backup:${place}`,
          templateId: 'sci4_cd_parallel_backup',
          chainBadge: '並聯因果鏈',
          chainTitle: `排出「${place}並聯防熄燈」的 4 步因果順序！`,
          orderedSteps: [
            { id: 'p1', tag: '並聯', text: `將${place}兩顆燈泡採並聯，各自獨立連回電池。` },
            { id: 'p2', tag: '故障', text: '測試時拔掉 1 號燈泡，模擬其中一顆燒壞。' },
            { id: 'p3', tag: '獨立', text: '2 號燈泡所在的獨立支路仍然完整維持通路。' },
            { id: 'p4', tag: '續亮', text: '電流照常通過 2 號燈泡，現場依然持續發亮。' },
          ],
          slotHints: [
            '第 1 步要先說明兩顆燈泡採用了哪一種接法！',
            '接好並聯點亮後，接著做了什麼動作模擬燈泡故障？',
            '1 號燈泡拔掉後，2 號燈泡所在的支路還完整嗎？',
            '最後一步才是 2 號燈泡維持發亮的結果喔！',
          ],
          summaryText: '燈泡並聯各自獨立通路 ➔ 拆掉 1 顆不影響另一條支路 ➔ 另一顆燈泡依然明亮！',
          rng,
        });
      } else {
        const bat = thinkingPickOne(['遙控器乾電池', '手錶鈕扣電池', '老化充電電池'] as const, rng);
        q = buildShuffledCausalDominoQuestion({
          id: `sci4-cd-rec-${bat}`,
          signature: `sci4_cd_battery_recycle:${bat}`,
          templateId: 'sci4_cd_battery_recycle',
          chainBadge: '回收因果鏈',
          chainTitle: `排出「妥善回收${bat}」的 4 步因果順序！`,
          orderedSteps: [
            { id: 'r1', tag: '取出', text: `發現${bat}耗盡後，小心從電器取出收集。` },
            { id: 'r2', tag: '分類', text: '不混入一般垃圾袋，改放專用廢電池容器。' },
            { id: 'r3', tag: '投遞', text: '帶到超商或社區的廢電池回收桶投遞。' },
            { id: 'r4', tag: '守護', text: '避免重金屬汙染土壤，並讓資源循環再生。' },
          ],
          slotHints: [
            '電池沒電後，第 1 步要先做什麼動作？',
            '取出來以後，要怎麼分類才不會誤丟進垃圾車？',
            '集中收好廢電池後，應該拿到哪裡投遞回收？',
            '最後一步才是做好廢電池回收對環境帶來的長遠好處喔！',
          ],
          summaryText: '取出廢電池 ➔ 單獨分類收集 ➔ 投入專用回收桶 ➔ 防止重金屬汙染、保護環境！',
          rng,
        });
      }

      const check = validateCausalDominoQuestion(q);
      if (!check.valid) {
        throw new Error(`Sci4 causal domino invalid: ${check.errors.join('; ')}`);
      }
      return q;
    },
    getSignature: (q) => q.signature,
  });

  return picked;
}

function buildSci4CcSeriesStillLit(rng: ThinkingRngFn): ContradictionCourtQuestion {
  const name = thinkingPickOne(ENGINEER_NAMES, rng);

  interface World {
    wiring: 'series_bulb1_removed' | 'parallel_bulb1_removed';
    bulb2Lit: boolean;
    batteryFresh: boolean;
    wireOk: boolean;
  }
  const predicates: WitnessCluePredicate<World>[] = [
    { id: 'c-series', satisfies: (w) => w.wiring === 'series_bulb1_removed' && !w.bulb2Lit },
    { id: 'c-lit', satisfies: (w) => w.bulb2Lit },
    { id: 'c-bat', satisfies: (w) => w.batteryFresh },
    { id: 'c-wire', satisfies: (w) => w.wireOk },
  ];
  const sampleWorlds: World[] = [
    { wiring: 'series_bulb1_removed', bulb2Lit: false, batteryFresh: true, wireOk: true },
    { wiring: 'parallel_bulb1_removed', bulb2Lit: true, batteryFresh: true, wireOk: true },
  ];
  const witness = verifyUniqueContradictionWitness(
    predicates,
    ['c-series', 'c-lit'],
    { wiring: 'series_bulb1_removed', bulb2Lit: false, batteryFresh: true, wireOk: true },
    { wiring: 'parallel_bulb1_removed', bulb2Lit: true, batteryFresh: true, wireOk: true },
    sampleWorlds
  );
  if (!witness.valid) {
    throw new Error(`sci4_cc_series_still_lit witness failed: ${witness.errors.join('; ')}`);
  }

  return buildShuffledContradictionQuestion({
    id: `sci4-cc-series-${name}`,
    signature: `sci4_cc_series_still_lit:${name}`,
    templateId: 'sci4_cc_series_still_lit',
    caseBadge: '串聯矛盾案',
    caseTitle: `${name} 的「雙燈泡拔燈測試表」有 2 張互相打架！`,
    rawClues: [
      {
        id: 'c-series',
        speaker: '線路接法紀錄',
        badgeText: '接法',
        text: '1 號與 2 號燈泡接成單一迴路的「燈泡串聯」，且已把 1 號燈泡完全拔掉。',
      },
      {
        id: 'c-lit',
        speaker: `${name} 的亮度紀錄`,
        badgeText: '觀察',
        text: '觀察欄寫著：「拔掉 1 號燈泡後，2 號燈泡依然明亮發光。」',
      },
      {
        id: 'c-bat',
        speaker: '電池檢查單',
        badgeText: '電源',
        text: '使用的 3 號乾電池為全新電池，電量充足。',
      },
      {
        id: 'c-wire',
        speaker: '燈泡狀態卡',
        badgeText: '器材',
        text: '2 號燈泡燈絲完好無斷裂，電線銅芯也正常。',
      },
    ],
    conflictPair: ['c-series', 'c-lit'],
    rawReasons: [
      {
        id: 'r-ok',
        text: '燈泡串聯只有一條通路，拔掉 1 號就變成斷路，2 號一定會熄滅！只有「燈泡並聯」拔一顆另一顆才會繼續亮。',
        isCorrect: true,
      },
      {
        id: 'r-w1',
        text: '全新乾電池電量太強，只要接 1 顆燈泡就會自動斷路。',
        isCorrect: false,
      },
      {
        id: 'r-w2',
        text: '電線銅芯是不導電的絕緣體，本來就不會讓任何燈泡發亮。',
        isCorrect: false,
      },
    ],
    resolutionSummary: '燈泡串聯拔掉 1 號會造成整條斷路、2 號必熄滅；要互不影響須改接燈泡並聯！',
    witnessVerified: true,
    rng,
  });
}

function buildSci4CcEraserConductor(rng: ThinkingRngFn): ContradictionCourtQuestion {
  const name = thinkingPickOne(ENGINEER_NAMES, rng);
  const conductorRef = thinkingPickOne(CONDUCTOR_REFS, rng);

  interface World {
    insertedKind: 'eraser_insulator' | 'metal_conductor';
    bulbLit: boolean;
    refConducts: boolean;
    batteryOk: boolean;
  }
  const predicates: WitnessCluePredicate<World>[] = [
    { id: 'c-eraser', satisfies: (w) => w.insertedKind === 'eraser_insulator' && !w.bulbLit },
    { id: 'c-bright', satisfies: (w) => w.bulbLit },
    { id: 'c-ref', satisfies: (w) => w.refConducts },
    { id: 'c-bat', satisfies: (w) => w.batteryOk },
  ];
  const sampleWorlds: World[] = [
    { insertedKind: 'eraser_insulator', bulbLit: false, refConducts: true, batteryOk: true },
    { insertedKind: 'metal_conductor', bulbLit: true, refConducts: true, batteryOk: true },
  ];
  const witness = verifyUniqueContradictionWitness(
    predicates,
    ['c-eraser', 'c-bright'],
    { insertedKind: 'eraser_insulator', bulbLit: false, refConducts: true, batteryOk: true },
    { insertedKind: 'metal_conductor', bulbLit: true, refConducts: true, batteryOk: true },
    sampleWorlds
  );
  if (!witness.valid) {
    throw new Error(`sci4_cc_eraser_conductor witness failed: ${witness.errors.join('; ')}`);
  }

  return buildShuffledContradictionQuestion({
    id: `sci4-cc-eraser-${conductorRef}`,
    signature: `sci4_cc_eraser_conductor:${name}:${conductorRef}`,
    templateId: 'sci4_cc_eraser_conductor',
    caseBadge: '導體矛盾案',
    caseTitle: `${name} 的「導電物品測試表」有 2 張互相打架！`,
    rawClues: [
      {
        id: 'c-eraser',
        speaker: '待測物紀錄',
        badgeText: '物品',
        text: '在電路缺口的兩支鱷魚夾之間，只夾入一塊乾燥的橡皮擦（不導電的絕緣體）。',
      },
      {
        id: 'c-bright',
        speaker: `${name} 的結果欄`,
        badgeText: '結果',
        text: '測試結果勾選：「電流順利通過，小燈泡瞬間大亮。」',
      },
      {
        id: 'c-ref',
        speaker: '對照組紀錄',
        badgeText: '對照',
        text: `改夾金屬製的「${conductorRef}」時，檢測器小燈泡有順利亮起。`,
      },
      {
        id: 'c-bat',
        speaker: '儀器校準單',
        badgeText: '校準',
        text: '測試前直接把兩支鱷魚夾相碰，確認電池與燈泡功能正常。',
      },
    ],
    conflictPair: ['c-eraser', 'c-bright'],
    rawReasons: [
      {
        id: 'r-ok',
        text: '橡皮擦是橡膠／塑膠類的絕緣體，不讓電流通過，夾進缺口時燈泡不會亮！',
        isCorrect: true,
      },
      {
        id: 'r-w1',
        text: `金屬製的${conductorRef}才是絕緣體，夾上去不可能讓燈泡發亮。`,
        isCorrect: false,
      },
      {
        id: 'r-w2',
        text: '兩支鱷魚夾直接相碰時燈泡會熄滅才叫正常。',
        isCorrect: false,
      },
    ],
    resolutionSummary: `乾燥橡皮擦是不良導體（絕緣體），夾入缺口仍是斷路、燈泡不會發亮！`,
    witnessVerified: true,
    rng,
  });
}

function buildSci4CcLedReverse(rng: ThinkingRngFn): ContradictionCourtQuestion {
  const ledColor = thinkingPickOne(LED_COLORS, rng);
  const name = thinkingPickOne(ENGINEER_NAMES, rng);

  interface World {
    longLegTo: 'positive' | 'negative';
    ledLit: boolean;
    batteryOk: boolean;
    closedLoop: boolean;
  }
  const predicates: WitnessCluePredicate<World>[] = [
    { id: 'c-rev', satisfies: (w) => w.longLegTo === 'negative' && !w.ledLit },
    { id: 'c-glow', satisfies: (w) => w.ledLit },
    { id: 'c-rule', satisfies: (w) => w.closedLoop },
    { id: 'c-bat', satisfies: (w) => w.batteryOk },
  ];
  const sampleWorlds: World[] = [
    { longLegTo: 'negative', ledLit: false, batteryOk: true, closedLoop: true },
    { longLegTo: 'positive', ledLit: true, batteryOk: true, closedLoop: true },
  ];
  const witness = verifyUniqueContradictionWitness(
    predicates,
    ['c-rev', 'c-glow'],
    { longLegTo: 'negative', ledLit: false, batteryOk: true, closedLoop: true },
    { longLegTo: 'positive', ledLit: true, batteryOk: true, closedLoop: true },
    sampleWorlds
  );
  if (!witness.valid) {
    throw new Error(`sci4_cc_led_reverse witness failed: ${witness.errors.join('; ')}`);
  }

  return buildShuffledContradictionQuestion({
    id: `sci4-cc-led-${ledColor}`,
    signature: `sci4_cc_led_reverse:${ledColor}:${name}`,
    templateId: 'sci4_cc_led_reverse',
    caseBadge: 'LED 矛盾案',
    caseTitle: `${name} 的「${ledColor} LED 接線卡」有 2 張互相打架！`,
    rawClues: [
      {
        id: 'c-rev',
        speaker: '接線放大圖',
        badgeText: '接腳',
        text: `圖上把${ledColor} LED 的「較長腳（正極）」接到電池負極（－），短腳接到電池正極（＋）。`,
      },
      {
        id: 'c-glow',
        speaker: `${name} 的觀察欄`,
        badgeText: '結果',
        text: `紀錄寫著：「接通後${ledColor} LED 立刻正常發光。」`,
      },
      {
        id: 'c-rule',
        speaker: '器材說明卡',
        badgeText: '備註',
        text: '這是一顆全新的單向發光二極體（LED），電線接點都有夾緊。',
      },
      {
        id: 'c-bat',
        speaker: '電源紀錄',
        badgeText: '電池',
        text: '電池盒內已裝好電力充足的 2 顆電池串聯供電。',
      },
    ],
    conflictPair: ['c-rev', 'c-glow'],
    rawReasons: [
      {
        id: 'r-ok',
        text: 'LED 有正負極方向限制！長腳（正極）必須接電池正極、短腳接負極才會亮，反接不會發光。',
        isCorrect: true,
      },
      {
        id: 'r-w1',
        text: '電線接點不能夾緊，留一點空隙 LED 才會發光。',
        isCorrect: false,
      },
      {
        id: 'r-w2',
        text: 'LED 和傳統鎢絲小燈泡一樣，不管正接反接永遠都會發亮。',
        isCorrect: false,
      },
    ],
    resolutionSummary: 'LED 長腳為正極、短腳為負極，接反時電流無法通過、不會發光！',
    witnessVerified: true,
    rng,
  });
}

function buildSci4CcBatteryParallelDouble(rng: ThinkingRngFn): ContradictionCourtQuestion {
  const name = thinkingPickOne(ENGINEER_NAMES, rng);

  interface World {
    batteryMode: 'parallel' | 'series';
    brightness: 'same_as_one' | 'much_brighter_double';
    sameSpecs: boolean;
  }
  const predicates: WitnessCluePredicate<World>[] = [
    {
      id: 'c-par',
      satisfies: (w) => w.batteryMode === 'parallel' && w.brightness === 'same_as_one',
    },
    { id: 'c-dbl', satisfies: (w) => w.brightness === 'much_brighter_double' },
    { id: 'c-spec', satisfies: (w) => w.sameSpecs },
    { id: 'c-bulb', satisfies: (w) => w.sameSpecs },
  ];
  const sampleWorlds: World[] = [
    { batteryMode: 'parallel', brightness: 'same_as_one', sameSpecs: true },
    { batteryMode: 'series', brightness: 'much_brighter_double', sameSpecs: true },
  ];
  const witness = verifyUniqueContradictionWitness(
    predicates,
    ['c-par', 'c-dbl'],
    { batteryMode: 'parallel', brightness: 'same_as_one', sameSpecs: true },
    { batteryMode: 'series', brightness: 'much_brighter_double', sameSpecs: true },
    sampleWorlds
  );
  if (!witness.valid) {
    throw new Error(`sci4_cc_battery_parallel_double witness failed: ${witness.errors.join('; ')}`);
  }

  return buildShuffledContradictionQuestion({
    id: `sci4-cc-bat-par-${name}`,
    signature: `sci4_cc_battery_parallel_double:${name}`,
    templateId: 'sci4_cc_battery_parallel_double',
    caseBadge: '電池矛盾案',
    caseTitle: `${name} 的「雙電池亮度比較表」有 2 張互相打架！`,
    rawClues: [
      {
        id: 'c-par',
        speaker: '電池接法圖',
        badgeText: '接法',
        text: '兩顆相同的乾電池採「電池並聯」（正極接正極、負極接負極），優點是點亮時間更持久。',
      },
      {
        id: 'c-dbl',
        speaker: `${name} 的亮度結論`,
        badgeText: '結論',
        text: '結論寫著：「跟只用 1 顆電池比起來，燈泡亮度立刻變成兩倍亮！」',
      },
      {
        id: 'c-spec',
        speaker: '電池規格卡',
        badgeText: '規格',
        text: '兩顆電池都是同品牌全新的 3 號乾電池。',
      },
      {
        id: 'c-bulb',
        speaker: '對照組條件',
        badgeText: '對照',
        text: '實驗前後皆使用同一顆正常的小燈泡來比較亮度。',
      },
    ],
    conflictPair: ['c-par', 'c-dbl'],
    rawReasons: [
      {
        id: 'r-ok',
        text: '雙電池「並聯」時亮度大約和 1 顆電池相同（電力更持久）；要讓燈泡明顯變亮須改用「電池串聯」！',
        isCorrect: true,
      },
      {
        id: 'r-w1',
        text: '兩顆同品牌全新的電池不能一起放進電路實驗。',
        isCorrect: false,
      },
      {
        id: 'r-w2',
        text: '比較亮度時一定要換成完全不同顆燈泡才公平。',
        isCorrect: false,
      },
    ],
    resolutionSummary: '電池並聯亮度約同單顆但更省電持久；電池串聯才會讓燈泡更明亮！',
    witnessVerified: true,
    rng,
  });
}

function buildSci4CcPencilLeadInsulator(rng: ThinkingRngFn): ContradictionCourtQuestion {
  const name = thinkingPickOne(ENGINEER_NAMES, rng);

  interface World {
    pencilLeadConducts: boolean;
    claimNoConduct: boolean;
    woodOutsideInsulates: boolean;
  }
  const predicates: WitnessCluePredicate<World>[] = [
    { id: 'c-graphite', satisfies: (w) => w.pencilLeadConducts && !w.claimNoConduct },
    { id: 'c-claim', satisfies: (w) => w.claimNoConduct },
    { id: 'c-wood', satisfies: (w) => w.woodOutsideInsulates },
    { id: 'c-tester', satisfies: () => true },
  ];
  const sampleWorlds: World[] = [
    { pencilLeadConducts: true, claimNoConduct: false, woodOutsideInsulates: true },
    { pencilLeadConducts: false, claimNoConduct: true, woodOutsideInsulates: true },
  ];
  const witness = verifyUniqueContradictionWitness(
    predicates,
    ['c-graphite', 'c-claim'],
    { pencilLeadConducts: true, claimNoConduct: false, woodOutsideInsulates: true },
    { pencilLeadConducts: false, claimNoConduct: true, woodOutsideInsulates: true },
    sampleWorlds
  );
  if (!witness.valid) {
    throw new Error(`sci4_cc_pencil_lead_insulator witness failed: ${witness.errors.join('; ')}`);
  }

  return buildShuffledContradictionQuestion({
    id: `sci4-cc-pencil-${name}`,
    signature: `sci4_cc_pencil_lead_insulator:${name}`,
    templateId: 'sci4_cc_pencil_lead_insulator',
    caseBadge: '石墨矛盾案',
    caseTitle: `${name} 的「鉛筆芯導電實驗單」有 2 張互相打架！`,
    rawClues: [
      {
        id: 'c-graphite',
        speaker: '材質成分卡',
        badgeText: '成分',
        text: '鉛筆芯的主要成分是「石墨」，雖然不是金屬，但它是能夠讓電流通過的良導體。',
      },
      {
        id: 'c-claim',
        speaker: `${name} 的分類筆記`,
        badgeText: '筆記',
        text: '筆記寫著：「只要不是金屬就絕對不會導電，所以把鱷魚夾夾在兩端鉛筆芯上時燈泡永遠不會亮！」',
      },
      {
        id: 'c-wood',
        speaker: '外層紀錄卡',
        badgeText: '外層',
        text: '鉛筆外面包覆的乾燥木頭筆身屬於絕緣體，不導電。',
      },
      {
        id: 'c-tester',
        speaker: '器材備註卡',
        badgeText: '檢測器',
        text: '本組檢測器的電池電量充足，小燈泡燈絲完好。',
      },
    ],
    conflictPair: ['c-graphite', 'c-claim'],
    rawReasons: [
      {
        id: 'r-ok',
        text: '鉛筆芯（石墨）雖然是非金屬，但依然是能導電的導體！把兩支夾子直接夾在筆芯兩端時燈泡會亮！',
        isCorrect: true,
      },
      {
        id: 'r-w1',
        text: '其實鉛筆外面的乾燥木頭才是超級導體，鉛筆芯才不導電。',
        isCorrect: false,
      },
      {
        id: 'r-w2',
        text: '只有黃金與白銀會導電，其他材料都不可能讓燈泡發亮。',
        isCorrect: false,
      },
    ],
    resolutionSummary: '並非只有金屬會導電！鉛筆芯的石墨也是良導體，夾在檢測器上會讓燈泡亮起來！',
    witnessVerified: true,
    rng,
  });
}

function buildSci4CcShortCircuitLit(rng: ThinkingRngFn): ContradictionCourtQuestion {
  const name = thinkingPickOne(ENGINEER_NAMES, rng);

  interface World {
    bothOnSameThread: boolean;
    bulbLitSafely: boolean;
    batteryFresh: boolean;
  }
  const predicates: WitnessCluePredicate<World>[] = [
    { id: 'c-same', satisfies: (w) => w.bothOnSameThread && !w.bulbLitSafely },
    { id: 'c-lit', satisfies: (w) => w.bulbLitSafely },
    { id: 'c-bat', satisfies: (w) => w.batteryFresh },
    { id: 'c-bulb', satisfies: () => true },
  ];
  const sampleWorlds: World[] = [
    { bothOnSameThread: true, bulbLitSafely: false, batteryFresh: true },
    { bothOnSameThread: false, bulbLitSafely: true, batteryFresh: true },
  ];
  const witness = verifyUniqueContradictionWitness(
    predicates,
    ['c-same', 'c-lit'],
    { bothOnSameThread: true, bulbLitSafely: false, batteryFresh: true },
    { bothOnSameThread: false, bulbLitSafely: true, batteryFresh: true },
    sampleWorlds
  );
  if (!witness.valid) {
    throw new Error(`sci4_cc_short_circuit_lit witness failed: ${witness.errors.join('; ')}`);
  }

  return buildShuffledContradictionQuestion({
    id: `sci4-cc-short-${name}`,
    signature: `sci4_cc_short_circuit_lit:${name}`,
    templateId: 'sci4_cc_short_circuit_lit',
    caseBadge: '短路矛盾案',
    caseTitle: `${name} 的「燈泡接點檢查單」有 2 張互相打架！`,
    rawClues: [
      {
        id: 'c-same',
        speaker: '接點放大圖',
        badgeText: '接點',
        text: '正極紅線與負極藍線「同時都接在燈泡側邊螺紋」上，完全沒碰到燈泡底部錫點。',
      },
      {
        id: 'c-lit',
        speaker: `${name} 的驗收表`,
        badgeText: '驗收',
        text: '驗收欄寫著：「這樣接很安全，電流經過燈絲讓小燈泡明亮發光、電池也不會發燙。」',
      },
      {
        id: 'c-bat',
        speaker: '電源規格卡',
        badgeText: '電池',
        text: '這組實驗使用一顆全新的 3 號鹼性乾電池。',
      },
      {
        id: 'c-bulb',
        speaker: '構造說明卡',
        badgeText: '構造',
        text: '燈泡內部的燈絲兩端分別連接「側邊金屬螺紋」與「底部金屬錫點」。',
      },
    ],
    conflictPair: ['c-same', 'c-lit'],
    rawReasons: [
      {
        id: 'r-ok',
        text: '兩條線都接在側邊螺紋時，電流不會通過燈絲而是直接短接回電池，燈泡不會亮還會讓電池危險發燙！',
        isCorrect: true,
      },
      {
        id: 'r-w1',
        text: '燈泡只需要碰一個金屬接點就能點亮，底部錫點只是裝飾用。',
        isCorrect: false,
      },
      {
        id: 'r-w2',
        text: '電池發燙代表燈泡正在快速充電，是最安全的接法。',
        isCorrect: false,
      },
    ],
    resolutionSummary: '兩線同接燈泡側邊螺紋會造成短路且電池發燙，必須分別接螺紋與底部錫點！',
    witnessVerified: true,
    rng,
  });
}

/** 產出自然 U4【矛盾法庭】題目（6 組模板 × 雙見證唯一衝突證明 × 防膩牌庫） */
export function generateSci4ContradictionCourt(
  rng: ThinkingRngFn = Math.random,
  prevSignatures?: ReadonlySet<string>,
  forceTemplateId?: Sci4CcTemplateId
): ContradictionCourtQuestion {
  const [picked] = generateFreshProcedural<ContradictionCourtQuestion>({
    deckKey: 'science-4a-unit04:stage5:contradiction-court',
    count: 1,
    rng,
    prevSignatures,
    maxAttemptsPerItem: 24,
    generator: () => {
      const tid =
        forceTemplateId ??
        drawFreshItems({
          deckKey: 'science-4a-unit04:stage5:cc-template',
          pool: SCI4_CC_IDS,
          count: 1,
          getId: (id) => id,
          rng,
        })[0];
      const q =
        tid === 'sci4_cc_series_still_lit'
          ? buildSci4CcSeriesStillLit(rng)
          : tid === 'sci4_cc_eraser_conductor'
            ? buildSci4CcEraserConductor(rng)
            : tid === 'sci4_cc_led_reverse'
              ? buildSci4CcLedReverse(rng)
              : tid === 'sci4_cc_battery_parallel_double'
                ? buildSci4CcBatteryParallelDouble(rng)
                : tid === 'sci4_cc_pencil_lead_insulator'
                  ? buildSci4CcPencilLeadInsulator(rng)
                  : buildSci4CcShortCircuitLit(rng);
      const check = validateContradictionCourtQuestion(q);
      if (!check.valid) {
        throw new Error(`Sci4 contradiction court invalid: ${check.errors.join('; ')}`);
      }
      return q;
    },
    getSignature: (q) => q.signature,
  });
  return picked;
}
