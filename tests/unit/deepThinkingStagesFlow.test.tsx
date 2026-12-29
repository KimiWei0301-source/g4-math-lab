import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ProgressProvider } from '../../src/storage/ProgressContext';
import {
  getStageProgress,
  loadProgressStore,
  resetProgressStore,
} from '../../src/storage/progressStorage';
import { formatCentis } from '../../src/utils/decimalMath';
import type { FinaleShieldCondition } from '../../src/utils/deepThinkingEngine';
import { mathDeepThinkingManifest } from '../../src/units/math-4a-deep-thinking';
import { Stage1VariableRadar } from '../../src/units/math-4a-deep-thinking/stages/Stage1VariableRadar';
import { Stage2CounterexampleCourt } from '../../src/units/math-4a-deep-thinking/stages/Stage2CounterexampleCourt';
import { Stage3WodbQuad } from '../../src/units/math-4a-deep-thinking/stages/Stage3WodbQuad';
import { Stage4ProblemDirector } from '../../src/units/math-4a-deep-thinking/stages/Stage4ProblemDirector';
import { Stage5CrossUnitFinale } from '../../src/units/math-4a-deep-thinking/stages/Stage5CrossUnitFinale';

function createSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

function typeOnPad(prefix: string, raw: string) {
  for (const ch of raw) {
    const key = ch === '.' ? 'dot' : ch;
    fireEvent.click(screen.getByTestId(`${prefix}-key-${key}`));
  }
}

function setStepperValue(prefix: string, targetWhole: number, targetNum: number) {
  const readVal = (part: 'whole' | 'num') =>
    Number(screen.getByTestId(`${prefix}-${part}-val`).textContent?.trim() ?? '0');

  while (readVal('whole') < targetWhole) {
    fireEvent.click(document.getElementById(`${prefix}-whole-inc`)!);
  }
  while (readVal('whole') > targetWhole) {
    fireEvent.click(document.getElementById(`${prefix}-whole-dec`)!);
  }
  while (readVal('num') < targetNum) {
    fireEvent.click(document.getElementById(`${prefix}-num-inc`)!);
  }
  while (readVal('num') > targetNum) {
    fireEvent.click(document.getElementById(`${prefix}-num-dec`)!);
  }
}

function shieldPointsFor(cond: FinaleShieldCondition): { x: number; y: number }[] {
  if (cond.requiredSideType === 'isosceles' && cond.requiredAngleType === 'right') {
    return [
      { x: 1, y: 1 },
      { x: 4, y: 1 },
      { x: 1, y: 4 },
    ];
  }
  if (cond.requiredSideType === 'isosceles' && cond.requiredAngleType === 'obtuse') {
    return [
      { x: 1, y: 4 },
      { x: 5, y: 4 },
      { x: 3, y: 3 },
    ];
  }
  if (cond.requiredSideType === 'isosceles' && cond.requiredAngleType === 'acute') {
    // 避開 y === 6 最底排虛線
    return [
      { x: 1, y: 5 },
      { x: 5, y: 5 },
      { x: 3, y: 0 },
    ];
  }
  // scalene right (3-4-5)
  return [
    { x: 1, y: 5 },
    { x: 5, y: 5 },
    { x: 1, y: 2 },
  ];
}

