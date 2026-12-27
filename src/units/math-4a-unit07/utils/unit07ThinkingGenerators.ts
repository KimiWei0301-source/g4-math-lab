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
} from '../../../components/thinking';
import { drawFreshItems, generateFreshProcedural } from '../../../utils/antiRepeatDeck';
import { formatCentis, splitCentis, toCentis } from '../../../utils/decimalMath';

export interface Unit07DecimalCandidatePayload {
  /** 純百分位整數，絕不使用浮點數比較 */
  centis: number;
  display: string;
}

export type Unit07QuestionAskerQuestion = QuestionAskerQuestion<Unit07DecimalCandidatePayload>;

const CHIP_CODES = ['1 號車', '2 號車', '3 號車', '4 號車', '5 號車', '6 號車'] as const;

function buildDecimalPrompts(
  candidates: readonly QuestionAskerCandidate<Unit07DecimalCandidatePayload>[]
): QuestionAskerPrompt[] {
  const defs: Array<{ id: string; text: string; test: (centis: number) => boolean }> = [
    {
      id: 'u7-q-fast-150',
      text: '比 1.50 秒快（秒數小於 1.50）嗎？',
      test: (c) => c < 150,
    },
    {
      id: 'u7-q-fast-200',
      text: '比 2.00 秒快（秒數小於 2.00）嗎？',
      test: (c) => c < 200,
    },
    {
      id: 'u7-q-fast-250',
      text: '比 2.50 秒快（秒數小於 2.50）嗎？',
      test: (c) => c < 250,
    },
    {
      id: 'u7-q-t-zero',
      text: '十分位數字是 0 嗎？',
      test: (c) => splitCentis(c).tenths === 0,
    },
    {
      id: 'u7-q-t-ge5',
      text: '十分位數字大於或等於 5 嗎？',
      test: (c) => splitCentis(c).tenths >= 5,
    },
    {
      id: 'u7-q-h-zero',
      text: '百分位數字是 0（末尾為 0）嗎？',
      test: (c) => splitCentis(c).hundredths === 0,
    },
    {
      id: 'u7-q-h-ge5',
      text: '百分位數字大於或等於 5 嗎？',
      test: (c) => splitCentis(c).hundredths >= 5,
    },
    {
      id: 'u7-q-h-gt-t',
      text: '百分位數字比十分位數字大嗎？',
      test: (c) => {
        const s = splitCentis(c);
        return s.hundredths > s.tenths;
      },
    },
    {
      id: 'u7-q-h-even',
      text: '百分位數字是雙數（0、2、4、6、8）嗎？',
      test: (c) => splitCentis(c).hundredths % 2 === 0,
    },
  ];

  return defs.map((d) => ({
    id: d.id,
    text: d.text,
    truthByCandidateId: Object.fromEntries(candidates.map((c) => [c.id, d.test(c.payload.centis)])),
  }));
}

function sampleSixDistinctCentis(rng: ThinkingRngFn): number[] {
  const chosen = new Set<number>();
  // 刻意混入 1 個十分位為 0（如 1.08）與 1 個末尾為 0（如 2.40，避開 1.50/2.00/2.50 門檻）強化位值感
  chosen.add(toCentis(thinkingPickOne([1, 2, 3], rng), 0, thinkingRandInt(2, 9, rng)));
  chosen.add(toCentis(thinkingPickOne([1, 2, 3], rng), thinkingPickOne([1, 2, 3, 4, 6, 7, 8, 9], rng), 0));

  while (chosen.size < 6) {
    const ones = thinkingPickOne([0, 1, 2, 3], rng);
    const tenths = thinkingRandInt(0, 9, rng);
    const hundredths = thinkingRandInt(0, 9, rng);
    const val = toCentis(ones, tenths, hundredths);
    if (val < 30 || val === 150 || val === 200 || val === 250) continue;
    chosen.add(val);
  }
  return thinkingShuffle(Array.from(chosen), rng);
}

