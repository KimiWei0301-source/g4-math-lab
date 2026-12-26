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
import type { FractionValue } from '../../../types/fraction';
import { toTotalCells } from '../../../utils/fractionMath';

export interface Unit09FractionCandidatePayload {
  value: FractionValue;
  totalCells: number;
}

export type Unit09QuestionAskerQuestion = QuestionAskerQuestion<Unit09FractionCandidatePayload>;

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
  // 帶分數（1 又 r/d 與 2 又 r/d）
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
  d: number
): QuestionAskerPrompt[] {
  const threshHalf: FractionValue = {
    whole: 1,
    numerator: Math.max(1, Math.floor(d * 0.5)),
    denominator: d,
  };
  const threshHalfCells = toTotalCells(threshHalf);

  const defs: Array<{
    id: string;
    text: string;
    richSegments?: ThinkingTextSegment[];
    test: (p: Unit09FractionCandidatePayload) => boolean;
  }> = [
    {
      id: 'u9-q-proper',
      text: '油量不到 1 整桶（真分數）嗎？',
      test: (p) => p.totalCells < d,
    },
    {
      id: 'u9-q-gt-one',
      text: '油量比 1 整桶多嗎？',
      test: (p) => p.totalCells > d,
    },
    {
      id: 'u9-q-ge-two',
      text: '油量至少有 2 整桶嗎？',
      test: (p) => p.totalCells >= d * 2,
    },
    {
      id: 'u9-q-exact-whole',
      text: '油量剛好是整數桶（沒多散格）嗎？',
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
      text: `油量比 ${plainFractionLabel(threshHalf)} 桶多嗎？`,
      richSegments: [txt('油量比'), fracSeg(threshHalf), txt('桶多嗎？')],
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
  prevSignatures?: ReadonlySet<string>
): Unit09QuestionAskerQuestion {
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
          buildFractionPrompts(candidates, d),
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
          themeBadge: `1 桶 ${d} 格油箱池`,
          themeTitle: '6 張同分母分數卡・點卡面手動排除',
          maxQuestions: 3,
          candidates,
          questions: selected.questions,
          targetId: target.id,
          witnessQuestionIds: selected.witnessQuestionIds,
          revealSummary: `秘密油箱是「${target.code}（${plainFractionLabel(target.payload.value)} 桶）」！`,
          revealSegments: [
            txt('秘密油箱就是「'),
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
        buildFractionPrompts(candidates, d),
        target.id,
        r,
        5
      )!;
      const sig = `u9-qa-fb-${target.payload.value.whole}_${target.payload.value.numerator}`;
      return {
        kind: 'question_asker' as const,
        id: sig,
        signature: sig,
        themeBadge: `1 桶 ${d} 格油箱池`,
        themeTitle: '6 張同分母分數卡・點卡面手動排除',
        maxQuestions: 3,
        candidates,
        questions: selected.questions,
        targetId: target.id,
        witnessQuestionIds: selected.witnessQuestionIds,
        revealSummary: `秘密油箱是「${target.code}（${plainFractionLabel(target.payload.value)} 桶）」！`,
        revealSegments: [
          txt('秘密油箱就是「'),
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

/** 4 種第 9 單元動態隨機矛盾模板（全數採標準直式 <Fraction />、零斜線、雙見證驗證） */
export function generateUnit09ContradictionCourt(
  rng: ThinkingRngFn = Math.random,
  prevSignatures?: ReadonlySet<string>
): ContradictionCourtQuestion {
  const builders: Array<() => ContradictionCourtQuestion> = [
    // 模板 1：真分數油箱 vs 滿 1 桶多散格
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
      return buildShuffledContradictionQuestion({
        id: sig,
        signature: sig,
        templateId: 'u9_proper_vs_mixed_over_one',
        caseBadge: '維修站矛盾法庭',
        caseTitle: '賽車油箱的真分數紀錄打架了！',
        rawClues: [
          {
            id: 'c1',
            speaker: '油量分類員',
            text: '目前油箱裡的油量是一個「真分數」（還不到 1 整桶）。',
          },
          {
            id: 'c2',
            speaker: '加油技師',
            text: `我剛剛裝滿 1 整桶又多倒 ${r} 格，共 ${plainFractionLabel(mixedVal)} 桶。`,
            richSegments: [
              txt(`我剛剛裝滿 1 整桶又多 ${r} 格，共`),
              fracSeg(mixedVal),
              txt('桶。'),
            ],
          },
          { id: 'n1', speaker: '油桶規格', text: `這台賽車 1 整桶油剛好平分成 ${d} 格。` },
          { id: 'n2', speaker: '儀表感測', text: '油箱裡面確定有裝油，不是空的。' },
        ],
        conflictPair: ['c1', 'c2'],
        rawReasons: [
          {
            id: 'r-ok',
            isCorrect: true,
            text: `真分數代表油量少於 1 整桶（不到 ${d} 格），不可能同時滿 1 整桶又多 ${r} 格！`,
          },
          {
            id: 'r-d1',
            isCorrect: false,
            text: `因為 1 桶分成 ${d} 格，所以永遠裝不滿 1 整桶。`,
          },
          {
            id: 'r-d2',
            isCorrect: false,
            text: '只要油箱不是空的，裝多少油都算是真分數。',
          },
        ],
        resolutionSummary: `真分數必須小於 1 整桶，與裝了 ${plainFractionLabel(mixedVal)} 桶互相矛盾！`,
        resolutionSegments: [
          txt('真分數必須少於 1 整桶，與'),
          fracSeg(mixedVal),
          txt('桶（超過 1 桶）互相矛盾！'),
        ],
        witnessVerified: witness.valid,
        rng,
      });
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
      return buildShuffledContradictionQuestion({
        id: sig,
        signature: sig,
        templateId: 'u9_improper_mixed_swap',
        caseBadge: '維修站矛盾法庭',
        caseTitle: '封箱打包的帶分數紀錄打架了！',
        rawClues: [
          {
            id: 'c1',
            speaker: '散格油表',
            text: `油量總共是 ${plainFractionLabel(impVal)} 桶（共有 ${trueCells} 格）。`,
            richSegments: [
              txt('油量總共是'),
              fracSeg(impVal),
              txt(`桶（共有 ${trueCells} 格）。`),
            ],
          },
          {
            id: 'c2',
            speaker: '菜鳥打包員',
            text: `封箱打包成帶分數後，剛好變成 ${plainFractionLabel(swappedMixed)} 桶！`,
            richSegments: [
              txt('封箱打包成帶分數後，剛好變成'),
              fracSeg(swappedMixed),
              txt('桶！'),
            ],
          },
          { id: 'n1', speaker: '油桶規格', text: `1 整桶油剛好平分成 ${d} 格。` },
          { id: 'n2', speaker: '油量監測', text: '這批油總量確定超過 1 整桶。' },
        ],
        conflictPair: ['c1', 'c2'],
        rawReasons: [
          {
            id: 'r-ok',
            isCorrect: true,
            text: `${trueCells} 格只能裝滿 1 桶剩 ${r} 格（${plainFractionLabel(trueMixed)} 桶），不能把整數桶和餘數散格寫反！`,
            richSegments: [
              txt(`${trueCells} 格只能裝滿 1 桶剩 ${r} 格（`),
              fracSeg(trueMixed),
              txt('桶），不能把商和餘數寫反！'),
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
            text: `打包後分母應該也要一起改成 ${trueCells} 才對。`,
          },
        ],
        resolutionSummary: `${trueCells} 格打包後是 ${plainFractionLabel(trueMixed)} 桶，不是 ${plainFractionLabel(swappedMixed)} 桶！`,
        resolutionSegments: [
          fracSeg(impVal),
          txt('桶封箱後是'),
          fracSeg(trueMixed),
          txt('桶，不能把整數與散格寫反！'),
        ],
        witnessVerified: witness.valid,
        rng,
      });
    },

    // 模板 3：1 桶 d 格卻借 1 當 10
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
      return buildShuffledContradictionQuestion({
        id: sig,
        signature: sig,
        templateId: 'u9_borrow_as_ten',
        caseBadge: '維修站矛盾法庭',
        caseTitle: '開蓋借位的油格數量打架了！',
        rawClues: [
          { id: 'c1', speaker: '油桶廠牌', text: `這台車 1 整桶油剛好平分成 ${d} 格（分母是 ${d}）。` },
          { id: 'c2', speaker: '菜鳥工程師', text: '我打開 1 整桶來借位，散格區就多出 10 格油！' },
          { id: 'n1', speaker: '進站任務', text: '這次正在做同分母帶分數減法（散格不夠減）。' },
          { id: 'n2', speaker: '封箱確認', text: '打開借位之前，那一整桶油是完全裝滿的。' },
        ],
        conflictPair: ['c1', 'c2'],
        rawReasons: [
          {
            id: 'r-ok',
            isCorrect: true,
            text: `1 整桶平分成 ${d} 格，開蓋倒出來就是 ${d} 格，不是整數減法的「借 1 當 10」！`,
          },
          {
            id: 'r-d1',
            isCorrect: false,
            text: '只要遇到任何減法借位，永遠都是借 1 當 10。',
          },
          {
            id: 'r-d2',
            isCorrect: false,
            text: '帶分數散格不夠減時，不能打開整桶借位。',
          },
        ],
        resolutionSummary: `分母是 ${d}，打開 1 整桶會倒出 ${d} 格，不是 10 格！`,
        witnessVerified: witness.valid,
        rng,
      });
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
      return buildShuffledContradictionQuestion({
        id: sig,
        signature: sig,
        templateId: 'u9_multiply_denominator',
        caseBadge: '維修站矛盾法庭',
        caseTitle: '衝刺賽的總耗油分母打架了！',
        rawClues: [
          {
            id: 'c1',
            speaker: '規格組長',
            text: `每圈耗油 ${plainFractionLabel(perLap)} 桶，全程油桶規格（1 桶 ${d} 格）完全沒換。`,
            richSegments: [
              txt('每圈耗油'),
              fracSeg(perLap),
              txt(`桶，油桶規格（1 桶 ${d} 格）完全沒換。`),
            ],
          },
          {
            id: 'c2',
            speaker: '菜鳥算油師',
            text: `跑完 ${k} 圈分子分母都乘 ${k}，總耗油是 ${plainFractionLabel(wrongTotal)} 桶！`,
            richSegments: [
              txt(`跑完 ${k} 圈總耗油是`),
              fracSeg(wrongTotal),
              txt('桶（分子分母都乘了 ' + k + '）！'),
            ],
          },
          { id: 'n1', speaker: '賽事紀錄', text: `這場衝刺賽一共跑了 ${k} 圈。` },
          { id: 'n2', speaker: '引擎監控', text: '每一圈的耗油量都一模一樣。' },
        ],
        conflictPair: ['c1', 'c2'],
        rawReasons: [
          {
            id: 'r-ok',
            isCorrect: true,
            text: `分數乘以 ${k} 只有份數（分子）變 ${k} 倍，1 桶還是 ${d} 格，應該是 ${plainFractionLabel(rightTotal)} 桶！`,
            richSegments: [
              txt(`分數乘以 ${k} 只有分子變 ${k} 倍，分母 ${d} 不變，應是`),
              fracSeg(rightTotal),
              txt('桶！'),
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
            text: `把分子分母都乘 ${k}，油量就會變成原來的 ${k} 倍多。`,
          },
        ],
        resolutionSummary: `分數乘整數時分母不變，${k} 圈耗油應為 ${plainFractionLabel(rightTotal)} 桶！`,
        resolutionSegments: [
          txt(`油桶規格沒變，跑 ${k} 圈耗油應為`),
          fracSeg(rightTotal),
          txt('桶，不能把分母也乘大！'),
        ],
        witnessVerified: witness.valid,
        rng,
      });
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
      return buildShuffledContradictionQuestion({
        id: sig,
        signature: sig,
        templateId: 'u9_add_denominators',
        caseBadge: '維修站矛盾法庭',
        caseTitle: '烘焙坊鮮奶量杯相加的分母紀錄打架了！',
        rawClues: [
          {
            id: 'c1',
            speaker: '量杯規格卡',
            text: `先倒 ${plainFractionLabel(f1)} 杯再倒 ${plainFractionLabel(f2)} 杯，全程都是 1 杯分成 ${d} 格的同規格量杯。`,
            richSegments: [
              txt('先倒'),
              fracSeg(f1),
              txt('杯再倒'),
              fracSeg(f2),
              txt(`杯，全程都是 1 杯分成 ${d} 格的同規格量杯。`),
            ],
          },
          {
            id: 'c2',
            speaker: '廚房筆記',
            text: `把分子加分子、分母加分母，算出來總共有 ${plainFractionLabel(wrongSum)} 杯！`,
            richSegments: [
              txt('把分子加分子、分母也相加，算出總共有'),
              fracSeg(wrongSum),
              txt('杯！'),
            ],
          },
          { id: 'n1', speaker: '刻度紀錄', text: `兩次倒進去的散格合起來一共是 ${n1 + n2} 格。` },
          { id: 'n2', speaker: '烘焙師', text: '兩次倒入的都是同一種鮮奶。' },
        ],
        conflictPair: ['c1', 'c2'],
        rawReasons: [
          {
            id: 'r-ok',
            isCorrect: true,
            text: `同分母分數相加只把分子（格數）相加，1 杯仍是 ${d} 格，分母保持 ${d}，應是 ${plainFractionLabel(rightSum)} 杯！`,
            richSegments: [
              txt(`同分母相加只加分子，分母保持 ${d} 不變，應是`),
              fracSeg(rightSum),
              txt('杯！'),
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
        resolutionSummary: `同分母分數相加時分母不變，應為 ${plainFractionLabel(rightSum)} 杯！`,
        resolutionSegments: [
          txt('同分母相加分母維持不變，合計應為'),
          fracSeg(rightSum),
          txt('杯！'),
        ],
        witnessVerified: witness.valid,
        rng,
      });
    },

    // 模板 6：整數減真分數忘了借 1 整桶（例如 3 - 2/5 錯寫成 3 又 2/5 或 3 又 3/5）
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
      return buildShuffledContradictionQuestion({
        id: sig,
        signature: sig,
        templateId: 'u9_whole_minus_forgot_borrow',
        caseBadge: '維修站矛盾法庭',
        caseTitle: '星狐訓練營能量桶扣油後的剩餘量打架了！',
        rawClues: [
          {
            id: 'c1',
            speaker: '能量槽感應器',
            text: `原本有 ${whole} 整桶能量，用掉 ${plainFractionLabel(subFrac)} 桶後，剩餘量應該比 ${whole} 整桶少。`,
            richSegments: [
              txt(`原本有 ${whole} 整桶能量，用掉`),
              fracSeg(subFrac),
              txt(`桶後，剩餘量一定比 ${whole} 整桶少。`),
            ],
          },
          {
            id: 'c2',
            speaker: '倉管紀錄單',
            text: `扣完後我寫下還剩下 ${plainFractionLabel(wrongAns)} 桶能量！`,
            richSegments: [
              txt('扣完後我算出還剩下'),
              fracSeg(wrongAns),
              txt('桶能量！'),
            ],
          },
          { id: 'n1', speaker: '出庫單', text: `出發前桶子裡滿滿裝了 ${whole} 整桶（1 桶 ${d} 格）。` },
          { id: 'n2', speaker: '巡檢員', text: '用完後桶子裡還有剩餘能量，沒有空桶。' },
        ],
        conflictPair: ['c1', 'c2'],
        rawReasons: [
          {
            id: 'r-ok',
            isCorrect: true,
            text: `從 ${whole} 整桶打開 1 桶去減後，整數部會從 ${whole} 變成 ${whole - 1}，剩下 ${plainFractionLabel(rightAns)} 桶，不可能比 ${whole} 桶還多！`,
            richSegments: [
              txt(`打開 1 整桶去減後整數部只剩 ${whole - 1}，答案是`),
              fracSeg(rightAns),
              txt(`桶，不可能比 ${whole} 桶還多！`),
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
            text: '整數桶沒有寫出分母，所以不能減去分數。',
          },
        ],
        resolutionSummary: `整數減真分數須借出 1 整桶，剩餘應為 ${plainFractionLabel(rightAns)} 桶！`,
        resolutionSegments: [
          txt('整數借 1 桶換成散格後再減，正確剩餘量為'),
          fracSeg(rightAns),
          txt('桶！'),
        ],
        witnessVerified: witness.valid,
        rng,
      });
    },
  ];

  const [question] = generateFreshProcedural<ContradictionCourtQuestion>({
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
