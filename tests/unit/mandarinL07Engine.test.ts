import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  validateCausalDominoQuestion,
  validateContradictionCourtQuestion,
} from '../../src/components/thinking/thinkingGamesEngine';
import {
  buildMandarinL07CausalDomino,
  buildMandarinL07ContradictionCourt,
  createSeededMandarinRng,
  evaluateStage1Answer,
  evaluateStage2Answer,
  evaluateStage3Contrast,
  evaluateStage3Curve,
  evaluateStage3Ellipsis,
  evaluateStage4Answer,
  evaluateStage5Deduction,
  evaluateStage5Inference,
  evaluateStage5Myth,
  generateMandarinL07Stage5Round,
  generateStage1Round,
  generateStage2Round,
  generateStage3Round,
  generateStage4Round,
  IDIOM_DICTIONARY,
  shuffleOptionsAntiOrigin,
  STAGE1_QUESTION_BANK,
  toggleTwoChipSelection,
  type IdiomId,
} from '../../src/units/mandarin-4a-l07/mandarinL07Engine';

const REPO_ROOT = path.resolve(__dirname, '../..');

describe('翰林四上國語 L7《松鼠先生的麵包》純邏輯引擎與 100 輪壓力測試', () => {
  it('防原序洗牌 shuffleOptionsAntiOrigin 永遠不回傳原順序', () => {
    const items = [
      { id: 'a', label: 'A' },
      { id: 'b', label: 'B' },
      { id: 'c', label: 'C' },
      { id: 'd', label: 'D' },
    ];
    // 極端恆回 0 或 0.9999 的 RNG 也必須觸發確定性錯位
    const alwaysZero = shuffleOptionsAntiOrigin(items, () => 0);
    const alwaysHigh = shuffleOptionsAntiOrigin(items, () => 0.99999);
    expect(alwaysZero.map((i) => i.id)).not.toEqual(['a', 'b', 'c', 'd']);
    expect(alwaysHigh.map((i) => i.id)).not.toEqual(['a', 'b', 'c', 'd']);

    const rng = createSeededMandarinRng(20260701);
    for (let i = 0; i < 100; i++) {
      const shuffled = shuffleOptionsAntiOrigin(items, rng);
      expect(shuffled.map((x) => x.id)).not.toEqual(['a', 'b', 'c', 'd']);
      expect(new Set(shuffled.map((x) => x.id))).toEqual(new Set(['a', 'b', 'c', 'd']));
    }
  });

  it('第 1 關 100 輪壓力測試：每輪必含部件／形近字／多音字、語境完整且答錯絕不洩答', () => {
    const rng = createSeededMandarinRng(20260702);
    const seenSigs = new Set<string>();
    const seenIds = new Set<string>();

    for (let i = 0; i < 100; i++) {
      const round = generateStage1Round(rng, seenSigs);
      seenSigs.add(round.signature);
      expect(round.questions).toHaveLength(4);

      const categories = new Set(round.questions.map((q) => q.category));
      expect(categories.has('radical')).toBe(true);
      expect(categories.has('confusable')).toBe(true);
      expect(categories.has('polyphone')).toBe(true);

      // 每題無重複 ID
      expect(new Set(round.questions.map((q) => q.id)).size).toBe(4);

      for (const q of round.questions) {
        seenIds.add(q.id);
        expect(q.sentence.length).toBeGreaterThanOrEqual(14);
        expect(q.prompt.length).toBeGreaterThanOrEqual(10);
        expect(q.options).toHaveLength(3);
        const correctOpts = q.options.filter((o) => o.isCorrect);
        expect(correctOpts).toHaveLength(1);
        const correctLabel = correctOpts[0].label;

        // 空作答必有溫和提醒
        const emptyEv = evaluateStage1Answer(q, null);
        expect(emptyEv.passed).toBe(false);
        expect(emptyEv.reasonKey).toBe('empty');
        expect(emptyEv.feedback.length).toBeGreaterThan(6);

        // 每個錯誤選項必有針對性提示且不直接公布正確標籤
        for (const opt of q.options) {
          const ev = evaluateStage1Answer(q, opt.id);
          if (opt.isCorrect) {
            expect(ev.passed).toBe(true);
            expect(ev.reasonKey).toBe('solved');
          } else {
            expect(ev.passed).toBe(false);
            expect(ev.reasonKey).toBe('wrong_option');
            expect(ev.feedback.length).toBeGreaterThan(8);
            expect(ev.feedback).not.toContain(`「${correctLabel}」`);
          }
        }
      }
    }

    // 100 輪應涵蓋所有題庫（欠／攵、度／渡、徵／微、擊／繫、禁／教）
    expect(seenIds.size).toBe(STAGE1_QUESTION_BANK.length);
  });

  it('第 2 關 100 輪壓力測試：混合 2 選詞＋2 抓誤用、涵蓋全 8 組「如」字成語且答錯不洩答', () => {
    const rng = createSeededMandarinRng(20260703);
    const seenSigs = new Set<string>();
    const seenIdioms = new Set<IdiomId>();

    for (let i = 0; i < 100; i++) {
      const round = generateStage2Round(rng, seenSigs);
      seenSigs.add(round.signature);
      expect(round.questions).toHaveLength(4);

      const fills = round.questions.filter((q) => q.kind === 'fill_context');
      const misuses = round.questions.filter((q) => q.kind === 'spot_misuse');
      expect(fills).toHaveLength(2);
      expect(misuses).toHaveLength(2);

      for (const q of round.questions) {
        seenIdioms.add(q.targetIdiomId);
        expect(evaluateStage2Answer(q, null).reasonKey).toBe('empty');

        if (q.kind === 'fill_context') {
          expect(q.options).toHaveLength(4);
          const correctOpt = q.options.find((o) => o.isCorrect);
          expect(correctOpt).toBeDefined();
          for (const opt of q.options) {
            const ev = evaluateStage2Answer(q, opt.id);
            if (opt.isCorrect) {
              expect(ev.passed).toBe(true);
            } else {
              expect(ev.passed).toBe(false);
              expect(ev.feedback).toContain(opt.label);
              expect(ev.feedback).not.toContain(correctOpt!.label);
            }
          }
        } else {
          expect(q.sentences).toHaveLength(3);
          const misused = q.sentences.filter((s) => s.isMisused);
          expect(misused).toHaveLength(1);
          const misusedIdiomText = IDIOM_DICTIONARY[misused[0].idiomId].text;
          for (const sent of q.sentences) {
            const ev = evaluateStage2Answer(q, sent.id);
            if (sent.isMisused) {
              expect(ev.passed).toBe(true);
            } else {
              expect(ev.passed).toBe(false);
              expect(ev.feedback).not.toContain(misusedIdiomText);
            }
          }
        }
      }
    }

    expect(seenIdioms.size).toBe(8);
  });

  it('第 3 關 100 輪壓力測試：情緒折線圖、映襯 4 選 2 與刪節號語氣檢核精準', () => {
    const rng = createSeededMandarinRng(20260704);
    const seenCurveIds = new Set<string>();
    const seenContrastIds = new Set<string>();
    const seenEllipsisIds = new Set<string>();

    for (let i = 0; i < 100; i++) {
      const round = generateStage3Round(rng);
      seenCurveIds.add(round.curveTask.id);
      seenContrastIds.add(round.contrastTask.id);
      seenEllipsisIds.add(round.ellipsisTask.id);

      const { curveTask, contrastTask, ellipsisTask } = round;
      expect(curveTask.nodes).toHaveLength(5);

      // 1. 情緒曲線：未填完整回傳 incomplete
      const partial = curveTask.nodes.map((n, idx) => (idx === 2 ? null : n.expectedLevel));
      const incEv = evaluateStage3Curve(curveTask, partial);
      expect(incEv.passed).toBe(false);
      expect(incEv.reasonKey).toBe('incomplete');
      expect(incEv.firstWrongIndex).toBe(2);

      // 刻意改錯第 2 站（index 1）
      const wrongCurve = curveTask.nodes.map((n, idx) =>
        idx === 1 ? ((n.expectedLevel === 1 ? 3 : 1) as 1 | 2 | 3) : n.expectedLevel
      );
      const wrongEv = evaluateStage3Curve(curveTask, wrongCurve);
      expect(wrongEv.passed).toBe(false);
      expect(wrongEv.reasonKey).toBe('mismatch');
      expect(wrongEv.firstWrongIndex).toBe(1);
      expect(wrongEv.feedback.length).toBeGreaterThan(8);

      // 全對過關
      const solvedCurve = evaluateStage3Curve(
        curveTask,
        curveTask.nodes.map((n) => n.expectedLevel)
      );
      expect(solvedCurve.passed).toBe(true);

      // 2. 映襯對比：FIFO 4 選 2 與 0/1/2 命中評估
      const pairIds = contrastTask.chips.filter((c) => c.isContrastPair).map((c) => c.id);
      const nonPairIds = contrastTask.chips.filter((c) => !c.isContrastPair).map((c) => c.id);
      expect(pairIds).toHaveLength(2);
      expect(nonPairIds).toHaveLength(2);

      let sel = toggleTwoChipSelection([], nonPairIds[0]);
      expect(evaluateStage3Contrast(contrastTask, sel).reasonKey).toBe('incomplete');
      sel = toggleTwoChipSelection(sel, nonPairIds[1]);
      expect(evaluateStage3Contrast(contrastTask, sel).reasonKey).toBe('zero_match');
      sel = toggleTwoChipSelection(sel, pairIds[0]);
      expect(sel).toEqual([nonPairIds[1], pairIds[0]]);
      expect(evaluateStage3Contrast(contrastTask, sel).reasonKey).toBe('one_match');
      sel = toggleTwoChipSelection(sel, pairIds[1]);
      expect(evaluateStage3Contrast(contrastTask, sel).passed).toBe(true);

      // 3. 刪節號語氣
      expect(evaluateStage3Ellipsis(ellipsisTask, null).reasonKey).toBe('empty');
      for (const opt of ellipsisTask.options) {
        const ev = evaluateStage3Ellipsis(ellipsisTask, opt.id);
        expect(ev.passed).toBe(opt.isCorrect);
        expect(ev.feedback.length).toBeGreaterThan(8);
      }
    }

    expect(seenCurveIds.size).toBeGreaterThanOrEqual(4);
    expect(seenContrastIds.size).toBeGreaterThanOrEqual(6);
    expect(seenEllipsisIds.size).toBeGreaterThanOrEqual(6);
  });

  it('第 4 關 100 輪壓力測試：每輪含 2 啟事缺漏＋1 啟事/啟示辨析，完整涵蓋兩種答案', () => {
    const rng = createSeededMandarinRng(20260705);
    const seenQishiAnswers = new Set<string>();

    for (let i = 0; i < 100; i++) {
      const round = generateStage4Round(rng);
      expect(round.questions).toHaveLength(3);
      expect(round.questions[0].kind).toBe('missing_element');
      expect(round.questions[1].kind).toBe('missing_element');
      expect(round.questions[2].kind).toBe('qishi_distinction');

      for (const q of round.questions) {
        expect(evaluateStage4Answer(q, null).reasonKey).toBe('empty');
        expect(q.options).toHaveLength(3);
        const correct = q.options.find((o) => o.isCorrect);
        expect(correct).toBeDefined();

        if (q.kind === 'missing_element') {
          const nullFields = q.fields.filter((f) => f.value === null);
          expect(nullFields).toHaveLength(1);
          expect(nullFields[0].key).toBe(q.missingFieldKey);
        } else {
          seenQishiAnswers.add(correct!.previewText);
        }

        for (const opt of q.options) {
          const ev = evaluateStage4Answer(q, opt.id);
          expect(ev.passed).toBe(opt.isCorrect);
          expect(ev.feedback.length).toBeGreaterThan(8);
        }
      }
    }

    expect(seenQishiAnswers).toEqual(new Set(['啟事', '啟示']));
  });

  it('第 5 關 100 輪壓力測試：因果骨牌與矛盾法庭雙見證全數合法、相鄰輪次交替切換且推論批改正確', () => {
    const rng = createSeededMandarinRng(20260706);
    let lastKind: 'causal_domino' | 'contradiction_court' | undefined = undefined;
    let cdCount = 0;
    let ccCount = 0;

    for (let i = 0; i < 100; i++) {
      const round = generateMandarinL07Stage5Round(rng, { lastNewKind: lastKind });
      if (lastKind) {
        expect(round.newKind).not.toBe(lastKind);
      }
      lastKind = round.newKind;

      if (round.newTask.kind === 'causal_domino') {
        cdCount += 1;
        const val = validateCausalDominoQuestion(round.newTask);
        expect(val.valid, val.errors.join('; ')).toBe(true);
      } else {
        ccCount += 1;
        const val = validateContradictionCourtQuestion(round.newTask);
        expect(val.valid, val.errors.join('; ')).toBe(true);
      }

      if (round.classicTask.kind === 'myth') {
        const myth = round.classicTask.task;
        expect(evaluateStage5Myth(myth, null, null).reasonKey).toBe('incomplete');
        const rightReason = myth.reasons.find((r) => r.isCorrect)!;
        const wrongReason = myth.reasons.find((r) => !r.isCorrect)!;
        expect(evaluateStage5Myth(myth, 'correct', rightReason.id).reasonKey).toBe('wrong_verdict');
        expect(evaluateStage5Myth(myth, myth.expectedVerdict, wrongReason.id).reasonKey).toBe(
          'wrong_reason'
        );
        expect(evaluateStage5Myth(myth, myth.expectedVerdict, rightReason.id).passed).toBe(true);
      } else {
        const ded = round.classicTask.task;
        expect(evaluateStage5Deduction(ded, null).reasonKey).toBe('empty');
        const wrongCard = ded.cards.find((c) => c.id !== ded.correctCardId)!;
        expect(evaluateStage5Deduction(ded, wrongCard.id).reasonKey).toBe('wrong_card');
        expect(evaluateStage5Deduction(ded, ded.correctCardId).passed).toBe(true);
      }

      const inf = round.inferenceTask;
      expect(evaluateStage5Inference(inf, null).reasonKey).toBe('empty');
      for (const opt of inf.options) {
        const ev = evaluateStage5Inference(inf, opt.id);
        expect(ev.passed).toBe(opt.isCorrect);
        expect(ev.feedback.length).toBeGreaterThan(8);
      }
    }

    expect(cdCount).toBe(50);
    expect(ccCount).toBe(50);

    // 獨立驗證兩套因果骨牌與兩套矛盾法庭建構函式皆通過驗證
    for (let i = 0; i < 20; i++) {
      expect(validateCausalDominoQuestion(buildMandarinL07CausalDomino(rng)).valid).toBe(true);
      expect(validateContradictionCourtQuestion(buildMandarinL07ContradictionCourt(rng)).valid).toBe(
        true
      );
    }
  });

  it('純邏輯引擎檔案零 React、零 TTS、零紅叉與零斜線分數', () => {
    const engineCode = fs.readFileSync(
      path.join(REPO_ROOT, 'src/units/mandarin-4a-l07/mandarinL07Engine.ts'),
      'utf8'
    );
    expect(engineCode).not.toMatch(/from\s+['"]react['"]/);
    expect(engineCode).not.toMatch(/speechSynthesis|SpeechSynthesisUtterance|englishSpeech|SpeakButton/);
    expect(engineCode).not.toMatch(/[❌✖✗]/);
  });
});
