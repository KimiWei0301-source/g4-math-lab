import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { ProgressProvider } from '../../src/storage/ProgressContext';
import { loadProgressStore, resetProgressStore } from '../../src/storage/progressStorage';
import { mandarinL09Manifest } from '../../src/units/mandarin-4a-l09';
import { createSeededMandarinL09Rng } from '../../src/units/mandarin-4a-l09/mandarinL09Engine';
import { Stage1WordDetective } from '../../src/units/mandarin-4a-l09/stages/Stage1WordDetective';
import { Stage2ToneAndIdioms } from '../../src/units/mandarin-4a-l09/stages/Stage2ToneAndIdioms';
import { Stage3ScriptDirector } from '../../src/units/mandarin-4a-l09/stages/Stage3ScriptDirector';
import { Stage4CharacterAndActs } from '../../src/units/mandarin-4a-l09/stages/Stage4CharacterAndActs';
import { Stage5PalaceLogicLab } from '../../src/units/mandarin-4a-l09/stages/Stage5PalaceLogicLab';

function assertCleanDom(container: HTMLElement) {
  expect(container.querySelectorAll('button button').length).toBe(0);
  expect(container.querySelectorAll('svg title, [title], [data-tooltip]').length).toBe(0);
  expect(container.textContent).not.toMatch(/[❌✖✗]/);
}

