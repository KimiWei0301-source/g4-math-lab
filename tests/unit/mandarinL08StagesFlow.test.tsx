import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { ProgressProvider } from '../../src/storage/ProgressContext';
import { loadProgressStore, resetProgressStore } from '../../src/storage/progressStorage';
import { mandarinL08Manifest } from '../../src/units/mandarin-4a-l08';
import { createSeededMandarinL08Rng } from '../../src/units/mandarin-4a-l08/mandarinL08Engine';
import { Stage1WordDetective } from '../../src/units/mandarin-4a-l08/stages/Stage1WordDetective';
import { Stage2SynonymSwap } from '../../src/units/mandarin-4a-l08/stages/Stage2SynonymSwap';
import { Stage3ActionExpansion } from '../../src/units/mandarin-4a-l08/stages/Stage3ActionExpansion';
import { Stage4FlashbackTimeline } from '../../src/units/mandarin-4a-l08/stages/Stage4FlashbackTimeline';
import { Stage5HeroLogicLab } from '../../src/units/mandarin-4a-l08/stages/Stage5HeroLogicLab';

function assertCleanDom(container: HTMLElement) {
  expect(container.querySelectorAll('button button').length).toBe(0);
  expect(container.querySelectorAll('svg title, [title], [data-tooltip]').length).toBe(0);
  expect(container.textContent).not.toMatch(/[❌✖✗]/);
}

