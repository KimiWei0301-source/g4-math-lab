import {
  buildShuffledContradictionQuestion,
  selectSolvableQuestionSet,
  thinkingPickOne,
  thinkingRandInt,
  thinkingShuffle,
  verifyUniqueContradictionWitness,
  type ContradictionCourtQuestion,
  type QuestionAskerCandidate,
  type QuestionAskerPrompt,
  type QuestionAskerQuestion,
  type ThinkingRngFn,
  type ThinkingTextSegment,
} from '../../../components/thinking';
import { drawFreshItems, generateFreshProcedural } from '../../../utils/antiRepeatDeck';
import { pickNextStorySkin } from '../../../utils/g4s2MathStorySkins';
import type { FractionValue } from '../../../types/fraction';
import { toTotalCells } from '../../../utils/fractionMath';

export type U9StorySkinId =
  | 'pit_garage'
  | 'mushroom_bakery'
  | 'volleyball_hydration'
  | 'space_ration';

export const U9_STORY_SKIN_IDS: readonly U9StorySkinId[] = [
  'pit_garage',
  'mushroom_bakery',
  'volleyball_hydration',
  'space_ration',
] as const;

export interface U9StorySkinSpec {
  readonly id: U9StorySkinId;
  readonly worldLabel: string;
  readonly storyThemeLabel: string;
  readonly hintLead: string;
  readonly qaBadgePrefix: string;
  readonly qaBarrelNoun: string;
  readonly qaLiquidTerm: string;
  readonly ccCaseBadge: string;
  readonly ccContainer: string;
  readonly ccPartUnit: string;
  readonly ccSubstance: string;
  readonly ccActionUnit: string;
  readonly ccWorkerA: string;
  readonly ccWorkerB: string;
  readonly s1ContainerNoun: string;
  readonly s2TeamLabel: string;
  readonly s3ItemNoun: string;
  readonly s4RoundUnit: string;
  readonly s5DebugNoun: string;
}

export const U9_STORY_SKINS: readonly U9StorySkinSpec[] = [
  {
    id: 'pit_garage',
    worldLabel: '極速賽車維修站',
    storyThemeLabel: '極速賽車維修站油箱',
    hintLead: '檢查賽車油箱刻度時，',
    qaBadgePrefix: '賽車油箱池',
    qaBarrelNoun: '油箱',
    qaLiquidTerm: '油量',
    ccCaseBadge: '維修站矛盾法庭',
    ccContainer: '桶',
    ccPartUnit: '格',
    ccSubstance: '賽車油',
    ccActionUnit: '圈',
    ccWorkerA: '油量分類員',
    ccWorkerB: '加油技師',
    s1ContainerNoun: '油箱',
    s2TeamLabel: '紅藍賽車油箱',
    s3ItemNoun: '賽車油箱',
    s4RoundUnit: '圈',
    s5DebugNoun: '賽車油量',
  },
  {
    id: 'mushroom_bakery',
    worldLabel: '蘑菇王國點心舖',
    storyThemeLabel: '蘑菇點心舖派盤',
    hintLead: '切分蘑菇披薩與星星派時，',
    qaBadgePrefix: '點心鮮奶桶池',
    qaBarrelNoun: '點心鮮奶桶',
    qaLiquidTerm: '鮮奶量',
    ccCaseBadge: '點心舖矛盾法庭',
    ccContainer: '盒',
    ccPartUnit: '塊',
    ccSubstance: '星星派',
    ccActionUnit: '盤',
    ccWorkerA: '點心檢驗員',
    ccWorkerB: '烘焙助手',
    s1ContainerNoun: '星星派盤',
    s2TeamLabel: '蘑菇披薩與星星派',
    s3ItemNoun: '蘑菇派盤',
    s4RoundUnit: '盤',
    s5DebugNoun: '點心麵糊',
  },
  {
    id: 'volleyball_hydration',
    worldLabel: '熱血排球社補給站',
    storyThemeLabel: '排球社運動飲料壺',
    hintLead: '計算排球社飲料壺容量時，',
    qaBadgePrefix: '排球社飲料桶池',
    qaBarrelNoun: '運動飲料桶',
    qaLiquidTerm: '飲料量',
    ccCaseBadge: '排球社矛盾法庭',
    ccContainer: '壺',
    ccPartUnit: '格',
    ccSubstance: '運動飲料',
    ccActionUnit: '場',
    ccWorkerA: '補給管理員',
    ccWorkerB: '排球社經理',
    s1ContainerNoun: '運動飲料壺',
    s2TeamLabel: '主攻與舉球飲料壺',
    s3ItemNoun: '運動飲料壺',
    s4RoundUnit: '場',
    s5DebugNoun: '飲料補給量',
  },
  {
    id: 'space_ration',
    worldLabel: '火星太空站補給艙',
    storyThemeLabel: '火星補給艙儲水槽',
    hintLead: '分配火星補給艙刻度時，',
    qaBadgePrefix: '太空站補給桶池',
    qaBarrelNoun: '補給水槽桶',
    qaLiquidTerm: '儲水量',
    ccCaseBadge: '火星站矛盾法庭',
    ccContainer: '槽',
    ccPartUnit: '格',
    ccSubstance: '能量補給水',
    ccActionUnit: '天',
    ccWorkerA: '補給官',
    ccWorkerB: '太空站工程師',
    s1ContainerNoun: '儲水槽',
    s2TeamLabel: '主艙與備用能量槽',
    s3ItemNoun: '儲水補給槽',
    s4RoundUnit: '天',
    s5DebugNoun: '補給儲水量',
  },
] as const;

