import fs from 'node:fs';
import path from 'node:path';
import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ProgressProvider } from '../../storage/ProgressContext';
import type { DeckStorageAdapter } from '../../utils/antiRepeatDeck';
import {
  createSeededRng,
  formatScaledDecimal,
  multiplyScaledDecimal,
} from '../../utils/g4s2MathHelpers';
import {
  MATH_U5_STAGE_COMPONENTS,
  MathU5CoverSvg,
  MathU5EmblemSvg,
  MathU5Hub,
  MathU5Stage1,
  MathU5Stage2,
  MathU5Stage3,
  MathU5Stage4,
  MathU5Stage5,
} from './MathU5Game';
import {
  G4S2_MATH_U5_ID,
  G4S2_MATH_U5_MISCONCEPTIONS,
  G4S2_MATH_U5_STAGES,
  U5_STORY_SKIN_IDS,
  countDecimalPlaces,
  g4s2MathU5Manifest,
  generateMathU5Stage1Round,
  generateMathU5Stage2Round,
  generateMathU5Stage3Round,
  generateMathU5Stage4Round,
  generateMathU5Stage5Round,
  getMathU5Stage4MistakeHint,
} from './mathU5DecimalMul';

function createMemoryStorage(): DeckStorageAdapter {
  const map = new Map<string, string>();
  return {
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, value: string) => {
      map.set(key, value);
    },
    removeItem: (key: string) => {
      map.delete(key);
    },
  };
}

const STRESS_ROUNDS = 60;

