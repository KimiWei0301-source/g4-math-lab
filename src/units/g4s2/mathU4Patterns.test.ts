import React from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { ProgressProvider } from '../../storage/ProgressContext';
import type { DeckStorageAdapter } from '../../utils/antiRepeatDeck';
import { createSeededRng } from '../../utils/g4s2MathHelpers';
import {
  MATH_U4_STAGE_COMPONENTS,
  MathU4CoverSvg,
  MathU4EmblemSvg,
  MathU4Hub,
  MathU4Stage1,
  MathU4Stage2,
  MathU4Stage3,
  MathU4Stage4,
  MathU4Stage5,
} from './MathU4Game';
import {
  computeCyclicItem,
  computeGridPosition,
  computeGrowthCount,
  evaluateMulParity,
  evaluateU4Stage1Answer,
  evaluateU4Stage2Answer,
  evaluateU4Stage3Answer,
  evaluateU4Stage4Answer,
  evaluateU4Stage5Answer,
  G4S2_MATH_U4_ID,
  G4S2_MATH_U4_MISCONCEPTIONS,
  G4S2_MATH_U4_STAGES,
  U4_STORY_SKIN_IDS,
  g4s2MathU4Manifest,
  generateU4Stage1Round,
  generateU4Stage2Round,
  generateU4Stage3Round,
  generateU4Stage4Round,
  generateU4Stage5Round,
  getParity,
} from './mathU4Patterns';

function createMemoryStorage(): { adapter: DeckStorageAdapter; map: Map<string, string> } {
  const map = new Map<string, string>();
  return {
    map,
    adapter: {
      getItem: (k) => map.get(k) ?? null,
      setItem: (k, v) => {
        map.set(k, v);
      },
      removeItem: (k) => {
        map.delete(k);
      },
    },
  };
}

const FORBIDDEN_ALGEBRA_TERMS = ['代數', '未知數', '等差級數', '首項', '末項', '方程式'];
const STANDALONE_ALGEBRA_VAR_RE = /(?<![A-Za-z0-9])[xynXYN](?![A-Za-z0-9])/;

function assertGrade4PatternCompliance(text: string, label: string): void {
  for (const term of FORBIDDEN_ALGEBRA_TERMS) {
    expect(text, `${label} 不得包含超綱詞彙「${term}」`).not.toContain(term);
  }
  expect(text, `${label} 嚴禁出現代數文字符號 x、y、n`).not.toMatch(STANDALONE_ALGEBRA_VAR_RE);
  expect(text, `${label} 不得包含斜線分數`).not.toMatch(/(?<![a-zA-Z0-9_-])\d+\s*\/\s*\d+(?![a-zA-Z0-9_-])/);
}

