import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ProgressProvider } from '../../storage/ProgressContext';
import type { DeckStorageAdapter } from '../../utils/antiRepeatDeck';
import { createSeededRng } from '../../utils/g4s2MathHelpers';
import {
  MATH_U1_STAGE_COMPONENTS,
  MathU1CoverSvg,
  MathU1EmblemSvg,
  MathU1Hub,
  MathU1Stage1,
  MathU1Stage2,
  MathU1Stage3,
  MathU1Stage4,
  MathU1Stage5,
} from './MathU1Game';
import {
  G4S2_MATH_U1_ID,
  G4S2_MATH_U1_MISCONCEPTIONS,
  G4S2_MATH_U1_STAGES,
  U1_STORY_SKIN_IDS,
  evaluateU1Choice,
  g4s2MathU1Manifest,
  generateU1Stage1Round,
  generateU1Stage2Round,
  generateU1Stage3Round,
  generateU1Stage4Round,
  generateU1Stage5Round,
} from './mathU1MultiDigitMulDiv';

function createMemoryDeckStorage(): {
  adapter: DeckStorageAdapter;
  keys: () => string[];
} {
  const map = new Map<string, string>();
  return {
    adapter: {
      getItem: (k) => map.get(k) ?? null,
      setItem: (k, v) => {
        map.set(k, v);
      },
      removeItem: (k) => {
        map.delete(k);
      },
    },
    keys: () => [...map.keys()],
  };
}

const STRESS_ROUNDS = 60;