describe('數學深度思考館全 5 關整合流程測試', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
    resetProgressStore();
  });

  it('關卡 1【變因推演雷達】：預設不顯示結構提示，答錯才展開高亮，全 3 題破關解鎖徽章與重玩新題', () => {
    const onBack = vi.fn();
    render(
      <ProgressProvider>
        <Stage1VariableRadar
          unit={mathDeepThinkingManifest}
          onBackToHub={onBack}
          rng={createSeededRng(101)}
        />
      </ProgressProvider>
    );

    fireEvent.click(document.getElementById('btn-mission-start')!);
    expect(screen.queryByTestId('dt-s1-structure-hint')).not.toBeInTheDocument();

    // 第 1 題故意答錯 → 展開結構對照提示並記錄 1 次試錯
    const board = screen.getByTestId('dt-stage1-board');
    const expectedDir = board.getAttribute('data-direction')!;
    const wrongDir = expectedDir === 'bigger' ? 'smaller' : 'bigger';
    fireEvent.click(screen.getByTestId(`dt-s1-dir-${wrongDir}`));
    const wrongDelta = document.querySelector('[data-testid^="dt-s1-delta-"][data-correct="false"]')!;
    fireEvent.click(wrongDelta);
    fireEvent.click(screen.getByTestId('btn-submit-dt-stage1'));
    expect(screen.getByTestId('dt-s1-structure-hint')).toBeInTheDocument();

    // 連續答對 3 題破關
    for (let step = 0; step < 3; step++) {
      const b = screen.getByTestId('dt-stage1-board');
      const dir = b.getAttribute('data-direction')!;
      fireEvent.click(screen.getByTestId(`dt-s1-dir-${dir}`));
      const rightDelta = document.querySelector('[data-testid^="dt-s1-delta-"][data-correct="true"]')!;
      fireEvent.click(rightDelta);
      fireEvent.click(screen.getByTestId('btn-submit-dt-stage1'));
      fireEvent.click(screen.getByTestId('btn-next-dt-stage1'));
    }

    expect(screen.getByTestId('rule-banner-overlay')).toHaveTextContent('變因雷達章');
    const saved = getStageProgress(loadProgressStore(), 'math-4a-deep-thinking', 'stage-1');
    expect(saved.status).toBe('completed');
    expect(saved.badgeUnlocked).toBe(true);
    expect(saved.totalMistakes).toBe(1);

    // 再挑戰一輪新題目
    fireEvent.click(document.getElementById('btn-rule-replay-new')!);
    expect(screen.queryByTestId('rule-banner-overlay')).not.toBeInTheDocument();
    expect(screen.getByTestId('dt-stage1-board')).toBeInTheDocument();
  });

  it('關卡 2【反例獵人法庭】：涵蓋靜態命題與動手造反例（拒絕 1.2 vs 1.20 等值，接受合法反例）並解鎖反例獵人章', () => {
    const onBack = vi.fn();
    render(
      <ProgressProvider>
        <Stage2CounterexampleCourt
          unit={mathDeepThinkingManifest}
          onBackToHub={onBack}
          rng={createSeededRng(202)}
        />
      </ProgressProvider>
    );

    fireEvent.click(document.getElementById('btn-mission-start')!);

    for (let step = 0; step < 3; step++) {
      const board = screen.getByTestId('dt-stage2-board');
      const kind = board.getAttribute('data-kind')!;
      const mode = board.getAttribute('data-mode')!;
      const expected = board.getAttribute('data-expected')!;

      fireEvent.click(screen.getByTestId(`dt-s2-verdict-${expected}`));

      if (kind === 'counterexample_build') {
        if (mode === 'triangle_pegboard') {
          fireEvent.click(screen.getByTestId('dt-s2-peg-peg-1-1'));
          fireEvent.click(screen.getByTestId('dt-s2-peg-peg-4-1'));
          fireEvent.click(screen.getByTestId('dt-s2-peg-peg-1-4'));
        } else if (mode === 'decimal_digits') {
          // 先故意輸入等值 1.2 與 1.20，確認被攔截
          fireEvent.click(screen.getByTestId('dt-s2-dec-box-a'));
          typeOnPad('dt-s2-pad', '1.2');
          fireEvent.click(screen.getByTestId('dt-s2-dec-box-b'));
          typeOnPad('dt-s2-pad', '1.20');
          fireEvent.click(screen.getByTestId('btn-submit-dt-stage2'));
          expect(screen.getByTestId('engineer-feedback-bar')).toHaveTextContent('一樣大');

          // 改成反向順序合法反例 1.15 與 1.2
          fireEvent.click(screen.getByTestId('dt-s2-pad-clear'));
          typeOnPad('dt-s2-pad', '1.15');
        } else if (mode === 'ops_parens') {
          const validParen = board.getAttribute('data-valid-paren')!;
          // 送出前應以 ＝ ？ 隱藏結果
          expect(board).toHaveTextContent('＝ ？');
          fireEvent.click(screen.getByTestId(`dt-s2-paren-${validParen}`));
        }
      }

      fireEvent.click(screen.getByTestId('btn-submit-dt-stage2'));
      fireEvent.click(screen.getByTestId('btn-next-dt-stage2'));
    }

    expect(screen.getByTestId('rule-banner-overlay')).toHaveTextContent('反例獵人章');
    expect(
      getStageProgress(loadProgressStore(), 'math-4a-deep-thinking', 'stage-2').badgeUnlocked
    ).toBe(true);
  });

  it('關卡 3【WODB 四選一：誰最特別？】：雙視角無唯一解流程，完成視角 1 後要求換個角度再找另一格', () => {
    const onBack = vi.fn();
    render(
      <ProgressProvider>
        <Stage3WodbQuad
          unit={mathDeepThinkingManifest}
          onBackToHub={onBack}
          rng={createSeededRng(303)}
        />
      </ProgressProvider>
    );

    fireEvent.click(document.getElementById('btn-mission-start')!);

    for (let q = 0; q < 2; q++) {
      const cells = Array.from(document.querySelectorAll('[data-testid^="dt-s3-cell-"]'));
      expect(cells).toHaveLength(4);
      expect(screen.getByTestId('dt-stage3-board')).toHaveAttribute('data-pass', '1');

      // 視角 1：任選第 1 格，先誤選非唯一理由 → 停留視角 1
      fireEvent.click(cells[0]);
      if (q === 0) {
        const wrongReason = document.querySelector('[data-testid^="dt-s3-reason-"][data-unique="false"]')!;
        fireEvent.click(wrongReason);
        fireEvent.click(screen.getByTestId('btn-submit-dt-stage3'));
        expect(screen.getByTestId('dt-stage3-board')).toHaveAttribute('data-pass', '1');
      }

      const rightReason1 = document.querySelector('[data-testid^="dt-s3-reason-"][data-unique="true"]')!;
      fireEvent.click(rightReason1);
      fireEvent.click(screen.getByTestId('btn-submit-dt-stage3'));

      // 加冕視角 1 並提示換個角度再找一個
      expect(screen.getByTestId('dt-stage3-board')).toHaveAttribute('data-pass', '2');
      expect(screen.getByTestId('dt-s3-pass2-banner')).toHaveTextContent('換個角度再找一個');
      expect(cells[0]).toBeDisabled();

      // 視角 2：改選另一格（第 3 格）
      fireEvent.click(cells[2]);
      const rightReason2 = document.querySelector('[data-testid^="dt-s3-reason-"][data-unique="true"]')!;
      fireEvent.click(rightReason2);
      fireEvent.click(screen.getByTestId('btn-submit-dt-stage3'));

      expect(screen.getByTestId('dt-stage3-board')).toHaveAttribute('data-pass', 'done');
      fireEvent.click(screen.getByTestId('btn-next-dt-stage3'));
    }

    expect(document.querySelectorAll('svg title, svg [title], [data-tooltip]')).toHaveLength(0);
    expect(screen.getByTestId('rule-banner-overlay')).toHaveTextContent('多視角星章');
    expect(
      getStageProgress(loadProgressStore(), 'math-4a-deep-thinking', 'stage-3').badgeUnlocked
    ).toBe(true);
  });

  it('關卡 4【換你當出題總監】：零提前代算，拒絕未借位小數與分數設計，開放多解驗證通過並解鎖出題總監章', () => {
    const onBack = vi.fn();
    render(
      <ProgressProvider>
        <Stage4ProblemDirector
          unit={mathDeepThinkingManifest}
          onBackToHub={onBack}
          rng={createSeededRng(404)}
        />
      </ProgressProvider>
    );

    fireEvent.click(document.getElementById('btn-mission-start')!);

    // 題 1：ops_build（確認顯示 ＝ ？ 絕不自動代算）
    const b1 = screen.getByTestId('dt-stage4-board');
    expect(b1).toHaveAttribute('data-kind', 'ops_build');
    expect(b1).toHaveTextContent('＝ ？');
    const sample = JSON.parse(b1.getAttribute('data-sample')!) as {
      a: number;
      b: number;
      c: number;
      parens: 'none' | 'left' | 'right';
    };
    const clickTileVal = (val: number) => {
      const btn = document.querySelector(`[data-testid^="dt-s4-tile-"][data-val="${val}"]`)!;
      fireEvent.click(btn);
    };
    clickTileVal(sample.a);
    clickTileVal(sample.b);
    clickTileVal(sample.c);
    fireEvent.click(screen.getByTestId(`dt-s4-paren-${sample.parens}`));
    expect(b1).toHaveTextContent('＝ ？');
    fireEvent.click(screen.getByTestId('btn-submit-dt-stage4'));
    fireEvent.click(screen.getByTestId('btn-next-dt-stage4'));

    // 題 2：decimal_borrow（先故意送出未借位差值正確，確認被擋下）
    const b2 = screen.getByTestId('dt-stage4-board');
    expect(b2).toHaveAttribute('data-kind', 'decimal_borrow');
    const targetCentis = Number(b2.getAttribute('data-target-centis')!);
    const noBorrowA = formatCentis(targetCentis + 100, { fixedTwo: true });
    fireEvent.click(screen.getByTestId('dt-s4-dec-a'));
    typeOnPad('dt-s4-pad', noBorrowA);
    fireEvent.click(screen.getByTestId('dt-s4-dec-b'));
    typeOnPad('dt-s4-pad', '1.00');
    fireEvent.click(screen.getByTestId('btn-submit-dt-stage4'));
    expect(screen.getByTestId('engineer-feedback-bar')).toHaveTextContent('不用借位');

    // 改送出必百分位借位正解（b = 1.09, a = target + 1.09）
    fireEvent.click(document.getElementById('btn-reset-dt-stage4')!);
    fireEvent.click(screen.getByTestId('dt-s4-dec-a'));
    typeOnPad('dt-s4-pad', formatCentis(targetCentis + 109, { fixedTwo: true }));
    fireEvent.click(screen.getByTestId('dt-s4-dec-b'));
    typeOnPad('dt-s4-pad', '1.09');
    fireEvent.click(screen.getByTestId('btn-submit-dt-stage4'));
    fireEvent.click(screen.getByTestId('btn-next-dt-stage4'));

    // 題 3：fraction_borrow（先故意送出未借位帶分數減法，再送出必借位解）
    const b3 = screen.getByTestId('dt-stage4-board');
    expect(b3).toHaveAttribute('data-kind', 'fraction_borrow');
    const targetF = JSON.parse(b3.getAttribute('data-target')!) as {
      whole: number;
      numerator: number;
      denominator: number;
    };
    const d = targetF.denominator;
    if (targetF.numerator + 1 < d) {
      setStepperValue('dt-s4-fa', targetF.whole + 1, targetF.numerator + 1);
      setStepperValue('dt-s4-fb', 1, 1);
      fireEvent.click(screen.getByTestId('btn-submit-dt-stage4'));
      expect(screen.getByTestId('engineer-feedback-bar')).toHaveTextContent('不需要向整數借 1 桶');
    }
    setStepperValue('dt-s4-fa', targetF.whole + 2, targetF.numerator - 1);
    setStepperValue('dt-s4-fb', 1, d - 1);
    fireEvent.click(screen.getByTestId('btn-submit-dt-stage4'));
    fireEvent.click(screen.getByTestId('btn-next-dt-stage4'));

    expect(screen.getByTestId('rule-banner-overlay')).toHaveTextContent('出題總監章');
    expect(
      getStageProgress(loadProgressStore(), 'math-4a-deep-thinking', 'stage-4').badgeUnlocked
    ).toBe(true);
  });

  it('關卡 5【跨單元總決賽】：零單元編號標籤、零 SVG Tooltip，連過三階段解鎖【深度思考大滿貫金盃】', () => {
    const onBack = vi.fn();
    render(
      <ProgressProvider>
        <Stage5CrossUnitFinale
          unit={mathDeepThinkingManifest}
          onBackToHub={onBack}
          rng={createSeededRng(505)}
        />
      </ProgressProvider>
    );

    fireEvent.click(document.getElementById('btn-mission-start')!);

    const assertNoUnitLabels = () => {
      const rootText = document.body.textContent ?? '';
      expect(rootText).not.toMatch(/第\s*(6|7|8|9|10)\s*單元/);
      expect(document.querySelectorAll('svg title, svg [title], [data-tooltip]')).toHaveLength(0);
    };

    // Phase 0：長條圖 → 最小秒數冠軍 ＋ 秒差
    assertNoUnitLabels();
    const board0 = screen.getByTestId('dt-stage5-board');
    const champId = board0.getAttribute('data-champion')!;
    const gapCentis = Number(board0.getAttribute('data-gap-centis')!);
    fireEvent.click(screen.getByTestId(`dt-s5-p1-player-${champId}`));
    typeOnPad('dt-s5-p1-pad', formatCentis(gapCentis, { fixedTwo: true }));
    fireEvent.click(screen.getByTestId('btn-submit-dt-stage5'));
    fireEvent.click(screen.getByTestId('btn-next-dt-stage5'));

    // Phase 1：直式分數加總（進位） ＋ 兩步驟採購併式與剩餘金額
    assertNoUnitLabels();
    const board1 = screen.getByTestId('dt-stage5-board');
    expect(board1).toHaveAttribute('data-phase', '1');
    expect(screen.getAllByTestId('vertical-fraction').length).toBeGreaterThanOrEqual(2);
    expect(board1.textContent ?? '').not.toMatch(/\d+\s*\/\s*\d+/);
    const expectedFuel = JSON.parse(board1.getAttribute('data-fuel-total')!) as {
      whole: number;
      numerator: number;
      denominator: number;
    };
    const expectedRem = board1.getAttribute('data-remaining')!;
    setStepperValue('dt-s5-p2-fuel', expectedFuel.whole, expectedFuel.numerator);
    const okExpr = document.querySelector('[data-testid^="dt-s5-p2-expr-"][data-correct="true"]')!;
    fireEvent.click(okExpr);
    typeOnPad('dt-s5-p2-pad', expectedRem);
    fireEvent.click(screen.getByTestId('btn-submit-dt-stage5'));
    fireEvent.click(screen.getByTestId('btn-next-dt-stage5'));

    // Phase 2：冠軍三角徽章鍛造
    assertNoUnitLabels();
    const board2 = screen.getByTestId('dt-stage5-board');
    expect(board2).toHaveAttribute('data-phase', '2');
    const firstSkinId = board2.getAttribute('data-skin-id')!;
    expect(firstSkinId).toBeTruthy();
    const cond = JSON.parse(board2.getAttribute('data-condition')!) as FinaleShieldCondition;
    for (const pt of shieldPointsFor(cond)) {
      fireEvent.click(screen.getByTestId(`dt-s5-p3-peg-peg-${pt.x}-${pt.y}`));
    }
    fireEvent.click(screen.getByTestId('btn-submit-dt-stage5'));
    fireEvent.click(screen.getByTestId('btn-next-dt-stage5'));

    expect(screen.getByTestId('rule-banner-overlay')).toHaveTextContent('深度思考大滿貫金盃');
    const saved = getStageProgress(loadProgressStore(), 'math-4a-deep-thinking', 'stage-5');
    expect(saved.status).toBe('completed');
    expect(saved.badgeUnlocked).toBe(true);

    // 點「再挑戰一輪新題目」應切換至不同劇本 skinId
    fireEvent.click(document.getElementById('btn-rule-replay-new')!);
    const replaySkinId = screen.getByTestId('dt-stage5-board').getAttribute('data-skin-id')!;
    expect(replaySkinId).not.toBe(firstSkinId);
  });

  it('關卡 5【跨單元總決賽】：離關重進（重新掛載）相鄰兩次絕不重複同一 skinId', () => {
    const rng = createSeededRng(20260505);
    const onBack = vi.fn();
    let prevSkinId: string | null = null;
    for (let i = 0; i < 12; i++) {
      const { unmount } = render(
        <ProgressProvider>
          <Stage5CrossUnitFinale
            unit={mathDeepThinkingManifest}
            onBackToHub={onBack}
            rng={rng}
          />
        </ProgressProvider>
      );
      const skinId = screen.getByTestId('dt-stage5-board').getAttribute('data-skin-id')!;
      expect(skinId).toBeTruthy();
      if (prevSkinId !== null) {
        expect(skinId, `第 ${i + 1} 次重進 S5 不可重複 ${skinId}`).not.toBe(prevSkinId);
      }
      prevSkinId = skinId;
      unmount();
    }
  });
});
