import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  validateCausalDominoQuestion,
  validateContradictionCourtQuestion,
} from '../../src/components/thinking/thinkingGamesEngine';
import {
  buildMandarinL08CausalDomino,
  buildMandarinL08ContradictionCourt,
  createSeededMandarinL08Rng,
  evaluateL08Stage1Answer,
  evaluateL08Stage2Answer,
  evaluateL08Stage3Expand,
  evaluateL08Stage3Sequence,
  evaluateL08Stage4Classify,
  evaluateL08Stage4Effect,
  evaluateL08Stage4Timeline,
  evaluateL08Stage5Deduction,
  evaluateL08Stage5Moral,
  evaluateL08Stage5Myth,
  generateL08Stage1Round,
  generateL08Stage2Round,
  generateL08Stage3Round,
  generateL08Stage4Round,
  generateMandarinL08Stage5Round,
  L08_STAGE1_QUESTION_BANK,
  shuffleL08OptionsAntiOrigin,
} from '../../src/units/mandarin-4a-l08/mandarinL08Engine';

const REPO_ROOT = path.resolve(__dirname, '../..');

describe('翰林四上國語 L8《平凡的大俠》純邏輯引擎與 100 輪壓力測試', () => {
  it('防原序洗牌 shuffleL08OptionsAntiOrigin 永遠不回傳原順序', () => {
    const items = [
      { id: 'a', label: 'A' },
      { id: 'b', label: 'B' },
      { id: 'c', label: 'C' },
      { id: 'd', label: 'D' },
    ];
    const alwaysZero = shuffleL08OptionsAntiOrigin(items, () => 0);
    const alwaysHigh = shuffleL08OptionsAntiOrigin(items, () => 0.99999);
    expect(alwaysZero.map((i) => i.id)).not.toEqual(['a', 'b', 'c', 'd']);
    expect(alwaysHigh.map((i) => i.id)).not.toEqual(['a', 'b', 'c', 'd']);

    const rng = createSeededMandarinL08Rng(20260801);
    for (let i = 0; i < 100; i++) {
      const shuffled = shuffleL08OptionsAntiOrigin(items, rng);
      expect(shuffled.map((x) => x.id)).not.toEqual(['a', 'b', 'c', 'd']);
      expect(new Set(shuffled.map((x) => x.id))).toEqual(new Set(['a', 'b', 'c', 'd']));
    }
  });

  it('第 1 關 100 輪壓力測試：每輪必含「屯」部件／形近字／多音字、語境完整且答錯絕不洩答', () => {
    const rng = createSeededMandarinL08Rng(20260802);
    const seenSigs = new Set<string>();
    const seenIds = new Set<string>();

    for (let i = 0; i < 100; i++) {
      const round = generateL08Stage1Round(rng, seenSigs);
      seenSigs.add(round.signature);
      expect(round.questions).toHaveLength(4);

      const categories = new Set(round.questions.map((q) => q.category));
      expect(categories.has('tun_radical')).toBe(true);
      expect(categories.has('confusable')).toBe(true);
      expect(categories.has('polyphone')).toBe(true);
      expect(new Set(round.questions.map((q) => q.id)).size).toBe(4);

      for (const q of round.questions) {
        seenIds.add(q.id);
        expect(q.sentence.length).toBeGreaterThanOrEqual(14);
        expect(q.prompt.length).toBeGreaterThanOrEqual(10);
        expect(q.options).toHaveLength(3);
        const correctOpts = q.options.filter((o) => o.isCorrect);
        expect(correctOpts).toHaveLength(1);
        const correctLabel = correctOpts[0].label;

        const emptyEv = evaluateL08Stage1Answer(q, null);
        expect(emptyEv.passed).toBe(false);
        expect(emptyEv.reasonKey).toBe('empty');
        expect(emptyEv.feedback.length).toBeGreaterThan(6);

        for (const opt of q.options) {
          const ev = evaluateL08Stage1Answer(q, opt.id);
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

    // 100 輪應涵蓋所有題庫（屯部件＆筆畫、措／錯、柱／住、折／拆、帥／師、概／既、倒／折／重）
    expect(seenIds.size).toBe(L08_STAGE1_QUESTION_BANK.length);
  });

  it('第 2 關 100 輪壓力測試：必涵蓋相似詞替換、關鍵語詞／抓誤用、雨天擬聲詞且答錯不洩答', () => {
    const rng = createSeededMandarinL08Rng(20260803);
    const seenSigs = new Set<string>();
    const seenKinds = new Set<string>();

    for (let i = 0; i < 100; i++) {
      const round = generateL08Stage2Round(rng, seenSigs);
      seenSigs.add(round.signature);
      expect(round.questions).toHaveLength(4);
      expect(new Set(round.questions.map((q) => q.id)).size).toBe(4);

      const roundKinds = new Set(round.questions.map((q) => q.kind));
      expect(roundKinds.has('synonym_swap')).toBe(true);
      expect(roundKinds.has('onomatopoeia')).toBe(true);
      expect(roundKinds.has('vocab_context') || roundKinds.has('spot_misuse')).toBe(true);

      for (const q of round.questions) {
        seenKinds.add(q.kind);
        expect(evaluateL08Stage2Answer(q, null).reasonKey).toBe('empty');
        const correctOpts = q.options.filter((o) => o.isCorrect);
        expect(correctOpts).toHaveLength(1);
        const correctLabel = correctOpts[0].label;

        for (const opt of q.options) {
          const ev = evaluateL08Stage2Answer(q, opt.id);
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

    expect(seenKinds).toEqual(
      new Set(['synonym_swap', 'vocab_context', 'spot_misuse', 'onomatopoeia'])
    );
  });

  it('第 3 關 100 輪壓力測試：慢動作擴寫 4 選 3 避雜訊與 4 步動作排序防原序皆精準批改', () => {
    const rng = createSeededMandarinL08Rng(20260804);
    const seenExpandIds = new Set<string>();
    const seenSeqIds = new Set<string>();

    for (let i = 0; i < 100; i++) {
      const round = generateL08Stage3Round(rng);
      expect(round.expandTasks).toHaveLength(2);
      expect(round.expandTasks[0].id).not.toBe(round.expandTasks[1].id);

      for (const exp of round.expandTasks) {
        seenExpandIds.add(exp.id);
        const validIds = exp.shots.filter((s) => s.isValidAction).map((s) => s.id);
        const noise = exp.shots.find((s) => !s.isValidAction)!;
        expect(validIds).toHaveLength(3);
        expect(noise).toBeDefined();

        expect(evaluateL08Stage3Expand(exp, validIds.slice(0, 2)).reasonKey).toBe('incomplete');
        const withNoise = evaluateL08Stage3Expand(exp, [validIds[0], validIds[1], noise.id]);
        expect(withNoise.passed).toBe(false);
        expect(withNoise.reasonKey).toBe('has_noise');
        expect(withNoise.feedback.length).toBeGreaterThan(8);

        expect(evaluateL08Stage3Expand(exp, validIds).passed).toBe(true);
      }

      const seq = round.sequenceTask;
      seenSeqIds.add(seq.id);
      // 防原序洗牌：初始打亂順序不可直接等於正確順序
      expect(seq.shuffledSteps.map((s) => s.id)).not.toEqual([...seq.correctOrder]);
      expect(evaluateL08Stage3Sequence(seq, [seq.correctOrder[0], null, null, null]).reasonKey).toBe(
        'incomplete'
      );

      // 對調前兩步，驗證指出最早錯誤格 index 0
      const swapped = [
        seq.correctOrder[1],
        seq.correctOrder[0],
        seq.correctOrder[2],
        seq.correctOrder[3],
      ];
      const wrongEv = evaluateL08Stage3Sequence(seq, swapped);
      expect(wrongEv.passed).toBe(false);
      expect(wrongEv.reasonKey).toBe('wrong_order');
      expect(wrongEv.firstWrongIndex).toBe(0);

      expect(evaluateL08Stage3Sequence(seq, [...seq.correctOrder]).passed).toBe(true);
    }

    expect(seenExpandIds.size).toBeGreaterThanOrEqual(6);
    expect(seenSeqIds.size).toBeGreaterThanOrEqual(4);
  });

  it('第 4 關 100 輪壓力測試：雙軌時光軸防原序洗牌、順敘／倒敘快篩與寫作好處推理全覆蓋', () => {
    const rng = createSeededMandarinL08Rng(20260805);
    const seenTlIds = new Set<string>();
    const seenMethods = new Set<string>();
    const seenEffectIds = new Set<string>();

    for (let i = 0; i < 100; i++) {
      const round = generateL08Stage4Round(rng);
      const { timelineTask, classifyTask, effectTask } = round;

      seenTlIds.add(timelineTask.id);
      seenMethods.add(classifyTask.expectedMethod);
      seenEffectIds.add(effectTask.id);

      // 情節選項卡不可維持真實時間原序
      expect(timelineTask.shuffledOptions.map((n) => n.id)).not.toEqual(
        timelineTask.chronologicalNodes.map((n) => n.id)
      );
      expect(evaluateL08Stage4Timeline(timelineTask, null).reasonKey).toBe('empty');
      for (const node of timelineTask.chronologicalNodes) {
        const ev = evaluateL08Stage4Timeline(timelineTask, node.id);
        expect(ev.passed).toBe(node.isFlashbackOpening);
        expect(ev.feedback.length).toBeGreaterThan(8);
      }

      // 順敘／倒敘快篩
      expect(evaluateL08Stage4Classify(classifyTask, null).reasonKey).toBe('empty');
      const wrongMethod =
        classifyTask.expectedMethod === 'flashback' ? 'chronological' : 'flashback';
      expect(evaluateL08Stage4Classify(classifyTask, wrongMethod).reasonKey).toBe('wrong_method');
      expect(evaluateL08Stage4Classify(classifyTask, classifyTask.expectedMethod).passed).toBe(true);

      // 倒敘好處推理
      expect(evaluateL08Stage4Effect(effectTask, null).reasonKey).toBe('empty');
      for (const opt of effectTask.options) {
        const ev = evaluateL08Stage4Effect(effectTask, opt.id);
        expect(ev.passed).toBe(opt.isCorrect);
        expect(ev.feedback.length).toBeGreaterThan(8);
      }
    }

    expect(seenTlIds.size).toBeGreaterThanOrEqual(4);
    expect(seenMethods).toEqual(new Set(['chronological', 'flashback']));
    expect(seenEffectIds.size).toBeGreaterThanOrEqual(4);
  });

  it('第 5 關 100 輪壓力測試：因果骨牌與矛盾法庭雙見證全數合法、相鄰輪次交替切換且大俠思辨正確', () => {
    const rng = createSeededMandarinL08Rng(20260806);
    let lastKind: 'causal_domino' | 'contradiction_court' | undefined = undefined;
    let cdCount = 0;
    let ccCount = 0;

    for (let i = 0; i < 100; i++) {
      const round = generateMandarinL08Stage5Round(rng, { lastNewKind: lastKind });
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
        expect(evaluateL08Stage5Myth(myth, null, null).reasonKey).toBe('incomplete');
        const rightReason = myth.reasons.find((r) => r.isCorrect)!;
        const wrongReason = myth.reasons.find((r) => !r.isCorrect)!;
        expect(evaluateL08Stage5Myth(myth, 'correct', rightReason.id).reasonKey).toBe(
          'wrong_verdict'
        );
        expect(evaluateL08Stage5Myth(myth, myth.expectedVerdict, wrongReason.id).reasonKey).toBe(
          'wrong_reason'
        );
        expect(evaluateL08Stage5Myth(myth, myth.expectedVerdict, rightReason.id).passed).toBe(true);
      } else {
        const ded = round.classicTask.task;
        expect(evaluateL08Stage5Deduction(ded, null).reasonKey).toBe('empty');
        const wrongCard = ded.cards.find((c) => c.id !== ded.correctCardId)!;
        expect(evaluateL08Stage5Deduction(ded, wrongCard.id).reasonKey).toBe('wrong_card');
        expect(evaluateL08Stage5Deduction(ded, ded.correctCardId).passed).toBe(true);
      }

      const moral = round.moralTask;
      expect(evaluateL08Stage5Moral(moral, null).reasonKey).toBe('empty');
      for (const opt of moral.options) {
        const ev = evaluateL08Stage5Moral(moral, opt.id);
        expect(ev.passed).toBe(opt.isCorrect);
        expect(ev.feedback.length).toBeGreaterThan(8);
      }
    }

    expect(cdCount).toBe(50);
    expect(ccCount).toBe(50);

    for (let i = 0; i < 20; i++) {
      expect(validateCausalDominoQuestion(buildMandarinL08CausalDomino(rng)).valid).toBe(true);
      expect(validateContradictionCourtQuestion(buildMandarinL08ContradictionCourt(rng)).valid).toBe(
        true
      );
    }
  });

  it('純邏輯引擎檔案零 React、零 TTS、零紅叉與零斜線分數', () => {
    const engineCode = fs.readFileSync(
      path.join(REPO_ROOT, 'src/units/mandarin-4a-l08/mandarinL08Engine.ts'),
      'utf8'
    );
    expect(engineCode).not.toMatch(/from\s+['"]react['"]/);
    expect(engineCode).not.toMatch(
      /speechSynthesis|SpeechSynthesisUtterance|englishSpeech|SpeakButton/
    );
    expect(engineCode).not.toMatch(/[❌✖✗]/);
  });
});
