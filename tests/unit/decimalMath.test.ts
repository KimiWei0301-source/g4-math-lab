import { describe, expect, it } from 'vitest';
import {
  addCentis,
  cmToCompoundMeters,
  cmToMetersCentis,
  compareCentis,
  formatCentis,
  formatOneDecimalCentis,
  metersCentisToCm,
  parseDecimalInputToCentis,
  parseWholeIntInput,
  splitCentis,
  subCentis,
  toCentis,
} from '../../src/utils/decimalMath';

describe('decimalMath 零浮點誤差百分位整數核心測試', () => {
  it('以純整數 centis 計算加減與比較，徹底避免 0.1 + 0.2 浮點誤差並拒絕負數', () => {
    const a = toCentis(0, 1, 0); // 0.1 -> 10
    const b = toCentis(0, 2, 0); // 0.2 -> 20
    expect(addCentis(a, b)).toBe(30);
    expect(formatCentis(addCentis(a, b), { fixedTwo: true })).toBe('0.30');
    expect(formatCentis(addCentis(a, b), { trimTrailingZeros: true })).toBe('0.3');

    // 5 - 1.64 = 3.36
    expect(subCentis(toCentis(5, 0, 0), toCentis(1, 6, 4))).toBe(336);
    expect(() => subCentis(120, 125)).toThrow(RangeError);

    // 大小比較：1.2 (120) > 1.18 (118)，2.5 (250) === 2.50 (250)
    expect(compareCentis(120, 118)).toBe(1);
    expect(compareCentis(250, 250)).toBe(0);
    expect(compareCentis(109, 190)).toBe(-1);
  });

  it('精準拆解個位／十分位／百分位並正確格式化不同顯示方式', () => {
    expect(splitCentis(106)).toEqual({ whole: 1, tenths: 0, hundredths: 6 });
    expect(splitCentis(7)).toEqual({ whole: 0, tenths: 0, hundredths: 7 });
    expect(formatCentis(7, { fixedTwo: true })).toBe('0.07');
    expect(formatCentis(250, { fixedTwo: true })).toBe('2.50');
    expect(formatCentis(250, { trimTrailingZeros: true })).toBe('2.5');
    expect(formatCentis(500, { trimTrailingZeros: true })).toBe('5');
    expect(formatOneDecimalCentis(150)).toBe('1.5');
  });

  it('嚴格解析學生小數與整數輸入，拒絕空白、負數、多位小數點或超過兩位小數', () => {
    expect(parseDecimalInputToCentis('1.08')).toEqual({
      valid: true,
      centis: 108,
      decimalPlaces: 2,
      normalizedText: '1.08',
    });
    expect(parseDecimalInputToCentis('2.5')).toEqual({
      valid: true,
      centis: 250,
      decimalPlaces: 1,
      normalizedText: '2.5',
    });
    expect(parseDecimalInputToCentis('2.50')).toEqual({
      valid: true,
      centis: 250,
      decimalPlaces: 2,
      normalizedText: '2.50',
    });
    expect(parseDecimalInputToCentis('5')).toEqual({
      valid: true,
      centis: 500,
      decimalPlaces: 0,
      normalizedText: '5',
    });

    expect(parseDecimalInputToCentis('')).toEqual({ valid: false, reason: 'empty' });
    expect(parseDecimalInputToCentis('1.234')).toEqual({
      valid: false,
      reason: 'too_many_decimals',
    });
    expect(parseDecimalInputToCentis('-1.2')).toEqual({ valid: false, reason: 'invalid_format' });
    expect(parseDecimalInputToCentis('1.')).toEqual({ valid: false, reason: 'invalid_format' });
    expect(parseDecimalInputToCentis('.5')).toEqual({ valid: false, reason: 'invalid_format' });
    expect(parseWholeIntInput('150')).toBe(150);
    expect(parseWholeIntInput('1.5')).toBeNull();
  });

  it('公尺與公分換算全程以整數 centis 零誤差互轉', () => {
    expect(cmToMetersCentis(108)).toBe(108);
    expect(metersCentisToCm(150)).toBe(150);
    expect(cmToCompoundMeters(206)).toEqual({ meters: 2, cm: 6 });
    expect(cmToCompoundMeters(145)).toEqual({ meters: 1, cm: 45 });
  });
});