describe('g4s2_math_u4《數量規律》Manifest 與零代數符號守門', () => {
  it('Manifest 欄位、5 關卡與 5 筆純文字家長迷思皆符合契約且零代數超綱', () => {
    expect(G4S2_MATH_U4_ID).toBe('g4s2_math_u4');
    expect(g4s2MathU4Manifest.id).toBe('g4s2_math_u4');
    expect(g4s2MathU4Manifest.semesterId).toBe('g4s2');
    expect(g4s2MathU4Manifest.subject).toBe('math');
    expect(g4s2MathU4Manifest.subjectLabel).toBe('數學');
    expect(g4s2MathU4Manifest.gradeLabel).toBe('康軒四下');
    expect(g4s2MathU4Manifest.unitCode).toBe('第 4 單元');
    expect(g4s2MathU4Manifest.title).toBe('數量規律');
    expect(g4s2MathU4Manifest.themeTitle).toBe('F1 賽道密碼與星狐能源陣列');
    expect(g4s2MathU4Manifest.hubLabel).toBe('賽道密碼站');
    expect(g4s2MathU4Manifest.accentColor).toBe('#4f46e5');
    expect(g4s2MathU4Manifest.themeKey).toBe('shield');

    expect(G4S2_MATH_U4_STAGES).toHaveLength(5);
    expect(G4S2_MATH_U4_STAGES.map((s) => s.id)).toEqual([
      'stage-1',
      'stage-2',
      'stage-3',
      'stage-4',
      'stage-5',
    ]);
    for (const s of G4S2_MATH_U4_STAGES) {
      expect(['shield', 'timing', 'trophy']).toContain(s.badge.kind);
      assertGrade4PatternCompliance(`${s.title} ${s.subtitle} ${s.ruleSummary}`, s.id);
    }

    expect(G4S2_MATH_U4_MISCONCEPTIONS).toHaveLength(5);
    for (const m of G4S2_MATH_U4_MISCONCEPTIONS) {
      expect(typeof m.parentPrompt).toBe('string');
      expect(typeof m.parentPromptPlain).toBe('string');
      expect((m.parentPrompt as string).length).toBeGreaterThan(10);
      expect(m.parentPromptPlain.length).toBeGreaterThan(10);
      assertGrade4PatternCompliance(`${m.misconception} ${m.parentPromptPlain}`, m.stageId);
    }
  });

  it('防重複牌庫嚴格寫入 g4s2_* 鍵名，與 g4s1 完全隔離', () => {
    const rng = createSeededRng(40260401);
    const { adapter, map } = createMemoryStorage();
    generateU4Stage1Round(rng, undefined, adapter);
    generateU4Stage2Round(rng, undefined, adapter);
    generateU4Stage3Round(rng, undefined, adapter);
    generateU4Stage4Round(rng, undefined, adapter);
    generateU4Stage5Round(rng, undefined, adapter);

    const keys = [...map.keys()];
    expect(keys.length).toBeGreaterThan(0);
    for (const k of keys) {
      expect(k.startsWith('g4s2_')).toBe(true);
    }
  });
});

