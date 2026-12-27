import { describe, expect, it } from 'vitest';
import {
  canSolveAllInKQuestions,
  validateContradictionCourtQuestion,
  validateQuestionAskerQuestion,
  type ThinkingGameKind,
} from '../../src/components/thinking/thinkingGamesEngine';
import { generateEng3Stage5DynamicRound } from '../../src/units/english-4a-unit03/utils/englishUnit03Generator';
import {
  generateEng3ContradictionCourt,
  generateEng3QuestionAsker,
} from '../../src/units/english-4a-unit03/utils/englishUnit03ThinkingGenerators';
import { generateEng4Stage5DynamicRound } from '../../src/units/english-4a-unit04/utils/englishUnit04Generator';
import {
  generateEng4ContradictionCourt,
  generateEng4QuestionAsker,
} from '../../src/units/english-4a-unit04/utils/englishUnit04ThinkingGenerators';
import { containsChineseChars } from '../../src/utils/englishSpeech';
import { CLASSROOM_SPOT_IDS } from '../../src/utils/englishUnit04Engine';

function createSeededRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

describe('英語 Unit 3 & Unit 4 新思維題型 100 輪連續壓力測試（minimax 3 問＋雙見證唯一衝突＋零中文 TTS）', () => {
  it('Unit 3《Be Honest》【3 問猜真相】100 輪：涵蓋失物與 Phonics i/i_e、必可 3 問 minimax 唯一鎖定且朗讀字串零 CJK', () => {
    const rng = createSeededRng(30301);
    const subThemes = new Set<string>();
    const prevSigs = new Set<string>();

    for (let i = 0; i < 100; i++) {
      const q = generateEng3QuestionAsker(rng, prevSigs);
      prevSigs.add(q.signature);
      subThemes.add(q.subTheme);

      const check = validateQuestionAskerQuestion(q, {
        requireMinTwoQuestions: true,
      });
      expect(check.valid, `第 ${i + 1} 輪 U3 QA 不合法：${check.errors.join('; ')}`).toBe(true);
      expect(
        canSolveAllInKQuestions(
          q.candidates.map((c) => c.id),
          q.questions,
          3
        )
      ).toBe(true);
      expect(q.candidates).toHaveLength(6);
      expect(q.questions).toHaveLength(5);

      // 驗證所有朗讀字串皆純英文、絕不含 CJK，且絕不出現 "a eraser" 或 "a red eraser"
      expect(containsChineseChars(q.solvedSpeakTextEn)).toBe(false);
      expect(q.solvedSpeakTextEn.toLowerCase()).not.toMatch(/\ba\s+(?:\w+\s+)?eraser\b/);
      for (const p of q.questions) {
        const sp = q.promptSpeakMap[p.id];
        expect(sp, `缺少 prompt ${p.id} 的純英文朗讀字串`).toBeTruthy();
        expect(containsChineseChars(sp)).toBe(false);
      }
      for (const c of q.candidates) {
        expect(containsChineseChars(c.payload.speakTextEn)).toBe(false);
        expect(c.payload.speakTextEn.toLowerCase()).not.toMatch(/\ba\s+(?:\w+\s+)?eraser\b/);
      }
    }

    expect(subThemes.has('lost_item')).toBe(true);
    expect(subThemes.has('phonics_i')).toBe(true);
  });

  it('Unit 3《Be Honest》【矛盾法庭】100 輪：4 模板全覆蓋、雙見證唯一衝突、故意錯句破案前不掛載發音', () => {
    const rng = createSeededRng(30302);
    const templates = new Set<string>();

    for (let i = 0; i < 100; i++) {
      const q = generateEng3ContradictionCourt(rng);
      templates.add(q.templateId);

      const check = validateContradictionCourtQuestion(q);
      expect(check.valid, `第 ${i + 1} 輪 U3 CC 不合法：${check.errors.join('; ')}`).toBe(true);
      expect(q.witnessVerified).toBe(true);
      expect(containsChineseChars(q.solvedSpeakTextEn)).toBe(false);

      for (const [clueId, speakEn] of Object.entries(q.clueSpeakMap)) {
        expect(containsChineseChars(speakEn)).toBe(false);
        // 確認故意錯句不掛載破案前發音
        expect(speakEn).not.toBe("Yes, it's.");
        expect(speakEn.toLowerCase()).not.toContain('a eraser');
        expect(q.clues.some((c) => c.id === clueId)).toBe(true);
      }

      if (q.templateId === 'eng3_cc_yes_its') {
        expect(q.clueSpeakMap['c-wrong']).toBeUndefined();
        expect(q.solvedSpeakTextEn).toBe('Yes, it is.');
      }
      if (q.templateId === 'eng3_cc_a_eraser') {
        expect(q.clueSpeakMap['c-a-eraser']).toBeUndefined();
        expect(q.solvedSpeakTextEn).toBe("It's an eraser.");
      }
    }

    for (const req of ['eng3_cc_far_this', 'eng3_cc_yes_its', 'eng3_cc_a_eraser', 'eng3_cc_phonics_ie']) {
      expect(templates.has(req)).toBe(true);
    }
    expect(templates.size).toBeGreaterThanOrEqual(6);
  });

  it('Unit 3 第 5 關動態 5 選 3 輪替池：相鄰輪次強制切換新題型、涵蓋兩種經典題且壓軸必為誠實歸還', () => {
    const rng = createSeededRng(30303);
    const classicKinds = new Set<string>();
    let lastKind: ThinkingGameKind | undefined;

    for (let i = 0; i < 40; i++) {
      const r = generateEng3Stage5DynamicRound(rng, { lastNewKind: lastKind });
      if (lastKind) {
        expect(r.newKind).not.toBe(lastKind);
      }
      lastKind = r.newKind;
      classicKinds.add(r.classicTask.kind);
      expect(r.returnMission.kind).toBe('return_mission');
    }

    expect(classicKinds).toEqual(new Set(['myth', 'elimination']));
  });

  it('Unit 4《Earthquake Drill》【3 問猜真相】100 輪：6 格位全涵蓋、必可 3 問 minimax 唯一鎖定且含 >= 3 空間題', () => {
    const rng = createSeededRng(40401);
    const prevSigs = new Set<string>();

    for (let i = 0; i < 100; i++) {
      const q = generateEng4QuestionAsker(rng, prevSigs);
      prevSigs.add(q.signature);

      const check = validateQuestionAskerQuestion(q, {
        requireMinTwoQuestions: true,
      });
      expect(check.valid, `第 ${i + 1} 輪 U4 QA 不合法：${check.errors.join('; ')}`).toBe(true);
      expect(
        canSolveAllInKQuestions(
          q.candidates.map((c) => c.id),
          q.questions,
          3
        )
      ).toBe(true);
      expect(q.candidates).toHaveLength(6);
      expect(q.questions).toHaveLength(5);

      const spotSet = new Set(q.candidates.map((c) => c.payload.spotId));
      expect(spotSet.size).toBe(CLASSROOM_SPOT_IDS.length);

      const spatialCount = q.questions.filter(
        (p) => p.id.startsWith('p_') || p.id.startsWith('f_')
      ).length;
      expect(spatialCount).toBeGreaterThanOrEqual(3);

      expect(containsChineseChars(q.solvedSpeakTextEn)).toBe(false);
      for (const p of q.questions) {
        const sp = q.promptSpeakMap[p.id];
        expect(sp).toBeTruthy();
        expect(containsChineseChars(sp)).toBe(false);
      }
      for (const c of q.candidates) {
        expect(containsChineseChars(c.payload.speakTextEn)).toBe(false);
      }
    }
  });

  it('Unit 4《Earthquake Drill》【矛盾法庭】100 輪：6 模板全覆蓋、雙見證唯一衝突且朗讀字串零 CJK', () => {
    const rng = createSeededRng(40402);
    const templates = new Set<string>();

    for (let i = 0; i < 100; i++) {
      const q = generateEng4ContradictionCourt(rng);
      templates.add(q.templateId);

      const check = validateContradictionCourtQuestion(q);
      expect(check.valid, `第 ${i + 1} 輪 U4 CC 不合法：${check.errors.join('; ')}`).toBe(true);
      expect(q.witnessVerified).toBe(true);
      expect(containsChineseChars(q.solvedSpeakTextEn)).toBe(false);

      for (const [clueId, speakEn] of Object.entries(q.clueSpeakMap)) {
        expect(containsChineseChars(speakEn)).toBe(false);
        expect(q.clues.some((c) => c.id === clueId)).toBe(true);
      }
    }

    for (const req of ['eng4_cc_under_desk', 'eng4_cc_in_box', 'eng4_cc_phonics_oe', 'eng4_cc_window']) {
      expect(templates.has(req)).toBe(true);
    }
    expect(templates.size).toBeGreaterThanOrEqual(6);
  });

  it('Unit 4 第 5 關動態 5 選 3 輪替池：相鄰輪次強制切換新題型、涵蓋兩種經典題且壓軸必為多解物資部署', () => {
    const rng = createSeededRng(40403);
    const classicKinds = new Set<string>();
    let lastKind: ThinkingGameKind | undefined;

    for (let i = 0; i < 40; i++) {
      const r = generateEng4Stage5DynamicRound(rng, { lastNewKind: lastKind });
      if (lastKind) {
        expect(r.newKind).not.toBe(lastKind);
      }
      lastKind = r.newKind;
      classicKinds.add(r.classicTask.kind);
      expect(r.deployment.solutionCount).toBeGreaterThanOrEqual(2);
    }

    expect(classicKinds).toEqual(new Set(['myth', 'elimination']));
  });
});
