import { describe, expect, it } from 'vitest';
import {
  articleForStationery,
  classifyPhonicsWord,
  demonstrativeForDistance,
  evaluateMagicETransform,
  evaluatePhonicsSort,
  evaluateQuestionTokens,
  evaluateReturnMission,
  evaluateStationeryBuild,
  formatQuestionSentence,
  LONG_IE_WORDS,
  MAGIC_E_PAIRS,
  SHORT_I_WORDS,
  STATIONERY_MAP,
  verifyUniqueElimination,
} from '../../src/utils/englishUnit03Engine';

describe('englishUnit03Engine（Wonder World 3 Unit 3 純邏輯核心）', () => {
  it('不定冠詞判定：僅 eraser 使用 an，其餘 5 種文具皆使用 a', () => {
    expect(articleForStationery('eraser')).toBe('an');
    expect(articleForStationery('book')).toBe('a');
    expect(articleForStationery('marker')).toBe('a');
    expect(articleForStationery('pen')).toBe('a');
    expect(articleForStationery('pencil')).toBe('a');
    expect(articleForStationery('ruler')).toBe('a');
  });

  it('距離與單數問句映射：near -> this、far -> that', () => {
    expect(demonstrativeForDistance('near')).toBe('this');
    expect(demonstrativeForDistance('far')).toBe('that');
    expect(formatQuestionSentence('near', 'pencil')).toBe('Is this your pencil?');
    expect(formatQuestionSentence('far', 'ruler')).toBe('Is that your ruler?');
  });

  it('Phonics 白名單分類：所有短母音 i 與長母音 i_e 精準對應', () => {
    for (const w of SHORT_I_WORDS) {
      expect(classifyPhonicsWord(w.word)).toBe('short_i');
    }
    for (const w of LONG_IE_WORDS) {
      expect(classifyPhonicsWord(w.word)).toBe('long_ie');
    }
    expect(classifyPhonicsWord('unknownword')).toBeNull();
  });

  it('evaluateMagicETransform 精準判定加上或保持靜音 e', () => {
    const kitPair = MAGIC_E_PAIRS.find((p) => p.id === 'kit-kite')!;
    expect(evaluateMagicETransform(kitPair, true, 'long_ie')).toEqual({
      valid: true,
      builtWord: 'kite',
      expectedWord: 'kite',
      reason: 'ok',
    });
    expect(evaluateMagicETransform(kitPair, false, 'long_ie').reason).toBe('missing_magic_e');
    expect(evaluateMagicETransform(kitPair, false, 'short_i').valid).toBe(true);
    expect(evaluateMagicETransform(kitPair, true, 'short_i').reason).toBe('extra_magic_e');
  });

  it('evaluatePhonicsSort 檢查未完成與錯誤單字清單', () => {
    const sample = [SHORT_I_WORDS[0], LONG_IE_WORDS[0]]; // pig, kite
    expect(evaluatePhonicsSort(sample, { pig: 'short_i' }).incomplete).toBe(true);
    expect(evaluatePhonicsSort(sample, { pig: 'short_i', kite: 'long_ie' })).toEqual({
      valid: true,
      incomplete: false,
      wrongWords: [],
    });
    expect(evaluatePhonicsSort(sample, { pig: 'long_ie', kite: 'long_ie' })).toEqual({
      valid: false,
      incomplete: false,
      wrongWords: ['pig'],
    });
  });

  it('evaluateStationeryBuild 精準區分 a eraser 冠詞錯誤與拼字錯誤', () => {
    expect(evaluateStationeryBuild(STATIONERY_MAP.eraser, 'an', ['ra', 'ser'])).toEqual({
      valid: true,
      fullPhrase: 'an eraser',
    });
    expect(evaluateStationeryBuild(STATIONERY_MAP.eraser, 'a', ['ra', 'ser'])).toEqual({
      valid: false,
      reason: 'wrong_article_an_eraser',
      builtWord: 'eraser',
    });
    expect(evaluateStationeryBuild(STATIONERY_MAP.book, 'an', ['oo', 'k'])).toEqual({
      valid: false,
      reason: 'wrong_article_a',
      builtWord: 'book',
    });
    expect(evaluateStationeryBuild(STATIONERY_MAP.book, 'a', ['ee', 'k'])).toEqual({
      valid: false,
      reason: 'wrong_spelling',
      builtWord: 'beek',
    });
    expect(evaluateStationeryBuild(STATIONERY_MAP.pen, null, ['e', 'n'])).toEqual({
      valid: false,
      reason: 'incomplete',
    });
  });

  it('evaluateQuestionTokens 精準診斷距離錯誤、語序錯誤與不完整', () => {
    expect(evaluateQuestionTokens(['Is', 'this', 'your', 'pen', '?'], 'near', 'pen')).toEqual({
      valid: true,
      sentence: 'Is this your pen?',
    });
    expect(evaluateQuestionTokens(['Is', 'this', 'your', 'pen', '?'], 'far', 'pen')).toEqual({
      valid: false,
      reason: 'wrong_distance',
    });
    expect(evaluateQuestionTokens(['This', 'is', 'your', 'pen', '?'], 'near', 'pen')).toEqual({
      valid: false,
      reason: 'wrong_order',
    });
    expect(evaluateQuestionTokens(['Is', 'this', 'your'], 'near', 'pen')).toEqual({
      valid: false,
      reason: 'incomplete',
    });
  });

  it('verifyUniqueElimination 與 evaluateReturnMission 嚴格守門唯一解與歸還任務', () => {
    const items = [
      { id: '1', color: 'red', kind: 'pen' },
      { id: '2', color: 'red', kind: 'book' },
      { id: '3', color: 'blue', kind: 'pen' },
      { id: '4', color: 'green', kind: 'ruler' },
    ];
    expect(
      verifyUniqueElimination(items, [
        { predicate: (x) => x.color === 'red' },
        { predicate: (x) => x.kind !== 'book' },
      ])
    ).toEqual({ valid: true, matchedIds: ['1'] });

    expect(
      verifyUniqueElimination(items, [{ predicate: (x) => x.color === 'red' }])
    ).toEqual({ valid: false, matchedIds: ['1', '2'] });

    expect(
      evaluateReturnMission('stu-1', ['Is', 'that', 'your', 'marker', '?'], 'stu-1', 'far', 'marker')
    ).toEqual({ valid: true, sentence: 'Is that your marker?' });
    expect(
      evaluateReturnMission('stu-2', ['Is', 'that', 'your', 'marker', '?'], 'stu-1', 'far', 'marker')
    ).toEqual({ valid: false, reason: 'wrong_owner' });
    expect(
      evaluateReturnMission('stu-1', ['Is', 'this', 'your', 'marker', '?'], 'stu-1', 'far', 'marker')
    ).toEqual({ valid: false, reason: 'wrong_distance' });
  });
});