describe('翰林四上國語 L8《平凡的大俠》全 5 關互動流程與統一答錯回饋測試', () => {
  beforeEach(() => {
    resetProgressStore();
    window.sessionStorage.clear();
  });

  it('第 1 關（「屯」字偵探＆多音字館）：空送有提示、第一次答錯保留作答不洩答、通關解鎖徽章並可再戰新題', () => {
    const rng = createSeededMandarinL08Rng(80101);
    const { container } = render(
      <ProgressProvider>
        <Stage1WordDetective unit={mandarinL08Manifest} onBackToHub={() => {}} rng={rng} />
      </ProgressProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));
    const firstSig = screen.getByTestId('md-l08-s1-root').getAttribute('data-round-signature');

    // 空送必有回饋
    fireEvent.click(screen.getByTestId('md-l08-s1-submit'));
    expect(screen.getByTestId('engineer-feedback-bar')).toHaveTextContent('先點選');

    // 第 1 題故意選錯：保留作答、給線索、記錄 1 次試錯
    const optButtons = [0, 1, 2].map((i) => screen.getByTestId(`md-l08-s1-opt-${i}`));
    const wrongBtn = optButtons.find((b) => b.getAttribute('data-correct') === 'false')!;
    const rightBtn = optButtons.find((b) => b.getAttribute('data-correct') === 'true')!;
    fireEvent.click(wrongBtn);
    fireEvent.click(screen.getByTestId('md-l08-s1-submit'));

    expect(wrongBtn).toHaveAttribute('data-selected', 'true');
    expect(screen.queryByTestId('md-l08-s1-next')).not.toBeInTheDocument();
    expect(screen.getByTestId('engineer-feedback-bar').textContent?.length).toBeGreaterThan(10);
    expect(loadProgressStore().units['mandarin-4a-l08'].stages['stage-1'].totalMistakes).toBe(1);

    // 修正為正確答案並完成全 4 題
    fireEvent.click(rightBtn);
    fireEvent.click(screen.getByTestId('md-l08-s1-submit'));
    expect(screen.getByTestId('md-l08-s1-next')).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('md-l08-s1-next'));

    for (let step = 1; step < 4; step++) {
      const btns = [0, 1, 2].map((i) => screen.getByTestId(`md-l08-s1-opt-${i}`));
      const correct = btns.find((b) => b.getAttribute('data-correct') === 'true')!;
      fireEvent.click(correct);
      fireEvent.click(screen.getByTestId('md-l08-s1-submit'));
      fireEvent.click(screen.getByTestId('md-l08-s1-next'));
    }

    expect(screen.getByTestId('rule-banner-overlay')).toBeInTheDocument();
    expect(loadProgressStore().units['mandarin-4a-l08'].stages['stage-1'].badgeUnlocked).toBe(true);
    assertCleanDom(container);

    // 再戰新題應產出不同簽章
    fireEvent.click(screen.getByRole('button', { name: '再挑戰一輪新題目' }));
    const nextSig = screen.getByTestId('md-l08-s1-root').getAttribute('data-round-signature');
    expect(nextSig).not.toBe(firstSig);
  });

  it('第 2 關（相似詞＆語境替換站）：涵蓋相似詞與擬聲詞、答錯保留選擇並給提示，全 4 題通關', () => {
    const rng = createSeededMandarinL08Rng(80202);
    const { container } = render(
      <ProgressProvider>
        <Stage2SynonymSwap unit={mandarinL08Manifest} onBackToHub={() => {}} rng={rng} />
      </ProgressProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));

    const seenKinds = new Set<string>();
    for (let step = 0; step < 4; step++) {
      const kind = screen.getByTestId('md-l08-s2-root').getAttribute('data-kind')!;
      seenKinds.add(kind);
      const opts = Array.from(
        container.querySelectorAll<HTMLButtonElement>('button[data-testid^="md-l08-s2-opt-"]')
      );
      expect(opts.length).toBeGreaterThanOrEqual(3);

      if (step === 0) {
        const wrong = opts.find((b) => b.getAttribute('data-correct') === 'false')!;
        fireEvent.click(wrong);
        fireEvent.click(screen.getByTestId('md-l08-s2-submit'));
        expect(wrong).toHaveAttribute('data-selected', 'true');
        expect(screen.queryByTestId('md-l08-s2-next')).not.toBeInTheDocument();
      }

      const right = opts.find((b) => b.getAttribute('data-correct') === 'true')!;
      fireEvent.click(right);
      fireEvent.click(screen.getByTestId('md-l08-s2-submit'));
      fireEvent.click(screen.getByTestId('md-l08-s2-next'));
    }

    expect(seenKinds.has('synonym_swap')).toBe(true);
    expect(seenKinds.has('onomatopoeia')).toBe(true);
    expect(screen.getByTestId('rule-banner-overlay')).toBeInTheDocument();
    expect(loadProgressStore().units['mandarin-4a-l08'].stages['stage-2'].badgeUnlocked).toBe(true);
    assertCleanDom(container);
  });

  it('第 3 關（慢動作「擴寫」導演室）：即時拼裝擴寫段落、抓出離題卡保留選取、完成 4 格動作分鏡排序通關', () => {
    const rng = createSeededMandarinL08Rng(80303);
    const { container } = render(
      <ProgressProvider>
        <Stage3ActionExpansion unit={mandarinL08Manifest} onBackToHub={() => {}} rng={rng} />
      </ProgressProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));

    // Step 0：先故意選 2 張有效卡 ＋ 1 張離題雜訊卡，確認保留作答且提示離題
    for (let step = 0; step < 2; step++) {
      const shots = [0, 1, 2, 3].map((i) => screen.getByTestId(`md-l08-s3-shot-${i}`));
      const validShots = shots.filter((b) => b.getAttribute('data-valid') === 'true');
      const noiseShot = shots.find((b) => b.getAttribute('data-valid') === 'false')!;
      expect(validShots).toHaveLength(3);

      if (step === 0) {
        fireEvent.click(validShots[0]);
        fireEvent.click(validShots[1]);
        fireEvent.click(noiseShot);
        fireEvent.click(screen.getByTestId('md-l08-s3-submit'));
        expect(noiseShot).toHaveAttribute('data-selected', 'true');
        expect(screen.queryByTestId('md-l08-s3-next')).not.toBeInTheDocument();
        expect(loadProgressStore().units['mandarin-4a-l08'].stages['stage-3'].totalMistakes).toBe(1);

        // 取消雜訊卡並補選第 3 張有效動作鏡頭
        fireEvent.click(noiseShot);
        fireEvent.click(validShots[2]);
      } else {
        validShots.forEach((b) => fireEvent.click(b));
      }

      fireEvent.click(screen.getByTestId('md-l08-s3-submit'));
      expect(screen.getByTestId('md-l08-s3-preview').textContent?.length).toBeGreaterThan(20);
      fireEvent.click(screen.getByTestId('md-l08-s3-next'));
    }

    // Step 2：連續動作排順序
    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));
    expect(screen.getByTestId('md-l08-s3-root')).toHaveAttribute(
      'data-step-kind',
      'sequence_actions'
    );

    // 找出 seq-1..4 或 lv-1..4 正確 ID 順序
    const seqCards = [0, 1, 2, 3].map((i) => screen.getByTestId(`md-l08-s3-seq-card-${i}`));
    const sortedBySuffix = [...seqCards].sort((a, b) =>
      (a.getAttribute('data-step-id') ?? '').localeCompare(b.getAttribute('data-step-id') ?? '')
    );

    // 刻意先放反前兩格，驗證答錯提示並可退回修正
    fireEvent.click(sortedBySuffix[1]);
    fireEvent.click(sortedBySuffix[0]);
    fireEvent.click(sortedBySuffix[2]);
    fireEvent.click(sortedBySuffix[3]);
    fireEvent.click(screen.getByTestId('md-l08-s3-submit'));
    expect(screen.queryByTestId('md-l08-s3-next')).not.toBeInTheDocument();
    expect(screen.getByTestId('engineer-feedback-bar')).toHaveTextContent('鏡頭 1');

    // 重排並依正確順序填入
    fireEvent.click(screen.getByTestId('md-l08-s3-reset'));
    sortedBySuffix.forEach((btn) => fireEvent.click(btn));
    fireEvent.click(screen.getByTestId('md-l08-s3-submit'));
    fireEvent.click(screen.getByTestId('md-l08-s3-next'));

    expect(screen.getByTestId('rule-banner-overlay')).toBeInTheDocument();
    expect(loadProgressStore().units['mandarin-4a-l08'].stages['stage-3'].badgeUnlocked).toBe(true);
    assertCleanDom(container);
  });

  it('第 4 關（倒敘法 vs. 順敘法時光機）：雙軌 SVG 時光軸互動、作文開頭快篩與倒敘好處推理通關', () => {
    const rng = createSeededMandarinL08Rng(80404);
    const { container } = render(
      <ProgressProvider>
        <Stage4FlashbackTimeline unit={mandarinL08Manifest} onBackToHub={() => {}} rng={rng} />
      </ProgressProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));
    expect(screen.getByTestId('md-l08-s4-timeline-svg')).toBeInTheDocument();

    // Step 0：先點錯一個非倒敘開頭的事件，確認保留選擇不洩答
    const tlOpts = [0, 1, 2, 3].map((i) => screen.getByTestId(`md-l08-s4-tl-opt-${i}`));
    const wrongTl = tlOpts.find((b) => b.getAttribute('data-flashback') === 'false')!;
    const rightTl = tlOpts.find((b) => b.getAttribute('data-flashback') === 'true')!;
    fireEvent.click(wrongTl);
    fireEvent.click(screen.getByTestId('md-l08-s4-submit'));
    expect(wrongTl).toHaveAttribute('data-selected', 'true');
    expect(screen.queryByTestId('md-l08-s4-next')).not.toBeInTheDocument();

    fireEvent.click(rightTl);
    fireEvent.click(screen.getByTestId('md-l08-s4-submit'));
    fireEvent.click(screen.getByTestId('md-l08-s4-next'));

    // Step 1：順敘法 vs. 倒敘法快篩
    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));
    const expectedMethod = screen
      .getByTestId('md-l08-s4-classify')
      .getAttribute('data-expected-method')!;
    fireEvent.click(screen.getByTestId(`md-l08-s4-method-${expectedMethod}`));
    fireEvent.click(screen.getByTestId('md-l08-s4-submit'));
    fireEvent.click(screen.getByTestId('md-l08-s4-next'));

    // Step 2：倒敘法寫作好處
    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));
    const effOpts = [0, 1, 2].map((i) => screen.getByTestId(`md-l08-s4-eff-${i}`));
    const rightEff = effOpts.find((b) => b.getAttribute('data-correct') === 'true')!;
    fireEvent.click(rightEff);
    fireEvent.click(screen.getByTestId('md-l08-s4-submit'));
    fireEvent.click(screen.getByTestId('md-l08-s4-next'));

    expect(screen.getByTestId('rule-banner-overlay')).toBeInTheDocument();
    expect(loadProgressStore().units['mandarin-4a-l08'].stages['stage-4'].badgeUnlocked).toBe(true);
    assertCleanDom(container);
  });

  it('第 5 關（騎樓大俠邏輯挑戰室）：完整驗證因果骨牌與矛盾法庭雙路徑＋抓錯／推理＋大俠思辨通關', () => {
    const rng = createSeededMandarinL08Rng(80505);
    const { container } = render(
      <ProgressProvider>
        <Stage5HeroLogicLab unit={mandarinL08Manifest} onBackToHub={() => {}} rng={rng} />
      </ProgressProvider>
    );

    const seenNewKinds = new Set<string>();

    for (let roundIdx = 0; roundIdx < 2; roundIdx++) {
      if (roundIdx === 0) {
        fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));
      }
      const root = screen.getByTestId('md-l08-s5-root');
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

      fireEvent.click(screen.getByTestId('md-l08-s5-submit'));
      fireEvent.click(screen.getByTestId('md-l08-s5-next'));

      // Step 1：抓錯偵探 或 線索推理
      fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));
      if (screen.queryByTestId('md-l08-s5-myth')) {
        fireEvent.click(screen.getByTestId('md-l08-s5-verdict-wrong'));
        const rightReason = container.querySelector<HTMLButtonElement>(
          'button[data-testid^="md-l08-s5-reason-"][data-correct="true"]'
        )!;
        fireEvent.click(rightReason);
      } else {
        const correctCardId = screen
          .getByTestId('md-l08-s5-deduction')
          .getAttribute('data-correct-card')!;
        fireEvent.click(screen.getByTestId(`md-l08-s5-pick-${correctCardId}`));
      }
      fireEvent.click(screen.getByTestId('md-l08-s5-submit'));
      fireEvent.click(screen.getByTestId('md-l08-s5-next'));

      // Step 2：平凡大俠品德思辨
      fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));
      const moralBtns = [0, 1, 2].map((i) => screen.getByTestId(`md-l08-s5-moral-${i}`));
      const rightMoral = moralBtns.find((b) => b.getAttribute('data-correct') === 'true')!;
      fireEvent.click(rightMoral);
      fireEvent.click(screen.getByTestId('md-l08-s5-submit'));
      fireEvent.click(screen.getByTestId('md-l08-s5-next'));

      expect(screen.getByTestId('rule-banner-overlay')).toBeInTheDocument();
      assertCleanDom(container);

      if (roundIdx === 0) {
        fireEvent.click(screen.getByRole('button', { name: '再挑戰一輪新題目' }));
      }
    }

    expect(seenNewKinds).toEqual(new Set(['causal_domino', 'contradiction_court']));
    expect(loadProgressStore().units['mandarin-4a-l08'].stages['stage-5'].badgeUnlocked).toBe(true);
  });
});
