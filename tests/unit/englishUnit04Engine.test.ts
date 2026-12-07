import { describe, expect, it } from 'vitest';
import {
  CLASSROOM_SPOT_IDS,
  CLASSROOM_SPOTS,
  classifyPhonicsO,
  evaluateDeployment,
  evaluateDrillSequence,
  evaluateMagicOTransform,
  evaluatePhonicsOSort,
  evaluateSpatialBuild,
  evaluateWhereAnswerTokens,
  evaluateWhereQuestionTokens,
  EXPECTED_DRILL_ORDER,
  findValidDeployments,
  formatLocationAnswer,
  formatWhereQuestion,
  FURNITURE_MAP,
  LONG_OE_WORDS,
  MAGIC_O_PAIRS,
  SHORT_O_WORDS,
  verifyUniqueSpotElimination,
  type DeploymentRule,
} from '../../src/utils/englishUnit04Engine';

describe('englishUnit04Engine 純空間與邏輯核心測試', () => {
  it('6 個教室自然格位涵蓋 in/on/under × box/chair/desk，且絕不含不自然的 in_chair / in_desk', () => {
    expect(CLASSROOM_SPOTS).toHaveLength(6);
    const ids = new Set(CLASSROOM_SPOT_IDS);
    expect(ids.has('in_box')).toBe(true);
    expect(ids.has('on_box')).toBe(true);
    expect(ids.has('on_chair')).toBe(true);
    expect(ids.has('under_chair')).toBe(true);
    expect(ids.has('on_desk')).toBe(true);
    expect(ids.has('under_desk')).toBe(true);
    expect(CLASSROOM_SPOTS.some((s) => s.prep === 'in' && s.furniture !== 'box')).toBe(false);
  });

  it('Phonics 短母音 o 與長母音 o_e 分類、變身實驗與 4 字分類檢核', () => {
    for (const w of SHORT_O_WORDS) {
      expect(classifyPhonicsO(w.word)).toBe('short_o');
    }
    for (const w of LONG_OE_WORDS) {
      expect(classifyPhonicsO(w.word)).toBe('long_oe');
    }
    expect(classifyPhonicsO('cod')).toBe('short_o');
    expect(classifyPhonicsO('code')).toBe('long_oe');
    expect(classifyPhonicsO('unknown')).toBeNull();

    const notNote = MAGIC_O_PAIRS[0];
    expect(evaluateMagicOTransform(notNote, true, 'long_oe')).toEqual({
      valid: true,
      builtWord: 'note',
      expectedWord: 'note',
      reason: 'ok',
    });
    expect(evaluateMagicOTransform(notNote, false, 'long_oe').reason).toBe('missing_magic_e');
    expect(evaluateMagicOTransform(notNote, true, 'short_o').reason).toBe('extra_magic_e');
    expect(evaluateMagicOTransform(notNote, false, 'short_o').valid).toBe(true);

    const sample = [SHORT_O_WORDS[0], SHORT_O_WORDS[1], LONG_OE_WORDS[0], LONG_OE_WORDS[1]];
    expect(evaluatePhonicsOSort(sample, { box: 'short_o' }).incomplete).toBe(true);
    expect(
      evaluatePhonicsOSort(sample, {
        [sample[0].word]: 'short_o',
        [sample[1].word]: 'short_o',
        [sample[2].word]: 'long_oe',
        [sample[3].word]: 'long_oe',
      })
    ).toEqual({ valid: true, incomplete: false, wrongWords: [] });
    const badSort = evaluatePhonicsOSort(sample, {
      [sample[0].word]: 'long_oe',
      [sample[1].word]: 'short_o',
      [sample[2].word]: 'short_o',
      [sample[3].word]: 'long_oe',
    });
    expect(badSort.valid).toBe(false);
    expect(badSort.wrongWords).toEqual([sample[0].word, sample[2].word]);
  });

  it('關卡 2：介系詞＋家具名詞拼讀精準區分 incomplete / wrong_prep / wrong_spelling / both_wrong', () => {
    const chair = FURNITURE_MAP.chair;
    expect(evaluateSpatialBuild(chair, 'on', null, ['h', 'air'])).toEqual({
      valid: false,
      reason: 'incomplete',
    });
    expect(evaluateSpatialBuild(chair, 'on', 'on', ['h', null])).toEqual({
      valid: false,
      reason: 'incomplete',
    });
    expect(evaluateSpatialBuild(chair, 'on', 'on', ['h', 'air'])).toEqual({
      valid: true,
      phrase: 'on the chair',
    });
    expect(evaluateSpatialBuild(chair, 'on', 'under', ['h', 'air'])).toEqual({
      valid: false,
      reason: 'wrong_prep',
      builtWord: 'chair',
    });
    expect(evaluateSpatialBuild(chair, 'on', 'on', ['k', 'ear'])).toEqual({
      valid: false,
      reason: 'wrong_spelling',
      builtWord: 'ckear',
    });
    expect(evaluateSpatialBuild(chair, 'on', 'in', ['h', 'ear'])).toEqual({
      valid: false,
      reason: 'both_wrong',
      builtWord: 'chear',
    });
  });

  it("關卡 3：單數問答句 Where's the ...? / It's in/on/under the ... 格式化與組句檢核", () => {
    expect(formatWhereQuestion('ruler')).toBe("Where's the ruler?");
    expect(formatLocationAnswer('under', 'desk')).toBe("It's under the desk.");

    expect(evaluateWhereQuestionTokens(["Where's", 'the', 'book'], 'book')).toEqual({
      valid: false,
      reason: 'incomplete',
    });
    expect(evaluateWhereQuestionTokens(["What's", 'the', 'book', '?'], 'book')).toEqual({
      valid: false,
      reason: 'wrong_wh',
    });
    expect(evaluateWhereQuestionTokens(['the', "Where's", 'book', '?'], 'book')).toEqual({
      valid: false,
      reason: 'wrong_order',
    });
    expect(evaluateWhereQuestionTokens(["Where's", 'the', 'book', '?'], 'book')).toEqual({
      valid: true,
      sentence: "Where's the book?",
    });

    expect(evaluateWhereAnswerTokens(["It's", 'in', 'the', 'box'], 'in', 'box')).toEqual({
      valid: false,
      reason: 'incomplete',
    });
    expect(evaluateWhereAnswerTokens(["It's", 'on', 'the', 'box', '.'], 'in', 'box')).toEqual({
      valid: false,
      reason: 'wrong_prep',
    });
    expect(evaluateWhereAnswerTokens(["It's", 'in', 'the', 'desk', '.'], 'in', 'box')).toEqual({
      valid: false,
      reason: 'wrong_furniture',
    });
    expect(evaluateWhereAnswerTokens(['the', 'in', "It's", 'box', '.'], 'in', 'box')).toEqual({
      valid: false,
      reason: 'wrong_order',
    });
    expect(evaluateWhereAnswerTokens(["It's", 'in', 'the', 'box', '.'], 'in', 'box')).toEqual({
      valid: true,
      sentence: "It's in the box.",
    });
  });

  it('關卡 4：地震防災三步驟 Drop -> Cover -> Hold on 順序檢核', () => {
    expect(EXPECTED_DRILL_ORDER).toEqual(['drop', 'cover', 'hold_on']);
    expect(evaluateDrillSequence(['drop', 'cover'])).toEqual({ valid: false, reason: 'incomplete' });
    expect(evaluateDrillSequence(['cover', 'drop', 'hold_on'])).toEqual({
      valid: false,
      reason: 'wrong_order',
    });
    expect(evaluateDrillSequence(['drop', 'cover', 'hold_on'])).toEqual({
      valid: true,
      reason: 'ok',
    });
  });

  it('關卡 5(b) 唯一解排除法 與 5(c) 開放式多解防災部署窮舉檢核', () => {
    const four = CLASSROOM_SPOTS.slice(0, 4);
    const clues = four.slice(1).map((dec) => ({
      predicate: (s: (typeof four)[number]) => s.id !== dec.id,
    }));
    expect(verifyUniqueSpotElimination(four, clues)).toEqual({
      valid: true,
      matchedIds: [four[0].id],
    });
    expect(verifyUniqueSpotElimination(four, clues.slice(0, 2)).valid).toBe(false);

    const rules: DeploymentRule[] = [
      {
        id: 'r1',
        kind: 'exact_spot',
        item: 'helmet',
        spot: 'under_desk',
        textEn: 'The helmet is under the desk.',
        textZhHint: '頭盔放桌下',
      },
      {
        id: 'r2',
        kind: 'exact_spot',
        item: 'flashlight',
        spot: 'in_box',
        textEn: 'Put the flashlight in the box.',
        textZhHint: '手電筒放箱裡',
      },
      {
        id: 'r3',
        kind: 'forbid_spot',
        spot: 'on_chair',
        textEn: "Don't put anything on the chair.",
        textZhHint: '椅面淨空',
      },
    ];

    const sols = findValidDeployments(CLASSROOM_SPOT_IDS, rules);
    // water 可放 on_box / under_chair / on_desk，共 3 種合法解
    expect(sols).toHaveLength(3);
    expect(evaluateDeployment({ helmet: 'under_desk' }, rules).incomplete).toBe(true);
    expect(
      evaluateDeployment(
        { helmet: 'under_desk', flashlight: 'under_desk', water: 'on_box' },
        rules
      ).duplicateSpot
    ).toBe(true);
    const violated = evaluateDeployment(
      { helmet: 'on_desk', flashlight: 'in_box', water: 'on_chair' },
      rules
    );
    expect(violated.valid).toBe(false);
    expect(violated.violatedRuleIds).toEqual(['r1', 'r3']);
  });
});