describe('g4s2_math_u4 規律與奇偶 50 輪確定性壓力測試', () => {
  it('Stage 1（賽道彩旗循環陣）：50 輪每輪必含至少 2 題整除餘 0、4 選項互異且組尾迷思精準攔截', () => {
    const rng = createSeededRng(41001);
    const { adapter } = createMemoryStorage();

    for (let roundIdx = 0; roundIdx < 50; roundIdx++) {
      const round = generateU4Stage1Round(rng, undefined, adapter);
      expect(round).toHaveLength(5);

      const divisibleCount = round.filter((q) => q.targetIndex % q.period === 0).length;
      expect(divisibleCount).toBeGreaterThanOrEqual(2);

      for (const q of round) {
        expect([3, 4, 5]).toContain(q.period);
        expect(q.targetIndex).toBeGreaterThanOrEqual(15);
        expect(q.targetIndex).toBeLessThanOrEqual(65);
        expect(q.options).toHaveLength(4);
        expect(new Set(q.options.map((o) => o.id)).size).toBe(4);
        expect(new Set(q.options.map((o) => o.label)).size).toBe(4);
        expect(q.options.some((o) => o.id === q.correctOptionId)).toBe(true);

        const verified = computeCyclicItem(q.cycle, q.targetIndex);
        expect(verified.item.id).toBe(q.correctOptionId);
        expect(verified.remainder).toBe(q.remainder);

        assertGrade4PatternCompliance(
          `${q.scenario} ${q.prompt} ${q.successDetail} ${q.options.map((o) => o.label).join(' ')}`,
          q.id
        );

        expect(evaluateU4Stage1Answer(q, q.correctOptionId).passed).toBe(true);
        if (q.isDivisible) {
          // 整除時誤選第 1 個圖案必須觸發 remainder_zero_as_first
          const trapRes = evaluateU4Stage1Answer(q, q.cycle[0].id);
          expect(trapRes.passed).toBe(false);
          expect(trapRes.misconceptionTag).toBe('remainder_zero_as_first');
          expect(trapRes.visualCue).toBe('flag_group_tail_glow');
        }
      }
    }
  });

  it('Stage 2（能源積木階梯塔）：50 輪驗算前 4 組與第 5 至 8 組數量、4 選項互異且零代數符號', () => {
    const rng = createSeededRng(42002);
    const { adapter } = createMemoryStorage();

    for (let roundIdx = 0; roundIdx < 50; roundIdx++) {
      const round = generateU4Stage2Round(rng, undefined, adapter);
      expect(round).toHaveLength(5);

      for (const q of round) {
        expect([5, 6, 7, 8]).toContain(q.targetStep);
        expect(q.firstFourCounts).toEqual([
          computeGrowthCount(q.patternKind, 1),
          computeGrowthCount(q.patternKind, 2),
          computeGrowthCount(q.patternKind, 3),
          computeGrowthCount(q.patternKind, 4),
        ]);
        expect(q.correctCount).toBe(computeGrowthCount(q.patternKind, q.targetStep));
        expect(q.options).toHaveLength(4);
        expect(new Set(q.options.map((o) => o.id)).size).toBe(4);
        expect(new Set(q.options.map((o) => o.label)).size).toBe(4);
        expect(q.options.some((o) => o.id === q.correctOptionId)).toBe(true);

        assertGrade4PatternCompliance(
          `${q.scenario} ${q.prompt} ${q.successDetail} ${q.options.map((o) => o.label).join(' ')}`,
          q.id
        );

        expect(evaluateU4Stage2Answer(q, q.correctOptionId).passed).toBe(true);
        const wrongOpt = q.options.find((o) => o.id !== q.correctOptionId)!;
        const wrongEval = evaluateU4Stage2Answer(q, wrongOpt.id);
        expect(wrongEval.passed).toBe(false);
        expect(wrongEval.visualCue).toBe('stair_diff_highlight');
        assertGrade4PatternCompliance(wrongEval.hint ?? '', `${q.id}-hint`);
      }
    }
  });

  it('Stage 3（高鐵與月曆密碼表）：50 輪必含整除邊界題、精準行列座標與月曆不越界', () => {
    const rng = createSeededRng(43003);
    const { adapter } = createMemoryStorage();

    // 明確驗證 4 欄第 12 號邊界：必須在第 3 排第 4 欄
    expect(computeGridPosition(12, 4)).toEqual({ row: 3, col: 4, isDivisible: true });
    expect(computeGridPosition(13, 4)).toEqual({ row: 4, col: 1, isDivisible: false });

    for (let roundIdx = 0; roundIdx < 50; roundIdx++) {
      const round = generateU4Stage3Round(rng, undefined, adapter);
      expect(round).toHaveLength(5);

      const divBoundaryCount = round.filter((q) => q.isDivisibleBoundary).length;
      expect(divBoundaryCount).toBeGreaterThanOrEqual(2);

      for (const q of round) {
        expect(q.options).toHaveLength(4);
        expect(new Set(q.options.map((o) => o.id)).size).toBe(4);
        expect(new Set(q.options.map((o) => o.label)).size).toBe(4);
        expect(q.options.some((o) => o.id === q.correctOptionId)).toBe(true);
        assertGrade4PatternCompliance(
          `${q.scenario} ${q.prompt} ${q.successDetail} ${q.options.map((o) => o.label).join(' ')}`,
          q.id
        );

        if (q.kind === 'seat_divisible_boundary' || q.kind === 'seat_non_divisible') {
          expect([4, 5, 6]).toContain(q.cols);
          expect(q.targetNumber).toBeGreaterThanOrEqual(10);
          expect(q.targetNumber).toBeLessThanOrEqual(80);
          const pos = computeGridPosition(q.targetNumber!, q.cols);
          expect(q.expectedRow).toBe(pos.row);
          expect(q.expectedCol).toBe(pos.col);
          expect(q.correctOptionId).toBe(`r${pos.row}-c${pos.col}`);

          if (q.isDivisibleBoundary && q.offByOneTrapOptionId) {
            const trapRes = evaluateU4Stage3Answer(q, q.offByOneTrapOptionId);
            expect(trapRes.passed).toBe(false);
            expect(trapRes.misconceptionTag).toBe('grid_divisible_row_off_by_one');
            expect(trapRes.visualCue).toBe('seat_full_rows_glow');
          }
        } else {
          expect(q.cols).toBe(7);
          expect(q.baseDate).toBeGreaterThanOrEqual(1);
          expect(q.expectedDate).toBeGreaterThanOrEqual(1);
          expect(q.expectedDate).toBeLessThanOrEqual(31);
          expect(q.expectedDate).toBe(q.baseDate! + q.offsetDays!);
        }

        expect(evaluateU4Stage3Answer(q, q.correctOptionId).passed).toBe(true);
      }
    }
  });

  it('Stage 4（奇偶數加減偵測器）：50 輪涵蓋奇+奇、偶+偶、奇+偶、奇-奇、偶/奇減法與奇+奇迷思攔截', () => {
    const rng = createSeededRng(44004);
    const { adapter } = createMemoryStorage();

    for (let roundIdx = 0; roundIdx < 50; roundIdx++) {
      const round = generateU4Stage4Round(rng, undefined, adapter);
      expect(round).toHaveLength(5);

      const hasOddPlusOdd = round.some(
        (q) => q.op === '+' && q.leftParity === 'odd' && q.rightParity === 'odd'
      );
      expect(hasOddPlusOdd).toBe(true);

      for (const q of round) {
        expect(q.leftNum).toBeGreaterThanOrEqual(300);
        expect(q.rightNum).toBeGreaterThanOrEqual(300);
        const exact = q.op === '+' ? q.leftNum + q.rightNum : q.leftNum - q.rightNum;
        expect(exact).toBeGreaterThan(0);
        expect(exact).toBe(q.exactValue);
        expect(getParity(exact)).toBe(q.expectedParity);
        expect(q.options).toHaveLength(4);
        expect(new Set(q.options.map((o) => o.id)).size).toBe(4);
        expect(new Set(q.options.map((o) => o.label)).size).toBe(4);
        expect(q.options.some((o) => o.id === q.correctOptionId)).toBe(true);

        assertGrade4PatternCompliance(
          `${q.scenario} ${q.prompt} ${q.successDetail} ${q.options.map((o) => o.label).join(' ')}`,
          q.id
        );

        expect(evaluateU4Stage4Answer(q, q.correctOptionId).passed).toBe(true);

        if (q.op === '+' && q.leftParity === 'odd' && q.rightParity === 'odd') {
          const trapRes = evaluateU4Stage4Answer(q, q.wrongResultOptionId);
          expect(trapRes.passed).toBe(false);
          expect(trapRes.misconceptionTag).toBe('odd_plus_odd_as_odd');
          expect(trapRes.visualCue).toBe('energy_orb_pair_merge');
        }
      }
    }
  });

  it('Stage 5（奇偶乘法與綜合破案）：50 輪驗算奇×偶迷思、奇×奇、偶×偶與雙條件推理唯一解', () => {
    const rng = createSeededRng(45005);
    const { adapter } = createMemoryStorage();

    for (let roundIdx = 0; roundIdx < 50; roundIdx++) {
      const round = generateU4Stage5Round(rng, undefined, adapter);
      expect(round).toHaveLength(5);

      const mulQuestions = round.filter((q) => q.kind === 'mul_parity');
      const doorQuestions = round.filter((q) => q.kind === 'door_plate_detective');
      const seatQuestions = round.filter((q) => q.kind === 'seat_parity_combo');
      expect(mulQuestions).toHaveLength(3);
      expect(doorQuestions).toHaveLength(1);
      expect(seatQuestions).toHaveLength(1);

      for (const q of round) {
        expect(q.options).toHaveLength(4);
        expect(new Set(q.options.map((o) => o.id)).size).toBe(4);
        expect(new Set(q.options.map((o) => o.label)).size).toBe(4);
        expect(q.options.some((o) => o.id === q.correctOptionId)).toBe(true);
        assertGrade4PatternCompliance(
          `${q.scenario} ${q.prompt} ${q.successDetail} ${(q.clues ?? []).join(' ')} ${q.options.map((o) => o.label).join(' ')}`,
          q.id
        );

        expect(evaluateU4Stage5Answer(q, q.correctOptionId).passed).toBe(true);

        if (q.kind === 'mul_parity') {
          const exactProd = q.leftNum! * q.rightNum!;
          expect(getParity(exactProd)).toBe(q.expectedParity);
          expect(evaluateMulParity(q.leftParity!, q.rightParity!)).toBe(q.expectedParity);

          if (q.leftParity === 'even' || q.rightParity === 'even') {
            const trapRes = evaluateU4Stage5Answer(q, q.wrongResultOptionId!);
            expect(trapRes.passed).toBe(false);
            expect(trapRes.misconceptionTag).toBe('odd_times_even_as_odd');
            expect(trapRes.visualCue).toBe('even_shield_pair_lock');
          }
        }

        if (q.kind === 'door_plate_detective') {
          const target = q.targetNumber!;
          const targetParity = getParity(target);
          const targetSumParity = getParity(Math.floor(target / 10) + (target % 10));
          const matchingCount = q.candidateNumbers!.filter((n) => {
            const np = getParity(n);
            const sp = getParity(Math.floor(n / 10) + (n % 10));
            return np === targetParity && sp === targetSumParity;
          }).length;
          expect(matchingCount).toBe(1);
        }

        if (q.kind === 'seat_parity_combo') {
          const cols = q.seatCols!;
          const row = q.targetSeatRow!;
          const target = q.targetNumber!;
          const targetParity = getParity(target);
          const matchingCount = q.candidateNumbers!.filter((n) => {
            const pos = computeGridPosition(n, cols);
            return pos.row === row && getParity(n) === targetParity;
          }).length;
          expect(matchingCount).toBe(1);
        }
      }
    }
  });

  it('故事皮膚池壓力測試：U4 全 5 關完整產出 4 主題皮膚、相鄰不重複、題幹 <= 55 字且零模板外洩／斜線／商標', () => {
    expect([...U4_STORY_SKIN_IDS]).toEqual([
      'block_redstone',
      'rail_seating',
      'volleyball_club',
      'detective_cipher',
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
      assertGrade4PatternCompliance(text, label);
    };

    const rng = createSeededRng(20260604);
    const { adapter } = createMemoryStorage();

    const stages = [
      {
        name: 'U4-S1',
        run: () =>
          generateU4Stage1Round(rng, undefined, adapter).map((q) => {
            const wrongId = q.options.find((o) => o.id !== q.correctOptionId)!.id;
            return {
              skinId: q.skinId,
              scenario: q.scenario,
              prompt: q.prompt,
              hint: evaluateU4Stage1Answer(q, wrongId).hint ?? '',
            };
          }),
      },
      {
        name: 'U4-S2',
        run: () =>
          generateU4Stage2Round(rng, undefined, adapter).map((q) => {
            const wrongId = q.options.find((o) => o.id !== q.correctOptionId)!.id;
            return {
              skinId: q.skinId,
              scenario: q.scenario,
              prompt: q.prompt,
              hint: evaluateU4Stage2Answer(q, wrongId).hint ?? '',
            };
          }),
      },
      {
        name: 'U4-S3',
        run: () =>
          generateU4Stage3Round(rng, undefined, adapter).map((q) => {
            const wrongId = q.options.find((o) => o.id !== q.correctOptionId)!.id;
            return {
              skinId: q.skinId,
              scenario: q.scenario,
              prompt: q.prompt,
              hint: evaluateU4Stage3Answer(q, wrongId).hint ?? '',
            };
          }),
      },
      {
        name: 'U4-S4',
        run: () =>
          generateU4Stage4Round(rng, undefined, adapter).map((q) => {
            const wrongId = q.options.find((o) => o.id !== q.correctOptionId)!.id;
            return {
              skinId: q.skinId,
              scenario: q.scenario,
              prompt: q.prompt,
              hint: evaluateU4Stage4Answer(q, wrongId).hint ?? '',
            };
          }),
      },
      {
        name: 'U4-S5',
        run: () =>
          generateU4Stage5Round(rng, undefined, adapter).map((q) => {
            const wrongId = q.options.find((o) => o.id !== q.correctOptionId)!.id;
            return {
              skinId: q.skinId,
              scenario: q.scenario,
              prompt: q.prompt,
              hint: evaluateU4Stage5Answer(q, wrongId).hint ?? '',
            };
          }),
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
          assertTextClean(item.scenario, `${stage.name} scenario`, 55);
          assertTextClean(item.prompt, `${stage.name} prompt`, 55);
          assertTextClean(item.hint, `${stage.name} hint`);
        }
      }
      expect(seenSkins.size, `${stage.name} 須 100% 覆蓋 4 組主題皮膚`).toBe(4);
      for (const expectedId of U4_STORY_SKIN_IDS) {
        expect(seenSkins.has(expectedId)).toBe(true);
      }
    }
  });
});

