import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ProgressProvider } from '../../storage/ProgressContext';
import type { DeckStorageAdapter } from '../../utils/antiRepeatDeck';
import {
  ceilPlace,
  createSeededRng,
  floorPlace,
  roundHalfUpPlace,
} from '../../utils/g4s2MathHelpers';
import {
  MATH_U3_STAGE_COMPONENTS,
  MathU3CoverSvg,
  MathU3EmblemSvg,
  MathU3Hub,
  MathU3Stage1,
  MathU3Stage2,
  MathU3Stage3,
  MathU3Stage4,
  MathU3Stage5,
} from './MathU3Game';
import {
  G4S2_MATH_U3_ID,
  G4S2_MATH_U3_MISCONCEPTIONS,
  G4S2_MATH_U3_STAGES,
  U3_STORY_SKIN_IDS,
  evaluateU3Choice,
  g4s2MathU3Manifest,
  generateU3Stage1Round,
  generateU3Stage2Round,
  generateU3Stage3Round,
  generateU3Stage4Round,
  generateU3Stage5Round,
} from './mathU3Rounding';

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

describe('g4s2_math_u3《概數》純 TS 引擎與 60 輪確定性壓力測試', () => {
  it('Manifest、5 關卡與 5 筆純文字迷思契約完全符合 g4s2 規格', () => {
    expect(G4S2_MATH_U3_ID).toBe('g4s2_math_u3');
    expect(g4s2MathU3Manifest.id).toBe('g4s2_math_u3');
    expect(g4s2MathU3Manifest.semesterId).toBe('g4s2');
    expect(g4s2MathU3Manifest.subject).toBe('math');
    expect(g4s2MathU3Manifest.subjectLabel).toBe('數學');
    expect(g4s2MathU3Manifest.gradeLabel).toBe('康軒四下');
    expect(g4s2MathU3Manifest.unitCode).toBe('第 3 單元');
    expect(g4s2MathU3Manifest.title).toBe('概數');
    expect(g4s2MathU3Manifest.themeTitle).toBe('星狐精靈市集與財務總管');
    expect(g4s2MathU3Manifest.hubLabel).toBe('星狐市集');
    expect(g4s2MathU3Manifest.accentColor).toBe('#d97706');
    expect(g4s2MathU3Manifest.themeKey).toBe('bakery');

    expect(G4S2_MATH_U3_STAGES).toHaveLength(5);
    expect(G4S2_MATH_U3_STAGES.map((s) => s.id)).toEqual([
      'stage-1',
      'stage-2',
      'stage-3',
      'stage-4',
      'stage-5',
    ]);
    expect(G4S2_MATH_U3_STAGES.map((s) => s.stageNumber)).toEqual([1, 2, 3, 4, 5]);

    expect(G4S2_MATH_U3_MISCONCEPTIONS).toHaveLength(5);
    for (const m of G4S2_MATH_U3_MISCONCEPTIONS) {
      expect(typeof m.parentPrompt).toBe('string');
      expect(typeof m.parentPromptPlain).toBe('string');
      expect(m.parentPromptPlain.length).toBeGreaterThan(10);
    }
  });

  it(`S1 精確數 vs. 概數雷達：連續 ${STRESS_ROUNDS} 輪驗證兼顧編號與統計量且 4 選項互異`, () => {
    const rng = createSeededRng(20260411);
    const store = createMemoryDeckStorage();

    for (let round = 0; round < STRESS_ROUNDS; round++) {
      const qs = generateU3Stage1Round({ rng, storage: store.adapter });
      expect(qs).toHaveLength(5);
      expect(new Set(qs.map((q) => q.signature)).size).toBe(5);
      expect(qs.some((q) => q.targetCategory === 'approx')).toBe(true);
      expect(qs.some((q) => q.targetCategory === 'exact')).toBe(true);

      for (const q of qs) {
        expect(q.options).toHaveLength(4);
        expect(new Set(q.options.map((o) => o.key)).size).toBe(4);
        expect(new Set(q.options.map((o) => o.label)).size).toBe(4);
        const correct = q.options.filter((o) => o.isCorrect);
        expect(correct).toHaveLength(1);

        expect(evaluateU3Choice(q.options, correct[0].key).passed).toBe(true);
        const wrong = q.options.find((o) => !o.isCorrect)!;
        const wrongRes = evaluateU3Choice(q.options, wrong.key);
        expect(wrongRes.passed).toBe(false);
        expect(wrongRes.misconceptionTag).toBe('exact_vs_approx_confused');
      }
    }

    expect(store.keys()).toEqual(['g4s2_g4_math_lab_recent_decks_v1']);
  });

  it(`S2 星狐採購帶錢包（無條件進入法）：連續 ${STRESS_ROUNDS} 輪驗證大整數邊界、每輪 >= 1 題尾數全 0 不進位陷阱`, () => {
    const rng = createSeededRng(20260412);
    const store = createMemoryDeckStorage();

    for (let round = 0; round < STRESS_ROUNDS; round++) {
      const qs = generateU3Stage2Round({ rng, storage: store.adapter });
      expect(qs).toHaveLength(5);
      expect(new Set(qs.map((q) => q.signature)).size).toBe(5);

      const zeroTailTraps = qs.filter((q) => q.isZeroTailTrap);
      expect(zeroTailTraps.length).toBeGreaterThanOrEqual(1);

      for (const q of qs) {
        expect(Number.isInteger(q.originalNumber)).toBe(true);
        expect(q.originalNumber).toBeGreaterThanOrEqual(100);
        expect(q.originalNumber).toBeLessThanOrEqual(950000);
        expect([10, 100, 1000, 10000]).toContain(q.place);
        expect(q.answer).toBe(ceilPlace(q.originalNumber, q.place));

        expect(q.options).toHaveLength(4);
        expect(new Set(q.options.map((o) => o.key)).size).toBe(4);
        expect(q.options.every((o) => o.label.includes('≈'))).toBe(true);

        if (q.isZeroTailTrap) {
          expect(q.originalNumber % q.place).toBe(0);
          expect(q.answer).toBe(q.originalNumber);
          const forcedUp = q.options.find(
            (o) => o.misconceptionTag === 'ceil_zero_tail_forced_up'
          );
          expect(forcedUp).toBeDefined();
          expect(forcedUp!.value).toBe(q.originalNumber + q.place);
          expect(forcedUp!.visualConsequence).toBe('extra_bill_return');
        }
      }
    }
  });

  it(`S3 能量果裝箱站（無條件捨去法）：連續 ${STRESS_ROUNDS} 輪驗證每輪 >= 1 題 ...999 仍須捨去邊界與 4 選項互異`, () => {
    const rng = createSeededRng(20260413);
    const store = createMemoryDeckStorage();

    for (let round = 0; round < STRESS_ROUNDS; round++) {
      const qs = generateU3Stage3Round({ rng, storage: store.adapter });
      expect(qs).toHaveLength(5);
      expect(new Set(qs.map((q) => q.signature)).size).toBe(5);

      const nineTailQs = qs.filter((q) => q.isNineTailBoundary);
      expect(nineTailQs.length).toBeGreaterThanOrEqual(1);

      for (const q of qs) {
        expect(Number.isInteger(q.originalNumber)).toBe(true);
        expect(q.originalNumber).toBeGreaterThanOrEqual(100);
        expect(q.originalNumber).toBeLessThanOrEqual(950000);
        expect(q.answer).toBe(floorPlace(q.originalNumber, q.place));

        expect(q.options).toHaveLength(4);
        expect(new Set(q.options.map((o) => o.key)).size).toBe(4);
        expect(q.options.filter((o) => o.isCorrect)).toHaveLength(1);

        if (q.isNineTailBoundary) {
          expect(q.originalNumber % 1000).toBe(999);
          expect(q.place).toBe(1000);
          expect(q.answer).toBe(q.originalNumber - 999);
          const roundedUp = q.options.find(
            (o) => o.misconceptionTag === 'floor_999_rounded_up'
          );
          expect(roundedUp).toBeDefined();
          expect(roundedUp!.value).toBe(q.originalNumber + 1);
        }
      }
    }
  });

  it(`S4 四捨五入魔法秤：連續 ${STRESS_ROUNDS} 輪驗證每輪必含連續進位與臨界 4 與 5 對照題，零誘答碰撞`, () => {
    const rng = createSeededRng(20260414);
    const store = createMemoryDeckStorage();

    for (let round = 0; round < STRESS_ROUNDS; round++) {
      const qs = generateU3Stage4Round({ rng, storage: store.adapter });
      expect(qs).toHaveLength(5);
      expect(new Set(qs.map((q) => q.signature)).size).toBe(5);

      expect(qs.some((q) => q.kind === 'chain_carry')).toBe(true);
      expect(qs.some((q) => q.kind === 'boundary_4')).toBe(true);
      expect(qs.some((q) => q.kind === 'boundary_5')).toBe(true);

      for (const q of qs) {
        expect(Number.isInteger(q.originalNumber)).toBe(true);
        expect(q.originalNumber).toBeGreaterThanOrEqual(100);
        expect(q.originalNumber).toBeLessThanOrEqual(950000);
        expect([100, 1000, 10000]).toContain(q.place);
        expect(q.answer).toBe(roundHalfUpPlace(q.originalNumber, q.place));

        expect(q.options).toHaveLength(4);
        expect(new Set(q.options.map((o) => o.key)).size).toBe(4);
        expect(q.options.filter((o) => o.isCorrect)).toHaveLength(1);

        if (q.kind === 'chain_carry') {
          const dominoOpt = q.options.find(
            (o) => o.misconceptionTag === 'chain_carry_dropped'
          );
          expect(dominoOpt).toBeDefined();
          expect(dominoOpt!.visualConsequence).toBe('domino_carry_flip');
        }
        if (q.kind === 'boundary_4') {
          expect(q.rightNeighborDigit).toBe(4);
          expect(q.answer).toBe(floorPlace(q.originalNumber, q.place));
        }
        if (q.kind === 'boundary_5') {
          expect(q.rightNeighborDigit).toBe(5);
          expect(q.answer).toBe(ceilPlace(q.originalNumber, q.place));
        }
      }
    }
  });

  it(`S5 市集帳本先估再算：連續 ${STRESS_ROUNDS} 輪嚴格保證每題「先取概數再算」不等於「先精算再取概數」`, () => {
    const rng = createSeededRng(20260415);
    const store = createMemoryDeckStorage();

    for (let round = 0; round < STRESS_ROUNDS; round++) {
      const qs = generateU3Stage5Round({ rng, storage: store.adapter });
      expect(qs).toHaveLength(5);
      expect(new Set(qs.map((q) => q.signature)).size).toBe(5);

      for (const q of qs) {
        expect(Number.isInteger(q.a)).toBe(true);
        expect(Number.isInteger(q.b)).toBe(true);
        expect(q.a).toBeGreaterThanOrEqual(100);
        expect(q.a).toBeLessThanOrEqual(950000);
        expect(q.b).toBeGreaterThanOrEqual(100);
        expect(q.b).toBeLessThanOrEqual(950000);
        expect(q.prompt).toContain('先用');
        expect(q.prompt).toContain('再計算');

        // 關鍵邊界：先取概數再算 !== 先精算再取概數
        expect(q.roundFirstAnswer).not.toBe(q.computeFirstAnswer);
        expect(q.roundFirstAnswer).toBeGreaterThan(0);

        const expectedOp = q.operation === '+' ? q.roundedA + q.roundedB : q.roundedA - q.roundedB;
        expect(q.roundFirstAnswer).toBe(expectedOp);

        expect(q.options).toHaveLength(4);
        expect(new Set(q.options.map((o) => o.key)).size).toBe(4);
        const correct = q.options.filter((o) => o.isCorrect);
        expect(correct).toHaveLength(1);
        expect(correct[0].value).toBe(q.roundFirstAnswer);

        const compFirstOpt = q.options.find(
          (o) =>
            o.misconceptionTag === 'compute_before_round' &&
            o.value === q.computeFirstAnswer
        );
        expect(compFirstOpt).toBeDefined();
        expect(compFirstOpt!.visualConsequence).toBe('ledger_split_cards');
      }
    }
  });

  it('反重複出題與 g4s2 命名空間隔離驗證', () => {
    const rng = createSeededRng(112233);
    const store = createMemoryDeckStorage();

    const r1 = generateU3Stage5Round({ rng, storage: store.adapter });
    const prevSigs = new Set(r1.map((q) => q.signature));
    const r2 = generateU3Stage5Round({ rng, storage: store.adapter, prevSignatures: prevSigs });

    const overlap = r2.filter((q) => prevSigs.has(q.signature));
    expect(overlap).toHaveLength(0);
    expect(store.keys()).toEqual(['g4s2_g4_math_lab_recent_decks_v1']);
  });

  it('故事皮膚池壓力測試：U3 全 5 關完整產出 4 主題皮膚、相鄰不重複、題幹 <= 55 字且零模板外洩／斜線／商標', () => {
    expect([...U3_STORY_SKIN_IDS]).toEqual([
      'elixir_defense',
      'alloy_car_shop',
      'space_fuel',
      'rail_crowds',
    ]);
    const templateLeakRe = /undefined|NaN|\{|\}/;
    const trademarkRe =
      /minecraft|tomica|多美|brawl\s*stars|clash\s*royale|clash\s*of\s*clans|皇室戰爭|部落衝突|haikyu|排球少年/i;

    const stageGenerators = [
      { name: 'U3-S1', gen: generateU3Stage1Round },
      { name: 'U3-S2', gen: generateU3Stage2Round },
      { name: 'U3-S3', gen: generateU3Stage3Round },
      { name: 'U3-S4', gen: generateU3Stage4Round },
      { name: 'U3-S5', gen: generateU3Stage5Round },
    ] as const;

    const rng = createSeededRng(20260603);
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
          expect(q.prompt.length, `${name} 題幹過短`).toBeGreaterThan(8);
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
      for (const expectedId of U3_STORY_SKIN_IDS) {
        expect(seenSkins.has(expectedId)).toBe(true);
      }
    }
  });

  it('React UI 驗收：Hub、5 關卡元件、標章與封面零 <title>、零巢狀按鈕且測試識別碼完整', () => {
    expect(Object.keys(MATH_U3_STAGE_COMPONENTS)).toEqual([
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
          React.createElement(MathU3Hub, {
            unit: g4s2MathU3Manifest,
            onSelectStage: (id) => selectedStages.push(id),
          }),
          React.createElement(MathU3EmblemSvg),
          React.createElement(MathU3CoverSvg)
        ),
      })
    );

    expect(screen.getByTestId('g4s2-u3-hub-root')).toBeInTheDocument();
    for (let i = 1; i <= 5; i++) {
      expect(screen.getByTestId(`g4s2-u3-enter-stage-${i}`)).toBeInTheDocument();
      expect(screen.getByTestId(`g4s2-u3-badge-slot-stage-${i}`)).toBeInTheDocument();
    }
    expect(container.querySelectorAll('svg title')).toHaveLength(0);
    expect(container.querySelectorAll('[title], [data-tooltip]')).toHaveLength(0);
    expect(container.querySelectorAll('button button')).toHaveLength(0);

    fireEvent.click(screen.getByTestId('g4s2-u3-enter-stage-2'));
    expect(selectedStages).toEqual(['stage-2']);
    unmount();

    const stageComponents = [
      MathU3Stage1,
      MathU3Stage2,
      MathU3Stage3,
      MathU3Stage4,
      MathU3Stage5,
    ];
    for (const [idx, Comp] of stageComponents.entries()) {
      const rendered = render(
        React.createElement(ProgressProvider, {
          semesterId: 'g4s2',
          children: React.createElement(Comp, {
            unit: g4s2MathU3Manifest,
            onBackToHub: () => {},
            rng: createSeededRng(800 + idx),
          }),
        })
      );
      fireEvent.click(screen.getByText('我讀懂任務了，出發！'));
      expect(rendered.container.querySelectorAll('svg title')).toHaveLength(0);
      expect(rendered.container.querySelectorAll('[title], [data-tooltip]')).toHaveLength(0);
      expect(rendered.container.querySelectorAll('button button')).toHaveLength(0);

      if (idx === 1) {
        const submitBtn = rendered.container.querySelector('#btn-u3-submit') as HTMLButtonElement;
        expect(submitBtn.disabled).toBe(true);
        const firstChoice = screen.getByTestId('u3-choice-0');
        fireEvent.click(firstChoice);
        expect(firstChoice).toHaveAttribute('aria-pressed', 'true');
        fireEvent.click(submitBtn);
        const nextBtn = rendered.container.querySelector('#btn-u3-next');
        if (!nextBtn) {
          expect(firstChoice).toHaveAttribute('aria-pressed', 'true');
          expect(screen.getByTestId('engineer-feedback-bar').className).toContain('bg-amber-100');
        }
      }
      rendered.unmount();
    }
  });
});
