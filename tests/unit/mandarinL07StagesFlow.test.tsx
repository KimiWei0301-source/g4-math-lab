import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { ProgressProvider } from '../../src/storage/ProgressContext';
import { loadProgressStore, resetProgressStore } from '../../src/storage/progressStorage';
import { mandarinL07Manifest } from '../../src/units/mandarin-4a-l07';
import { createSeededMandarinRng } from '../../src/units/mandarin-4a-l07/mandarinL07Engine';
import { Stage1WordDetective } from '../../src/units/mandarin-4a-l07/stages/Stage1WordDetective';
import { Stage2IdiomSeasoning } from '../../src/units/mandarin-4a-l07/stages/Stage2IdiomSeasoning';
import { Stage3EmotionCurve } from '../../src/units/mandarin-4a-l07/stages/Stage3EmotionCurve';
import { Stage4NoticeEditor } from '../../src/units/mandarin-4a-l07/stages/Stage4NoticeEditor';
import { Stage5StoryLogicLab } from '../../src/units/mandarin-4a-l07/stages/Stage5StoryLogicLab';

function assertCleanDom(container: HTMLElement) {
  expect(container.querySelectorAll('button button').length).toBe(0);
  expect(container.querySelectorAll('svg title, [title], [data-tooltip]').length).toBe(0);
  expect(container.textContent).not.toMatch(/[❌✖✗]/);
}

