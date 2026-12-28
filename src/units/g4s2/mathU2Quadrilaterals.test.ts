import React from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { ProgressProvider } from '../../storage/ProgressContext';
import type { DeckStorageAdapter } from '../../utils/antiRepeatDeck';
import { createSeededRng } from '../../utils/g4s2MathHelpers';
import {
  MATH_U2_STAGE_COMPONENTS,
  MathU2CoverSvg,
  MathU2EmblemSvg,
  MathU2Hub,
  MathU2Stage1,
  MathU2Stage2,
  MathU2Stage3,
  MathU2Stage4,
  MathU2Stage5,
} from './MathU2Game';
import {
  analyzeDiagonalCut,
  cross2D,
  evaluateU2GridQuad,
  evaluateU2Stage1Answer,
  evaluateU2Stage2Answer,
  evaluateU2Stage3Selection,
  evaluateU2Stage4Answer,
  findValidU2GridPoints,
  G4S2_MATH_U2_ID,
  G4S2_MATH_U2_MISCONCEPTIONS,
  G4S2_MATH_U2_STAGES,
  g4s2MathU2Manifest,
  generateU2Stage1Round,
  generateU2Stage2Round,
  generateU2Stage3Round,
  generateU2Stage4Round,
  generateU2Stage5Round,
  U2_GRID_COLS,
  U2_GRID_ROWS,
  U2_ROTATION_ANGLES,
  U2_STORY_SKIN_IDS,
  type U2QuadKind,
} from './mathU2Quadrilaterals';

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

const FORBIDDEN_G5_TERMS = [
  '內角和',
  '面積公式',
  '上底加下底',
  '對稱軸',
  '線對稱',
  '360°',
  '360度',
];

function assertNoForbiddenU2Text(text: string, label: string): void {
  for (const term of FORBIDDEN_G5_TERMS) {
    expect(text, `${label} 不得包含五年級超綱詞彙「${term}」`).not.toContain(term);
  }
  expect(text, `${label} 不得包含斜線分數`).not.toMatch(/(?<![a-zA-Z0-9_-])\d+\s*\/\s*\d+(?![a-zA-Z0-9_-])/);
}

describe('g4s2_math_u2《四邊形》Manifest 與課綱邊界檢查', () => {
  it('Manifest 欄位、5 關卡與 5 筆純文字家長迷思皆符合契約且零超綱', () => {
    expect(G4S2_MATH_U2_ID).toBe('g4s2_math_u2');
    expect(g4s2MathU2Manifest.id).toBe('g4s2_math_u2');
    expect(g4s2MathU2Manifest.semesterId).toBe('g4s2');
    expect(g4s2MathU2Manifest.subject).toBe('math');
    expect(g4s2MathU2Manifest.subjectLabel).toBe('數學');
    expect(g4s2MathU2Manifest.gradeLabel).toBe('康軒四下');
    expect(g4s2MathU2Manifest.unitCode).toBe('第 2 單元');
    expect(g4s2MathU2Manifest.title).toBe('四邊形');
    expect(g4s2MathU2Manifest.themeTitle).toBe('棒球場幾何球場設計師');
    expect(g4s2MathU2Manifest.hubLabel).toBe('球場設計室');
    expect(g4s2MathU2Manifest.accentColor).toBe('#15803d');
    expect(g4s2MathU2Manifest.themeKey).toBe('baseball');

    expect(G4S2_MATH_U2_STAGES).toHaveLength(5);
    expect(G4S2_MATH_U2_STAGES.map((s) => s.id)).toEqual([
      'stage-1',
      'stage-2',
      'stage-3',
      'stage-4',
      'stage-5',
    ]);
    for (const s of G4S2_MATH_U2_STAGES) {
      expect(['baseball', 'trophy']).toContain(s.badge.kind);
      assertNoForbiddenU2Text(`${s.title} ${s.subtitle} ${s.ruleSummary}`, s.id);
    }

    expect(G4S2_MATH_U2_MISCONCEPTIONS).toHaveLength(5);
    for (const m of G4S2_MATH_U2_MISCONCEPTIONS) {
      expect(typeof m.parentPrompt).toBe('string');
      expect(typeof m.parentPromptPlain).toBe('string');
      expect((m.parentPrompt as string).length).toBeGreaterThan(10);
      expect(m.parentPromptPlain.length).toBeGreaterThan(10);
      assertNoForbiddenU2Text(`${m.misconception} ${m.parentPromptPlain}`, m.stageId);
    }
  });

  it('防重複牌庫嚴格隔離寫入 g4s2_* 鍵名，不觸碰 g4s1 儲存鍵', () => {
    const rng = createSeededRng(20260201);
    const { adapter, map } = createMemoryStorage();
    generateU2Stage1Round(rng, undefined, adapter);
    generateU2Stage2Round(rng, undefined, adapter);
    generateU2Stage3Round(rng, undefined, adapter);
    generateU2Stage4Round(rng, undefined, adapter);
    generateU2Stage5Round(rng, undefined, adapter);

    const keys = [...map.keys()];
    expect(keys.length).toBeGreaterThan(0);
    for (const k of keys) {
      expect(k.startsWith('g4s2_')).toBe(true);
    }
  });
});