export const U9_SKIN_MAP: Readonly<Record<U9StorySkinId, U9StorySkinSpec>> = {
  pit_garage: U9_STORY_SKINS[0],
  mushroom_bakery: U9_STORY_SKINS[1],
  volleyball_hydration: U9_STORY_SKINS[2],
  space_ration: U9_STORY_SKINS[3],
};

export interface U9ThinkingSkinOptions {
  skinId?: U9StorySkinId;
  excludeSkinId?: U9StorySkinId;
}

export interface Unit09FractionCandidatePayload {
  value: FractionValue;
  totalCells: number;
}

export type Unit09QuestionAskerQuestion = QuestionAskerQuestion<Unit09FractionCandidatePayload> & {
  skinId: U9StorySkinId;
  storyContext: string;
};

export type Unit09ContradictionCourtQuestion = ContradictionCourtQuestion & {
  skinId: U9StorySkinId;
  storyContext: string;
};

const VISUAL_DENOMINATORS = [3, 4, 5, 6, 8] as const;
const TANK_CODES = ['1 號桶', '2 號桶', '3 號桶', '4 號桶', '5 號桶', '6 號桶'] as const;

function plainFractionLabel(v: FractionValue): string {
  if (v.whole > 0 && v.numerator > 0) return `${v.whole} 又 ${v.denominator} 分之 ${v.numerator}`;
  if (v.whole > 0) return `${v.whole}`;
  return `${v.denominator} 分之 ${v.numerator}`;
}

function fracSeg(value: FractionValue): ThinkingTextSegment {
  return { kind: 'fraction', value };
}

function txt(text: string): ThinkingTextSegment {
  return { kind: 'text', text };
}

function bold(text: string): ThinkingTextSegment {
  return { kind: 'strong', text };
}

function buildFractionPoolForDenominator(d: number): FractionValue[] {
  const pool: FractionValue[] = [];
  // 真分數（2～3 個）
  for (let n = 1; n < d; n++) {
    pool.push({ whole: 0, numerator: n, denominator: d });
  }
  // 等於 1 的假分數
  pool.push({ whole: 0, numerator: d, denominator: d });
  // 大於 1 的假分數（至多 2d + 2）
  for (let n = d + 1; n <= d * 2 + Math.min(2, d - 1); n++) {
    pool.push({ whole: 0, numerator: n, denominator: d });
  }
  // 帶分數（1 又 r 分之 d 與 2 又 r 分之 d）
  for (let r = 1; r < d; r++) {
    pool.push({ whole: 1, numerator: r, denominator: d });
    pool.push({ whole: 2, numerator: r, denominator: d });
  }
  // 整數桶（1 桶、2 桶）
  pool.push({ whole: 1, numerator: 0, denominator: d });
  pool.push({ whole: 2, numerator: 0, denominator: d });
  return pool;
}

function buildFractionPrompts(
  candidates: readonly QuestionAskerCandidate<Unit09FractionCandidatePayload>[],
  d: number,
  skin: U9StorySkinSpec
): QuestionAskerPrompt[] {
  const threshHalf: FractionValue = {
    whole: 1,
    numerator: Math.max(1, Math.floor(d * 0.5)),
    denominator: d,
  };
  const threshHalfCells = toTotalCells(threshHalf);
  const qty = skin.qaLiquidTerm;

  const defs: Array<{
    id: string;
    text: string;
    richSegments?: ThinkingTextSegment[];
    test: (p: Unit09FractionCandidatePayload) => boolean;
  }> = [
    {
      id: 'u9-q-proper',
      text: `${qty}不到 1 整桶（真分數）嗎？`,
      test: (p) => p.totalCells < d,
    },
    {
      id: 'u9-q-gt-one',
      text: `${qty}比 1 整桶多嗎？`,
      test: (p) => p.totalCells > d,
    },
    {
      id: 'u9-q-ge-two',
      text: `${qty}至少有 2 整桶嗎？`,
      test: (p) => p.totalCells >= d * 2,
    },
    {
      id: 'u9-q-exact-whole',
      text: `${qty}剛好是整數桶（沒多散格）嗎？`,
      test: (p) => p.totalCells % d === 0,
    },
    {
      id: 'u9-q-improper-notation',
      text: '現在是用「假分數」寫出來的嗎？',
      test: (p) => p.value.whole === 0 && p.value.numerator >= d,
    },
    {
      id: 'u9-q-mixed-notation',
      text: '現在是用「帶分數」寫出來的嗎？',
      test: (p) => p.value.whole > 0 && p.value.numerator > 0,
    },
    {
      id: 'u9-q-gt-thresh',
      text: `${qty}比 ${plainFractionLabel(threshHalf)} 桶多嗎？`,
      richSegments: [txt(`${qty}比`), fracSeg(threshHalf), txt('桶多嗎？')],
      test: (p) => p.totalCells > threshHalfCells,
    },
    {
      id: 'u9-q-cells-even',
      text: '全部拆成散格後，總格數是雙數嗎？',
      test: (p) => p.totalCells % 2 === 0,
    },
    {
      id: 'u9-q-num-gt-1',
      text: '分數線上的分子大於 1 嗎？',
      test: (p) => p.value.numerator > 1,
    },
  ];

  return defs.map((def) => ({
    id: def.id,
    text: def.text,
    richSegments: def.richSegments,
    truthByCandidateId: Object.fromEntries(candidates.map((c) => [c.id, def.test(c.payload)])),
  }));
}