describe('康軒四下 U5《小數乘法》（g4s2_math_u5）純邏輯、課綱紅線與 60 輪確定性壓力測試', () => {
  afterEach(() => {
    window.localStorage.clear();
  });

  it('manifest、stages、misconceptions 與純 TS 零 React 匯入契約完全合規', () => {
    expect(G4S2_MATH_U5_ID).toBe('g4s2_math_u5');
    expect(g4s2MathU5Manifest.id).toBe('g4s2_math_u5');
    expect(g4s2MathU5Manifest.semesterId).toBe('g4s2');
    expect(g4s2MathU5Manifest.subject).toBe('math');
    expect(g4s2MathU5Manifest.subjectLabel).toBe('數學');
    expect(g4s2MathU5Manifest.gradeLabel).toBe('康軒四下');
    expect(g4s2MathU5Manifest.unitCode).toBe('第 5 單元');
    expect(g4s2MathU5Manifest.title).toBe('小數乘法');
    expect(g4s2MathU5Manifest.themeTitle).toBe('棒球場補給站與 F1 油耗精算室');
    expect(g4s2MathU5Manifest.hubLabel).toBe('油耗精算室');
    expect(g4s2MathU5Manifest.accentColor).toBe('#0284c7');
    expect(g4s2MathU5Manifest.themeKey).toBe('timing');

    expect(G4S2_MATH_U5_STAGES).toHaveLength(5);
    const allowedBadgeKinds = new Set(['timing', 'trophy']);
    G4S2_MATH_U5_STAGES.forEach((stage, idx) => {
      expect(stage.id).toBe(`stage-${idx + 1}`);
      expect(stage.stageNumber).toBe(idx + 1);
      expect(stage.badge.stageId).toBe(stage.id);
      expect(allowedBadgeKinds.has(stage.badge.kind)).toBe(true);
    });

    expect(G4S2_MATH_U5_MISCONCEPTIONS).toHaveLength(5);
    G4S2_MATH_U5_MISCONCEPTIONS.forEach((m, idx) => {
      expect(m.stageId).toBe(`stage-${idx + 1}`);
      expect(m.stageNumber).toBe(idx + 1);
      expect(typeof m.parentPrompt).toBe('string');
      expect(typeof m.parentPromptPlain).toBe('string');
      expect((m.parentPrompt as string).length).toBeGreaterThan(10);
      expect(m.parentPromptPlain.length).toBeGreaterThan(10);
    });

    // 確認 mathU5DecimalMul.ts 嚴格零 React runtime 匯入
    const pureSource = fs.readFileSync(
      path.resolve(process.cwd(), 'src/units/g4s2/mathU5DecimalMul.ts'),
      'utf-8'
    );
    expect(pureSource).not.toMatch(/from\s+['"]react['"]/);
    expect(pureSource).not.toMatch(/import\s+React/);
  });

  it(`S1 運動飲料量杯（一位小數 × 正整數）：${STRESS_ROUNDS} 輪確定性壓力測試`, () => {
    const rng = createSeededRng(20260501);
    const storage = createMemoryStorage();
    let totalTrailingZero = 0;

    for (let roundIdx = 0; roundIdx < STRESS_ROUNDS; roundIdx++) {
      const round = generateMathU5Stage1Round({ rng, storage });
      expect(round).toHaveLength(5);

      const roundSigs = new Set(round.map((q) => q.signature));
      expect(roundSigs.size).toBe(5);

      let trailingCount = 0;

      for (const q of round) {
        expect(q.scale).toBe(10);
        expect(Number.isInteger(q.rawInt)).toBe(true);
        expect(q.rawInt).toBeGreaterThan(0);
        expect(q.rawInt % 10).not.toBe(0);
        expect(Number.isInteger(q.multiplier)).toBe(true);
        expect(q.multiplier).toBeGreaterThanOrEqual(2);
        expect(q.multiplier).toBeLessThanOrEqual(24);

        const exact = multiplyScaledDecimal(q.rawInt, q.multiplier, 10);
        expect(q.scaledProduct).toBe(exact.scaledProduct);
        expect(q.answerText).toBe(exact.formatted);
        expect(q.unsimplifiedText).toBe(exact.unsimplified);
        expect(countDecimalPlaces(q.answerText)).toBeLessThanOrEqual(1);

        if (q.hasTrailingZero) {
          trailingCount++;
          totalTrailingZero++;
          expect(q.scaledProduct % 10).toBe(0);
          expect(q.answerText).not.toContain('.');
        }

        // 4 選項互異、恰 1 正解、絕無千分位三位小數
        expect(q.options).toHaveLength(4);
        const vals = q.options.map((o) => o.value);
        expect(new Set(vals).size).toBe(4);
        expect(q.options.filter((o) => o.isCorrect)).toHaveLength(1);
        expect(q.options.find((o) => o.isCorrect)?.value).toBe(q.answerText);

        for (const opt of q.options) {
          expect(countDecimalPlaces(opt.value)).toBeLessThanOrEqual(2);
          expect(Number(opt.value)).toBeGreaterThan(0);
          if (!opt.isCorrect) {
            expect(opt.hintText).toBeTruthy();
            expect(opt.misconceptionTag).toBeTruthy();
          }
        }
      }

      // 每輪必含至少 2 題積末尾為 0 須化簡
      expect(trailingCount).toBeGreaterThanOrEqual(2);
    }

    expect(totalTrailingZero).toBeGreaterThanOrEqual(STRESS_ROUNDS * 2);
  });

  it(`S2 賽車精準油耗儀（二位小數 × 正整數）：${STRESS_ROUNDS} 輪確定性壓力測試`, () => {
    const rng = createSeededRng(20260502);
    const storage = createMemoryStorage();

    for (let roundIdx = 0; roundIdx < STRESS_ROUNDS; roundIdx++) {
      const round = generateMathU5Stage2Round({ rng, storage });
      expect(round).toHaveLength(5);

      const roundSigs = new Set(round.map((q) => q.signature));
      expect(roundSigs.size).toBe(5);

      let leadingZeroCount = 0;
      let trailingWholeCount = 0;
      let trailingTenthCount = 0;

      for (const q of round) {
        expect(q.scale).toBe(100);
        expect(Number.isInteger(q.rawInt)).toBe(true);
        expect(q.rawInt).toBeGreaterThan(0);
        expect(q.rawInt % 10).not.toBe(0);
        expect(Number.isInteger(q.multiplier)).toBe(true);
        expect(q.multiplier).toBeGreaterThanOrEqual(2);
        expect(q.multiplier).toBeLessThanOrEqual(24);

        const exact = multiplyScaledDecimal(q.rawInt, q.multiplier, 100);
        expect(q.scaledProduct).toBe(exact.scaledProduct);
        expect(q.answerText).toBe(exact.formatted);
        expect(q.unsimplifiedText).toBe(exact.unsimplified);
        expect(countDecimalPlaces(q.answerText)).toBeLessThanOrEqual(2);

        if (q.needsLeadingZero) {
          leadingZeroCount++;
          expect(q.scaledProduct).toBeLessThan(100);
          expect(q.answerText.startsWith('0.')).toBe(true);
        }
        if (q.hasTrailingZero) {
          expect(q.scaledProduct % 10).toBe(0);
          if (q.scaledProduct % 100 === 0) {
            trailingWholeCount++;
            expect(q.answerText).not.toContain('.');
          } else {
            trailingTenthCount++;
            expect(countDecimalPlaces(q.answerText)).toBe(1);
          }
        }

        expect(q.options).toHaveLength(4);
        const vals = q.options.map((o) => o.value);
        expect(new Set(vals).size).toBe(4);
        expect(q.options.filter((o) => o.isCorrect)).toHaveLength(1);
        expect(q.options.find((o) => o.isCorrect)?.value).toBe(q.answerText);

        for (const opt of q.options) {
          expect(countDecimalPlaces(opt.value)).toBeLessThanOrEqual(2);
          expect(Number(opt.value)).toBeGreaterThan(0);
        }
      }

      // 每輪同時涵蓋純小數補 0、積化簡為整數、積化簡為一位小數
      expect(leadingZeroCount).toBeGreaterThanOrEqual(1);
      expect(trailingWholeCount).toBeGreaterThanOrEqual(1);
      expect(trailingTenthCount).toBeGreaterThanOrEqual(1);
    }
  });

  it(`S3 小數點位置雷達（不重算秒定小數點）：${STRESS_ROUNDS} 輪確定性壓力測試`, () => {
    const rng = createSeededRng(20260503);
    const storage = createMemoryStorage();

    for (let roundIdx = 0; roundIdx < STRESS_ROUNDS; roundIdx++) {
      const round = generateMathU5Stage3Round({ rng, storage });
      expect(round).toHaveLength(5);
      expect(new Set(round.map((q) => q.signature)).size).toBe(5);

      let tenthsCount = 0;
      let hundredthsCount = 0;
      let trailingCount = 0;

      for (const q of round) {
        expect(Number.isInteger(q.baseInt)).toBe(true);
        expect(q.baseInt % 10).not.toBe(0);
        expect(Number.isInteger(q.multiplier)).toBe(true);
        expect(q.multiplier).toBeGreaterThanOrEqual(2);
        expect(q.multiplier).toBeLessThanOrEqual(24);
        expect(q.baseInt * q.multiplier).toBe(q.intProduct);

        const exact = multiplyScaledDecimal(q.baseInt, q.multiplier, q.targetScale);
        expect(q.answerText).toBe(exact.formatted);
        expect(q.targetMultiplicandText).toBe(formatScaledDecimal(q.baseInt, q.targetScale));

        if (q.targetScale === 10) tenthsCount++;
        else hundredthsCount++;
        if (q.hasTrailingZero) trailingCount++;

        expect(q.options).toHaveLength(4);
        expect(new Set(q.options.map((o) => o.value)).size).toBe(4);
        expect(q.options.filter((o) => o.isCorrect)).toHaveLength(1);
        expect(q.options.find((o) => o.isCorrect)?.value).toBe(q.answerText);

        for (const opt of q.options) {
          expect(countDecimalPlaces(opt.value)).toBeLessThanOrEqual(2);
          expect(Number(opt.value)).toBeGreaterThan(0);
        }
      }

      expect(tenthsCount).toBeGreaterThanOrEqual(2);
      expect(hundredthsCount).toBeGreaterThanOrEqual(2);
      expect(trailingCount).toBeGreaterThanOrEqual(2);
    }
  });

  it(`S4 小數數線起跑線（SVG 互動數線標示與倍數跳步）：${STRESS_ROUNDS} 輪確定性壓力測試`, () => {
    const rng = createSeededRng(20260504);
    const storage = createMemoryStorage();

    for (let roundIdx = 0; roundIdx < STRESS_ROUNDS; roundIdx++) {
      const round = generateMathU5Stage4Round({ rng, storage });
      expect(round).toHaveLength(5);
      expect(new Set(round.map((q) => q.signature)).size).toBe(5);

      let tenthsCount = 0;
      let hundredthsCount = 0;
      let locateCount = 0;
      let jumpCount = 0;

      for (const q of round) {
        expect(q.totalTicks).toBe(20);
        expect(Number.isInteger(q.targetTick)).toBe(true);
        expect(q.targetTick).toBeGreaterThanOrEqual(1);
        expect(q.targetTick).toBeLessThanOrEqual(20);
        expect(q.targetScaled).toBe(q.startScaled + q.targetTick);
        expect(q.targetText).toBe(formatScaledDecimal(q.targetScaled, q.scale));
        expect(countDecimalPlaces(q.targetText)).toBeLessThanOrEqual(2);

        expect(q.majorLabels).toEqual([
          formatScaledDecimal(q.startScaled, q.scale),
          formatScaledDecimal(q.startScaled + 10, q.scale),
          formatScaledDecimal(q.startScaled + 20, q.scale),
        ]);

        if (q.scale === 10) {
          tenthsCount++;
          expect(q.stepSizeLabel).toBe('0.1');
          expect(q.majorStepLabel).toBe('1');
        } else {
          hundredthsCount++;
          expect(q.stepSizeLabel).toBe('0.01');
          expect(q.majorStepLabel).toBe('0.1');
        }

        if (q.mode === 'direct_locate') {
          locateCount++;
        } else {
          jumpCount++;
          expect(q.startScaled).toBe(0);
          expect(q.stepRawInt).toBeDefined();
          expect(q.multiplier).toBeDefined();
          expect(Number.isInteger(q.multiplier!)).toBe(true);
          expect(q.multiplier!).toBeGreaterThanOrEqual(2);
          expect(q.multiplier!).toBeLessThanOrEqual(24);
          expect(q.stepRawInt! * q.multiplier!).toBe(q.targetTick);
          expect(multiplyScaledDecimal(q.stepRawInt!, q.multiplier!, q.scale).formatted).toBe(
            q.targetText
          );
        }

        // 錯題提示不應直接印出等於正解的字句
        const wrongTick = q.targetTick === 1 ? 2 : q.targetTick - 1;
        const hint = getMathU5Stage4MistakeHint(q, wrongTick);
        expect(hint).toContain(q.stepSizeLabel);
        expect(hint).not.toContain(`答案是 ${q.targetText}`);
      }

      expect(tenthsCount).toBeGreaterThanOrEqual(2);
      expect(hundredthsCount).toBeGreaterThanOrEqual(2);
      expect(locateCount).toBe(2);
      expect(jumpCount).toBe(3);
    }
  });

  it(`S5 補給站兩步驟任務（小數乘法＋加減應用）：${STRESS_ROUNDS} 輪確定性壓力測試`, () => {
    const rng = createSeededRng(20260505);
    const storage = createMemoryStorage();

    for (let roundIdx = 0; roundIdx < STRESS_ROUNDS; roundIdx++) {
      const round = generateMathU5Stage5Round({ rng, storage });
      expect(round).toHaveLength(5);
      expect(new Set(round.map((q) => q.signature)).size).toBe(5);

      let addCount = 0;
      let subCount = 0;

      for (const q of round) {
        expect(Number.isInteger(q.unitRawInt)).toBe(true);
        expect(q.unitRawInt % 10).not.toBe(0);
        expect(Number.isInteger(q.multiplier)).toBe(true);
        expect(q.multiplier).toBeGreaterThanOrEqual(2);
        expect(q.multiplier).toBeLessThanOrEqual(24);

        const expectedStep1 =
          q.unitScale === 10 ? q.unitRawInt * q.multiplier * 10 : q.unitRawInt * q.multiplier;
        expect(q.step1Centis).toBe(expectedStep1);
        expect(q.step1Formatted).toBe(formatScaledDecimal(expectedStep1, 100));

        const expectedFinal =
          q.secondOp === 'sub' ? expectedStep1 - q.secondCentis : expectedStep1 + q.secondCentis;
        expect(expectedFinal).toBeGreaterThan(0);
        expect(q.finalCentis).toBe(expectedFinal);
        expect(q.answerText).toBe(formatScaledDecimal(expectedFinal, 100));
        expect(countDecimalPlaces(q.answerText)).toBeLessThanOrEqual(2);

        if (q.secondOp === 'add') addCount++;
        else subCount++;

        expect(q.options).toHaveLength(4);
        expect(new Set(q.options.map((o) => o.value)).size).toBe(4);
        expect(q.options.filter((o) => o.isCorrect)).toHaveLength(1);
        expect(q.options.find((o) => o.isCorrect)?.value).toBe(q.answerText);

        for (const opt of q.options) {
          expect(countDecimalPlaces(opt.value)).toBeLessThanOrEqual(2);
          expect(Number(opt.value)).toBeGreaterThan(0);
        }
      }

      expect(addCount).toBe(2);
      expect(subCount).toBe(3);
    }
  });

  it('反重複牌庫（g4s2 命名空間）避免連續兩輪立即重複簽章，且極端 RNG 不崩潰', () => {
    const storage = createMemoryStorage();
    const rng = createSeededRng(998877);

    const s1Round1 = generateMathU5Stage1Round({ rng, storage });
    const s1Round2 = generateMathU5Stage1Round({
      rng,
      storage,
      prevSignatures: new Set(s1Round1.map((q) => q.signature)),
    });
    const overlapS1 = s1Round2.filter((q) =>
      s1Round1.some((prev) => prev.signature === q.signature)
    );
    expect(overlapS1).toHaveLength(0);

    const s2Round1 = generateMathU5Stage2Round({ rng, storage });
    const s2Round2 = generateMathU5Stage2Round({
      rng,
      storage,
      prevSignatures: new Set(s2Round1.map((q) => q.signature)),
    });
    expect(
      s2Round2.filter((q) => s2Round1.some((prev) => prev.signature === q.signature))
    ).toHaveLength(0);

    // 極端定值 RNG 防呆：不拋錯且仍維持 4 選項互異
    const zeroRng = () => 0;
    const edgeStorage = createMemoryStorage();
    const edgeS1 = generateMathU5Stage1Round({ rng: zeroRng, storage: edgeStorage });
    const edgeS2 = generateMathU5Stage2Round({ rng: zeroRng, storage: edgeStorage });
    const edgeS3 = generateMathU5Stage3Round({ rng: zeroRng, storage: edgeStorage });
    const edgeS4 = generateMathU5Stage4Round({ rng: zeroRng, storage: edgeStorage });
    const edgeS5 = generateMathU5Stage5Round({ rng: zeroRng, storage: edgeStorage });

    for (const q of [...edgeS1, ...edgeS2, ...edgeS3, ...edgeS5]) {
      expect(new Set(q.options.map((o) => o.value)).size).toBe(4);
    }
    expect(edgeS4).toHaveLength(5);
  });

  it('故事皮膚池壓力測試：U5 應用／數線關（S1/S2/S4/S5）完整產出 4 主題皮膚且相鄰不重複，S3 維持純算式不動', () => {
    expect([...U5_STORY_SKIN_IDS]).toEqual([
      'deep_sea_sub',
      'volleyball_training',
      'dino_scale',
      'gem_arena_skill',
    ]);
    const templateLeakRe = /undefined|NaN|\{|\}/;
    const trademarkRe =
      /minecraft|tomica|多美|brawl\s*stars|clash\s*royale|clash\s*of\s*clans|皇室戰爭|部落衝突|haikyu|排球少年/i;

    const assertTextClean = (text: string, label: string, maxLen?: number) => {
      expect(text.length, `${label} 不可為空`).toBeGreaterThan(4);
      if (maxLen !== undefined) {
        expect(text.length, `${label} 超過 ${maxLen} 字 (${text.length}): ${text}`).toBeLessThanOrEqual(maxLen);
      }
      expect(text, `${label} 含未替換模板字元`).not.toMatch(templateLeakRe);
      expect(text, `${label} 不可含斜線`).not.toContain('/');
      expect(text, `${label} 不可含商標字樣`).not.toMatch(trademarkRe);
    };

    const rng = createSeededRng(20260605);
    const storage = createMemoryStorage();

    // S3 純算式練習關維持清爽算式，不強塞故事皮膚
    const s3Round = generateMathU5Stage3Round({ rng, storage });
    for (const q of s3Round) {
      expect('skinId' in q).toBe(false);
      expect('storyText' in q).toBe(false);
    }

    const stages = [
      {
        name: 'U5-S1',
        run: () =>
          generateMathU5Stage1Round({ rng, storage }).map((q) => ({
            skinId: q.skinId,
            storyText: q.storyText,
            contextTitle: q.contextTitle,
            hints: q.options.filter((o) => !o.isCorrect).map((o) => o.hintText ?? ''),
          })),
      },
      {
        name: 'U5-S2',
        run: () =>
          generateMathU5Stage2Round({ rng, storage }).map((q) => ({
            skinId: q.skinId,
            storyText: q.storyText,
            contextTitle: q.contextTitle,
            hints: q.options.filter((o) => !o.isCorrect).map((o) => o.hintText ?? ''),
          })),
      },
      {
        name: 'U5-S4',
        run: () =>
          generateMathU5Stage4Round({ rng, storage }).map((q) => {
            const wrongTick = q.targetTick === 1 ? 2 : q.targetTick - 1;
            return {
              skinId: q.skinId,
              storyText: q.storyText,
              contextTitle: '',
              hints: [getMathU5Stage4MistakeHint(q, wrongTick)],
            };
          }),
      },
      {
        name: 'U5-S5',
        run: () =>
          generateMathU5Stage5Round({ rng, storage }).map((q) => ({
            skinId: q.skinId,
            storyText: q.storyText,
            contextTitle: q.contextTitle,
            hints: q.options.filter((o) => !o.isCorrect).map((o) => o.hintText ?? ''),
          })),
      },
    ];

    for (const stage of stages) {
      const seenSkins = new Set<string>();
      for (let r = 0; r < 30; r++) {
        const items = stage.run();
        expect(items).toHaveLength(5);
        expect(new Set(items.map((x) => x.skinId)).size, `${stage.name} 單輪須覆蓋 4 主題`).toBe(4);
        for (let i = 0; i < items.length; i++) {
          const item = items[i];
          seenSkins.add(item.skinId);
          if (i > 0) {
            expect(item.skinId, `${stage.name} 相鄰兩題不可重複同一 skinId`).not.toBe(
              items[i - 1].skinId
            );
          }
          assertTextClean(item.storyText, `${stage.name} storyText`, 55);
          if (item.contextTitle) {
            assertTextClean(item.contextTitle, `${stage.name} contextTitle`, 20);
          }
          for (const h of item.hints) {
            assertTextClean(h, `${stage.name} hint`);
          }
        }
      }
      expect(seenSkins.size, `${stage.name} 須 100% 覆蓋 4 組主題皮膚`).toBe(4);
      for (const expectedId of U5_STORY_SKIN_IDS) {
        expect(seenSkins.has(expectedId)).toBe(true);
      }
    }
  });
});

function renderWithG4s2Progress(child: React.ReactNode) {
  return render(
    React.createElement(ProgressProvider, {
      semesterId: 'g4s2',
      children: child,
    })
  );
}

describe('U5 互動元件（MathU5Hub、MathU5Stage1..5、SVG 標章與封面）契約與互動驗證', () => {
  afterEach(() => {
    window.localStorage.clear();
  });

  it('匯出契約齊備，MathU5Hub 渲染 5 關卡鈕、5 徽章槽且零巢狀 button、零 SVG title', () => {
    expect(Object.keys(MATH_U5_STAGE_COMPONENTS)).toEqual([
      'stage-1',
      'stage-2',
      'stage-3',
      'stage-4',
      'stage-5',
    ]);

    const onSelectStage = vi.fn();
    const { container } = renderWithG4s2Progress(
      React.createElement(
        'div',
        null,
        React.createElement(MathU5EmblemSvg),
        React.createElement(MathU5CoverSvg),
        React.createElement(MathU5Hub, {
          unit: g4s2MathU5Manifest,
          onSelectStage,
        })
      )
    );

    expect(screen.getByTestId('g4s2-u5-hub-root')).toBeInTheDocument();
    for (let i = 1; i <= 5; i++) {
      const btn = screen.getByTestId(`g4s2-u5-enter-stage-${i}`);
      expect(btn).toBeInTheDocument();
      const slot = screen.getByTestId(`g4s2-u5-badge-slot-stage-${i}`);
      expect(slot).toHaveAttribute('data-unlocked', 'false');
    }

    fireEvent.click(screen.getByTestId('g4s2-u5-enter-stage-3'));
    expect(onSelectStage).toHaveBeenCalledWith('stage-3');

    // 無障礙守門：無巢狀 <button>、無 SVG <title>、無 title 屬性與 data-tooltip
    expect(container.querySelectorAll('button button')).toHaveLength(0);
    expect(container.querySelectorAll('svg title')).toHaveLength(0);
    expect(container.querySelectorAll('[title]')).toHaveLength(0);
    expect(container.querySelectorAll('[data-tooltip]')).toHaveLength(0);
  });

  it('S1 首錯保留選取不公布正解並顯示琥珀引導，答對後推進至過關 RuleBanner 與再挑戰新輪', () => {
    const seededRng = createSeededRng(501);
    const expectedRound = generateMathU5Stage1Round({
      rng: createSeededRng(501),
      storage: createMemoryStorage(),
    });

    const onBackToHub = vi.fn();
    renderWithG4s2Progress(
      React.createElement(MathU5Stage1, {
        unit: g4s2MathU5Manifest,
        onBackToHub,
        rng: seededRng,
      })
    );

    // 關閉任務卡
    fireEvent.click(screen.getByText('我讀懂任務了，出發！'));

    // 第 1 題故意先選錯
    const q0 = expectedRound[0];
    const wrongIdx = q0.options.findIndex((o) => !o.isCorrect);
    const correctIdx = q0.options.findIndex((o) => o.isCorrect);
    expect(wrongIdx).toBeGreaterThanOrEqual(0);
    expect(correctIdx).toBeGreaterThanOrEqual(0);

    fireEvent.click(screen.getByTestId(`g4s2-u5-s1-opt-${wrongIdx}`));
    fireEvent.click(screen.getByTestId('g4s2-u5-s1-submit'));

    // 首錯不應切換為過關按鈕
    expect(screen.queryByTestId('g4s2-u5-s1-next')).not.toBeInTheDocument();
    expect(screen.getByTestId('g4s2-u5-s1-submit')).toBeInTheDocument();

    // 接著完成全部 5 題
    for (let i = 0; i < 5; i++) {
      const q = expectedRound[i];
      const idx = q.options.findIndex((o) => o.isCorrect);
      fireEvent.click(screen.getByTestId(`g4s2-u5-s1-opt-${idx}`));
      fireEvent.click(screen.getByTestId('g4s2-u5-s1-submit'));
      fireEvent.click(screen.getByTestId('g4s2-u5-s1-next'));
    }

    // 顯示過關規律卡與再挑戰一輪新題目按鈕
    expect(screen.getByTestId('rule-banner-overlay')).toBeInTheDocument();
    fireEvent.click(screen.getByText('再挑戰一輪新題目'));
    expect(screen.queryByTestId('rule-banner-overlay')).not.toBeInTheDocument();
  });

  it('S4 互動數線插旗不預顯讀數，答錯亮起 10 等分刻度提示，答對才顯示數值並推進', () => {
    const seededRng = createSeededRng(504);
    const expectedRound = generateMathU5Stage4Round({
      rng: createSeededRng(504),
      storage: createMemoryStorage(),
    });

    const { container } = renderWithG4s2Progress(
      React.createElement(MathU5Stage4, {
        unit: g4s2MathU5Manifest,
        onBackToHub: vi.fn(),
        rng: seededRng,
      })
    );

    fireEvent.click(screen.getByText('我讀懂任務了，出發！'));

    const q0 = expectedRound[0];
    const wrongTick = q0.targetTick === 1 ? 2 : q0.targetTick - 1;

    // 點選刻度後不預顯任何數字讀數
    fireEvent.click(screen.getByTestId(`g4s2-u5-s4-tick-${wrongTick}`));
    const pinBeforeSubmit = screen.getByTestId('g4s2-u5-s4-selected-pin');
    expect(pinBeforeSubmit.textContent).toBe('');

    // 答錯亮起 10 等分刻度提示且仍不公布正解
    fireEvent.click(screen.getByTestId('g4s2-u5-s4-submit'));
    expect(screen.getByTestId('g4s2-u5-s4-scale-hint')).toBeInTheDocument();
    expect(screen.queryByTestId('g4s2-u5-s4-next')).not.toBeInTheDocument();

    // 改選正確刻度後通過
    fireEvent.click(screen.getByTestId(`g4s2-u5-s4-tick-${q0.targetTick}`));
    fireEvent.click(screen.getByTestId('g4s2-u5-s4-submit'));
    expect(screen.getByTestId('g4s2-u5-s4-next')).toBeInTheDocument();
    expect(screen.getByTestId('g4s2-u5-s4-selected-pin').textContent).toBe(q0.targetText);

    // 確認數線中無任何小於 48px 的刻度 <button>（皆以 SVG g role="button" 實作）
    expect(container.querySelectorAll('svg button')).toHaveLength(0);
    expect(container.querySelectorAll('svg title')).toHaveLength(0);
  });

  it('S2、S3、S5 皆可正常作答、首錯觸發迷思回饋不劇透，且零 SVG title 與巢狀 button', () => {
    const s2Expected = generateMathU5Stage2Round({
      rng: createSeededRng(702),
      storage: createMemoryStorage(),
    })[0];
    const s3Expected = generateMathU5Stage3Round({
      rng: createSeededRng(703),
      storage: createMemoryStorage(),
    })[0];
    const s5Expected = generateMathU5Stage5Round({
      rng: createSeededRng(705),
      storage: createMemoryStorage(),
    })[0];

    const stages = [
      {
        Comp: MathU5Stage2,
        boardId: 'g4s2-u5-stage2-board',
        prefix: 'g4s2-u5-s2',
        seed: 702,
        q0: s2Expected,
      },
      {
        Comp: MathU5Stage3,
        boardId: 'g4s2-u5-stage3-board',
        prefix: 'g4s2-u5-s3',
        seed: 703,
        q0: s3Expected,
      },
      {
        Comp: MathU5Stage5,
        boardId: 'g4s2-u5-stage5-board',
        prefix: 'g4s2-u5-s5',
        seed: 705,
        q0: s5Expected,
      },
    ];

    for (const { Comp, boardId, prefix, seed, q0 } of stages) {
      const { container, unmount } = renderWithG4s2Progress(
        React.createElement(Comp, {
          unit: g4s2MathU5Manifest,
          onBackToHub: vi.fn(),
          rng: createSeededRng(seed),
        })
      );
      expect(screen.getByTestId(boardId)).toBeInTheDocument();
      fireEvent.click(screen.getByText('我讀懂任務了，出發！'));

      const wrongIdx = q0.options.findIndex((o) => !o.isCorrect);
      const correctIdx = q0.options.findIndex((o) => o.isCorrect);
      fireEvent.click(screen.getByTestId(`${prefix}-opt-${wrongIdx}`));
      fireEvent.click(screen.getByTestId(`${prefix}-submit`));
      expect(screen.queryByTestId(`${prefix}-next`)).not.toBeInTheDocument();

      fireEvent.click(screen.getByTestId(`${prefix}-opt-${correctIdx}`));
      fireEvent.click(screen.getByTestId(`${prefix}-submit`));
      expect(screen.getByTestId(`${prefix}-next`)).toBeInTheDocument();

      expect(container.querySelectorAll('button button')).toHaveLength(0);
      expect(container.querySelectorAll('svg title')).toHaveLength(0);
      expect(container.querySelectorAll('[title]')).toHaveLength(0);
      expect(container.querySelectorAll('[data-tooltip]')).toHaveLength(0);
      unmount();
    }
  });
});