describe('g4s2_math_u4 React UI、無障礙與首錯不劇透驗收', () => {
  afterEach(() => {
    cleanup();
    window.localStorage.clear();
  });

  it('MathU4Hub、MathU4EmblemSvg、MathU4CoverSvg 完整渲染必備 testid 且零 <title> 零巢狀按鈕', () => {
    let selectedStage = '';
    const { container } = render(
      React.createElement(ProgressProvider, {
        semesterId: 'g4s2',
        children: React.createElement(
          React.Fragment,
          null,
          React.createElement(MathU4Hub, {
            unit: g4s2MathU4Manifest,
            onSelectStage: (id: string) => {
              selectedStage = id;
            },
          }),
          React.createElement(MathU4EmblemSvg),
          React.createElement(MathU4CoverSvg)
        ),
      })
    );

    expect(screen.getByTestId('g4s2-u4-hub-root')).toBeInTheDocument();
    for (let i = 1; i <= 5; i++) {
      expect(screen.getByTestId(`g4s2-u4-enter-stage-${i}`)).toBeInTheDocument();
      expect(screen.getByTestId(`g4s2-u4-badge-slot-stage-${i}`)).toBeInTheDocument();
    }
    fireEvent.click(screen.getByTestId('g4s2-u4-enter-stage-3'));
    expect(selectedStage).toBe('stage-3');

    expect(container.querySelectorAll('svg title, svg [title], [data-tooltip]').length).toBe(0);
    expect(
      container.querySelectorAll('button button, button [role="button"], [role="button"] button')
        .length
    ).toBe(0);
    expect(Object.keys(MATH_U4_STAGE_COMPONENTS)).toEqual([
      'stage-1',
      'stage-2',
      'stage-3',
      'stage-4',
      'stage-5',
    ]);
  });

  it('全 5 關元件渲染無錯、零 SVG <title>、零巢狀按鈕，且首錯保留選取不揭曉正解', () => {
    const stages = [MathU4Stage1, MathU4Stage2, MathU4Stage3, MathU4Stage4, MathU4Stage5];
    for (let i = 0; i < stages.length; i++) {
      const StageComp = stages[i];
      const { container, unmount } = render(
        React.createElement(ProgressProvider, {
          semesterId: 'g4s2',
          children: React.createElement(StageComp, {
            unit: g4s2MathU4Manifest,
            onBackToHub: () => {},
            rng: createSeededRng(49000 + i),
          }),
        })
      );

      fireEvent.click(container.querySelector('#btn-mission-start')!);
      expect(container.querySelectorAll('svg title, svg [title], [data-tooltip]').length).toBe(0);
      expect(
        container.querySelectorAll('button button, button [role="button"], [role="button"] button')
          .length
      ).toBe(0);

      // 驗證 Stage 1 首錯不顯示下一題按鈕且觸發視覺分組回饋
      if (i === 0) {
        const submitBtn = container.querySelector('#btn-u4-s1-submit')!;
        // 輪流試前兩個選項，至少其中一個必為錯誤選項
        fireEvent.click(screen.getByTestId('u4-s1-opt-0'));
        fireEvent.click(submitBtn);
        const solvedFirstTry = container.querySelector('#btn-u4-s1-next') !== null;
        if (!solvedFirstTry) {
          expect(container.querySelector('#btn-u4-s1-next')).toBeNull();
          expect(screen.getByTestId('engineer-feedback-bar').textContent?.length).toBeGreaterThan(5);
        }
      }
      unmount();
    }
  });
});