/** 生成第 9 單元《分數》【3 問猜真相】題目（嚴守同分母、標準直式分數、零斜線、不約分） */
export function generateUnit09QuestionAsker(
  rng: ThinkingRngFn = Math.random,
  prevSignatures?: ReadonlySet<string>,
  skinOptions?: U9ThinkingSkinOptions
): Unit09QuestionAskerQuestion {
  const skin = skinOptions?.skinId
    ? U9_SKIN_MAP[skinOptions.skinId]
    : pickNextStorySkin(U9_STORY_SKINS, skinOptions?.excludeSkinId, rng);

  const [question] = generateFreshProcedural<Unit09QuestionAskerQuestion>({
    deckKey: 'math-4a-unit09:stage5:qa',
    count: 1,
    rng,
    prevSignatures,
    maxAttemptsPerItem: 28,
    getSignature: (q) => q.signature,
    generator: (r) => {
      for (let attempt = 0; attempt < 120; attempt++) {
        const d = thinkingPickOne(VISUAL_DENOMINATORS, r);
        const pool = buildFractionPoolForDenominator(d);

        // 刻意涵蓋真分數、假分數、帶分數與整數桶的多元記法
        const proper = thinkingPickOne(
          pool.filter((v) => v.whole === 0 && v.numerator < d),
          r
        );
        const improperOne: FractionValue = { whole: 0, numerator: d, denominator: d };
        const improperBig = thinkingPickOne(
          pool.filter((v) => v.whole === 0 && v.numerator > d),
          r
        );
        const mixedOne = thinkingPickOne(
          pool.filter((v) => v.whole === 1 && v.numerator > 0),
          r
        );
        const mixedTwo = thinkingPickOne(
          pool.filter((v) => v.whole === 2 && v.numerator > 0),
          r
        );
        const extras = thinkingShuffle(
          pool.filter(
            (v) =>
              ![proper, improperOne, improperBig, mixedOne, mixedTwo].some(
                (x) => x.whole === v.whole && x.numerator === v.numerator
              )
          ),
          r
        );
        const picked6 = thinkingShuffle(
          [proper, improperOne, improperBig, mixedOne, mixedTwo, extras[0]],
          r
        );

        const candidates: QuestionAskerCandidate<Unit09FractionCandidatePayload>[] = picked6.map(
          (value, idx) => ({
            id: `u9-qa-c-${idx}`,
            code: TANK_CODES[idx],
            label: `${plainFractionLabel(value)} 桶`,
            payload: { value, totalCells: toTotalCells(value) },
          })
        );
        const candIds = candidates.map((c) => c.id);
        const target = thinkingPickOne(candidates, r);
        const selected = selectSolvableQuestionSet(
          candIds,
          buildFractionPrompts(candidates, d, skin),
          target.id,
          r,
          5
        );
        if (!selected) continue;

        const keyOf = (v: FractionValue) => `${v.whole}_${v.numerator}_${v.denominator}`;
        const sig = `u9-qa-d${d}-${picked6.map(keyOf).sort().join('-')}-t-${keyOf(target.payload.value)}`;
        return {
          kind: 'question_asker' as const,
          id: sig,
          signature: sig,
          skinId: skin.id,
          storyContext: `${skin.worldLabel}：3 問找出秘密${skin.qaBarrelNoun}分數卡！`,
          themeBadge: `${skin.qaBadgePrefix}・1 桶 ${d} 格`,
          themeTitle: `${skin.worldLabel}：6 張分數卡 3 問推理`,
          maxQuestions: 3,
          candidates,
          questions: selected.questions,
          targetId: target.id,
          witnessQuestionIds: selected.witnessQuestionIds,
          revealSummary: `秘密${skin.qaBarrelNoun}是「${target.code}（${plainFractionLabel(target.payload.value)} 桶）」！`,
          revealSegments: [
            txt(`秘密${skin.qaBarrelNoun}就是「`),
            bold(target.code),
            txt('：'),
            fracSeg(target.payload.value),
            txt('桶」！'),
          ],
        };
      }

      const d = 4;
      const fbVals: FractionValue[] = thinkingShuffle(
        [
          { whole: 0, numerator: 3, denominator: d },
          { whole: 0, numerator: 4, denominator: d },
          { whole: 0, numerator: 7, denominator: d },
          { whole: 1, numerator: 1, denominator: d },
          { whole: 2, numerator: 2, denominator: d },
          { whole: 2, numerator: 0, denominator: d },
        ],
        r
      );
      const candidates = fbVals.map((value, idx) => ({
        id: `u9-qa-c-${idx}`,
        code: TANK_CODES[idx],
        label: `${plainFractionLabel(value)} 桶`,
        payload: { value, totalCells: toTotalCells(value) },
      }));
      const target = candidates[0];
      const selected = selectSolvableQuestionSet(
        candidates.map((c) => c.id),
        buildFractionPrompts(candidates, d, skin),
        target.id,
        r,
        5
      )!;
      const sig = `u9-qa-fb-${target.payload.value.whole}_${target.payload.value.numerator}`;
      return {
        kind: 'question_asker' as const,
        id: sig,
        signature: sig,
        skinId: skin.id,
        storyContext: `${skin.worldLabel}：3 問找出秘密${skin.qaBarrelNoun}分數卡！`,
        themeBadge: `${skin.qaBadgePrefix}・1 桶 ${d} 格`,
        themeTitle: `${skin.worldLabel}：6 張分數卡 3 問推理`,
        maxQuestions: 3,
        candidates,
        questions: selected.questions,
        targetId: target.id,
        witnessQuestionIds: selected.witnessQuestionIds,
        revealSummary: `秘密${skin.qaBarrelNoun}是「${target.code}（${plainFractionLabel(target.payload.value)} 桶）」！`,
        revealSegments: [
          txt(`秘密${skin.qaBarrelNoun}就是「`),
          bold(target.code),
          txt('：'),
          fracSeg(target.payload.value),
          txt('桶」！'),
        ],
      };
    },
  });
  return question;
}