/** 生成第 7 單元《小數》【3 問猜真相】題目（純 centis 整數零浮點誤差） */
export function generateUnit07QuestionAsker(
  rng: ThinkingRngFn = Math.random,
  prevSignatures?: ReadonlySet<string>
): Unit07QuestionAskerQuestion {
  const [question] = generateFreshProcedural<Unit07QuestionAskerQuestion>({
    deckKey: 'math-4a-unit07:stage5:qa',
    count: 1,
    rng,
    prevSignatures,
    maxAttemptsPerItem: 28,
    getSignature: (q) => q.signature,
    generator: (r) => {
      for (let attempt = 0; attempt < 120; attempt++) {
        const values = sampleSixDistinctCentis(r);
        const candidates: QuestionAskerCandidate<Unit07DecimalCandidatePayload>[] = values.map(
          (centis, idx) => {
            const display = formatCentis(centis, { fixedTwo: true });
            return {
              id: `u7-qa-c-${idx}`,
              code: CHIP_CODES[idx],
              label: `${display} 秒`,
              payload: { centis, display },
            };
          }
        );
        const candIds = candidates.map((c) => c.id);
        const target = thinkingPickOne(candidates, r);
        const selected = selectSolvableQuestionSet(
          candIds,
          buildDecimalPrompts(candidates),
          target.id,
          r,
          5
        );
        if (!selected) continue;

        const sig = `u7-qa-${[...values].sort((a, b) => a - b).join('_')}-t-${target.payload.centis}`;
        return {
          kind: 'question_asker' as const,
          id: sig,
          signature: sig,
          themeBadge: 'F1 計時晶片池',
          themeTitle: '6 筆二位小數秒數・點卡面手動排除',
          maxQuestions: 3,
          candidates,
          questions: selected.questions,
          targetId: target.id,
          witnessQuestionIds: selected.witnessQuestionIds,
          revealSummary: `秘密計時晶片是「${target.code}（${target.payload.display} 秒）」！`,
        };
      }

      // 驗證過的決定性保底組合
      const fbVals = thinkingShuffle([84, 108, 165, 207, 240, 362], r);
      const candidates = fbVals.map((centis, idx) => {
        const display = formatCentis(centis, { fixedTwo: true });
        return {
          id: `u7-qa-c-${idx}`,
          code: CHIP_CODES[idx],
          label: `${display} 秒`,
          payload: { centis, display },
        };
      });
      const target = candidates[0];
      const selected = selectSolvableQuestionSet(
        candidates.map((c) => c.id),
        buildDecimalPrompts(candidates),
        target.id,
        r,
        5
      )!;
      const sig = `u7-qa-fb-${target.payload.centis}`;
      return {
        kind: 'question_asker' as const,
        id: sig,
        signature: sig,
        themeBadge: 'F1 計時晶片池',
        themeTitle: '6 筆二位小數秒數・點卡面手動排除',
        maxQuestions: 3,
        candidates,
        questions: selected.questions,
        targetId: target.id,
        witnessQuestionIds: selected.witnessQuestionIds,
        revealSummary: `秘密計時晶片是「${target.code}（${target.payload.display} 秒）」！`,
      };
    },
  });
  return question;
}