describe('g4s2_math_u1《多位數的乘與除》純 TS 引擎與 60 輪確定性壓力測試', () => {
  it('Manifest、5 關卡與 5 筆純文字迷思契約完全符合 g4s2 規格', () => {
    expect(G4S2_MATH_U1_ID).toBe('g4s2_math_u1');
    expect(g4s2MathU1Manifest.id).toBe('g4s2_math_u1');
    expect(g4s2MathU1Manifest.semesterId).toBe('g4s2');
    expect(g4s2MathU1Manifest.subject).toBe('math');
    expect(g4s2MathU1Manifest.subjectLabel).toBe('數學');
    expect(g4s2MathU1Manifest.gradeLabel).toBe('康軒四下');
    expect(g4s2MathU1Manifest.unitCode).toBe('第 1 單元');
    expect(g4s2MathU1Manifest.title).toBe('多位數的乘與除');
    expect(g4s2MathU1Manifest.themeTitle).toBe('F1 賽車零件補給與車隊調度站');
    expect(g4s2MathU1Manifest.hubLabel).toBe('零件補給站');
    expect(g4s2MathU1Manifest.accentColor).toBe('#dc2626');
    expect(g4s2MathU1Manifest.themeKey).toBe('f1');

    expect(G4S2_MATH_U1_STAGES).toHaveLength(5);
    expect(G4S2_MATH_U1_STAGES.map((s) => s.id)).toEqual([
      'stage-1',
      'stage-2',
      'stage-3',
      'stage-4',
      'stage-5',
    ]);
    expect(G4S2_MATH_U1_STAGES.map((s) => s.stageNumber)).toEqual([1, 2, 3, 4, 5]);
    for (const s of G4S2_MATH_U1_STAGES) {
      expect(['livery', 'trophy']).toContain(s.badge.kind);
    }

    expect(G4S2_MATH_U1_MISCONCEPTIONS).toHaveLength(5);
    for (const m of G4S2_MATH_U1_MISCONCEPTIONS) {
      expect(typeof m.parentPrompt).toBe('string');
      expect(typeof m.parentPromptPlain).toBe('string');
      expect(m.parentPromptPlain.length).toBeGreaterThan(10);
    }
  });

  it(`S1 引擎零件大採購：連續 ${STRESS_ROUNDS} 輪驗證三位數乘法邊界、十位為 0、4 選項互異與百位錯位迷思`, () => {
    const rng = createSeededRng(20260401);
    const store = createMemoryDeckStorage();

    for (let round = 0; round < STRESS_ROUNDS; round++) {
      const qs = generateU1Stage1Round({ rng, storage: store.adapter });
      expect(qs).toHaveLength(5);

      const tensZeroCount = qs.filter((q) => q.hasTensZero).length;
      expect(tensZeroCount).toBeGreaterThanOrEqual(2);

      // 單輪內 5 題簽章互異
      expect(new Set(qs.map((q) => q.signature)).size).toBe(5);

      for (const q of qs) {
        expect(q.multiplicand).toBeGreaterThanOrEqual(100);
        expect(q.multiplicand).toBeLessThanOrEqual(999);
        expect(q.multiplier).toBeGreaterThanOrEqual(100);
        expect(q.multiplier).toBeLessThanOrEqual(999);
        expect(q.product).toBe(q.multiplicand * q.multiplier);
        expect(q.product).toBeGreaterThanOrEqual(10000);
        expect(q.product).toBeLessThanOrEqual(999999);
        expect(q.onesPart + q.tensPart + q.hundredsPart).toBe(q.product);

        expect(q.options).toHaveLength(4);
        expect(new Set(q.options.map((o) => o.key)).size).toBe(4);
        expect(new Set(q.options.map((o) => o.label)).size).toBe(4);

        const correctOpts = q.options.filter((o) => o.isCorrect);
        expect(correctOpts).toHaveLength(1);
        expect(correctOpts[0].value).toBe(q.product);

        const shiftDistractor = q.options.find(
          (o) => o.misconceptionTag === 'hundreds_not_shifted'
        );
        expect(shiftDistractor).toBeDefined();
        expect(shiftDistractor?.visualConsequence).toBe('crane_misalign');

        expect(evaluateU1Choice(q.options, correctOpts[0].key).passed).toBe(true);
        const wrongCheck = evaluateU1Choice(q.options, shiftDistractor!.key);
        expect(wrongCheck.passed).toBe(false);
        expect(wrongCheck.misconceptionTag).toBe('hundreds_not_shifted');
      }
    }

    // 確認防膩牌庫儲存於 g4s2 獨立鍵，不汙染 g4s1
    expect(store.keys()).toEqual(['g4s2_g4_math_lab_recent_decks_v1']);
  });

  it(`S2 渦輪尾零加速器：連續 ${STRESS_ROUNDS} 輪驗證每輪至少 2 題（>= 40%）前段相乘多生出 0、零超綱與誘答互異`, () => {
    const rng = createSeededRng(20260402);
    const store = createMemoryDeckStorage();

    for (let round = 0; round < STRESS_ROUNDS; round++) {
      const qs = generateU1Stage2Round({ rng, storage: store.adapter });
      expect(qs).toHaveLength(5);
      expect(new Set(qs.map((q) => q.signature)).size).toBe(5);

      const extraZeroCount = qs.filter((q) => q.generatesExtraZero).length;
      expect(extraZeroCount).toBeGreaterThanOrEqual(2);

      for (const q of qs) {
        expect(q.product).toBe(q.multiplicand * q.multiplier);
        expect(Number.isInteger(q.product)).toBe(true);
        expect(q.product).toBeLessThan(100000000);
        expect(q.baseProduct).toBe(q.aBase * q.bBase);
        expect(q.multiplicand % 10).toBe(0);
        expect(q.multiplier % 10).toBe(0);

        expect(q.options).toHaveLength(4);
        expect(new Set(q.options.map((o) => o.key)).size).toBe(4);
        expect(q.options.filter((o) => o.isCorrect)).toHaveLength(1);

        const missedZeroOpt = q.options.find(
          (o) => o.misconceptionTag === 'trailing_zero_missed_new_zero'
        );
        expect(missedZeroOpt).toBeDefined();
        expect(missedZeroOpt?.visualConsequence).toBe('turbo_underlight');
      }
    }
  });

  it(`S3 輪胎貨櫃分裝場：連續 ${STRESS_ROUNDS} 輪嚴格滿足 dividend === divisor * q + r、0 <= r < divisor、禁小數商`, () => {
    const rng = createSeededRng(20260403);
    const store = createMemoryDeckStorage();

    for (let round = 0; round < STRESS_ROUNDS; round++) {
      const qs = generateU1Stage3Round({ rng, storage: store.adapter });
      expect(qs).toHaveLength(5);
      expect(new Set(qs.map((q) => q.signature)).size).toBe(5);

      expect(qs.some((q) => q.isExact)).toBe(true);
      expect(qs.some((q) => !q.isExact)).toBe(true);

      for (const q of qs) {
        expect(Number.isInteger(q.dividend)).toBe(true);
        expect(Number.isInteger(q.divisor)).toBe(true);
        expect(Number.isInteger(q.quotient)).toBe(true);
        expect(Number.isInteger(q.remainder)).toBe(true);
        expect(q.divisor).toBeGreaterThanOrEqual(110);
        expect(q.divisor).toBeLessThanOrEqual(490);
        expect(q.quotient).toBeGreaterThanOrEqual(2);
        expect(q.quotient).toBeLessThanOrEqual(19);
        expect(q.remainder).toBeGreaterThanOrEqual(0);
        expect(q.remainder).toBeLessThan(q.divisor);
        expect(q.dividend).toBe(q.divisor * q.quotient + q.remainder);
        expect(q.dividend).toBeGreaterThanOrEqual(100);
        expect(q.dividend).toBeLessThanOrEqual(9999);

        expect(q.options).toHaveLength(4);
        expect(new Set(q.options.map((o) => o.key)).size).toBe(4);
        expect(q.options.filter((o) => o.isCorrect)).toHaveLength(1);

        const overflowOpt = q.options.find(
          (o) => o.misconceptionTag === 'remainder_gte_divisor'
        );
        expect(overflowOpt).toBeDefined();
        expect(overflowOpt!.value.remainder).toBeGreaterThanOrEqual(q.divisor);
        expect(overflowOpt!.visualConsequence).toBe('crate_overflow');
      }
    }
  });

  it(`S4 尾零消除大考驗：連續 ${STRESS_ROUNDS} 輪保證每輪 >= 3 題非零餘數且必含餘數忘補 0 誘答`, () => {
    const rng = createSeededRng(20260404);
    const store = createMemoryDeckStorage();

    for (let round = 0; round < STRESS_ROUNDS; round++) {
      const qs = generateU1Stage4Round({ rng, storage: store.adapter });
      expect(qs).toHaveLength(5);
      expect(new Set(qs.map((q) => q.signature)).size).toBe(5);

      const nonZeroRemCount = qs.filter((q) => q.hasNonZeroRemainder).length;
      expect(nonZeroRemCount).toBeGreaterThanOrEqual(3);

      for (const q of qs) {
        expect([1, 2]).toContain(q.cancelZeros);
        expect(q.scale).toBe(q.cancelZeros === 2 ? 100 : 10);
        expect(q.dividend % q.scale).toBe(0);
        expect(q.divisor % q.scale).toBe(0);
        expect(q.dividend).toBe(q.divisor * q.quotient + q.remainder);
        expect(q.remainder).toBe(q.baseRemainder * q.scale);
        expect(q.remainder).toBeGreaterThanOrEqual(0);
        expect(q.remainder).toBeLessThan(q.divisor);

        expect(q.options).toHaveLength(4);
        expect(new Set(q.options.map((o) => o.key)).size).toBe(4);
        expect(q.options.filter((o) => o.isCorrect)).toHaveLength(1);

        if (q.hasNonZeroRemainder) {
          const unrestored = q.options.find(
            (o) =>
              o.misconceptionTag === 'zero_div_remainder_unrestored' &&
              o.value.quotient === q.quotient &&
              o.value.remainder === q.baseRemainder
          );
          expect(unrestored).toBeDefined();
          expect(unrestored?.visualConsequence).toBe('unpacked_crates_glow');
        }
      }
    }
  });

  it(`S5 車隊補給總調度：連續 ${STRESS_ROUNDS} 輪驗證乘除互逆驗算與兩步驟補給皆為精確整數且 4 選項互異`, () => {
    const rng = createSeededRng(20260405);
    const store = createMemoryDeckStorage();

    for (let round = 0; round < STRESS_ROUNDS; round++) {
      const qs = generateU1Stage5Round({ rng, storage: store.adapter });
      expect(qs).toHaveLength(5);
      expect(new Set(qs.map((q) => q.signature)).size).toBe(5);

      expect(qs.some((q) => q.mode === 'inverse_check')).toBe(true);
      expect(qs.some((q) => q.mode === 'two_step')).toBe(true);

      for (const q of qs) {
        expect(Number.isInteger(q.answer)).toBe(true);
        expect(q.answer).toBeGreaterThan(0);
        if (q.mode === 'inverse_check') {
          expect(q.quotient! * q.divisor! + q.remainder!).toBe(q.answer);
        }
        expect(q.options).toHaveLength(4);
        expect(new Set(q.options.map((o) => o.key)).size).toBe(4);
        const correct = q.options.filter((o) => o.isCorrect);
        expect(correct).toHaveLength(1);
        expect(correct[0].value).toBe(q.answer);
      }
    }
  });

  it('反重複出題驗證：相鄰兩輪抽題簽章零重疊且正確隔離至 g4s2 牌庫', () => {
    const rng = createSeededRng(998877);
    const store = createMemoryDeckStorage();

    const r1 = generateU1Stage1Round({ rng, storage: store.adapter });
    const prevSigs = new Set(r1.map((q) => q.signature));
    const r2 = generateU1Stage1Round({ rng, storage: store.adapter, prevSignatures: prevSigs });

    const overlap = r2.filter((q) => prevSigs.has(q.signature));
    expect(overlap).toHaveLength(0);
    expect(store.keys()).toEqual(['g4s2_g4_math_lab_recent_decks_v1']);
  });

  it('故事皮膚池壓力測試：U1 全 5 關完整產出 4 主題皮膚、相鄰不重複、題幹 <= 55 字且零模板外洩／斜線／商標', () => {
    expect([...U1_STORY_SKIN_IDS]).toEqual([
      'rail_dispatch',
      'alloy_car_city',
      'space_station',
      'gem_arena',
    ]);
    const templateLeakRe = /undefined|NaN|\{|\}/;
    const trademarkRe =
      /minecraft|tomica|多美|brawl\s*stars|clash\s*royale|clash\s*of\s*clans|皇室戰爭|部落衝突|haikyu|排球少年/i;

    const stageGenerators = [
      { name: 'U1-S1', gen: generateU1Stage1Round },
      { name: 'U1-S2', gen: generateU1Stage2Round },
      { name: 'U1-S3', gen: generateU1Stage3Round },
      { name: 'U1-S4', gen: generateU1Stage4Round },
      { name: 'U1-S5', gen: generateU1Stage5Round },
    ] as const;

    const rng = createSeededRng(20260601);
    const store = createMemoryDeckStorage();

    for (const { name, gen } of stageGenerators) {
      const seenSkins = new Set<string>();
      for (let roundIdx = 0; roundIdx < 30; roundIdx++) {
        const qs = gen({ rng, storage: store.adapter });
        expect(qs).toHaveLength(5);
        expect(new Set(qs.map((q) => q.skinId)).size, `${name} 單輪須覆蓋 4 主題`).toBe(4);
        for (let i = 0; i < qs.length; i++) {
          const q = qs[i];
          seenSkins.add(q.skinId);
          if (i > 0) {
            expect(q.skinId, `${name} 相鄰兩題不可重複同一 skinId`).not.toBe(qs[i - 1].skinId);
          }
          expect(q.prompt.length, `${name} 題幹超長 (${q.prompt.length}): ${q.prompt}`).toBeGreaterThan(8);
          expect(q.prompt.length, `${name} 題幹超過 55 字 (${q.prompt.length}): ${q.prompt}`).toBeLessThanOrEqual(55);
          expect(q.prompt).not.toMatch(templateLeakRe);
          expect(q.prompt).not.toContain('/');
          expect(q.prompt).not.toMatch(trademarkRe);

          for (const opt of q.options) {
            expect(opt.label).not.toMatch(templateLeakRe);
            expect(opt.label).not.toContain('/');
            expect(opt.label).not.toMatch(trademarkRe);
            if (!opt.isCorrect) {
              expect(opt.feedbackHint.length).toBeGreaterThan(6);
              expect(opt.feedbackHint).not.toMatch(templateLeakRe);
              expect(opt.feedbackHint).not.toContain('/');
              expect(opt.feedbackHint).not.toMatch(trademarkRe);
            }
          }
        }
      }
      expect(seenSkins.size, `${name} 須 100% 覆蓋 4 組主題皮膚`).toBe(4);
      for (const expectedId of U1_STORY_SKIN_IDS) {
        expect(seenSkins.has(expectedId)).toBe(true);
      }
    }
  });

  it('React UI 驗收：Hub、5 關卡元件、標章與封面零 <title>、零巢狀按鈕且首錯不公布正解', () => {
    expect(Object.keys(MATH_U1_STAGE_COMPONENTS)).toEqual([
      'stage-1',
      'stage-2',
      'stage-3',
      'stage-4',
      'stage-5',
    ]);

    const selectedStages: string[] = [];
    const { container, unmount } = render(
      React.createElement(ProgressProvider, {
        semesterId: 'g4s2',
        children: React.createElement(
          React.Fragment,
          null,
          React.createElement(MathU1Hub, {
            unit: g4s2MathU1Manifest,
            onSelectStage: (id) => selectedStages.push(id),
          }),
          React.createElement(MathU1EmblemSvg),
          React.createElement(MathU1CoverSvg)
        ),
      })
    );

    expect(screen.getByTestId('g4s2-u1-hub-root')).toBeInTheDocument();
    for (let i = 1; i <= 5; i++) {
      expect(screen.getByTestId(`g4s2-u1-enter-stage-${i}`)).toBeInTheDocument();
      expect(screen.getByTestId(`g4s2-u1-badge-slot-stage-${i}`)).toBeInTheDocument();
    }
    expect(container.querySelectorAll('svg title')).toHaveLength(0);
    expect(container.querySelectorAll('[title], [data-tooltip]')).toHaveLength(0);
    expect(container.querySelectorAll('button button')).toHaveLength(0);

    fireEvent.click(screen.getByTestId('g4s2-u1-enter-stage-1'));
    expect(selectedStages).toEqual(['stage-1']);
    unmount();

    // 驗收全部 5 關卡皆可無錯誤渲染，且 SVG 無 <title>、無巢狀 <button>
    const stageComponents = [
      MathU1Stage1,
      MathU1Stage2,
      MathU1Stage3,
      MathU1Stage4,
      MathU1Stage5,
    ];
    for (const [idx, Comp] of stageComponents.entries()) {
      const rendered = render(
        React.createElement(ProgressProvider, {
          semesterId: 'g4s2',
          children: React.createElement(Comp, {
            unit: g4s2MathU1Manifest,
            onBackToHub: () => {},
            rng: createSeededRng(700 + idx),
          }),
        })
      );
      // 關閉任務卡進入互動舞台
      fireEvent.click(screen.getByText('我讀懂任務了，出發！'));
      expect(rendered.container.querySelectorAll('svg title')).toHaveLength(0);
      expect(rendered.container.querySelectorAll('[title], [data-tooltip]')).toHaveLength(0);
      expect(rendered.container.querySelectorAll('button button')).toHaveLength(0);

      // 驗證首錯不公布正解且不直接跳下一題（試探每個選項找出錯選項或對選項）
      if (idx === 0) {
        const submitBtn = rendered.container.querySelector('#btn-u1-submit') as HTMLButtonElement;
        expect(submitBtn.disabled).toBe(true);
        for (let optIdx = 0; optIdx < 4; optIdx++) {
          const btn = screen.getByTestId(`u1-choice-${optIdx}`);
          fireEvent.click(btn);
          expect(btn).toHaveAttribute('aria-pressed', 'true');
          fireEvent.click(submitBtn);
          const nextBtn = rendered.container.querySelector('#btn-u1-next');
          if (!nextBtn) {
            // 首錯情境：保留選取狀態、顯示琥珀色引導且按鈕仍維持確認送出
            expect(btn).toHaveAttribute('aria-pressed', 'true');
            expect(screen.getByTestId('engineer-feedback-bar').className).toContain('bg-amber-100');
            break;
          }
          break;
        }
      }
      rendered.unmount();
    }
  });
});