describe('g4s2_math_u2 幾何純函式邊界與 50 輪確定性壓力測試', () => {
  it('Stage 1（球場白線校準）：連續 50 輪全數 4 選項互異、旋轉傾角合規且斜線距離迷思準確觸發', () => {
    const rng = createSeededRng(21001);
    const { adapter } = createMemoryStorage();

    for (let roundIdx = 0; roundIdx < 50; roundIdx++) {
      const round = generateU2Stage1Round(rng, undefined, adapter);
      expect(round).toHaveLength(5);

      const kinds = new Set(round.map((q) => q.kind));
      expect(kinds.has('perpendicular_pair')).toBe(true);
      expect(kinds.has('parallel_common_perp')).toBe(true);
      expect(kinds.has('parallel_distance_pick')).toBe(true);
      expect(kinds.has('parallel_distance_value')).toBe(true);

      for (const q of round) {
        expect(U2_ROTATION_ANGLES).toContain(q.rotationDeg);
        expect(q.options).toHaveLength(4);
        expect(new Set(q.options.map((o) => o.id)).size).toBe(4);
        expect(new Set(q.options.map((o) => o.label)).size).toBe(4);
        expect(q.options.some((o) => o.id === q.correctOptionId)).toBe(true);

        assertNoForbiddenU2Text(`${q.scenario} ${q.prompt} ${q.successDetail}`, q.id);
        expect(evaluateU2Stage1Answer(q, q.correctOptionId).passed).toBe(true);

        for (const trapId of q.slantedTrapOptionIds) {
          const evalTrap = evaluateU2Stage1Answer(q, trapId);
          expect(evalTrap.passed).toBe(false);
          expect(evalTrap.misconceptionTag).toBe('slanted_parallel_distance');
          expect(evalTrap.visualCue).toBe('measure_line_bend_retract');
        }
      }
    }
  });

  it('Stage 2（內野形狀分類站）：連續 50 輪每輪必含旋轉 45° 正方形與直角梯形，且 4 選項互異', () => {
    const rng = createSeededRng(22002);
    const { adapter } = createMemoryStorage();

    for (let roundIdx = 0; roundIdx < 50; roundIdx++) {
      const round = generateU2Stage2Round(rng, undefined, adapter);
      expect(round).toHaveLength(5);

      const hasRot45Square = round.some(
        (q) => q.quadKind === 'square' && q.rotationDeg === 45
      );
      const hasRightTrapezoid = round.some(
        (q) => q.quadKind === 'trapezoid' && q.isRightTrapezoid
      );
      expect(hasRot45Square).toBe(true);
      expect(hasRightTrapezoid).toBe(true);
      expect(new Set(round.map((q) => q.quadKind)).size).toBe(5);

      for (const q of round) {
        expect(U2_ROTATION_ANGLES).toContain(q.rotationDeg);
        expect(q.options).toHaveLength(4);
        expect(new Set(q.options.map((o) => o.id)).size).toBe(4);
        expect(new Set(q.options.map((o) => o.label)).size).toBe(4);
        expect(q.options.some((o) => o.id === q.correctOptionId)).toBe(true);
        assertNoForbiddenU2Text(`${q.scenario} ${q.prompt} ${q.successDetail}`, q.id);

        expect(evaluateU2Stage2Answer(q, q.correctOptionId).passed).toBe(true);

        if (q.quadKind === 'square') {
          const res = evaluateU2Stage2Answer(q, 'rhombus');
          expect(res.passed).toBe(false);
          expect(res.misconceptionTag).toBe('rotated_square_as_rhombus');
          expect(res.visualCue).toBe('turf_calibration_glow');
        }
        if (q.quadKind === 'trapezoid') {
          const res = evaluateU2Stage2Answer(q, 'parallelogram');
          expect(res.passed).toBe(false);
          expect(res.misconceptionTag).toBe('parallelogram_vs_trapezoid');
          expect(res.visualCue).toBe('parallel_pair_flash');
        }
      }
    }
  });

  it('Stage 3（四邊形性質對決）：連續 50 輪驗算包含關係與漏選正方形／混淆梯形迷思', () => {
    const rng = createSeededRng(23003);
    const { adapter } = createMemoryStorage();

    for (let roundIdx = 0; roundIdx < 50; roundIdx++) {
      const round = generateU2Stage3Round(rng, undefined, adapter);
      expect(round).toHaveLength(5);

      for (const q of round) {
        expect(U2_ROTATION_ANGLES).toContain(q.rotationDeg);
        assertNoForbiddenU2Text(`${q.scenario} ${q.prompt} ${q.successDetail}`, q.id);

        expect(evaluateU2Stage3Selection(q, q.expectedKinds).passed).toBe(true);
        expect(evaluateU2Stage3Selection(q, []).passed).toBe(false);

        // 若預期包含正方形與長方形，只選長方形必須觸發 square_missing_in_rectangle
        if (q.expectedKinds.includes('square') && q.expectedKinds.includes('rectangle')) {
          const withoutSquare = q.expectedKinds.filter((k) => k !== 'square') as U2QuadKind[];
          const missRes = evaluateU2Stage3Selection(q, withoutSquare);
          expect(missRes.passed).toBe(false);
          expect(missRes.misconceptionTag).toBe('square_missing_in_rectangle');
          expect(missRes.visualCue).toBe('fence_corner_flash');
        }

        // 若預期只有梯形，多選平行四邊形必須觸發 parallelogram_vs_trapezoid
        if (q.expectedKinds.length === 1 && q.expectedKinds[0] === 'trapezoid') {
          const mixRes = evaluateU2Stage3Selection(q, ['trapezoid', 'parallelogram']);
          expect(mixRes.passed).toBe(false);
          expect(mixRes.misconceptionTag).toBe('parallelogram_vs_trapezoid');
          expect(mixRes.visualCue).toBe('parallel_pair_flash');
        }
      }
    }
  });

  it('Stage 4（對角線草皮剪裁）：連續 50 輪以三邊長平方精確驗證全等與三角形類型', () => {
    const rng = createSeededRng(24004);
    const { adapter } = createMemoryStorage();

    for (let roundIdx = 0; roundIdx < 50; roundIdx++) {
      const round = generateU2Stage4Round(rng, undefined, adapter);
      expect(round).toHaveLength(5);

      for (const q of round) {
        expect(U2_ROTATION_ANGLES).toContain(q.rotationDeg);
        expect(q.options).toHaveLength(4);
        expect(new Set(q.options.map((o) => o.id)).size).toBe(4);
        expect(new Set(q.options.map((o) => o.label)).size).toBe(4);
        expect(q.options.some((o) => o.id === q.correctOptionId)).toBe(true);
        assertNoForbiddenU2Text(`${q.scenario} ${q.prompt} ${q.successDetail}`, q.id);

        const analysis = analyzeDiagonalCut(q.exactVertices, q.diagStartIdx);
        if (q.expectedOutcome === 'not_congruent') {
          expect(analysis.congruent).toBe(false);
        } else {
          expect(analysis.congruent).toBe(true);
          if (q.expectedOutcome === 'congruent_isosceles_right') {
            expect(analysis.tri1IsRight).toBe(true);
            expect(analysis.tri1IsIsosceles).toBe(true);
          } else if (q.expectedOutcome === 'congruent_scalene_right') {
            expect(analysis.tri1IsRight).toBe(true);
            expect(analysis.tri1IsIsosceles).toBe(false);
          } else if (q.expectedOutcome === 'congruent_obtuse_scalene') {
            expect(analysis.tri1IsObtuse).toBe(true);
            expect(analysis.tri1IsIsosceles).toBe(false);
          } else if (q.expectedOutcome === 'congruent_isosceles_obtuse') {
            expect(analysis.tri1IsObtuse).toBe(true);
            expect(analysis.tri1IsIsosceles).toBe(true);
          } else if (q.expectedOutcome === 'congruent_isosceles_acute') {
            expect(analysis.tri1IsRight).toBe(false);
            expect(analysis.tri1IsObtuse).toBe(false);
            expect(analysis.tri1IsIsosceles).toBe(true);
          }
        }

        expect(evaluateU2Stage4Answer(q, q.correctOptionId).passed).toBe(true);
        const wrongOpt = q.options.find((o) => o.id !== q.correctOptionId)!;
        expect(evaluateU2Stage4Answer(q, wrongOpt.id).passed).toBe(false);
      }
    }
  });

  it('Stage 5（8×6 格點球場畫線師）：嚴格向量外積驗算非共線、凸四邊形與梯形「僅一雙對邊平行」＋ 50 輪壓測', () => {
    // 1. 明確邊界案例：三點共線、凹四邊形、自交蝴蝶結、梯形誤畫成平行四邊形
    const a = { x: 2, y: 1 };
    const b = { x: 5, y: 1 };
    const c = { x: 6, y: 4 };

    // 共線點 (1, 1) 與 A, B 共線 -> 外積為 0 -> 必拒絕
    const collinearRes = evaluateU2GridQuad(a, b, c, { x: 1, y: 1 }, 'trapezoid');
    expect(collinearRes.passed).toBe(false);
    expect(collinearRes.isCollinear).toBe(true);

    // 凹四邊形／自交點 (5, 2) -> 必拒絕
    const concaveRes = evaluateU2GridQuad(a, b, c, { x: 5, y: 2 }, 'trapezoid');
    expect(concaveRes.passed).toBe(false);
    expect(concaveRes.isConvex).toBe(false);

    // 平行四邊形頂點 D = A + C - B = (3, 4) 有兩雙對邊平行 -> 梯形題必須嚴格拒絕！
    const paraTrapRes = evaluateU2GridQuad(a, b, c, { x: 3, y: 4 }, 'trapezoid');
    expect(paraTrapRes.passed).toBe(false);
    expect(paraTrapRes.parallelPairs).toBe(2);
    expect(paraTrapRes.misconceptionTag).toBe('parallelogram_vs_trapezoid');
    expect(paraTrapRes.visualCue).toBe('parallel_pair_flash');

    // 正確梯形頂點 D = (1, 4) -> 僅有一雙對邊平行 -> 通過！
    const validTrapRes = evaluateU2GridQuad(a, b, c, { x: 1, y: 4 }, 'trapezoid');
    expect(validTrapRes.passed).toBe(true);
    expect(validTrapRes.parallelPairs).toBe(1);
    expect(validTrapRes.actualKind).toBe('trapezoid');

    // 2. 連續 50 輪壓力測試
    const rng = createSeededRng(25005);
    const { adapter } = createMemoryStorage();

    for (let roundIdx = 0; roundIdx < 50; roundIdx++) {
      const round = generateU2Stage5Round(rng, undefined, adapter);
      expect(round).toHaveLength(5);

      const targetKinds = new Set(round.map((q) => q.targetKind));
      expect(targetKinds.has('rectangle')).toBe(true);
      expect(targetKinds.has('parallelogram')).toBe(true);
      expect(targetKinds.has('trapezoid')).toBe(true);

      for (const q of round) {
        assertNoForbiddenU2Text(`${q.scenario} ${q.prompt} ${q.successDetail}`, q.id);
        const [pa, pb, pc] = q.fixedPoints;
        for (const p of q.fixedPoints) {
          expect(p.x).toBeGreaterThanOrEqual(0);
          expect(p.x).toBeLessThan(U2_GRID_COLS);
          expect(p.y).toBeGreaterThanOrEqual(0);
          expect(p.y).toBeLessThan(U2_GRID_ROWS);
        }

        const validDs = findValidU2GridPoints(pa, pb, pc, q.targetKind);
        expect(validDs.length).toBeGreaterThanOrEqual(1);

        for (const d of validDs) {
          const ev = evaluateU2GridQuad(pa, pb, pc, d, q.targetKind);
          expect(ev.passed).toBe(true);
          expect(ev.isConvex).toBe(true);
          expect(ev.isCollinear).toBe(false);
          // 再次驗算 4 個外積全部非零
          const verts = [pa, pb, pc, d];
          for (let i = 0; i < 4; i++) {
            const p0 = verts[i];
            const p1 = verts[(i + 1) % 4];
            const p2 = verts[(i + 2) % 4];
            expect(cross2D(p1.x - p0.x, p1.y - p0.y, p2.x - p1.x, p2.y - p1.y)).not.toBe(0);
          }
          if (q.targetKind === 'trapezoid') {
            expect(ev.parallelPairs).toBe(1);
          } else if (q.targetKind === 'parallelogram') {
            expect(ev.parallelPairs).toBe(2);
          } else if (q.targetKind === 'rectangle') {
            expect(ev.parallelPairs).toBe(2);
            expect(ev.rightAngles).toBe(4);
          }
        }
      }
    }
  });

  it('故事皮膚池壓力測試：U2 全 5 關完整產出 4 主題皮膚、相鄰不重複、題幹 <= 55 字且零模板外洩／斜線／商標', () => {
    expect([...U2_STORY_SKIN_IDS]).toEqual([
      'block_craft',
      'court_tactics',
      'dino_museum',
      'detective_case',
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

    const rng = createSeededRng(20260602);
    const { adapter } = createMemoryStorage();

    const roundsCheck = [
      {
        name: 'U2-S1',
        run: () =>
          generateU2Stage1Round(rng, undefined, adapter).map((q) => {
            const wrongId = q.options.find((o) => o.id !== q.correctOptionId)!.id;
            return {
              skinId: q.skinId,
              scenario: q.scenario,
              prompt: q.prompt,
              hint: evaluateU2Stage1Answer(q, wrongId).hint ?? '',
            };
          }),
      },
      {
        name: 'U2-S2',
        run: () =>
          generateU2Stage2Round(rng, undefined, adapter).map((q) => {
            const wrongId = q.options.find((o) => o.id !== q.correctOptionId)!.id;
            return {
              skinId: q.skinId,
              scenario: q.scenario,
              prompt: q.prompt,
              hint: evaluateU2Stage2Answer(q, wrongId as U2QuadKind).hint ?? '',
            };
          }),
      },
      {
        name: 'U2-S3',
        run: () =>
          generateU2Stage3Round(rng, undefined, adapter).map((q) => ({
            skinId: q.skinId,
            scenario: q.scenario,
            prompt: q.prompt,
            hint: evaluateU2Stage3Selection(q, []).hint ?? '',
          })),
      },
      {
        name: 'U2-S4',
        run: () =>
          generateU2Stage4Round(rng, undefined, adapter).map((q) => {
            const wrongId = q.options.find((o) => o.id !== q.correctOptionId)!.id;
            return {
              skinId: q.skinId,
              scenario: q.scenario,
              prompt: q.prompt,
              hint: evaluateU2Stage4Answer(q, wrongId).hint ?? '',
            };
          }),
      },
      {
        name: 'U2-S5',
        run: () =>
          generateU2Stage5Round(rng, undefined, adapter).map((q) => ({
            skinId: q.skinId,
            scenario: q.scenario,
            prompt: q.prompt,
            hint: '',
          })),
      },
    ];

    for (const stage of roundsCheck) {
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
          if (item.hint) {
            assertTextClean(item.hint, `${stage.name} hint`);
          }
        }
      }
      expect(seenSkins.size, `${stage.name} 須 100% 覆蓋 4 組主題皮膚`).toBe(4);
      for (const expectedId of U2_STORY_SKIN_IDS) {
        expect(seenSkins.has(expectedId)).toBe(true);
      }
    }
  });
});

