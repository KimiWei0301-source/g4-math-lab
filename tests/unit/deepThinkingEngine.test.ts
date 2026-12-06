import { describe, expect, it } from 'vitest';
import {
  comparePerturbation,
  evaluateDecimalBorrowDesign,
  evaluateDecimalDigitCounterexample,
  evaluateFinaleShield,
  evaluateFractionBorrowDesign,
  evaluateIsoscelesNonAcuteCounterexample,
  evaluateOpsDirectorAttempt,
  evaluateParenNoChangeCounterexample,
  findOpsDirectorSolutions,
  safeEvaluateTwoStep,
  verifyWodbQuad,
  type WodbVerifiableItem,
} from '../../src/utils/deepThinkingEngine';

describe('deepThinkingEngine（數學深度思考館純驗證核心）', () => {
  describe('1. comparePerturbation（變因推演比較）', () => {
    it('精準回傳 bigger / smaller / same 與絕對差值', () => {
      expect(comparePerturbation(40, 48)).toEqual({ direction: 'bigger', absDelta: 8 });
      expect(comparePerturbation(40, 31)).toEqual({ direction: 'smaller', absDelta: 9 });
      expect(comparePerturbation(25, 25)).toEqual({ direction: 'same', absDelta: 0 });
    });

    it('拒絕非整數輸入以杜絕浮點誤差', () => {
      expect(() => comparePerturbation(1.2, 1.3)).toThrow();
      expect(() => comparePerturbation(10, 10.5)).toThrow();
    });
  });

  describe('2. evaluateIsoscelesNonAcuteCounterexample（三角形反例）', () => {
    it('接受等腰直角與等腰鈍角三角形', () => {
      const isoRight = evaluateIsoscelesNonAcuteCounterexample([
        { x: 0, y: 0 },
        { x: 3, y: 0 },
        { x: 0, y: 3 },
      ]);
      expect(isoRight).toEqual({ valid: true, sideType: 'isosceles', angleType: 'right' });

      const isoObtuse = evaluateIsoscelesNonAcuteCounterexample([
        { x: 0, y: 3 },
        { x: 4, y: 3 },
        { x: 2, y: 2 },
      ]);
      expect(isoObtuse).toEqual({ valid: true, sideType: 'isosceles', angleType: 'obtuse' });
    });

    it('拒絕點數不足、重複點、共線、不等邊與等腰銳角三角形', () => {
      expect(evaluateIsoscelesNonAcuteCounterexample([{ x: 0, y: 0 }, { x: 1, y: 1 }])).toEqual({
        valid: false,
        reason: 'not_enough_points',
      });
      expect(
        evaluateIsoscelesNonAcuteCounterexample([
          { x: 1, y: 1 },
          { x: 1, y: 1 },
          { x: 3, y: 4 },
        ])
      ).toEqual({ valid: false, reason: 'duplicate_point' });
      expect(
        evaluateIsoscelesNonAcuteCounterexample([
          { x: 0, y: 0 },
          { x: 2, y: 2 },
          { x: 4, y: 4 },
        ])
      ).toEqual({ valid: false, reason: 'collinear' });

      const scaleneRight = evaluateIsoscelesNonAcuteCounterexample([
        { x: 0, y: 4 },
        { x: 4, y: 4 },
        { x: 0, y: 1 },
      ]);
      expect(scaleneRight.valid).toBe(false);
      if (!scaleneRight.valid) expect(scaleneRight.reason).toBe('not_isosceles');

      const isoAcute = evaluateIsoscelesNonAcuteCounterexample([
        { x: 1, y: 4 },
        { x: 3, y: 4 },
        { x: 2, y: 0 },
      ]);
      expect(isoAcute.valid).toBe(false);
      if (!isoAcute.valid) expect(isoAcute.reason).toBe('still_acute');
    });
  });

  describe('3. evaluateDecimalDigitCounterexample（小數位數反例）', () => {
    it('雙向順序皆接受（位數較少者數值嚴格較大）', () => {
      const r1 = evaluateDecimalDigitCounterexample('1.2', '1.15');
      expect(r1).toEqual({
        valid: true,
        largerText: '1.2',
        largerPlaces: 1,
        smallerText: '1.15',
        smallerPlaces: 2,
      });

      const r2 = evaluateDecimalDigitCounterexample('1.15', '1.2');
      expect(r2.valid).toBe(true);
      if (r2.valid) {
        expect(r2.largerText).toBe('1.2');
        expect(r2.smallerText).toBe('1.15');
      }

      const r3 = evaluateDecimalDigitCounterexample('2', '1.99');
      expect(r3.valid).toBe(true);
    });

    it('拒絕無效輸入、同位數、等值（如 1.2 與 1.20）及支持原命題的例子', () => {
      expect(evaluateDecimalDigitCounterexample('', '1.25')).toEqual({
        valid: false,
        reason: 'invalid_input',
      });
      expect(evaluateDecimalDigitCounterexample('1.5', '1.2')).toEqual({
        valid: false,
        reason: 'same_places',
      });
      expect(evaluateDecimalDigitCounterexample('1.2', '1.20')).toEqual({
        valid: false,
        reason: 'equal_value',
      });
      expect(evaluateDecimalDigitCounterexample('3', '3.00')).toEqual({
        valid: false,
        reason: 'equal_value',
      });
      expect(evaluateDecimalDigitCounterexample('1.2', '1.25')).toEqual({
        valid: false,
        reason: 'supports_claim',
      });
    });
  });

  describe('4. safeEvaluateTwoStep & evaluateParenNoChangeCounterexample（括號反例）', () => {
    it('中途出現負數或不能整除時安全回傳 null', () => {
      expect(
        safeEvaluateTwoStep({ a: 3, op1: '-', b: 8, op2: '+', c: 10, parens: 'left' })
      ).toBeNull();
      expect(
        safeEvaluateTwoStep({ a: 10, op1: '/', b: 3, op2: '+', c: 2, parens: 'left' })
      ).toBeNull();
    });

    it('精準分辨括號包住先乘除（不變）與改變順序（變動）', () => {
      expect(
        evaluateParenNoChangeCounterexample({ a: 20, op1: '+', b: 4, op2: '*', c: 5 }, 'right')
      ).toEqual({ valid: true, originalValue: 40, withParenValue: 40 });

      expect(
        evaluateParenNoChangeCounterexample({ a: 20, op1: '+', b: 4, op2: '*', c: 5 }, 'left')
      ).toEqual({
        valid: false,
        reason: 'value_changed',
        originalValue: 40,
        withParenValue: 120,
      });

      expect(
        evaluateParenNoChangeCounterexample({ a: 6, op1: '*', b: 5, op2: '+', c: 8 }, 'left')
      ).toEqual({ valid: true, originalValue: 38, withParenValue: 38 });
    });
  });

  describe('5. verifyWodbQuad（WODB 唯一性檢核）', () => {
    const mkValid = (): WodbVerifiableItem<number>[] => [
      {
        id: 'n1',
        slotLabel: 'A',
        data: 1,
        uniqueRule: (x) => x === 1,
        uniqueReasonText: '唯一是 1',
        reasonChoices: [
          { id: 'r1', text: '唯一是 1', isUniqueForItem: true },
          { id: 'r2', text: '唯一是偶數', isUniqueForItem: false },
        ],
      },
      {
        id: 'n2',
        slotLabel: 'B',
        data: 2,
        uniqueRule: (x) => x === 2,
        uniqueReasonText: '唯一是 2',
        reasonChoices: [{ id: 'r1', text: '唯一是 2', isUniqueForItem: true }],
      },
      {
        id: 'n3',
        slotLabel: 'C',
        data: 3,
        uniqueRule: (x) => x === 3,
        uniqueReasonText: '唯一是 3',
        reasonChoices: [{ id: 'r1', text: '唯一是 3', isUniqueForItem: true }],
      },
      {
        id: 'n4',
        slotLabel: 'D',
        data: 4,
        uniqueRule: (x) => x === 4,
        uniqueReasonText: '唯一是 4',
        reasonChoices: [{ id: 'r1', text: '唯一是 4', isUniqueForItem: true }],
      },
    ];

    it('合法四宮格通過驗證', () => {
      expect(verifyWodbQuad(mkValid())).toEqual({ valid: true, violations: [] });
    });

    it('攔截非 4 格、非唯一特徵與錯誤正確選項數', () => {
      expect(verifyWodbQuad(mkValid().slice(0, 3)).valid).toBe(false);

      const nonUnique = mkValid();
      nonUnique[1].uniqueRule = (x) => x % 2 === 0; // 2 與 4 都符合！
      const res1 = verifyWodbQuad(nonUnique);
      expect(res1.valid).toBe(false);
      expect(res1.violations.length).toBeGreaterThan(0);

      const badChoices = mkValid();
      badChoices[0].reasonChoices.push({ id: 'r3', text: '重複正解', isUniqueForItem: true });
      expect(verifyWodbQuad(badChoices).valid).toBe(false);
    });
  });

  describe('6. 關卡 4 逆向出題總監檢核（四則／小數借位／分數借位）', () => {
    it('findOpsDirectorSolutions 與 evaluateOpsDirectorAttempt 精準計算並驗證', () => {
      const sol = findOpsDirectorSolutions([3, 5, 8], '+', '*');
      expect(sol.maxValue).toBe(64); // (3 + 5) * 8

      expect(evaluateOpsDirectorAttempt([3, 5, 8], [0, 1, 2], '+', '*', 'left', 64)).toEqual({
        valid: true,
        actualValue: 64,
      });
      expect(evaluateOpsDirectorAttempt([3, 5, 8], [0, null, 2], '+', '*', 'none', 64)).toEqual({
        valid: false,
        reason: 'incomplete',
      });
      expect(evaluateOpsDirectorAttempt([3, 5, 8], [0, 0, 2], '+', '*', 'none', 64)).toEqual({
        valid: false,
        reason: 'invalid_tiles',
      });
      expect(evaluateOpsDirectorAttempt([3, 5, 8], [0, 2, 1], '-', '*', 'left', 10)).toEqual({
        valid: false,
        reason: 'invalid_arithmetic',
      });
      expect(evaluateOpsDirectorAttempt([3, 5, 8], [0, 1, 2], '+', '*', 'none', 64)).toEqual({
        valid: false,
        reason: 'wrong_value',
        actualValue: 43,
      });
    });

    it('evaluateDecimalBorrowDesign 接受多組正解並拒絕未借位設計', () => {
      expect(evaluateDecimalBorrowDesign('3.12', '1.75', 137)).toEqual({
        valid: true,
        aText: '3.12',
        bText: '1.75',
        diffText: '1.37',
      });
      expect(evaluateDecimalBorrowDesign('5.04', '3.67', 137).valid).toBe(true);

      expect(evaluateDecimalBorrowDesign('1.00', '2.00', 137)).toEqual({
        valid: false,
        reason: 'not_positive_diff',
      });
      const wrongDiff = evaluateDecimalBorrowDesign('3.10', '1.75', 137);
      expect(wrongDiff).toEqual({ valid: false, reason: 'wrong_diff', actualDiffText: '1.35' });

      const noBorrow = evaluateDecimalBorrowDesign('2.89', '1.52', 137);
      expect(noBorrow).toEqual({
        valid: false,
        reason: 'no_hundredths_borrow',
        actualDiffText: '1.37',
        aHundredths: 9,
        bHundredths: 2,
      });
    });

    it('evaluateFractionBorrowDesign 接受多組正解並拒絕非帶分數或未借位設計', () => {
      const target = { whole: 1, numerator: 2, denominator: 5 };
      expect(
        evaluateFractionBorrowDesign(
          { whole: 3, numerator: 1, denominator: 5 },
          { whole: 1, numerator: 4, denominator: 5 },
          target
        )
      ).toEqual({ valid: true });
      expect(
        evaluateFractionBorrowDesign(
          { whole: 5, numerator: 1, denominator: 5 },
          { whole: 3, numerator: 4, denominator: 5 },
          target
        )
      ).toEqual({ valid: true });

      expect(
        evaluateFractionBorrowDesign(
          { whole: 0, numerator: 3, denominator: 5 },
          { whole: 1, numerator: 4, denominator: 5 },
          target
        )
      ).toEqual({ valid: false, reason: 'not_mixed_proper' });

      expect(
        evaluateFractionBorrowDesign(
          { whole: 1, numerator: 2, denominator: 5 },
          { whole: 2, numerator: 4, denominator: 5 },
          target
        )
      ).toEqual({ valid: false, reason: 'not_positive_diff' });

      expect(
        evaluateFractionBorrowDesign(
          { whole: 2, numerator: 4, denominator: 5 },
          { whole: 1, numerator: 2, denominator: 5 },
          target
        )
      ).toEqual({ valid: false, reason: 'no_borrow_needed', actualDiffCells: 7 });
    });
  });

  describe('7. evaluateFinaleShield（總決賽釘板護盾檢核）', () => {
    it('檢驗等腰銳角與不可碰到最底排虛線（y === 6）條件', () => {
      const cond = {
        requiredSideType: 'isosceles' as const,
        requiredAngleType: 'acute' as const,
        avoidBottomRow: true,
        label: '等腰銳角且不貼底',
      };

      expect(
        evaluateFinaleShield(
          [
            { x: 1, y: 5 },
            { x: 5, y: 5 },
            { x: 3, y: 0 },
          ],
          cond
        ).valid
      ).toBe(true);

      const touched = evaluateFinaleShield(
        [
          { x: 1, y: 6 },
          { x: 5, y: 6 },
          { x: 3, y: 1 },
        ],
        cond
      );
      expect(touched.valid).toBe(false);
      expect(touched.reason).toBe('touched_bottom');

      const wrong = evaluateFinaleShield(
        [
          { x: 0, y: 4 },
          { x: 4, y: 4 },
          { x: 2, y: 3 },
        ],
        cond
      );
      expect(wrong.valid).toBe(false);
      expect(wrong.reason).toBe('wrong_shape');
    });
  });
});
