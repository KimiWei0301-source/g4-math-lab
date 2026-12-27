import { describe, expect, it } from 'vitest';
import {
  buildUniqueChoiceOptions,
  ceilPlace,
  createSeededRng,
  floorPlace,
  formatIntWithCommas,
  formatScaledDecimal,
  multiplyScaledDecimal,
  pickOne,
  pickUniqueDistractors,
  randInt,
  roundHalfUpPlace,
  shuffleWithRng,
} from './g4s2MathHelpers';

describe('g4s2MathHelpers 共用純函式工具（誘答去重、零浮點小數、大數取概數）', () => {
  describe('pickUniqueDistractors 與 buildUniqueChoiceOptions 防誘答碰撞', () => {
    it('面對 n=89042 取千位與誤取百位皆得 89000 之碰撞情境，自動去重並依順位補齊 3 個互異誘答', () => {
      const correct = 89000;
      // 模擬主誘答池出現與正解碰撞 (89000) 及彼此重複 (90000, 90000)
      const primary = [89000, 90000, 90000, 89000];
      const fallback = [88000, 89100, 80000, 91000];

      const distractors = pickUniqueDistractors(correct, primary, fallback, 3);
      expect(distractors).toEqual([90000, 88000, 89100]);
      expect(new Set([correct, ...distractors]).size).toBe(4);
      expect(distractors).not.toContain(correct);
    });

    it('支援帶迷思標籤的物件候選池，以自訂 getKey 去除重複值', () => {
      interface Opt {
        value: string;
        tag: string;
      }
      const correct: Opt = { value: '6', tag: 'correct' };
      const primary: Opt[] = [
        { value: '6', tag: 'same_as_correct' },
        { value: '60', tag: 'forgot_decimal' },
        { value: '0.6', tag: 'trim_zero_first' },
        { value: '60', tag: 'duplicate_distractor' },
      ];
      const fallback: Opt[] = [
        { value: '6.4', tag: 'fallback_1' },
        { value: '0.06', tag: 'fallback_2' },
      ];

      const distractors = pickUniqueDistractors(
        correct,
        primary,
        fallback,
        3,
        (o) => o.value
      );
      expect(distractors.map((d) => d.value)).toEqual(['60', '0.6', '6.4']);
      expect(distractors.map((d) => d.tag)).toEqual([
        'forgot_decimal',
        'trim_zero_first',
        'fallback_1',
      ]);
    });

    it('buildUniqueChoiceOptions 回傳長度 4、包含正解且 4 選項絕對互異', () => {
      const rng = createSeededRng(202604);
      const options = buildUniqueChoiceOptions(
        '3.45',
        ['34.5', '3.45', '345'],
        ['0.345', '3.55', '3.35'],
        rng
      );
      expect(options).toHaveLength(4);
      expect(options).toContain('3.45');
      expect(new Set(options).size).toBe(4);
    });

    it('候選池總數不足時立即拋錯以利測試捕捉生成漏洞', () => {
      expect(() => pickUniqueDistractors(100, [100, 200], [200], 3)).toThrow();
    });
  });

  describe('formatScaledDecimal 與 multiplyScaledDecimal 零浮點誤差', () => {
    it('精準處理典型 IEEE-754 浮點地雷（1.15×3、0.1×3、0.29×100 等）零誤差', () => {
      // 原生 JS: 1.15 * 3 === 3.4499999999999997
      expect(formatScaledDecimal(115 * 3, 100)).toBe('3.45');
      expect(multiplyScaledDecimal(115, 3, 100)).toEqual({
        scaledProduct: 345,
        scale: 100,
        formatted: '3.45',
        unsimplified: '3.45',
      });

      // 原生 JS: 0.1 * 3 === 0.30000000000000004
      expect(formatScaledDecimal(1 * 3, 10)).toBe('0.3');
      // 原生 JS: 0.29 * 7 === 2.0300000000000002
      expect(formatScaledDecimal(29 * 7, 100)).toBe('2.03');
      // 原生 JS: 1.14 * 7 === 7.9799999999999995
      expect(formatScaledDecimal(114 * 7, 100)).toBe('7.98');
    });

    it('正確化簡積末尾 0 與補零位值（1.5×4=6、0.25×4=1、1.35×2=2.7、0.08×6=0.48、0.05×1=0.05）', () => {
      expect(multiplyScaledDecimal(15, 4, 10)).toEqual({
        scaledProduct: 60,
        scale: 10,
        formatted: '6',
        unsimplified: '6.0',
      });
      expect(multiplyScaledDecimal(24, 5, 10).formatted).toBe('12');
      expect(multiplyScaledDecimal(25, 4, 100)).toEqual({
        scaledProduct: 100,
        scale: 100,
        formatted: '1',
        unsimplified: '1.00',
      });
      expect(multiplyScaledDecimal(135, 2, 100)).toEqual({
        scaledProduct: 270,
        scale: 100,
        formatted: '2.7',
        unsimplified: '2.70',
      });
      expect(multiplyScaledDecimal(8, 6, 100).formatted).toBe('0.48');
      expect(formatScaledDecimal(5, 100)).toBe('0.05');
      expect(formatScaledDecimal(0, 100)).toBe('0');
      expect(formatScaledDecimal(0, 100, { trimTrailingZeros: false })).toBe('0.00');
    });

    it('拒絕非整數輸入或超綱千分位（scale !== 10 && scale !== 100）', () => {
      expect(() => formatScaledDecimal(1.5, 10)).toThrow(RangeError);
      expect(() => formatScaledDecimal(125, 1000 as unknown as 100)).toThrow(RangeError);
      expect(() => multiplyScaledDecimal(15, 1.5, 10)).toThrow(RangeError);
    });
  });

  describe('ceilPlace / floorPlace / roundHalfUpPlace 大整數概數邊界', () => {
    it('ceilPlace 無條件進入法：尾數全 0 絕對不進位，非 0 尾數進位 1', () => {
      expect(ceilPlace(3000, 1000)).toBe(3000);
      expect(ceilPlace(0, 100)).toBe(0);
      expect(ceilPlace(50000, 10000)).toBe(50000);
      expect(ceilPlace(3001, 1000)).toBe(4000);
      expect(ceilPlace(19960, 100)).toBe(20000);
      expect(ceilPlace(125, 10)).toBe(130);
    });

    it('floorPlace 無條件捨去法：...999 仍須捨去，全 0 維持不變', () => {
      expect(floorPlace(3999, 1000)).toBe(3000);
      expect(floorPlace(3000, 1000)).toBe(3000);
      expect(floorPlace(89999, 10000)).toBe(80000);
      expect(floorPlace(129, 10)).toBe(120);
    });

    it('roundHalfUpPlace 四捨五入法：精準處理臨界 4 捨 5 入與連續進位（19960 取百位 -> 20000）', () => {
      expect(roundHalfUpPlace(19960, 100)).toBe(20000);
      expect(roundHalfUpPlace(19950, 100)).toBe(20000);
      expect(roundHalfUpPlace(19949, 100)).toBe(19900);
      expect(roundHalfUpPlace(99950, 1000)).toBe(100000);
      expect(roundHalfUpPlace(9499, 1000)).toBe(9000);
      expect(roundHalfUpPlace(9500, 1000)).toBe(10000);
      expect(roundHalfUpPlace(45000, 10000)).toBe(50000);
      expect(roundHalfUpPlace(44999, 10000)).toBe(40000);
      expect(roundHalfUpPlace(89042, 1000)).toBe(89000);
      expect(roundHalfUpPlace(89042, 100)).toBe(89000);
    });

    it('嚴格拒絕對非整數（小數）取概數，防範 N-5-11 五年級超綱', () => {
      expect(() => ceilPlace(12.34, 10)).toThrow(RangeError);
      expect(() => floorPlace(12.34, 10)).toThrow(RangeError);
      expect(() => roundHalfUpPlace(12.34, 10)).toThrow(RangeError);
      expect(() => roundHalfUpPlace(-50, 10)).toThrow(RangeError);
    });
  });

  describe('確定性 RNG 與格式化輔助函式', () => {
    it('createSeededRng、randInt、shuffleWithRng、pickOne、formatIntWithCommas 運作穩定', () => {
      const r1 = createSeededRng(42);
      const r2 = createSeededRng(42);
      const seq1 = Array.from({ length: 10 }, () => randInt(10, 99, r1));
      const seq2 = Array.from({ length: 10 }, () => randInt(10, 99, r2));
      expect(seq1).toEqual(seq2);
      for (const v of seq1) {
        expect(v).toBeGreaterThanOrEqual(10);
        expect(v).toBeLessThanOrEqual(99);
      }

      const orig = [1, 2, 3, 4, 5];
      const shuffled = shuffleWithRng(orig, createSeededRng(99));
      expect(orig).toEqual([1, 2, 3, 4, 5]);
      expect([...shuffled].sort((a, b) => a - b)).toEqual(orig);
      expect(orig).toContain(pickOne(orig, createSeededRng(7)));

      expect(formatIntWithCommas(100000)).toBe('100,000');
      expect(formatIntWithCommas(999)).toBe('999');
    });
  });
});
