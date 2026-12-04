import { describe, expect, it } from 'vitest';
import { compareCentis, formatCentis, splitCentis } from '../../src/utils/decimalMath';
import {
  evaluateStage1Chips,
  evaluateStage2Tape,
  evaluateStage4Answer,
  evaluateStage5Ballast,
  generateUnit07Stage1Round,
  generateUnit07Stage2Round,
  generateUnit07Stage3Round,
  generateUnit07Stage4Round,
  generateUnit07Stage5Round,
  type Unit07RngFn,
} from '../../src/units/math-4a-unit07/utils/unit07QuestionGenerator';

function createSeededRng(seed: number): Unit07RngFn {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

describe('第 7 單元《小數》受控隨機出題引擎（100 輪連續壓力測試）', () => {
  it('關卡 1【計時晶片組裝台】：100 輪每輪必含 0.0X 純二位小數、A.0B 佔位 0、一般二位小數各 1 題', () => {
    const rng = createSeededRng(7101);
    let prevSigs = new Set<string>();

    for (let round = 0; round < 100; round++) {
      const qs = generateUnit07Stage1Round(rng, prevSigs);
      expect(qs).toHaveLength(3);
      expect(new Set(qs.map((q) => q.kind))).toEqual(
        new Set(['pure_hundredths', 'zero_tenths_with_ones', 'general_two_dp'])
      );

      for (const q of qs) {
        expect(Number.isInteger(q.targetCentis)).toBe(true);
        expect(q.targetCentis).toBeGreaterThan(0);
        expect(q.targetCentis).toBeLessThanOrEqual(399);
        const s = splitCentis(q.targetCentis);

        if (q.kind === 'pure_hundredths') {
          expect(s.whole).toBe(0);
          expect(s.tenths).toBe(0);
          expect(s.hundredths).toBeGreaterThan(0);
        } else if (q.kind === 'zero_tenths_with_ones') {
          expect(s.whole).toBeGreaterThan(0);
          expect(s.tenths).toBe(0);
          expect(s.hundredths).toBeGreaterThan(0);
        } else {
          expect(s.whole).toBeGreaterThan(0);
          expect(s.tenths).toBeGreaterThan(0);
          expect(s.hundredths).toBeGreaterThan(0);
        }

        expect(evaluateStage1Chips(q, s.whole, s.tenths, s.hundredths).passed).toBe(true);
      }

      prevSigs = new Set(qs.map((q) => q.signature));
    }
  });

  it('關卡 2【賽車整備捲尺站】：100 輪必涵蓋 0 佔位 cm->m、一位小數 m->cm、複名數轉小數且換算零誤差', () => {
    const rng = createSeededRng(7202);
    let prevSigs = new Set<string>();

    for (let round = 0; round < 100; round++) {
      const qs = generateUnit07Stage2Round(rng, prevSigs);
      expect(qs).toHaveLength(3);
      expect(new Set(qs.map((q) => q.kind))).toEqual(
        new Set(['cm_to_m_zero_placeholder', 'one_dp_m_to_cm', 'compound_to_m'])
      );

      for (const q of qs) {
        expect(Number.isInteger(q.targetCentis)).toBe(true);
        expect(q.targetCentis).toBeGreaterThan(0);

        const correctInput =
          q.answerUnit === 'cm'
            ? String(q.targetCentis)
            : formatCentis(q.targetCentis, { fixedTwo: true });
        expect(evaluateStage2Tape(q, correctInput).passed).toBe(true);

        // 檢查 0 佔位題若誤把 108 公分填成 1.8 會明確失敗並回報 userCentis = 180
        if (q.kind === 'cm_to_m_zero_placeholder') {
          const s = splitCentis(q.targetCentis);
          expect(s.tenths).toBe(0);
          const wrongStr = `${s.whole}.${s.hundredths}`;
          const wrongEv = evaluateStage2Tape(q, wrongStr);
          expect(wrongEv.passed).toBe(false);
          expect(wrongEv.userCentis).toBe(s.whole * 100 + s.hundredths * 10);
        }
      }

      prevSigs = new Set(qs.map((q) => q.signature));
    }
  });

  it('關卡 3【排位賽計時塔對決】：100 輪必含全部 4 種核心比大小陷阱題型且整數比較 100% 吻合', () => {
    const rng = createSeededRng(7303);
    let prevSigs = new Set<string>();

    for (let round = 0; round < 100; round++) {
      const qs = generateUnit07Stage3Round(rng, prevSigs);
      expect(qs).toHaveLength(4);
      expect(new Set(qs.map((q) => q.kind))).toEqual(
        new Set([
          'diff_len_one_dp_larger',
          'diff_len_two_dp_larger',
          'trailing_zero_equal',
          'zero_placeholder_contrast',
        ])
      );

      for (const q of qs) {
        const cmp = compareCentis(q.leftCentis, q.rightCentis);
        const expected = cmp > 0 ? '>' : cmp < 0 ? '<' : '=';
        expect(q.expected).toBe(expected);

        if (q.kind === 'trailing_zero_equal') {
          expect(q.expected).toBe('=');
          expect(q.leftText).not.toBe(q.rightText); // 一邊 1 位小數、一邊補 0 兩位小數
        }
      }

      prevSigs = new Set(qs.map((q) => q.signature));
    }
  });

  it('關卡 4【進站秒差直式計時板】：100 輪必含位數不同加、整數減二位小數、跨位退位減法，初始必錯位且結果皆正', () => {
    const rng = createSeededRng(7404);
    let prevSigs = new Set<string>();

    for (let round = 0; round < 100; round++) {
      const qs = generateUnit07Stage4Round(rng, prevSigs);
      expect(qs).toHaveLength(3);
      expect(new Set(qs.map((q) => q.kind))).toEqual(
        new Set(['diff_dp_add', 'whole_minus_two_dp', 'cross_borrow_sub'])
      );

      for (const q of qs) {
        // 下方數字預設刻意錯位（絕不為 0）
        expect(q.initialBottomShift).not.toBe(0);
        expect(q.answerCentis).toBeGreaterThan(0);

        if (q.operator === '+') {
          expect(q.topCentis + q.bottomCentis).toBe(q.answerCentis);
        } else {
          expect(q.topCentis - q.bottomCentis).toBe(q.answerCentis);
          expect(q.topCentis).toBeGreaterThan(q.bottomCentis);
        }

        const ansStr = formatCentis(q.answerCentis, { fixedTwo: true });
        expect(evaluateStage4Answer(q, ansStr).passed).toBe(true);
      }

      prevSigs = new Set(qs.map((q) => q.signature));
    }
  });

  it('關卡 5【賽事總監邏輯挑戰室】：100 輪驗證 4 錯法全覆蓋、倒推必為正二位小數、配重策略多組解且單零件無法過關', () => {
    const rng = createSeededRng(7505);
    let prevSigs = new Set<string>();
    const seenErrors = new Set<string>();

    for (let round = 0; round < 100; round++) {
      const [q1, q2, q3] = generateUnit07Stage5Round(rng, prevSigs);

      // 題型 1：菜鳥計時員抓錯偵探
      expect(q1.kind).toBe('rookie_detective');
      expect(q1.steps).toHaveLength(3);
      expect([0, 1, 2]).toContain(q1.wrongStepIndex);
      expect(q1.reasons).toHaveLength(3);
      expect(q1.reasons.filter((r) => r.isCorrect)).toHaveLength(1);
      seenErrors.add(q1.errorType);

      // 題型 2：排位賽秒差逆向倒推（正二位小數，無負數）
      expect(q2.kind).toBe('reverse_timing');
      expect(Number.isInteger(q2.answerCentis)).toBe(true);
      expect(q2.answerCentis).toBeGreaterThan(100);
      expect(q2.knownCentis).toBeGreaterThan(100);

      // 題型 3：空力零件配重總監（必存在 >= 4 組合法解，且任何單零件堆疊必失敗）
      expect(q3.kind).toBe('ballast_director');
      expect(q3.parts).toHaveLength(4);
      expect(q3.validSolutionCount).toBeGreaterThanOrEqual(4);
      expect(evaluateStage5Ballast(q3, q3.sampleSolutions[0]).passed).toBe(true);
      expect(evaluateStage5Ballast(q3, q3.sampleSolutions[1]).passed).toBe(true);
      expect(q3.sampleSolutions[0]).not.toEqual(q3.sampleSolutions[1]);

      // 驗證只堆疊單一種零件絕無法通過檢驗
      for (let partIdx = 0; partIdx < 4; partIdx++) {
        for (let qty = 1; qty <= q3.maxQtyPerPart; qty++) {
          const singleOnly = [0, 0, 0, 0];
          singleOnly[partIdx] = qty;
          const ev = evaluateStage5Ballast(q3, singleOnly);
          expect(ev.passed).toBe(false);
          expect(ev.reasonKey).toBe('too_few_types');
        }
      }

      prevSigs = new Set([q1.signature, q2.signature, q3.signature]);
    }

    expect(seenErrors).toEqual(
      new Set([
        'misaligned_vertical',
        'missing_zero_placeholder',
        'copy_down_hundredths',
        'more_digits_bigger',
      ])
    );
  });
});
