import { describe, expect, it } from 'vitest';
import {
  applyIntegerOp,
  evaluateTwoStep,
  formatTwoStepExpression,
  getPrioritySide,
  tryEvaluateWrongOrder,
} from '../../src/utils/operationsMath';

describe('operationsMath 四上兩步驟整數四則純運算與不超綱守衛', () => {
  it('同級加減與乘除無括號時嚴格由左而右計算', () => {
    expect(evaluateTwoStep({ a: 64, op1: '-', b: 28, op2: '+', c: 15, parens: 'none' })).toEqual({
      firstSide: 'left',
      intermediate: 36,
      finalResult: 51,
      line2Prefix: '',
      line2Suffix: ' ＋ 15',
    });

    expect(evaluateTwoStep({ a: 72, op1: '/', b: 6, op2: '*', c: 3, parens: 'none' })).toEqual({
      firstSide: 'left',
      intermediate: 12,
      finalResult: 36,
      line2Prefix: '',
      line2Suffix: ' × 3',
    });
  });

  it('無括號加減乘除混合時嚴格先乘除後加減，並正確保留未算左側', () => {
    const res = evaluateTwoStep({ a: 120, op1: '-', b: 18, op2: '*', c: 4, parens: 'none' });
    expect(res.firstSide).toBe('right');
    expect(res.intermediate).toBe(72);
    expect(res.finalResult).toBe(48);
    expect(res.line2Prefix).toBe('120 － ');
    expect(res.line2Suffix).toBe('');
  });

  it('有括號時強制優先計算括號內區塊並輸出標準中文算術符號', () => {
    const exprLeft = { a: 45, op1: '+' as const, b: 25, op2: '*' as const, c: 4, parens: 'left' as const };
    expect(getPrioritySide(exprLeft)).toBe('left');
    expect(evaluateTwoStep(exprLeft).finalResult).toBe(280);
    expect(formatTwoStepExpression(exprLeft)).toBe('(45 ＋ 25) × 4');

    const exprRight = { a: 72, op1: '/' as const, b: 6, op2: '*' as const, c: 3, parens: 'right' as const };
    expect(getPrioritySide(exprRight)).toBe('right');
    expect(evaluateTwoStep(exprRight).finalResult).toBe(4);
    expect(formatTwoStepExpression(exprRight)).toBe('72 ÷ (6 × 3)');
  });

  it('嚴格守衛課綱紅線：禁止負數與無法整除的除法', () => {
    expect(() => applyIntegerOp(12, '-', 20)).toThrow(/無負數紅線/);
    expect(() => applyIntegerOp(25, '/', 4)).toThrow(/除法整除紅線/);
    expect(() => applyIntegerOp(20, '/', 0)).toThrow(/正整數/);
  });

  it('正確計算反順序誤算結果（供球數矛盾與天價帳單視覺回饋使用）', () => {
    expect(
      tryEvaluateWrongOrder({ a: 60, op1: '+', b: 35, op2: '*', c: 4, parens: 'none' })
    ).toEqual({
      wrongIntermediate: 95,
      wrongFinal: 380,
    });

    // 若反方向會除不盡，溫和回傳 null 不拋錯
    expect(
      tryEvaluateWrongOrder({ a: 50, op1: '+', b: 24, op2: '/', c: 4, parens: 'none' })
    ).toBeNull();
  });
});