/** 6 種第 7 單元動態隨機矛盾模板（純 centis 整數零浮點，皆附雙見證世界驗證） */
export function generateUnit07ContradictionCourt(
  rng: ThinkingRngFn = Math.random,
  prevSignatures?: ReadonlySet<string>
): ContradictionCourtQuestion {
  const templatePool: readonly {
    templateId: string;
    build: (r: ThinkingRngFn) => ContradictionCourtQuestion;
  }[] = [
    // 模板 1：比基準 1.2 秒快 vs 實際跑了 1.25 秒
    {
      templateId: 'u7_faster_but_larger_sec',
      build: (r) => {
        const whole = thinkingPickOne([1, 2, 3], r);
        const tenths = thinkingRandInt(1, 8, r);
        const baseCentis = toCentis(whole, tenths, 0);
        const extra = thinkingRandInt(3, 9, r);
        const slowerCentis = baseCentis + extra;
        const baseText = `${whole}.${tenths}`;
        const slowerText = formatCentis(slowerCentis, { fixedTwo: true });

        interface World {
          redCentis: number;
          sameTrack: boolean;
          precisionHundredth: boolean;
        }
        const witness = verifyUniqueContradictionWitness<World>(
          [
            { id: 'c1', satisfies: (w) => w.redCentis < baseCentis },
            { id: 'c2', satisfies: (w) => w.redCentis === slowerCentis },
            { id: 'n1', satisfies: (w) => w.sameTrack },
            { id: 'n2', satisfies: (w) => w.precisionHundredth },
          ],
          ['c1', 'c2'],
          { redCentis: baseCentis - 4, sameTrack: true, precisionHundredth: true },
          { redCentis: slowerCentis, sameTrack: true, precisionHundredth: true },
          [baseCentis - 10, baseCentis, slowerCentis, slowerCentis + 5].map((redCentis) => ({
            redCentis,
            sameTrack: true,
            precisionHundredth: true,
          }))
        );
        const sig = `u7-cc-fast-${baseCentis}-${slowerCentis}`;
        return buildShuffledContradictionQuestion({
          id: sig,
          signature: sig,
          templateId: 'u7_faster_but_larger_sec',
          caseBadge: '計時塔矛盾法庭',
          caseTitle: '紅車排位賽的快慢紀錄打架了！',
          rawClues: [
            { id: 'c1', speaker: '車隊廣播', text: `紅車這一段比基準時間 ${baseText} 秒還要快！` },
            { id: 'c2', speaker: '電子碼表', text: `紅車這一段實際跑了 ${slowerText} 秒。` },
            { id: 'n1', speaker: '賽道裁判', text: '基準時間與紅車都是測量同一段賽道。' },
            { id: 'n2', speaker: '計時工程師', text: '計時器精準到百分位（0.01 秒）。' },
          ],
          conflictPair: ['c1', 'c2'],
          rawReasons: [
            {
              id: 'r-ok',
              isCorrect: true,
              text: `跑越快代表花的秒數越少！${slowerText} 秒比 ${baseText}0 秒多（比較慢），不可能比 ${baseText} 秒快！`,
            },
            {
              id: 'r-d1',
              isCorrect: false,
              text: `${baseText} 秒只有一位小數，不能和二位小數 ${slowerText} 秒比大小。`,
            },
            {
              id: 'r-d2',
              isCorrect: false,
              text: '賽車跑得越快，碼表顯示的秒數應該越大才對。',
            },
          ],
          resolutionSummary: `賽車跑越快秒數越少，${slowerText} 秒比 ${baseText}0 秒多，所以比較慢！`,
          witnessVerified: witness.valid,
          rng: r,
        });
      },
    },

    // 模板 2：公尺公分換算漏寫十分位 0（如 1 公尺 6 公分 vs 1.6 公尺）
    {
      templateId: 'u7_meter_cm_missing_zero',
      build: (r) => {
        const m = thinkingPickOne([1, 2, 3], r);
        const cm = thinkingRandInt(2, 9, r);
        const trueCentis = m * 100 + cm;
        const wrongCentis = m * 100 + cm * 10;

        interface World {
          lengthCm: number;
          longerThanM: boolean;
          rulerInCm: boolean;
        }
        const witness = verifyUniqueContradictionWitness<World>(
          [
            { id: 'c1', satisfies: (w) => w.lengthCm === trueCentis },
            { id: 'c2', satisfies: (w) => w.lengthCm === wrongCentis },
            { id: 'n1', satisfies: (w) => w.longerThanM && w.lengthCm > m * 100 },
            { id: 'n2', satisfies: (w) => w.rulerInCm },
          ],
          ['c1', 'c2'],
          { lengthCm: trueCentis, longerThanM: true, rulerInCm: true },
          { lengthCm: wrongCentis, longerThanM: true, rulerInCm: true },
          [trueCentis, wrongCentis].map((lengthCm) => ({
            lengthCm,
            longerThanM: true,
            rulerInCm: true,
          }))
        );
        const sig = `u7-cc-cmzero-${m}-${cm}`;
        return buildShuffledContradictionQuestion({
          id: sig,
          signature: sig,
          templateId: 'u7_meter_cm_missing_zero',
          caseBadge: '計時塔矛盾法庭',
          caseTitle: '賽車尾翼的捲尺換算單打架了！',
          rawClues: [
            { id: 'c1', speaker: '捲尺實測', text: `這片尾翼長度剛好是 ${m} 公尺 ${cm} 公分。` },
            { id: 'c2', speaker: '整備記錄單', text: `換算成公尺後，這片尾翼是 ${m}.${cm} 公尺。` },
            { id: 'n1', speaker: '車庫技師', text: `尾翼總長度確實比 ${m} 公尺長一些。` },
            { id: 'n2', speaker: '工具紀錄', text: '1 公尺等於 100 公分，捲尺以 1 公分為一格。' },
          ],
          conflictPair: ['c1', 'c2'],
          rawReasons: [
            {
              id: 'r-ok',
              isCorrect: true,
              text: `${cm} 公分是 0.0${cm} 公尺，應寫成 ${m}.0${cm} 公尺；${m}.${cm} 公尺其實是 ${m} 公尺 ${cm}0 公分！`,
            },
            {
              id: 'r-d1',
              isCorrect: false,
              text: `1 公尺只有 10 公分，所以 ${cm} 公分不能換成小數。`,
            },
            {
              id: 'r-d2',
              isCorrect: false,
              text: `尾翼既然比 ${m} 公尺長，就一定超過 ${m + 1} 公尺。`,
            },
          ],
          resolutionSummary: `${m} 公尺 ${cm} 公分是 ${m}.0${cm} 公尺，十分位一定要補 0 佔位！`,
          witnessVerified: witness.valid,
          rng: r,
        });
      },
    },

    // 模板 3：字數越多越大迷思（如 1.3 比 1.28 輕）
    {
      templateId: 'u7_more_digits_bigger_myth',
      build: (r) => {
        const w = thinkingPickOne([1, 2, 3], r);
        const t = thinkingRandInt(2, 8, r);
        const h = thinkingRandInt(5, 9, r);
        const aCentis = toCentis(w, t, 0);
        const bCentis = toCentis(w, t - 1, h);
        const aText = `${w}.${t}`;
        const bText = formatCentis(bCentis, { fixedTwo: true });

        interface World {
          partA: number;
          partB: number;
        }
        const witness = verifyUniqueContradictionWitness<World>(
          [
            { id: 'c1', satisfies: (x) => x.partA === aCentis && x.partA < x.partB },
            { id: 'c2', satisfies: (x) => x.partB === bCentis },
            { id: 'n1', satisfies: (x) => x.partA > w * 100 && x.partB > w * 100 },
            { id: 'n2', satisfies: (x) => x.partA < (w + 1) * 100 && x.partB < (w + 1) * 100 },
          ],
          ['c1', 'c2'],
          { partA: aCentis, partB: aCentis + 8 },
          { partA: bCentis - 3, partB: bCentis },
          [{ partA: aCentis, partB: bCentis }]
        );
        const sig = `u7-cc-cmp-${aCentis}-${bCentis}`;
        return buildShuffledContradictionQuestion({
          id: sig,
          signature: sig,
          templateId: 'u7_more_digits_bigger_myth',
          caseBadge: '計時塔矛盾法庭',
          caseTitle: '空力零件的重量比較報告打架了！',
          rawClues: [
            { id: 'c1', speaker: '配重紀錄員', text: `零件甲重 ${aText} 公斤，而且比零件乙還要輕。` },
            { id: 'c2', speaker: '電子磅秤', text: `零件乙的實際重量是 ${bText} 公斤。` },
            { id: 'n1', speaker: '領料單', text: `零件甲和零件乙都超過 ${w} 公斤。` },
            { id: 'n2', speaker: '上限規定', text: `零件甲和零件乙都不滿 ${w + 1} 公斤。` },
          ],
          conflictPair: ['c1', 'c2'],
          rawReasons: [
            {
              id: 'r-ok',
              isCorrect: true,
              text: `比大小要從左邊一格格比！${aText} ＝ ${aText}0，十分位 ${t} 比 ${t - 1} 大，所以零件甲其實比較重！`,
            },
            {
              id: 'r-d1',
              isCorrect: false,
              text: `小數點後面字數越長就一定越大，${bText} 應該比 ${aText} 重。`,
            },
            {
              id: 'r-d2',
              isCorrect: false,
              text: `兩個零件都在 ${w} 到 ${w + 1} 公斤之間，所以一定一樣重。`,
            },
          ],
          resolutionSummary: `${aText} 公斤等於 ${aText}0 公斤，比 ${bText} 公斤重，不能只看字數長短！`,
          witnessVerified: witness.valid,
          rng: r,
        });
      },
    },

    // 模板 4：末尾 0 等值矛盾（2.5 vs 2.50 宣稱比較大）
    {
      templateId: 'u7_trailing_zero_value',
      build: (r) => {
        const w = thinkingPickOne([1, 2, 3, 4], r);
        const t = thinkingRandInt(1, 9, r);
        const val = toCentis(w, t, 0);

        interface World {
          chipA: number;
          chipB: number;
        }
        const witness = verifyUniqueContradictionWitness<World>(
          [
            { id: 'c1', satisfies: (x) => x.chipA === val && x.chipB === val },
            { id: 'c2', satisfies: (x) => x.chipB > x.chipA },
            { id: 'n1', satisfies: (x) => splitCentis(x.chipA).whole === w && splitCentis(x.chipB).whole === w },
            { id: 'n2', satisfies: (x) => splitCentis(x.chipA).tenths === t && splitCentis(x.chipB).tenths === t },
          ],
          ['c1', 'c2'],
          { chipA: val, chipB: val },
          { chipA: val, chipB: val + 5 },
          [{ chipA: val, chipB: val }]
        );
        const sig = `u7-cc-trail0-${w}-${t}`;
        return buildShuffledContradictionQuestion({
          id: sig,
          signature: sig,
          templateId: 'u7_trailing_zero_value',
          caseBadge: '計時塔矛盾法庭',
          caseTitle: '雙晶片的末尾 0 數值報告打架了！',
          rawClues: [
            { id: 'c1', speaker: '螢幕顯示', text: `甲晶片數值是 ${w}.${t}，乙晶片數值是 ${w}.${t}0。` },
            { id: 'c2', speaker: '檢核紀錄員', text: '乙晶片後面多了一個 0，所以它的數值比甲晶片還要大！' },
            { id: 'n1', speaker: '位值檢查', text: `兩顆晶片的個位數字都是 ${w}。` },
            { id: 'n2', speaker: '十分位檢查', text: `兩顆晶片的十分位數字都是 ${t}。` },
          ],
          conflictPair: ['c1', 'c2'],
          rawReasons: [
            {
              id: 'r-ok',
              isCorrect: true,
              text: `小數最後面的 0 表示百分位是 0 顆，${w}.${t} 和 ${w}.${t}0 大小完全相等，沒有誰比較大！`,
            },
            {
              id: 'r-d1',
              isCorrect: false,
              text: '任何數字後面多寫一個 0，就一定會變成原來的 10 倍。',
            },
            {
              id: 'r-d2',
              isCorrect: false,
              text: `只要個位和十分位一樣，所有二位小數就全部相等（像 ${w}.${t}5 也一樣）。`,
            },
          ],
          resolutionSummary: `小數末尾補 0 不改變數值大小，${w}.${t} 與 ${w}.${t}0 完全相等！`,
          witnessVerified: witness.valid,
          rng: r,
        });
      },
    },

    // 模板 5：小數直式加法小數點未對齊（如 1.2 + 0.35 宣稱結果為 0.47）
    {
      templateId: 'u7_decimal_add_misaligned',
      build: (r) => {
        const aOnes = thinkingPickOne([1, 2, 3], r);
        const aTenths = thinkingRandInt(2, 6, r);
        const bTenths = thinkingRandInt(1, 3, r);
        const bHund = thinkingRandInt(2, 7, r);
        const aCentis = toCentis(aOnes, aTenths, 0);
        const bCentis = toCentis(0, bTenths, bHund);
        const trueSum = aCentis + bCentis;
        const wrongSum = aOnes * 10 + aTenths + bCentis; // 錯把 a 當成百分位對齊

        interface World {
          totalCentis: number;
          exceedsA: boolean;
          usesTwoDp: boolean;
        }
        const witness = verifyUniqueContradictionWitness<World>(
          [
            { id: 'c1', satisfies: (x) => x.totalCentis === trueSum },
            { id: 'c2', satisfies: (x) => x.totalCentis === wrongSum },
            { id: 'n1', satisfies: (x) => x.exceedsA && x.totalCentis > bCentis },
            { id: 'n2', satisfies: (x) => x.usesTwoDp },
          ],
          ['c1', 'c2'],
          { totalCentis: trueSum, exceedsA: true, usesTwoDp: true },
          { totalCentis: wrongSum, exceedsA: true, usesTwoDp: true },
          [trueSum, wrongSum].map((totalCentis) => ({
            totalCentis,
            exceedsA: true,
            usesTwoDp: true,
          }))
        );
        const aText = `${aOnes}.${aTenths}`;
        const bText = formatCentis(bCentis, { fixedTwo: true });
        const trueText = formatCentis(trueSum, { fixedTwo: true });
        const wrongText = formatCentis(wrongSum, { fixedTwo: true });
        const sig = `u7-cc-add-align-${aCentis}-${bCentis}`;
        return buildShuffledContradictionQuestion({
          id: sig,
          signature: sig,
          templateId: 'u7_decimal_add_misaligned',
          caseBadge: '計時塔矛盾法庭',
          caseTitle: '烘焙坊麵粉與奶油的總重紀錄打架了！',
          rawClues: [
            { id: 'c1', speaker: '電子磅秤', text: `碗裡先裝 ${aText} 公斤麵粉，再倒入 ${bText} 公斤奶油，總重是 ${trueText} 公斤。` },
            { id: 'c2', speaker: '手抄帳本', text: `我把 ${aText} 和 ${bText} 靠右對齊相加，算出的總重是 ${wrongText} 公斤。` },
            { id: 'n1', speaker: '廚房助手', text: `倒完奶油後的總重一定比原本那包 ${bText} 公斤奶油重。` },
            { id: 'n2', speaker: '秤重說明', text: '電子秤可精準顯示到小數點後兩位（百分位）。' },
          ],
          conflictPair: ['c1', 'c2'],
          rawReasons: [
            {
              id: 'r-ok',
              isCorrect: true,
              text: `小數加減必須「對齊小數點」！${aText} 等於 ${aText}0，加上 ${bText} 應是 ${trueText}，靠右對齊會把位值算錯！`,
            },
            {
              id: 'r-d1',
              isCorrect: false,
              text: '所有直式加法都要把最右邊的數字上下對齊，不需要管小數點。',
            },
            {
              id: 'r-d2',
              isCorrect: false,
              text: `${aText} 只有一位小數，不能和二位小數 ${bText} 直接相加。`,
            },
          ],
          resolutionSummary: `小數直式相加必先對齊小數點，${aText}0 ＋ ${bText} ＝ ${trueText} 公斤！`,
          witnessVerified: witness.valid,
          rng: r,
        });
      },
    },

    // 模板 6：整數減二位小數忘了向個位退位（如 5 - 1.25 算成 4.25）
    {
      templateId: 'u7_whole_minus_copy_down',
      build: (r) => {
        const topOnes = thinkingPickOne([4, 5, 6, 7], r);
        const bOnes = thinkingRandInt(1, topOnes - 2, r);
        const bTenths = thinkingRandInt(2, 7, r);
        const bHund = thinkingRandInt(3, 8, r);
        const topCentis = toCentis(topOnes, 0, 0);
        const bCentis = toCentis(bOnes, bTenths, bHund);
        const trueDiff = topCentis - bCentis;
        const wrongDiff = toCentis(topOnes - bOnes, bTenths, bHund);

        interface World {
          remainCentis: number;
          lessThanTop: boolean;
          positive: boolean;
        }
        const witness = verifyUniqueContradictionWitness<World>(
          [
            { id: 'c1', satisfies: (x) => x.remainCentis === trueDiff },
            { id: 'c2', satisfies: (x) => x.remainCentis === wrongDiff },
            { id: 'n1', satisfies: (x) => x.lessThanTop && x.remainCentis < topCentis },
            { id: 'n2', satisfies: (x) => x.positive && x.remainCentis > 0 },
          ],
          ['c1', 'c2'],
          { remainCentis: trueDiff, lessThanTop: true, positive: true },
          { remainCentis: wrongDiff, lessThanTop: true, positive: true },
          [trueDiff, wrongDiff].map((remainCentis) => ({
            remainCentis,
            lessThanTop: true,
            positive: true,
          }))
        );
        const bText = formatCentis(bCentis, { fixedTwo: true });
        const trueText = formatCentis(trueDiff, { fixedTwo: true });
        const wrongText = formatCentis(wrongDiff, { fixedTwo: true });
        const sig = `u7-cc-wsub-${topOnes}-${bCentis}`;
        return buildShuffledContradictionQuestion({
          id: sig,
          signature: sig,
          templateId: 'u7_whole_minus_copy_down',
          caseBadge: '計時塔矛盾法庭',
          caseTitle: '星狐營地繩索剪裁後的剩餘長度打架了！',
          rawClues: [
            { id: 'c1', speaker: '雷射捲尺', text: `${topOnes} 公尺長的繩索剪掉 ${bText} 公尺後，剩下 ${trueText} 公尺。` },
            { id: 'c2', speaker: '營地筆記', text: `算式 ${topOnes} － ${bText}，直接寫下來得到剩下 ${wrongText} 公尺。` },
            { id: 'n1', speaker: '器材組長', text: `剪掉一段之後，剩下的繩索一定比原本的 ${topOnes} 公尺短。` },
            { id: 'n2', speaker: '安全紀錄', text: '剪完後還有剩下繩子，長度大於 0 公尺。' },
          ],
          conflictPair: ['c1', 'c2'],
          rawReasons: [
            {
              id: 'r-ok',
              isCorrect: true,
              text: `${topOnes} 要補寫成 ${topOnes}.00 再退位減 ${bText}，結果是 ${trueText}；不能把小數部分直接照抄下來！`,
            },
            {
              id: 'r-d1',
              isCorrect: false,
              text: '整數減小數只要整數減整數，後面小數點的部分照抄就好。',
            },
            {
              id: 'r-d2',
              isCorrect: false,
              text: `因為 ${topOnes} 沒有小數點，所以不能減去二位小數 ${bText}。`,
            },
          ],
          resolutionSummary: `整數減小數應補上 .00 再借位，${topOnes}.00 － ${bText} ＝ ${trueText} 公尺！`,
          witnessVerified: witness.valid,
          rng: r,
        });
      },
    },
  ];

  const [question] = generateFreshProcedural<ContradictionCourtQuestion>({
    deckKey: 'math-4a-unit07:stage5:cc',
    count: 1,
    rng,
    prevSignatures,
    maxAttemptsPerItem: 24,
    getSignature: (q) => q.signature,
    generator: (r) => {
      const [chosen] = drawFreshItems({
        deckKey: 'math-4a-unit07:stage5:cc:templates',
        pool: templatePool,
        getId: (t) => t.templateId,
        count: 1,
        rng: r,
      });
      return chosen.build(r);
    },
  });
  return question;
}