/** 6 種第 9 單元動態隨機矛盾模板（全數採標準直式 <Fraction />、零斜線、雙見證驗證） */
export function generateUnit09ContradictionCourt(
  rng: ThinkingRngFn = Math.random,
  prevSignatures?: ReadonlySet<string>,
  skinOptions?: U9ThinkingSkinOptions
): Unit09ContradictionCourtQuestion {
  const skin = skinOptions?.skinId
    ? U9_SKIN_MAP[skinOptions.skinId]
    : pickNextStorySkin(U9_STORY_SKINS, skinOptions?.excludeSkinId, rng);
  const unit = skin.ccContainer;
  const part = skin.ccPartUnit;
  const item = skin.ccSubstance;

  const builders: Array<() => Unit09ContradictionCourtQuestion> = [
    // 模板 1：真分數 vs 滿 1 單位多散份
    () => {
      const d = thinkingPickOne(VISUAL_DENOMINATORS, rng);
      const r = thinkingRandInt(1, d - 1, rng);
      const mixedVal: FractionValue = { whole: 1, numerator: r, denominator: d };
      const properSample = d - 1;

      interface World {
        cells: number;
        denom: number;
      }
      const witness = verifyUniqueContradictionWitness<World>(
        [
          { id: 'c1', satisfies: (w) => w.cells > 0 && w.cells < w.denom },
          { id: 'c2', satisfies: (w) => w.cells === w.denom + r },
          { id: 'n1', satisfies: (w) => w.denom === d },
          { id: 'n2', satisfies: (w) => w.cells > 0 },
        ],
        ['c1', 'c2'],
        { cells: properSample, denom: d },
        { cells: d + r, denom: d },
        [1, properSample, d, d + r].map((cells) => ({ cells, denom: d }))
      );
      const sig = `u9-cc-proper-${d}-${r}`;
      const caseTitle = `${skin.worldLabel}：真分數紀錄打架了！`;
      return {
        ...buildShuffledContradictionQuestion({
          id: sig,
          signature: sig,
          templateId: 'u9_proper_vs_mixed_over_one',
          caseBadge: skin.ccCaseBadge,
          caseTitle,
          rawClues: [
            {
              id: 'c1',
              speaker: skin.ccWorkerA,
              text: `目前這批${item}是一個「真分數」（還不到 1 整${unit}）。`,
            },
            {
              id: 'c2',
              speaker: skin.ccWorkerB,
              text: `我剛剛裝滿 1 整${unit}又多 ${r} ${part}，共 ${plainFractionLabel(mixedVal)} ${unit}。`,
              richSegments: [
                txt(`我剛剛裝滿 1 整${unit}又多 ${r} ${part}，共`),
                fracSeg(mixedVal),
                txt(`${unit}。`),
              ],
            },
            { id: 'n1', speaker: '規格紀錄', text: `1 整${unit}${item}剛好平分成 ${d} ${part}。` },
            { id: 'n2', speaker: '現場盤點', text: `裡面確定有裝${item}，不是空的。` },
          ],
          conflictPair: ['c1', 'c2'],
          rawReasons: [
            {
              id: 'r-ok',
              isCorrect: true,
              text: `真分數代表不到 1 整${unit}（少於 ${d} ${part}），不可能滿 1 整${unit}又多 ${r} ${part}！`,
            },
            {
              id: 'r-d1',
              isCorrect: false,
              text: `因為 1 ${unit}分成 ${d} ${part}，所以永遠裝不滿 1 整${unit}。`,
            },
            {
              id: 'r-d2',
              isCorrect: false,
              text: `只要不是空的，裝多少${item}都算是真分數。`,
            },
          ],
          resolutionSummary: `真分數必須少於 1 整${unit}，與 ${plainFractionLabel(mixedVal)} ${unit}互相矛盾！`,
          resolutionSegments: [
            txt(`真分數必須少於 1 整${unit}，與`),
            fracSeg(mixedVal),
            txt(`${unit}（超過 1 ${unit}）互相矛盾！`),
          ],
          witnessVerified: witness.valid,
          rng,
        }),
        skinId: skin.id,
        storyContext: caseTitle,
      };
    },

    // 模板 2：假分數與帶分數互換時把商和餘數對調
    () => {
      const d = thinkingPickOne([4, 5, 6, 8], rng);
      const r = thinkingRandInt(2, d - 1, rng); // 確保 r >= 2 !== 1
      const impVal: FractionValue = { whole: 0, numerator: d + r, denominator: d };
      const trueMixed: FractionValue = { whole: 1, numerator: r, denominator: d };
      const swappedMixed: FractionValue = { whole: r, numerator: 1, denominator: d };
      const trueCells = d + r;
      const swappedCells = r * d + 1;

      interface World {
        cells: number;
        denom: number;
      }
      const witness = verifyUniqueContradictionWitness<World>(
        [
          { id: 'c1', satisfies: (w) => w.cells === trueCells },
          { id: 'c2', satisfies: (w) => w.cells === swappedCells },
          { id: 'n1', satisfies: (w) => w.denom === d },
          { id: 'n2', satisfies: (w) => w.cells > d },
        ],
        ['c1', 'c2'],
        { cells: trueCells, denom: d },
        { cells: swappedCells, denom: d },
        [trueCells, swappedCells].map((cells) => ({ cells, denom: d }))
      );
      const sig = `u9-cc-swap-${d}-${r}`;
      const caseTitle = `${skin.worldLabel}：帶分數換算打架了！`;
      return {
        ...buildShuffledContradictionQuestion({
          id: sig,
          signature: sig,
          templateId: 'u9_improper_mixed_swap',
          caseBadge: skin.ccCaseBadge,
          caseTitle,
          rawClues: [
            {
              id: 'c1',
              speaker: skin.ccWorkerA,
              text: `${item}總共是 ${plainFractionLabel(impVal)} ${unit}（共有 ${trueCells} ${part}）。`,
              richSegments: [
                txt(`${item}總共是`),
                fracSeg(impVal),
                txt(`${unit}（共有 ${trueCells} ${part}）。`),
              ],
            },
            {
              id: 'c2',
              speaker: skin.ccWorkerB,
              text: `分裝成帶分數後，剛好變成 ${plainFractionLabel(swappedMixed)} ${unit}！`,
              richSegments: [
                txt('分裝成帶分數後，剛好變成'),
                fracSeg(swappedMixed),
                txt(`${unit}！`),
              ],
            },
            { id: 'n1', speaker: '規格紀錄', text: `1 整${unit}${item}剛好平分成 ${d} ${part}。` },
            { id: 'n2', speaker: '總量檢查', text: `這批${item}總量確定超過 1 整${unit}。` },
          ],
          conflictPair: ['c1', 'c2'],
          rawReasons: [
            {
              id: 'r-ok',
              isCorrect: true,
              text: `${trueCells} ${part}只能裝滿 1 ${unit}剩 ${r} ${part}（${plainFractionLabel(trueMixed)} ${unit}），商和餘數寫反了！`,
              richSegments: [
                txt(`${trueCells} ${part}只能裝滿 1 ${unit}剩 ${r} ${part}（`),
                fracSeg(trueMixed),
                txt(`${unit}），不能把商和餘數寫反！`),
              ],
            },
            {
              id: 'r-d1',
              isCorrect: false,
              text: '假分數和帶分數不能互換，一定要留著散格。',
            },
            {
              id: 'r-d2',
              isCorrect: false,
              text: `換成帶分數後，分母也應該一起改成 ${trueCells} 才對。`,
            },
          ],
          resolutionSummary: `${trueCells} ${part}換算後是 ${plainFractionLabel(trueMixed)} ${unit}，不是 ${plainFractionLabel(swappedMixed)} ${unit}！`,
          resolutionSegments: [
            fracSeg(impVal),
            txt(`${unit}換算後是`),
            fracSeg(trueMixed),
            txt(`${unit}，不能把整數與餘數寫反！`),
          ],
          witnessVerified: witness.valid,
          rng,
        }),
        skinId: skin.id,
        storyContext: caseTitle,
      };
    },

    // 模板 3：1 整單位 d 份卻借 1 當 10
    () => {
      const d = thinkingPickOne([4, 5, 6, 8], rng);
      interface World {
        cellsPerBarrel: number;
        openedGain: number;
        isSameDenomSub: boolean;
        wasFullBeforeOpen: boolean;
      }
      const witness = verifyUniqueContradictionWitness<World>(
        [
          { id: 'c1', satisfies: (w) => w.cellsPerBarrel === d && w.openedGain === d },
          { id: 'c2', satisfies: (w) => w.openedGain === 10 },
          { id: 'n1', satisfies: (w) => w.isSameDenomSub },
          { id: 'n2', satisfies: (w) => w.wasFullBeforeOpen },
        ],
        ['c1', 'c2'],
        { cellsPerBarrel: d, openedGain: d, isSameDenomSub: true, wasFullBeforeOpen: true },
        { cellsPerBarrel: 10, openedGain: 10, isSameDenomSub: true, wasFullBeforeOpen: true },
        [{ cellsPerBarrel: d, openedGain: 10, isSameDenomSub: true, wasFullBeforeOpen: true }]
      );
      const sig = `u9-cc-borrow10-${d}`;
      const caseTitle = `${skin.worldLabel}：借位${part}數紀錄打架了！`;
      return {
        ...buildShuffledContradictionQuestion({
          id: sig,
          signature: sig,
          templateId: 'u9_borrow_as_ten',
          caseBadge: skin.ccCaseBadge,
          caseTitle,
          rawClues: [
            { id: 'c1', speaker: skin.ccWorkerA, text: `1 整${unit}${item}剛好平分成 ${d} ${part}（分母是 ${d}）。` },
            { id: 'c2', speaker: skin.ccWorkerB, text: `我拆開 1 整${unit}借位，散份區就多出 10 ${part}！` },
            { id: 'n1', speaker: '盤點任務', text: '這次正在做同分母帶分數減法（分子不夠減）。' },
            { id: 'n2', speaker: '出庫確認', text: `拆開借位前，那一整${unit}${item}是完全裝滿的。` },
          ],
          conflictPair: ['c1', 'c2'],
          rawReasons: [
            {
              id: 'r-ok',
              isCorrect: true,
              text: `1 整${unit}平分成 ${d} ${part}，拆開就是 ${d} ${part}，不是整數減法的「借 1 當 10」！`,
            },
            {
              id: 'r-d1',
              isCorrect: false,
              text: '只要遇到任何減法借位，永遠都是借 1 當 10。',
            },
            {
              id: 'r-d2',
              isCorrect: false,
              text: `帶分數不夠減時，不能拆開整${unit}來借位。`,
            },
          ],
          resolutionSummary: `分母是 ${d}，拆開 1 整${unit}會變成 ${d} ${part}，不是 10 ${part}！`,
          witnessVerified: witness.valid,
          rng,
        }),
        skinId: skin.id,
        storyContext: caseTitle,
      };
    },

    // 模板 4：分數乘整數把分母也乘大
    () => {
      const d = thinkingPickOne([3, 4, 5, 6], rng);
      const n = thinkingRandInt(1, d - 1, rng);
      const k = thinkingPickOne([2, 3], rng);
      const perLap: FractionValue = { whole: 0, numerator: n, denominator: d };
      const rightTotal: FractionValue = { whole: 0, numerator: n * k, denominator: d };
      const wrongTotal: FractionValue = { whole: 0, numerator: n * k, denominator: d * k };

      interface World {
        totalDenom: number;
        denomUnchanged: boolean;
        laps: number;
        equalEachLap: boolean;
      }
      const witness = verifyUniqueContradictionWitness<World>(
        [
          { id: 'c1', satisfies: (w) => w.denomUnchanged && w.totalDenom === d },
          { id: 'c2', satisfies: (w) => w.totalDenom === d * k },
          { id: 'n1', satisfies: (w) => w.laps === k },
          { id: 'n2', satisfies: (w) => w.equalEachLap },
        ],
        ['c1', 'c2'],
        { totalDenom: d, denomUnchanged: true, laps: k, equalEachLap: true },
        { totalDenom: d * k, denomUnchanged: false, laps: k, equalEachLap: true },
        [{ totalDenom: d * k, denomUnchanged: true, laps: k, equalEachLap: true }]
      );
      const sig = `u9-cc-mulden-${n}-${d}-${k}`;
      const caseTitle = `${skin.worldLabel}：整數倍分母打架了！`;
      return {
        ...buildShuffledContradictionQuestion({
          id: sig,
          signature: sig,
          templateId: 'u9_multiply_denominator',
          caseBadge: skin.ccCaseBadge,
          caseTitle,
          rawClues: [
            {
              id: 'c1',
              speaker: skin.ccWorkerA,
              text: `每 ${skin.ccActionUnit}用 ${plainFractionLabel(perLap)} ${unit}，全程規格（1 ${unit} ${d} ${part}）沒變。`,
              richSegments: [
                txt(`每 ${skin.ccActionUnit}用`),
                fracSeg(perLap),
                txt(`${unit}，全程規格（1 ${unit} ${d} ${part}）沒變。`),
              ],
            },
            {
              id: 'c2',
              speaker: skin.ccWorkerB,
              text: `${k} ${skin.ccActionUnit}把分子分母都乘 ${k}，共 ${plainFractionLabel(wrongTotal)} ${unit}！`,
              richSegments: [
                txt(`${k} ${skin.ccActionUnit}共需`),
                fracSeg(wrongTotal),
                txt(`${unit}（分子分母都乘 ${k}）！`),
              ],
            },
            { id: 'n1', speaker: '數量紀錄', text: `這次一共連續統計了 ${k} ${skin.ccActionUnit}。` },
            { id: 'n2', speaker: '現場核對', text: `每 1 ${skin.ccActionUnit}的${item}用量都完全一樣。` },
          ],
          conflictPair: ['c1', 'c2'],
          rawReasons: [
            {
              id: 'r-ok',
              isCorrect: true,
              text: `分數乘 ${k} 只有分子變 ${k} 倍，分母 ${d} 不變，應是 ${plainFractionLabel(rightTotal)} ${unit}！`,
              richSegments: [
                txt(`分數乘 ${k} 只有分子變 ${k} 倍，分母 ${d} 不變，應是`),
                fracSeg(rightTotal),
                txt(`${unit}！`),
              ],
            },
            {
              id: 'r-d1',
              isCorrect: false,
              text: `乘以 ${k} 時只有分母要乘 ${k}，分子不用改變。`,
            },
            {
              id: 'r-d2',
              isCorrect: false,
              text: `把分子分母都乘 ${k}，份量就會變成原來的 ${k} 倍多。`,
            },
          ],
          resolutionSummary: `分數乘整數時分母不變，${k} ${skin.ccActionUnit}應為 ${plainFractionLabel(rightTotal)} ${unit}！`,
          resolutionSegments: [
            txt(`規格沒變，${k} ${skin.ccActionUnit}應為`),
            fracSeg(rightTotal),
            txt(`${unit}，不能把分母也乘大！`),
          ],
          witnessVerified: witness.valid,
          rng,
        }),
        skinId: skin.id,
        storyContext: caseTitle,
      };
    },

    // 模板 5：同分母分數相加把分母也相加
    () => {
      const d = thinkingPickOne([3, 4, 5, 6, 8], rng);
      const n1 = thinkingRandInt(1, Math.max(1, d - 2), rng);
      const n2 = thinkingRandInt(1, d - n1, rng);
      const f1: FractionValue = { whole: 0, numerator: n1, denominator: d };
      const f2: FractionValue = { whole: 0, numerator: n2, denominator: d };
      const rightSum: FractionValue = { whole: 0, numerator: n1 + n2, denominator: d };
      const wrongSum: FractionValue = { whole: 0, numerator: n1 + n2, denominator: d * 2 };

      interface World {
        resultDenom: number;
        sameBarrelSpec: boolean;
        addedCells: number;
      }
      const witness = verifyUniqueContradictionWitness<World>(
        [
          { id: 'c1', satisfies: (w) => w.sameBarrelSpec && w.resultDenom === d },
          { id: 'c2', satisfies: (w) => w.resultDenom === d * 2 },
          { id: 'n1', satisfies: (w) => w.addedCells === n1 + n2 },
          { id: 'n2', satisfies: (w) => w.sameBarrelSpec || !w.sameBarrelSpec },
        ],
        ['c1', 'c2'],
        { resultDenom: d, sameBarrelSpec: true, addedCells: n1 + n2 },
        { resultDenom: d * 2, sameBarrelSpec: false, addedCells: n1 + n2 },
        [{ resultDenom: d * 2, sameBarrelSpec: true, addedCells: n1 + n2 }]
      );
      const sig = `u9-cc-addden-${d}-${n1}-${n2}`;
      const caseTitle = `${skin.worldLabel}：相加分母紀錄打架了！`;
      return {
        ...buildShuffledContradictionQuestion({
          id: sig,
          signature: sig,
          templateId: 'u9_add_denominators',
          caseBadge: skin.ccCaseBadge,
          caseTitle,
          rawClues: [
            {
              id: 'c1',
              speaker: skin.ccWorkerA,
              text: `先加 ${plainFractionLabel(f1)} ${unit}再加 ${plainFractionLabel(f2)} ${unit}，都是 1 ${unit}分 ${d} ${part}。`,
              richSegments: [
                txt('先加'),
                fracSeg(f1),
                txt(`${unit}再加`),
                fracSeg(f2),
                txt(`${unit}，都是 1 ${unit}平分 ${d} ${part}。`),
              ],
            },
            {
              id: 'c2',
              speaker: skin.ccWorkerB,
              text: `分子加分子、分母也相加，算出總共有 ${plainFractionLabel(wrongSum)} ${unit}！`,
              richSegments: [
                txt('把分子和分母都相加，算出總共有'),
                fracSeg(wrongSum),
                txt(`${unit}！`),
              ],
            },
            { id: 'n1', speaker: '刻度紀錄', text: `兩次合起來的份數一共是 ${n1 + n2} ${part}。` },
            { id: 'n2', speaker: '現場核對', text: `兩次加入的都是同一種${item}。` },
          ],
          conflictPair: ['c1', 'c2'],
          rawReasons: [
            {
              id: 'r-ok',
              isCorrect: true,
              text: `同分母相加只加分子，1 ${unit}仍是 ${d} ${part}，應是 ${plainFractionLabel(rightSum)} ${unit}！`,
              richSegments: [
                txt(`同分母相加只加分子，分母保持 ${d} 不變，應是`),
                fracSeg(rightSum),
                txt(`${unit}！`),
              ],
            },
            {
              id: 'r-d1',
              isCorrect: false,
              text: '只要兩個分數相加，分母也要跟著加起來才會變大。',
            },
            {
              id: 'r-d2',
              isCorrect: false,
              text: `因為兩次都是真分數，加起來的分母一定要變成 ${d * 2}。`,
            },
          ],
          resolutionSummary: `同分母分數相加時分母不變，應為 ${plainFractionLabel(rightSum)} ${unit}！`,
          resolutionSegments: [
            txt('同分母相加分母維持不變，合計應為'),
            fracSeg(rightSum),
            txt(`${unit}！`),
          ],
          witnessVerified: witness.valid,
          rng,
        }),
        skinId: skin.id,
        storyContext: caseTitle,
      };
    },

    // 模板 6：整數減真分數忘了借 1 整單位
    () => {
      const d = thinkingPickOne([3, 4, 5, 6, 8], rng);
      const n = thinkingRandInt(1, d - 1, rng);
      const whole = thinkingPickOne([2, 3, 4], rng);
      const subFrac: FractionValue = { whole: 0, numerator: n, denominator: d };
      const rightAns: FractionValue = { whole: whole - 1, numerator: d - n, denominator: d };
      const wrongAns: FractionValue = { whole, numerator: d - n, denominator: d };

      interface World {
        remainCells: number;
        usedPositive: boolean;
        startCells: number;
      }
      const startCells = whole * d;
      const rightCells = startCells - n;
      const wrongCells = whole * d + (d - n);
      const witness = verifyUniqueContradictionWitness<World>(
        [
          { id: 'c1', satisfies: (w) => w.usedPositive && w.remainCells === rightCells },
          { id: 'c2', satisfies: (w) => w.remainCells === wrongCells },
          { id: 'n1', satisfies: (w) => w.startCells === startCells },
          { id: 'n2', satisfies: (w) => w.remainCells > 0 },
        ],
        ['c1', 'c2'],
        { remainCells: rightCells, usedPositive: true, startCells },
        { remainCells: wrongCells, usedPositive: false, startCells },
        [{ remainCells: wrongCells, usedPositive: true, startCells }]
      );
      const sig = `u9-cc-wsub-${whole}-${n}-${d}`;
      const caseTitle = `${skin.worldLabel}：整數減分數打架了！`;
      return {
        ...buildShuffledContradictionQuestion({
          id: sig,
          signature: sig,
          templateId: 'u9_whole_minus_forgot_borrow',
          caseBadge: skin.ccCaseBadge,
          caseTitle,
          rawClues: [
            {
              id: 'c1',
              speaker: skin.ccWorkerA,
              text: `原有 ${whole} 整${unit}${item}，用掉 ${plainFractionLabel(subFrac)} ${unit}後，剩餘應少於 ${whole} ${unit}。`,
              richSegments: [
                txt(`原有 ${whole} 整${unit}${item}，用掉`),
                fracSeg(subFrac),
                txt(`${unit}後，剩餘一定比 ${whole} 整${unit}少。`),
              ],
            },
            {
              id: 'c2',
              speaker: skin.ccWorkerB,
              text: `扣完後我寫下還剩下 ${plainFractionLabel(wrongAns)} ${unit}${item}！`,
              richSegments: [
                txt('扣完後我算出還剩下'),
                fracSeg(wrongAns),
                txt(`${unit}${item}！`),
              ],
            },
            { id: 'n1', speaker: '出庫單', text: `原本滿滿裝了 ${whole} 整${unit}（1 ${unit} ${d} ${part}）。` },
            { id: 'n2', speaker: '巡檢員', text: `用完後還有剩餘${item}，沒有見底。` },
          ],
          conflictPair: ['c1', 'c2'],
          rawReasons: [
            {
              id: 'r-ok',
              isCorrect: true,
              text: `從 ${whole} 整${unit}拆開 1 ${unit}去減後，整數變 ${whole - 1}，剩 ${plainFractionLabel(rightAns)} ${unit}！`,
              richSegments: [
                txt(`拆開 1 整${unit}去減後整數只剩 ${whole - 1}，答案是`),
                fracSeg(rightAns),
                txt(`${unit}，不可能比 ${whole} ${unit}還多！`),
              ],
            },
            {
              id: 'r-d1',
              isCorrect: false,
              text: `整數 ${whole} 減去真分數時，整數部分永遠保持 ${whole} 不用減少。`,
            },
            {
              id: 'r-d2',
              isCorrect: false,
              text: `整數${unit}沒有寫出分母，所以不能減去分數。`,
            },
          ],
          resolutionSummary: `整數減真分數須借出 1 整${unit}，剩餘應為 ${plainFractionLabel(rightAns)} ${unit}！`,
          resolutionSegments: [
            txt(`整數借 1 ${unit}換成散份後再減，正確剩餘為`),
            fracSeg(rightAns),
            txt(`${unit}！`),
          ],
          witnessVerified: witness.valid,
          rng,
        }),
        skinId: skin.id,
        storyContext: caseTitle,
      };
    },
  ];

  const [question] = generateFreshProcedural<Unit09ContradictionCourtQuestion>({
    deckKey: 'math-4a-unit09:stage5:cc',
    count: 1,
    rng,
    prevSignatures,
    maxAttemptsPerItem: 24,
    getSignature: (q) => q.signature,
    generator: () => {
      const [builderIdx] = drawFreshItems({
        deckKey: 'math-4a-unit09:stage5:cc:templates',
        pool: builders.map((_, idx) => idx),
        getId: (idx) => `u9-cc-t-${idx}`,
        count: 1,
        rng,
      });
      return builders[builderIdx]();
    },
  });
  return question;
}