describe('翰林四上國語 L7《松鼠先生的麵包》全 5 關互動流程與統一答錯回饋測試', () => {
  beforeEach(() => {
    resetProgressStore();
    window.sessionStorage.clear();
  });

  it('第 1 關（部件＆多音字烘焙坊）：空送有提示、第一次答錯保留作答且不洩答、通關解鎖徽章並可再戰新題', () => {
    const rng = createSeededMandarinRng(70101);
    const { container } = render(
      <ProgressProvider>
        <Stage1WordDetective unit={mandarinL07Manifest} onBackToHub={() => {}} rng={rng} />
      </ProgressProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));
    const firstSig = screen.getByTestId('md-l07-s1-root').getAttribute('data-round-signature');

    // 空送按鈕必有回饋
    fireEvent.click(screen.getByTestId('md-s1-submit'));
    expect(screen.getByTestId('engineer-feedback-bar')).toHaveTextContent('先點選');

    // 第 1 題故意選錯：保留作答、給針對性提示、記錄 1 次試錯
    const optButtons = [0, 1, 2].map((i) => screen.getByTestId(`md-s1-opt-${i}`));
    const wrongBtn = optButtons.find((b) => b.getAttribute('data-correct') === 'false')!;
    const rightBtn = optButtons.find((b) => b.getAttribute('data-correct') === 'true')!;
    fireEvent.click(wrongBtn);
    fireEvent.click(screen.getByTestId('md-s1-submit'));

    expect(wrongBtn).toHaveAttribute('data-selected', 'true');
    expect(screen.queryByTestId('md-s1-next')).not.toBeInTheDocument();
    expect(screen.getByTestId('engineer-feedback-bar').textContent?.length).toBeGreaterThan(10);
    expect(loadProgressStore().units['mandarin-4a-l07'].stages['stage-1'].totalMistakes).toBe(1);

    // 修正為正確答案並完成全 4 題
    fireEvent.click(rightBtn);
    fireEvent.click(screen.getByTestId('md-s1-submit'));
    expect(screen.getByTestId('md-s1-next')).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('md-s1-next'));

    for (let step = 1; step < 4; step++) {
      const btns = [0, 1, 2].map((i) => screen.getByTestId(`md-s1-opt-${i}`));
      const correct = btns.find((b) => b.getAttribute('data-correct') === 'true')!;
      fireEvent.click(correct);
      fireEvent.click(screen.getByTestId('md-s1-submit'));
      fireEvent.click(screen.getByTestId('md-s1-next'));
    }

    expect(screen.getByTestId('rule-banner-overlay')).toBeInTheDocument();
    expect(loadProgressStore().units['mandarin-4a-l07'].stages['stage-1'].badgeUnlocked).toBe(true);
    assertCleanDom(container);

    // 再挑戰一輪新題目應換出新題組
    fireEvent.click(screen.getByRole('button', { name: '再挑戰一輪新題目' }));
    const nextSig = screen.getByTestId('md-l07-s1-root').getAttribute('data-round-signature');
    expect(nextSig).not.toBe(firstSig);
  });

  it('第 2 關（「如」字成語調味台）：涵蓋情境選詞與抓誤用句，答錯保留選擇並給提示，全 4 題通關', () => {
    const rng = createSeededMandarinRng(70202);
    const { container } = render(
      <ProgressProvider>
        <Stage2IdiomSeasoning unit={mandarinL07Manifest} onBackToHub={() => {}} rng={rng} />
      </ProgressProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));

    const seenKinds = new Set<string>();
    for (let step = 0; step < 4; step++) {
      const kind = screen.getByTestId('md-l07-s2-root').getAttribute('data-question-kind')!;
      seenKinds.add(kind);
      const count = kind === 'fill_context' ? 4 : 3;
      const opts = Array.from({ length: count }, (_, i) => screen.getByTestId(`md-s2-opt-${i}`));

      if (step === 0) {
        const wrong = opts.find((b) => b.getAttribute('data-correct') === 'false')!;
        fireEvent.click(wrong);
        fireEvent.click(screen.getByTestId('md-s2-submit'));
        expect(wrong).toHaveAttribute('data-selected', 'true');
        expect(screen.queryByTestId('md-s2-next')).not.toBeInTheDocument();
      }

      const right = opts.find((b) => b.getAttribute('data-correct') === 'true')!;
      fireEvent.click(right);
      fireEvent.click(screen.getByTestId('md-s2-submit'));
      fireEvent.click(screen.getByTestId('md-s2-next'));
    }

    expect(seenKinds).toEqual(new Set(['fill_context', 'spot_misuse']));
    expect(screen.getByTestId('rule-banner-overlay')).toBeInTheDocument();
    expect(loadProgressStore().units['mandarin-4a-l07'].stages['stage-2'].badgeUnlocked).toBe(true);
    assertCleanDom(container);
  });

  it('第 3 關（松鼠先生情緒曲線圖）：即時描點繪出 SVG 折線、答錯標記琥珀框不洩答，完成映襯與刪節號通關', () => {
    const rng = createSeededMandarinRng(70303);
    const { container } = render(
      <ProgressProvider>
        <Stage3EmotionCurve unit={mandarinL07Manifest} onBackToHub={() => {}} rng={rng} />
      </ProgressProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));
    const expected: number[] = JSON.parse(
      screen.getByTestId('md-s3-curve-panel').getAttribute('data-expected-levels')!
    );

    // 故意把第 2 站（index 1）點錯，其他站點對
    expected.forEach((lvl, idx) => {
      const targetLvl = idx === 1 ? (lvl === 1 ? 3 : 1) : lvl;
      fireEvent.click(screen.getByTestId(`md-s3-n${idx}-l${targetLvl}`));
    });
    // 確認 4 條 SVG 折線已即時連起
    expect(screen.getByTestId('md-s3-line-seg-0')).toBeInTheDocument();
    expect(screen.getByTestId('md-s3-line-seg-3')).toBeInTheDocument();

    fireEvent.click(screen.getByTestId('md-s3-submit'));
    expect(screen.getByTestId('md-s3-node-col-1')).toHaveAttribute('data-flagged', 'true');
    expect(screen.queryByTestId('md-s3-next')).not.toBeInTheDocument();

    // 修正第 2 站並過關
    fireEvent.click(screen.getByTestId(`md-s3-n1-l${expected[1]}`));
    fireEvent.click(screen.getByTestId('md-s3-submit'));
    fireEvent.click(screen.getByTestId('md-s3-next'));

    // Step 1：映襯對比修辭
    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));
    const chips = [0, 1, 2, 3].map((i) => screen.getByTestId(`md-s3-chip-${i}`));
    const pairChips = chips.filter((c) => c.getAttribute('data-contrast') === 'true');
    fireEvent.click(pairChips[0]);
    fireEvent.click(pairChips[1]);
    fireEvent.click(screen.getByTestId('md-s3-submit'));
    fireEvent.click(screen.getByTestId('md-s3-next'));

    // Step 2：刪節號語氣
    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));
    const ellipOpts = [0, 1, 2].map((i) => screen.getByTestId(`md-s3-ellip-${i}`));
    const rightEllip = ellipOpts.find((b) => b.getAttribute('data-correct') === 'true')!;
    fireEvent.click(rightEllip);
    fireEvent.click(screen.getByTestId('md-s3-submit'));
    fireEvent.click(screen.getByTestId('md-s3-next'));

    expect(screen.getByTestId('rule-banner-overlay')).toBeInTheDocument();
    expect(loadProgressStore().units['mandarin-4a-l07'].stages['stage-3'].badgeUnlocked).toBe(true);
    assertCleanDom(container);
  });

  it('第 4 關（麵包店「啟事」小主編）：布告欄補齊缺漏即時預覽＋破解啟事 vs. 啟示通關', () => {
    const rng = createSeededMandarinRng(70404);
    const { container } = render(
      <ProgressProvider>
        <Stage4NoticeEditor unit={mandarinL07Manifest} onBackToHub={() => {}} rng={rng} />
      </ProgressProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));

    for (let step = 0; step < 3; step++) {
      const opts = [0, 1, 2].map((i) => screen.getByTestId(`md-s4-opt-${i}`));
      if (step === 2) {
        expect(screen.getByTestId('md-l07-s4-root')).toHaveAttribute(
          'data-question-kind',
          'qishi_distinction'
        );
        // 故意先選錯，驗證保留作答且布告欄同步預覽
        const wrong = opts.find((b) => b.getAttribute('data-correct') === 'false')!;
        fireEvent.click(wrong);
        fireEvent.click(screen.getByTestId('md-s4-submit'));
        expect(wrong).toHaveAttribute('data-selected', 'true');
        expect(screen.queryByTestId('md-s4-next')).not.toBeInTheDocument();
      }
      const right = opts.find((b) => b.getAttribute('data-correct') === 'true')!;
      fireEvent.click(right);
      fireEvent.click(screen.getByTestId('md-s4-submit'));
      fireEvent.click(screen.getByTestId('md-s4-next'));
    }

    expect(screen.getByTestId('rule-banner-overlay')).toBeInTheDocument();
    expect(loadProgressStore().units['mandarin-4a-l07'].stages['stage-4'].badgeUnlocked).toBe(true);
    assertCleanDom(container);
  });

  it('第 5 關（烘焙室邏輯挑戰室）：完整驗證因果骨牌與矛盾法庭雙路徑＋抓錯／推理＋核心推論通關', () => {
    // 連續兩輪驗證兩種新思維元件皆能完整過關
    const rng = createSeededMandarinRng(70505);
    const { container } = render(
      <ProgressProvider>
        <Stage5StoryLogicLab unit={mandarinL07Manifest} onBackToHub={() => {}} rng={rng} />
      </ProgressProvider>
    );

    const seenNewKinds = new Set<string>();

    for (let roundIdx = 0; roundIdx < 2; roundIdx++) {
      if (roundIdx === 0) {
        fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));
      }
      const root = screen.getByTestId('md-l07-s5-root');
      const newKind = root.getAttribute('data-new-kind')!;
      seenNewKinds.add(newKind);

      // Step 0：因果骨牌 或 矛盾法庭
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

      fireEvent.click(screen.getByTestId('md-s5-submit'));
      fireEvent.click(screen.getByTestId('md-s5-next'));

      // Step 1：抓錯偵探 或 線索推理
      fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));
      if (screen.queryByTestId('md-s5-myth')) {
        fireEvent.click(screen.getByTestId('md-s5-verdict-wrong'));
        const rightReason = container.querySelector<HTMLButtonElement>(
          'button[data-testid^="md-s5-reason-"][data-correct="true"]'
        )!;
        fireEvent.click(rightReason);
      } else {
        const correctCardId = screen
          .getByTestId('md-s5-deduction')
          .getAttribute('data-correct-card')!;
        fireEvent.click(screen.getByTestId(`md-s5-pick-${correctCardId}`));
      }
      fireEvent.click(screen.getByTestId('md-s5-submit'));
      fireEvent.click(screen.getByTestId('md-s5-next'));

      // Step 2：課文核心推論
      fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));
      const rightInf = container.querySelector<HTMLButtonElement>(
        'button[data-testid^="md-s5-inf-"][data-correct="true"]'
      )!;
      fireEvent.click(rightInf);
      fireEvent.click(screen.getByTestId('md-s5-submit'));
      fireEvent.click(screen.getByTestId('md-s5-next'));

      expect(screen.getByTestId('rule-banner-overlay')).toBeInTheDocument();
      assertCleanDom(container);

      if (roundIdx === 0) {
        fireEvent.click(screen.getByRole('button', { name: '再挑戰一輪新題目' }));
      }
    }

    expect(seenNewKinds).toEqual(new Set(['causal_domino', 'contradiction_court']));
    expect(loadProgressStore().units['mandarin-4a-l07'].stages['stage-5'].badgeUnlocked).toBe(true);
  });
});
