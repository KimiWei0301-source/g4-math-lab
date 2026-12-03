import { describe, expect, it } from 'vitest';
import {
  addSameDenominator,
  assertSameDenominator,
  borrowOneBarrel,
  classifyFraction,
  compareSameDenominator,
  isBorrowAsTenMistake,
  multiplyFractionByInt,
  packToMixed,
  subtractSameDenominator,
  unpackToImproper,
} from '../../src/utils/fractionMath';

describe('fractionMath 康軒四上第 9 單元分數核心與不超綱測試', () => {
  it('正確分類真分數、等於 1 的假分數、大於 1 的假分數與帶分數', () => {
    expect(classifyFraction({ whole: 0, numerator: 3, denominator: 4 })).toBe('proper');
    expect(classifyFraction({ whole: 0, numerator: 4, denominator: 4 })).toBe('improper_one');
    expect(classifyFraction({ whole: 0, numerator: 7, denominator: 4 })).toBe('improper');
    expect(classifyFraction({ whole: 1, numerator: 3, denominator: 4 })).toBe('mixed');
    expect(classifyFraction({ whole: 1, numerator: 7, denominator: 6 })).toBe('unpacked_mixed');
  });

  it('嚴格攔截異分母運算（遵守不超綱紅線）', () => {
    expect(() =>
      assertSameDenominator(
        { whole: 0, numerator: 3, denominator: 4 },
        { whole: 0, numerator: 3, denominator: 5 }
      )
    ).toThrow(/嚴禁異分母/);
  });

  it('假分數與帶分數互換且不強制約分', () => {
    expect(packToMixed(7, 4)).toEqual({ whole: 1, numerator: 3, denominator: 4 });
    // 15/6 打包後應保留 2 又 3/6，不強制約分為 2 又 1/2
    expect(packToMixed(15, 6)).toEqual({ whole: 2, numerator: 3, denominator: 6 });
    expect(unpackToImproper({ whole: 2, numerator: 3, denominator: 8 })).toEqual({
      whole: 0,
      numerator: 19,
      denominator: 8,
    });
  });

  it('同分母假分數與帶分數比大小（關卡 2 全題型驗證）', () => {
    expect(
      compareSameDenominator(
        { whole: 0, numerator: 9, denominator: 4 },
        { whole: 2, numerator: 3, denominator: 4 }
      )
    ).toBe('lt');

    expect(
      compareSameDenominator(
        { whole: 0, numerator: 11, denominator: 5 },
        { whole: 2, numerator: 1, denominator: 5 }
      )
    ).toBe('eq');

    expect(
      compareSameDenominator(
        { whole: 3, numerator: 1, denominator: 6 },
        { whole: 0, numerator: 17, denominator: 6 }
      )
    ).toBe('gt');
  });

  it('同分母進位加法與開桶借位減法（絕不借 1 當 10，且保留原分母不強制約分）', () => {
    // 1 又 5/6 + 4/6 = 2 又 3/6
    expect(
      addSameDenominator(
        { whole: 1, numerator: 5, denominator: 6 },
        { whole: 0, numerator: 4, denominator: 6 }
      )
    ).toEqual({ whole: 2, numerator: 3, denominator: 6 });

    // 開桶借位：2 又 1/6 打開 1 桶倒出 6 格 -> 1 又 7/6
    expect(borrowOneBarrel({ whole: 2, numerator: 1, denominator: 6 })).toEqual({
      whole: 1,
      numerator: 7,
      denominator: 6,
    });

    // 3 又 1/6 - 1 又 4/6 = 1 又 3/6
    expect(
      subtractSameDenominator(
        { whole: 3, numerator: 1, denominator: 6 },
        { whole: 1, numerator: 4, denominator: 6 }
      )
    ).toEqual({ whole: 1, numerator: 3, denominator: 6 });

    // 2 - 3/5 = 1 又 2/5
    expect(
      subtractSameDenominator(
        { whole: 2, numerator: 0, denominator: 5 },
        { whole: 0, numerator: 3, denominator: 5 }
      )
    ).toEqual({ whole: 1, numerator: 2, denominator: 5 });
  });

  it('精準偵測「借 1 當 10」迷思答案', () => {
    // 3 又 1/6 - 1 又 4/6 若借 1 當 10：10 + 1 - 4 = 7 -> 1 又 7/6
    expect(
      isBorrowAsTenMistake(
        { whole: 3, numerator: 1, denominator: 6 },
        { whole: 1, numerator: 4, denominator: 6 },
        { whole: 1, numerator: 7, denominator: 6 }
      )
    ).toBe(true);

    // 2 - 3/5 若借 1 當 10：10 - 3 = 7 -> 1 又 7/5
    expect(
      isBorrowAsTenMistake(
        { whole: 2, numerator: 0, denominator: 5 },
        { whole: 0, numerator: 3, denominator: 5 },
        { whole: 1, numerator: 7, denominator: 5 }
      )
    ).toBe(true);

    // 一般算錯（非借 1 當 10）不誤判
    expect(
      isBorrowAsTenMistake(
        { whole: 2, numerator: 0, denominator: 5 },
        { whole: 0, numerator: 3, denominator: 5 },
        { whole: 1, numerator: 1, denominator: 5 }
      )
    ).toBe(false);
  });

  it('分數的整數倍：分母維持不變，僅分子／整數倍增', () => {
    const q1 = multiplyFractionByInt({ whole: 0, numerator: 3, denominator: 5 }, 4);
    expect(q1.improper).toEqual({ whole: 0, numerator: 12, denominator: 5 });
    expect(q1.mixed).toEqual({ whole: 2, numerator: 2, denominator: 5 });

    const q2 = multiplyFractionByInt({ whole: 1, numerator: 1, denominator: 4 }, 3);
    expect(q2.mixed).toEqual({ whole: 3, numerator: 3, denominator: 4 });

    const q3 = multiplyFractionByInt({ whole: 0, numerator: 2, denominator: 7 }, 3);
    expect(q3.improper).toEqual({ whole: 0, numerator: 6, denominator: 7 });
  });
});