describe('翰林四上國語 L9《王子折箭》全 5 關互動流程與統一答錯回饋測試', () => {
  beforeEach(() => {
    resetProgressStore();
    window.sessionStorage.clear();
  });

  it('第 1 關（「囪／囟」辨字弓箭庫）：空送有提示、第一次答錯保留作答不洩答、通關解鎖徽章並可再戰新題', () => {
    const rng = createSeededMandarinL09Rng(90101);
    const { container } = render(
      <ProgressProvider>
        <Stage1WordDetective unit={mandarinL09Manifest} onBackToHub={() => {}} rng={rng} />
      </ProgressProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));
    const firstSig = screen.getByTestId('md-l09-s1-root').getAttribute('data-round-signature');

    fireEvent.click(screen.getByTestId('md-l09-s1-submit'));
    expect(screen.getByTestId('engineer-feedback-bar')).toHaveTextContent('先點選');

    const optButtons = [0, 1, 2].map((i) => screen.getByTestId(`md-l09-s1-opt-${i}`));
    const wrongBtn = optButtons.find((b) => b.getAttribute('data-correct') === 'false')!;
    const rightBtn = optButtons.find((b) => b.getAttribute('data-correct') === 'true')!;
    fireEvent.click(wrongBtn);
    fireEvent.click(screen.getByTestId('md-l09-s1-submit'));

    expect(wrongBtn).toHaveAttribute('data-selected', 'true');
    expect(screen.queryByTestId('md-l09-s1-next')).not.toBeInTheDocument();
    expect(loadProgressStore().units['mandarin-4a-l09'].stages['stage-1'].totalMistakes).toBe(1);

    fireEvent.click(rightBtn);
    fireEvent.click(screen.getByTestId('md-l09-s1-submit'));
    fireEvent.click(screen.getByTestId('md-l09-s1-next'));

    for (let step = 1; step < 4; step++) {
      const btns = [0, 1, 2].map((i) => screen.getByTestId(`md-l09-s1-opt-${i}`));
      const correct = btns.find((b) => b.getAttribute('data-correct') === 'true')!;
      fireEvent.click(correct);
      fireEvent.click(screen.getByTestId('md-l09-s1-submit'));
      fireEvent.click(screen.getByTestId('md-l09-s1-next'));
    }

    expect(screen.getByTestId('rule-banner-overlay')).toBeInTheDocument();
    expect(loadProgressStore().units['mandarin-4a-l09'].stages['stage-1'].badgeUnlocked).toBe(true);
    assertCleanDom(container);

    fireEvent.click(screen.getByRole('button', { name: '再挑戰一輪新題目' }));
    const nextSig = screen.getByTestId('md-l09-s1-root').getAttribute('data-round-signature');
    expect(nextSig).not.toBe(firstSig);
  });

  it('第 2 關（語氣溫度計＆成語靶場）：涵蓋語氣溫度計量表與成語選詞／抓誤用，答錯保留選擇並全 4 題通關', () => {
    const rng = createSeededMandarinL09Rng(90202);
    const { container } = render(
      <ProgressProvider>
        <Stage2ToneAndIdioms unit={mandarinL09Manifest} onBackToHub={() => {}} rng={rng} />
      </ProgressProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));

    const seenKinds = new Set<string>();
    for (let step = 0; step < 4; step++) {
      const kind = screen.getByTestId('md-l09-s2-root').getAttribute('data-kind')!;
      seenKinds.add(kind);
      if (kind === 'tone_meter') {
        expect(screen.getByTestId('md-l09-s2-tone-meter')).toBeInTheDocument();
      }
      const opts = Array.from(
        container.querySelectorAll<HTMLButtonElement>('button[data-testid^="md-l09-s2-opt-"]')
      );

      if (step === 0) {
        const wrong = opts.find((b) => b.getAttribute('data-correct') === 'false')!;
        fireEvent.click(wrong);
        fireEvent.click(screen.getByTestId('md-l09-s2-submit'));
        expect(wrong).toHaveAttribute('data-selected', 'true');
        expect(screen.queryByTestId('md-l09-s2-next')).not.toBeInTheDocument();
      }

      const right = opts.find((b) => b.getAttribute('data-correct') === 'true')!;
      fireEvent.click(right);
      fireEvent.click(screen.getByTestId('md-l09-s2-submit'));
      fireEvent.click(screen.getByTestId('md-l09-s2-next'));
    }

    expect(seenKinds).toEqual(new Set(['tone_meter', 'idiom_context', 'spot_misuse']));
    expect(screen.getByTestId('rule-banner-overlay')).toBeInTheDocument();
    expect(loadProgressStore().units['mandarin-4a-l09'].stages['stage-2'].badgeUnlocked).toBe(true);
    assertCleanDom(container);
  });

  it('第 3 關（讀懂劇本小導演）：點選王宮劇本元件、破解括號表演規則並完成 2 題台詞動作提示配對通關', () => {
    const rng = createSeededMandarinL09Rng(90303);
    const { container } = render(
      <ProgressProvider>
        <Stage3ScriptDirector unit={mandarinL09Manifest} onBackToHub={() => {}} rng={rng} />
      </ProgressProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));
    expect(screen.getByTestId('md-l09-s3-script-page')).toBeInTheDocument();

    // Step 0：先點錯劇本區塊驗證保留作答不洩答
    const blocks = Array.from(
      container.querySelectorAll<HTMLButtonElement>('button[data-testid^="md-l09-s3-block-"]')
    );
    const wrongBlock = blocks.find((b) => b.getAttribute('data-target') === 'false')!;
    const rightBlock = blocks.find((b) => b.getAttribute('data-target') === 'true')!;
    fireEvent.click(wrongBlock);
    fireEvent.click(screen.getByTestId('md-l09-s3-submit'));
    expect(wrongBlock).toHaveAttribute('data-selected', 'true');
    expect(screen.queryByTestId('md-l09-s3-next')).not.toBeInTheDocument();

    fireEvent.click(rightBlock);
    fireEvent.click(screen.getByTestId('md-l09-s3-submit'));
    fireEvent.click(screen.getByTestId('md-l09-s3-next'));

    // Step 1：括號演出規則
    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));
    const rules = [0, 1, 2].map((i) => screen.getByTestId(`md-l09-s3-rule-${i}`));
    fireEvent.click(rules.find((b) => b.getAttribute('data-correct') === 'true')!);
    fireEvent.click(screen.getByTestId('md-l09-s3-submit'));
    fireEvent.click(screen.getByTestId('md-l09-s3-next'));

    // Step 2 & 3：為台詞配括號表情／動作提示
    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));
    for (let s = 0; s < 2; s++) {
      const dirs = [0, 1, 2].map((i) => screen.getByTestId(`md-l09-s3-dir-${i}`));
      const rightDir = dirs.find((b) => b.getAttribute('data-correct') === 'true')!;
      fireEvent.click(rightDir);
      expect(screen.getByTestId('md-l09-s3-live-bracket').textContent).not.toContain('？');
      fireEvent.click(screen.getByTestId('md-l09-s3-submit'));
      fireEvent.click(screen.getByTestId('md-l09-s3-next'));
    }

    expect(screen.getByTestId('rule-banner-overlay')).toBeInTheDocument();
    expect(loadProgressStore().units['mandarin-4a-l09'].stages['stage-3'].badgeUnlocked).toBe(true);
    assertCleanDom(container);
  });

  it('第 4 關（四王子檔案＆三幕劇場）：王子長處盲點建檔、三幕折箭示範 SVG 互動與結構推理通關', () => {
    const rng = createSeededMandarinL09Rng(90404);
    const { container } = render(
      <ProgressProvider>
        <Stage4CharacterAndActs unit={mandarinL09Manifest} onBackToHub={() => {}} rng={rng} />
      </ProgressProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));

    // Step 0 & 1：兩位王子長處與盲點建檔
    for (let s = 0; s < 2; s++) {
      const opts = [0, 1, 2].map((i) => screen.getByTestId(`md-l09-s4-pr-${i}`));
      if (s === 0) {
        const wrong = opts.find((b) => b.getAttribute('data-correct') === 'false')!;
        fireEvent.click(wrong);
        fireEvent.click(screen.getByTestId('md-l09-s4-submit'));
        expect(wrong).toHaveAttribute('data-selected', 'true');
        expect(screen.queryByTestId('md-l09-s4-next')).not.toBeInTheDocument();
      }
      fireEvent.click(opts.find((b) => b.getAttribute('data-correct') === 'true')!);
      fireEvent.click(screen.getByTestId('md-l09-s4-submit'));
      fireEvent.click(screen.getByTestId('md-l09-s4-next'));
    }

    // Step 2：三幕互動折箭示範 SVG
    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));
    expect(screen.getByTestId('md-l09-s4-arrows-svg')).toBeInTheDocument();
    const expectedAct = screen.getByTestId('md-l09-s4-act-panel').getAttribute('data-expected-act')!;
    fireEvent.click(screen.getByTestId(`md-l09-s4-act-${expectedAct}`));
    fireEvent.click(screen.getByTestId('md-l09-s4-submit'));
    fireEvent.click(screen.getByTestId('md-l09-s4-next'));

    // Step 3：結構用意推理
    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));
    const purpOpts = [0, 1, 2].map((i) => screen.getByTestId(`md-l09-s4-purp-${i}`));
    fireEvent.click(purpOpts.find((b) => b.getAttribute('data-correct') === 'true')!);
    fireEvent.click(screen.getByTestId('md-l09-s4-submit'));
    fireEvent.click(screen.getByTestId('md-l09-s4-next'));

    expect(screen.getByTestId('rule-banner-overlay')).toBeInTheDocument();
    expect(loadProgressStore().units['mandarin-4a-l09'].stages['stage-4'].badgeUnlocked).toBe(true);
    assertCleanDom(container);
  });

  it('第 5 關（王宮議事廳邏輯挑戰室）：完整驗證因果骨牌與矛盾法庭雙路徑＋抓錯／推理＋各有所長思辨通關', () => {
    const rng = createSeededMandarinL09Rng(90505);
    const { container } = render(
      <ProgressProvider>
        <Stage5PalaceLogicLab unit={mandarinL09Manifest} onBackToHub={() => {}} rng={rng} />
      </ProgressProvider>
    );

    const seenNewKinds = new Set<string>();

    for (let roundIdx = 0; roundIdx < 2; roundIdx++) {
      if (roundIdx === 0) {
        fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));
      }
      const root = screen.getByTestId('md-l09-s5-root');
      const newKind = root.getAttribute('data-new-kind')!;
      seenNewKinds.add(newKind);

      if (newKind === 'causal_domino') {
        const board = screen.getByTestId('cd-board');
        const correctOrder: string[] = JSON.parse(board.getAttribute('data-correct-order')!);
        for (const stepId of correctOrder) {
          const card = container.querySelector<HTMLButtonElement>(
            `button[data-step-id="${stepId}"][data-testid^="cd-card-"]`
          )!;
          fireEvent.click(card);
        }
      } else {
        const board = screen.getByTestId('cc-board');
        const conflictPair: [string, string] = JSON.parse(board.getAttribute('data-conflict-pair')!);
        for (const cid of conflictPair) {
          const clue = container.querySelector<HTMLButtonElement>(`button[data-clue-id="${cid}"]`)!;
          fireEvent.click(clue);
        }
        const rightReason = container.querySelector<HTMLButtonElement>(
          'button[data-testid^="cc-reason-"][data-correct="true"]'
        )!;
        fireEvent.click(rightReason);
      }

      fireEvent.click(screen.getByTestId('md-l09-s5-submit'));
      fireEvent.click(screen.getByTestId('md-l09-s5-next'));

      // Step 1：劇評抓錯偵探 或 王子線索推理
      fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));
      if (screen.queryByTestId('md-l09-s5-myth')) {
        fireEvent.click(screen.getByTestId('md-l09-s5-verdict-wrong'));
        const rightReason = container.querySelector<HTMLButtonElement>(
          'button[data-testid^="md-l09-s5-reason-"][data-correct="true"]'
        )!;
        fireEvent.click(rightReason);
      } else {
        const correctCardId = screen
          .getByTestId('md-l09-s5-deduction')
          .getAttribute('data-correct-card')!;
        fireEvent.click(screen.getByTestId(`md-l09-s5-pick-${correctCardId}`));
      }
      fireEvent.click(screen.getByTestId('md-l09-s5-submit'));
      fireEvent.click(screen.getByTestId('md-l09-s5-next'));

      // Step 2：各有所長團隊思辨
      fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));
      const teamBtns = [0, 1, 2].map((i) => screen.getByTestId(`md-l09-s5-team-${i}`));
      fireEvent.click(teamBtns.find((b) => b.getAttribute('data-correct') === 'true')!);
      fireEvent.click(screen.getByTestId('md-l09-s5-submit'));
      fireEvent.click(screen.getByTestId('md-l09-s5-next'));

      expect(screen.getByTestId('rule-banner-overlay')).toBeInTheDocument();
      assertCleanDom(container);

      if (roundIdx === 0) {
        fireEvent.click(screen.getByRole('button', { name: '再挑戰一輪新題目' }));
      }
    }

    expect(seenNewKinds).toEqual(new Set(['causal_domino', 'contradiction_court']));
    expect(loadProgressStore().units['mandarin-4a-l09'].stages['stage-5'].badgeUnlocked).toBe(true);
  });
});