describe('g4s2_math_u2 React UI、無障礙與首錯不劇透驗收', () => {
  afterEach(() => {
    cleanup();
    window.localStorage.clear();
  });

  it('MathU2Hub、MathU2EmblemSvg、MathU2CoverSvg 完整渲染必備 testid 且零 <title> 零巢狀按鈕', () => {
    let selectedStage = '';
    const { container } = render(
      React.createElement(ProgressProvider, {
        semesterId: 'g4s2',
        children: React.createElement(
          React.Fragment,
          null,
          React.createElement(MathU2Hub, {
            unit: g4s2MathU2Manifest,
            onSelectStage: (id: string) => {
              selectedStage = id;
            },
          }),
          React.createElement(MathU2EmblemSvg),
          React.createElement(MathU2CoverSvg)
        ),
      })
    );

    expect(screen.getByTestId('g4s2-u2-hub-root')).toBeInTheDocument();
    for (let i = 1; i <= 5; i++) {
      expect(screen.getByTestId(`g4s2-u2-enter-stage-${i}`)).toBeInTheDocument();
      expect(screen.getByTestId(`g4s2-u2-badge-slot-stage-${i}`)).toBeInTheDocument();
    }
    fireEvent.click(screen.getByTestId('g4s2-u2-enter-stage-2'));
    expect(selectedStage).toBe('stage-2');

    expect(container.querySelectorAll('svg title, svg [title], [data-tooltip]').length).toBe(0);
    expect(
      container.querySelectorAll('button button, button [role="button"], [role="button"] button')
        .length
    ).toBe(0);
    expect(Object.keys(MATH_U2_STAGE_COMPONENTS)).toEqual([
      'stage-1',
      'stage-2',
      'stage-3',
      'stage-4',
      'stage-5',
    ]);
  });

  it('全 5 關元件渲染無錯、零 SVG <title>、零巢狀按鈕，且 S5 格點內不含小按鈕', () => {
    const stages = [MathU2Stage1, MathU2Stage2, MathU2Stage3, MathU2Stage4, MathU2Stage5];
    for (let i = 0; i < stages.length; i++) {
      const StageComp = stages[i];
      const { container, unmount } = render(
        React.createElement(ProgressProvider, {
          semesterId: 'g4s2',
          children: React.createElement(StageComp, {
            unit: g4s2MathU2Manifest,
            onBackToHub: () => {},
            rng: createSeededRng(29000 + i),
          }),
        })
      );

      fireEvent.click(container.querySelector('#btn-mission-start')!);
      expect(container.querySelectorAll('svg title, svg [title], [data-tooltip]').length).toBe(0);
      expect(
        container.querySelectorAll('button button, button [role="button"], [role="button"] button')
          .length
      ).toBe(0);

      if (i === 4) {
        const gridSvg = screen.getByTestId('u2-s5-grid-svg');
        expect(gridSvg.querySelectorAll('button').length).toBe(0);
        const gridDot = gridSvg.querySelector('[data-testid^="u2-s5-grid-"]');
        expect(gridDot).not.toBeNull();
        fireEvent.click(gridDot!);
        expect(screen.getByTestId('u2-s5-preview-quad')).toBeInTheDocument();
      }
      unmount();
    }
  });
});

