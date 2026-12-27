import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  validateCausalDominoQuestion,
  validateContradictionCourtQuestion,
} from '../../src/components/thinking/thinkingGamesEngine';
import {
  buildMandarinL09CausalDomino,
  buildMandarinL09ContradictionCourt,
  createSeededMandarinL09Rng,
  evaluateL09Stage1Answer,
  evaluateL09Stage2Answer,
  evaluateL09Stage3Direction,
  evaluateL09Stage3Identify,
  evaluateL09Stage3Rule,
  evaluateL09Stage4Act,
  evaluateL09Stage4Prince,
  evaluateL09Stage4Purpose,
  evaluateL09Stage5Deduction,
  evaluateL09Stage5Myth,
  evaluateL09Stage5Teamwork,
  generateL09Stage1Round,
  generateL09Stage2Round,
  generateL09Stage3Round,
  generateL09Stage4Round,
  generateMandarinL09Stage5Round,
  L09_STAGE1_QUESTION_BANK,
  shuffleL09OptionsAntiOrigin,
  type ActNumber,
} from '../../src/units/mandarin-4a-l09/mandarinL09Engine';

const REPO_ROOT = path.resolve(__dirname, '../..');

describe('翰林四上國語 L9《王子折箭》純邏輯引擎與 100 輪壓力測試', () => {
  it('防原序洗牌 shuffleL09OptionsAntiOrigin 永遠不回傳原順序', () => {
    const items = [
      { id: 'a', label: 'A' },
      { id: 'b', label: 'B' },
      { id: 'c', label: 'C' },
      { id: 'd', label: 'D' },
    ];
    const alwaysZero = shuffleL09OptionsAntiOrigin(items, () => 0);
    const alwaysHigh = shuffleL09OptionsAntiOrigin(items, () => 0.99999);
    expect(alwaysZero.map((i) => i.id)).not.toEqual(['a', 'b', 'c', 'd']);
    expect(alwaysHigh.map((i) => i.id)).not.toEqual(['a', 'b', 'c', 'd']);

    const rng = createSeededMandarinL09Rng(20260901);
    for (let i = 0; i < 100; i++) {
      const shuffled = shuffleL09OptionsAntiOrigin(items, rng);
      expect(shuffled.map((x) => x.id)).not.toEqual(['a', 'b', 'c', 'd']);
      expect(new Set(shuffled.map((x) => x.id))).toEqual(new Set(['a', 'b', 'c', 'd']));
    }
  });

  it('第 1 關 100 輪壓力測試：必含「囪／囟」部件、形近字與多音字（惡／散），答錯絕不洩答', () => {
    const rng = createSeededMandarinL09Rng(20260902);
    const seenSigs = new Set<string>();
    const seenIds = new Set<string>();

    for (let i = 0; i < 100; i++) {
      const round = generateL09Stage1Round(rng, seenSigs);
      seenSigs.add(round.signature);
      expect(round.questions).toHaveLength(4);

      const categories = new Set(round.questions.map((q) => q.category));
      expect(categories.has('radical_cong_xin')).toBe(true);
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

        const emptyEv = evaluateL09Stage1Answer(q, null);
        expect(emptyEv.passed).toBe(false);
        expect(emptyEv.reasonKey).toBe('empty');

        for (const opt of q.options) {
          const ev = evaluateL09Stage1Answer(q, opt.id);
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

    expect(seenIds.size).toBe(L09_STAGE1_QUESTION_BANK.length);
  });

  it('第 2 關 100 輪壓力測試：必含 2 語氣溫度計＋1 成語選詞＋1 抓誤用，覆蓋全部 4 語氣與 8 成語且不洩答', () => {
    const rng = createSeededMandarinL09Rng(20260903);
    const seenSigs = new Set<string>();
    const seenTones = new Set<string>();
    const seenTargets = new Set<string>();

    for (let i = 0; i < 100; i++) {
      const round = generateL09Stage2Round(rng, seenSigs);
      seenSigs.add(round.signature);
      expect(round.questions).toHaveLength(4);
      expect(new Set(round.questions.map((q) => q.id)).size).toBe(4);

      expect(round.questions.filter((q) => q.kind === 'tone_meter')).toHaveLength(2);
      expect(round.questions.filter((q) => q.kind === 'idiom_context')).toHaveLength(1);
      expect(round.questions.filter((q) => q.kind === 'spot_misuse')).toHaveLength(1);

      for (const q of round.questions) {
        if (q.kind === 'tone_meter') {
          seenTones.add(q.targetTag);
        } else {
          seenTargets.add(q.targetTag);
        }
        expect(evaluateL09Stage2Answer(q, null).reasonKey).toBe('empty');
        const correctOpts = q.options.filter((o) => o.isCorrect);
        expect(correctOpts).toHaveLength(1);
        const correctLabel = correctOpts[0].label;

        for (const opt of q.options) {
          const ev = evaluateL09Stage2Answer(q, opt.id);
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

    expect(seenTones).toEqual(new Set(['kongpa', 'dagai', 'yinggai', 'kending']));
    expect(seenTargets.size).toBeGreaterThanOrEqual(8);
  });

  it('第 3 關 100 輪壓力測試：劇本元件辨識、括號演出規則與 2 題台詞動作配對皆精準批改', () => {
    const rng = createSeededMandarinL09Rng(20260904);
    const seenIdentifyIds = new Set<string>();
    const seenRuleIds = new Set<string>();
    const seenDirIds = new Set<string>();

    for (let i = 0; i < 100; i++) {
      const round = generateL09Stage3Round(rng);
      seenIdentifyIds.add(round.identifyTask.id);
      seenRuleIds.add(round.bracketRuleTask.id);
      expect(round.directionTasks[0].id).not.toBe(round.directionTasks[1].id);

      // Step 0：劇本元件點選
      const idTask = round.identifyTask;
      expect(evaluateL09Stage3Identify(idTask, null).reasonKey).toBe('empty');
      for (const b of idTask.blocks) {
        const ev = evaluateL09Stage3Identify(idTask, b.id);
        expect(ev.passed).toBe(b.id === idTask.targetBlockId);
        expect(ev.feedback.length).toBeGreaterThan(8);
      }

      // Step 1：括號演出規則
      const ruleTask = round.bracketRuleTask;
      expect(evaluateL09Stage3Rule(ruleTask, null).reasonKey).toBe('empty');
      for (const opt of ruleTask.options) {
        const ev = evaluateL09Stage3Rule(ruleTask, opt.id);
        expect(ev.passed).toBe(opt.isCorrect);
        expect(ev.feedback.length).toBeGreaterThan(8);
      }

      // Step 2 & 3：台詞配戲劇動作
      for (const dirTask of round.directionTasks) {
        seenDirIds.add(dirTask.id);
        expect(evaluateL09Stage3Direction(dirTask, null).reasonKey).toBe('empty');
        for (const opt of dirTask.options) {
          const ev = evaluateL09Stage3Direction(dirTask, opt.id);
          expect(ev.passed).toBe(opt.isCorrect);
          expect(ev.feedback.length).toBeGreaterThan(8);
        }
      }
    }

    expect(seenIdentifyIds.size).toBeGreaterThanOrEqual(6);
    expect(seenRuleIds.size).toBeGreaterThanOrEqual(4);
    expect(seenDirIds.size).toBeGreaterThanOrEqual(6);
  });

  it('第 4 關 100 輪壓力測試：四位王子長處盲點檔案、三幕歸類與劇本安排用意全覆蓋', () => {
    const rng = createSeededMandarinL09Rng(20260905);
    const seenPrinces = new Set<string>();
    const seenActs = new Set<ActNumber>();
    const seenPurposes = new Set<string>();

    for (let i = 0; i < 100; i++) {
      const round = generateL09Stage4Round(rng);
      expect(round.princeTasks[0].princeId).not.toBe(round.princeTasks[1].princeId);

      for (const pTask of round.princeTasks) {
        seenPrinces.add(pTask.princeId);
        expect(evaluateL09Stage4Prince(pTask, null).reasonKey).toBe('empty');
        for (const opt of pTask.options) {
          const ev = evaluateL09Stage4Prince(pTask, opt.id);
          expect(ev.passed).toBe(opt.isCorrect);
          expect(ev.feedback.length).toBeGreaterThan(8);
        }
      }

      seenActs.add(round.actTask.expectedAct);
      expect(evaluateL09Stage4Act(round.actTask, null).reasonKey).toBe('empty');
      for (const act of [1, 2, 3] as const) {
        const ev = evaluateL09Stage4Act(round.actTask, act);
        expect(ev.passed).toBe(act === round.actTask.expectedAct);
        expect(ev.feedback.length).toBeGreaterThan(8);
      }

      seenPurposes.add(round.purposeTask.id);
      expect(evaluateL09Stage4Purpose(round.purposeTask, null).reasonKey).toBe('empty');
      for (const opt of round.purposeTask.options) {
        const ev = evaluateL09Stage4Purpose(round.purposeTask, opt.id);
        expect(ev.passed).toBe(opt.isCorrect);
        expect(ev.feedback.length).toBeGreaterThan(8);
      }
    }

    expect(seenPrinces).toEqual(new Set(['keqiang', 'kezhong', 'keren', 'kezhi']));
    expect(seenActs).toEqual(new Set([1, 2, 3]));
    expect(seenPurposes.size).toBeGreaterThanOrEqual(4);
  });

  it('第 5 關 100 輪壓力測試：因果骨牌與矛盾法庭雙見證全數合法、相鄰輪次交替切換且團結思辨正確', () => {
    const rng = createSeededMandarinL09Rng(20260906);
    let lastKind: 'causal_domino' | 'contradiction_court' | undefined = undefined;
    let cdCount = 0;
    let ccCount = 0;

    for (let i = 0; i < 100; i++) {
      const round = generateMandarinL09Stage5Round(rng, { lastNewKind: lastKind });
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
        expect(evaluateL09Stage5Myth(myth, null, null).reasonKey).toBe('incomplete');
        const rightReason = myth.reasons.find((r) => r.isCorrect)!;
        const wrongReason = myth.reasons.find((r) => !r.isCorrect)!;
        expect(evaluateL09Stage5Myth(myth, 'correct', rightReason.id).reasonKey).toBe(
          'wrong_verdict'
        );
        expect(evaluateL09Stage5Myth(myth, myth.expectedVerdict, wrongReason.id).reasonKey).toBe(
          'wrong_reason'
        );
        expect(evaluateL09Stage5Myth(myth, myth.expectedVerdict, rightReason.id).passed).toBe(true);
      } else {
        const ded = round.classicTask.task;
        expect(evaluateL09Stage5Deduction(ded, null).reasonKey).toBe('empty');
        const wrongCard = ded.cards.find((c) => c.id !== ded.correctCardId)!;
        expect(evaluateL09Stage5Deduction(ded, wrongCard.id).reasonKey).toBe('wrong_card');
        expect(evaluateL09Stage5Deduction(ded, ded.correctCardId).passed).toBe(true);
      }

      const team = round.teamworkTask;
      expect(evaluateL09Stage5Teamwork(team, null).reasonKey).toBe('empty');
      for (const opt of team.options) {
        const ev = evaluateL09Stage5Teamwork(team, opt.id);
        expect(ev.passed).toBe(opt.isCorrect);
        expect(ev.feedback.length).toBeGreaterThan(8);
      }
    }

    expect(cdCount).toBe(50);
    expect(ccCount).toBe(50);

    for (let i = 0; i < 20; i++) {
      expect(validateCausalDominoQuestion(buildMandarinL09CausalDomino(rng)).valid).toBe(true);
      expect(validateContradictionCourtQuestion(buildMandarinL09ContradictionCourt(rng)).valid).toBe(
        true
      );
    }
  });

  it('純邏輯引擎檔案零 React、零 TTS、零紅叉與零斜線分數', () => {
    const engineCode = fs.readFileSync(
      path.join(REPO_ROOT, 'src/units/mandarin-4a-l09/mandarinL09Engine.ts'),
      'utf8'
    );
    expect(engineCode).not.toMatch(/from\s+['"]react['"]/);
    expect(engineCode).not.toMatch(
      /speechSynthesis|SpeechSynthesisUtterance|englishSpeech|SpeakButton/
    );
    expect(engineCode).not.toMatch(/[❌✖✗]/);
  });
});
