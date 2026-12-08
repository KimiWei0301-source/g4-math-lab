import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ProgressProvider } from '../../src/storage/ProgressContext';
import {
  getStageProgress,
  loadProgressStore,
  resetProgressStore,
} from '../../src/storage/progressStorage';
import * as englishSpeech from '../../src/utils/englishSpeech';
import { englishUnit03Manifest } from '../../src/units/english-4a-unit03';
import { Stage1MagicEWorkshop } from '../../src/units/english-4a-unit03/stages/Stage1MagicEWorkshop';
import { Stage2LostFoundSorter } from '../../src/units/english-4a-unit03/stages/Stage2LostFoundSorter';
import { Stage3DistanceRadar } from '../../src/units/english-4a-unit03/stages/Stage3DistanceRadar';
import { Stage4HonestDialogue } from '../../src/units/english-4a-unit03/stages/Stage4HonestDialogue';
import { Stage5DetectiveLogicLab } from '../../src/units/english-4a-unit03/stages/Stage5DetectiveLogicLab';
import { playNewThinkingStep } from './thinkingTestHelper';

function createSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

describe('康軒四上英語 Unit 3《Be Honest》全 5 關整合流程測試（零自動播放、手動小喇叭、零 Tooltip）', () => {
  beforeEach(() => {
    window.localStorage.clear();
    resetProgressStore();
    vi.restoreAllMocks();
  });

  it('關卡 1【魔法靜音 e 拼讀工坊】：掛載零自動播放、手動點小喇叭才發音、完成 2 題變身＋1 題分類並重玩', () => {
    const speakSpy = vi.spyOn(englishSpeech, 'speakEnglish').mockReturnValue(true);
    render(
      <ProgressProvider>
        <Stage1MagicEWorkshop
          unit={englishUnit03Manifest}
          onBackToHub={vi.fn()}
          rng={createSeededRng(1001)}
        />
      </ProgressProvider>
    );

    fireEvent.click(document.getElementById('btn-mission-start')!);
    // 嚴禁自動播放
    expect(speakSpy).toHaveBeenCalledTimes(0);

    // 手動點擊小喇叭才觸發發音
    fireEvent.click(screen.getByTestId('eng3-s1-speak-target'));
    expect(speakSpy).toHaveBeenCalledTimes(1);

    // 2 題魔法 e 變身
    for (let s = 0; s < 2; s++) {
      const board = screen.getByTestId('eng3-stage1-board');
      const needsE = board.getAttribute('data-needs-e') === 'true';
      if (s === 0) {
        // 先故意答錯一次確認記錄試錯與溫和引導
        fireEvent.click(screen.getByTestId(needsE ? 'eng3-s1-choice-keep' : 'eng3-s1-choice-add-e'));
        fireEvent.click(screen.getByTestId('btn-submit-eng3-stage1'));
      }
      fireEvent.click(screen.getByTestId(needsE ? 'eng3-s1-choice-add-e' : 'eng3-s1-choice-keep'));
      fireEvent.click(screen.getByTestId('btn-submit-eng3-stage1'));
      fireEvent.click(screen.getByTestId('btn-next-eng3-stage1'));
    }

    // 第 3 題 4 字分類
    const cards = Array.from(document.querySelectorAll('[data-testid^="eng3-s1-word-"]'));
    expect(cards).toHaveLength(4);
    for (const card of cards) {
      const word = card.getAttribute('data-testid')!.replace('eng3-s1-word-', '');
      const kind = card.getAttribute('data-kind')!;
      fireEvent.click(screen.getByTestId(`eng3-s1-assign-${word}-${kind}`));
    }
    fireEvent.click(screen.getByTestId('btn-submit-eng3-stage1'));
    fireEvent.click(screen.getByTestId('btn-next-eng3-stage1'));

    expect(screen.getByTestId('rule-banner-overlay')).toHaveTextContent('魔法 e 徽章');
    const saved = getStageProgress(loadProgressStore(), 'english-4a-unit03', 'stage-1');
    expect(saved.badgeUnlocked).toBe(true);
    expect(saved.totalMistakes).toBe(1);

    // 再挑戰一輪新題目
    fireEvent.click(document.getElementById('btn-rule-replay-new')!);
    expect(screen.queryByTestId('rule-banner-overlay')).not.toBeInTheDocument();
  });

  it('關卡 2【失物招領分類台】：攔截 a eraser 冠詞迷思，拼出 3 樣文具解鎖招領分類章', () => {
    const speakSpy = vi.spyOn(englishSpeech, 'speakEnglish').mockReturnValue(true);
    render(
      <ProgressProvider>
        <Stage2LostFoundSorter
          unit={englishUnit03Manifest}
          onBackToHub={vi.fn()}
          rng={createSeededRng(1002)}
        />
      </ProgressProvider>
    );

    fireEvent.click(document.getElementById('btn-mission-start')!);
    expect(speakSpy).toHaveBeenCalledTimes(0);

    let sawEraser = false;
    for (let s = 0; s < 3; s++) {
      const board = screen.getByTestId('eng3-stage2-board');
      const item = board.getAttribute('data-item')!;
      const art = board.getAttribute('data-article')!;
      const missing = JSON.parse(board.getAttribute('data-missing')!) as string[];

      for (const p of missing) {
        const btn = document.querySelector(`[data-testid^="eng3-s2-part-"][data-part="${p}"]`)!;
        fireEvent.click(btn);
      }

      if (item === 'eraser') {
        sawEraser = true;
        // 先故意選 a eraser，確認溫和引導母音 e -> an
        fireEvent.click(screen.getByTestId('eng3-s2-art-a'));
        fireEvent.click(screen.getByTestId('btn-submit-eng3-stage2'));
        expect(screen.getByTestId('engineer-feedback-bar')).toHaveTextContent('an');
      }

      fireEvent.click(screen.getByTestId(`eng3-s2-art-${art}`));
      fireEvent.click(screen.getByTestId('btn-submit-eng3-stage2'));
      fireEvent.click(screen.getByTestId('btn-next-eng3-stage2'));
    }

    expect(sawEraser).toBe(true);
    expect(screen.getByTestId('rule-banner-overlay')).toHaveTextContent('招領分類章');
    expect(getStageProgress(loadProgressStore(), 'english-4a-unit03', 'stage-2').badgeUnlocked).toBe(
      true
    );
  });

  it('關卡 3【近 this 遠 that 距離雷達】：零自動播放、點擊詞塊組出 3 句問句解鎖距離雷達章', () => {
    const speakSpy = vi.spyOn(englishSpeech, 'speakEnglish').mockReturnValue(true);
    render(
      <ProgressProvider>
        <Stage3DistanceRadar
          unit={englishUnit03Manifest}
          onBackToHub={vi.fn()}
          rng={createSeededRng(1003)}
        />
      </ProgressProvider>
    );

    fireEvent.click(document.getElementById('btn-mission-start')!);
    expect(speakSpy).toHaveBeenCalledTimes(0);

    for (let s = 0; s < 3; s++) {
      const board = screen.getByTestId('eng3-stage3-board');
      const expectedTokens = JSON.parse(board.getAttribute('data-expected-tokens')!) as string[];
      for (const tok of expectedTokens) {
        const btn = document.querySelector(`[data-testid^="eng3-s3-tok-"][data-token="${tok}"]`)!;
        fireEvent.click(btn);
      }
      fireEvent.click(screen.getByTestId('btn-submit-eng3-stage3'));
      fireEvent.click(screen.getByTestId('btn-next-eng3-stage3'));
    }

    expect(screen.getByTestId('rule-banner-overlay')).toHaveTextContent('距離雷達章');
    expect(getStageProgress(loadProgressStore(), 'english-4a-unit03', 'stage-3').badgeUnlocked).toBe(
      true
    );
  });

  it('關卡 4【誠實偵探對話台】：攔截 Yes, it\'s. 不可縮寫陷阱並完成 3 則對話解鎖誠實對話章', () => {
    const speakSpy = vi.spyOn(englishSpeech, 'speakEnglish').mockReturnValue(true);
    render(
      <ProgressProvider>
        <Stage4HonestDialogue
          unit={englishUnit03Manifest}
          onBackToHub={vi.fn()}
          rng={createSeededRng(1004)}
        />
      </ProgressProvider>
    );

    fireEvent.click(document.getElementById('btn-mission-start')!);
    expect(speakSpy).toHaveBeenCalledTimes(0);

    // 第 1 題先故意點 Yes, it's. 陷阱
    fireEvent.click(document.querySelector('[data-testid^="eng3-s4-opt-"][data-trap="true"]')!);
    fireEvent.click(screen.getByTestId('btn-submit-eng3-stage4'));
    expect(screen.getByTestId('engineer-feedback-bar')).toHaveTextContent('不能縮寫');

    for (let s = 0; s < 3; s++) {
      fireEvent.click(document.querySelector('[data-testid^="eng3-s4-opt-"][data-correct="true"]')!);
      fireEvent.click(screen.getByTestId('btn-submit-eng3-stage4'));
      fireEvent.click(screen.getByTestId('btn-next-eng3-stage4'));
    }

    expect(screen.getByTestId('rule-banner-overlay')).toHaveTextContent('誠實對話章');
    expect(getStageProgress(loadProgressStore(), 'english-4a-unit03', 'stage-4').badgeUnlocked).toBe(
      true
    );
  });

  it('關卡 5【英語偵探總監邏輯挑戰室】：動態 5 選 3（新思維題＋經典邏輯題＋誠實歸還壓軸）、零巢狀按鈕、語速鍵與相鄰輪換', () => {
    const speakSpy = vi.spyOn(englishSpeech, 'speakEnglish').mockReturnValue(true);
    render(
      <ProgressProvider>
        <Stage5DetectiveLogicLab
          unit={englishUnit03Manifest}
          onBackToHub={vi.fn()}
          rng={createSeededRng(1005)}
        />
      </ProgressProvider>
    );

    // 頂部列含英語專屬語速切換鍵，且掛載零自動播放
    expect(screen.getByTestId('english-speech-speed-toggle')).toBeInTheDocument();
    fireEvent.click(document.getElementById('btn-mission-start')!);
    expect(speakSpy).toHaveBeenCalledTimes(0);
    expect(document.querySelectorAll('button button')).toHaveLength(0);

    // Phase 0：新思維題（3 問猜真相 或 矛盾法庭）— 先手動點 1 次 sibling 小喇叭驗證可發音
    const firstSpeakBtn = document.querySelector<HTMLButtonElement>(
      '[data-testid^="eng3-qa-prompt-speak-"], [data-testid^="eng3-cc-clue-speak-"]'
    );
    expect(firstSpeakBtn).not.toBeNull();
    fireEvent.click(firstSpeakBtn!);
    expect(speakSpy).toHaveBeenCalledTimes(1);

    const firstKind = playNewThinkingStep({
      submitBtnId: 'btn-submit-eng3-stage5',
      nextBtnId: 'btn-next-eng3-stage5',
    });

    // Phase 1：既有經典邏輯題（抓錯法庭 或 英文短句排除法）
    if (screen.queryByTestId('eng3-s5-myth')) {
      fireEvent.click(screen.getByTestId('eng3-s5-verdict-wrong'));
      fireEvent.click(document.querySelector('[data-testid^="eng3-s5-reason-"][data-correct="true"]')!);
      fireEvent.click(screen.getByTestId('btn-submit-eng3-stage5'));
      fireEvent.click(screen.getByTestId('btn-next-eng3-stage5'));
    } else {
      const elimBoard = screen.getByTestId('eng3-s5-elimination');
      const correctCardId = elimBoard.getAttribute('data-correct-card')!;
      const firstWrong = document.querySelector('[data-testid^="eng3-s5-card-"][data-correct="false"]')!;
      const wrongId = firstWrong.getAttribute('data-testid')!.replace('eng3-s5-card-', '');
      fireEvent.click(screen.getByTestId(`eng3-s5-elim-${wrongId}`));
      expect(screen.getByTestId(`eng3-s5-card-${wrongId}`)).toHaveAttribute('data-eliminated', 'true');
      fireEvent.click(screen.getByTestId(`eng3-s5-pick-${correctCardId}`));
      fireEvent.click(screen.getByTestId('btn-submit-eng3-stage5'));
      fireEvent.click(screen.getByTestId('btn-next-eng3-stage5'));
    }

    // Phase 2（壓軸）：誠實歸還任務總監
    const retBoard = screen.getByTestId('eng3-s5-return');
    const ownerId = retBoard.getAttribute('data-correct-owner')!;
    const expectedTokens = JSON.parse(retBoard.getAttribute('data-expected-tokens')!) as string[];
    fireEvent.click(screen.getByTestId(`eng3-s5-owner-${ownerId}`));
    for (const tok of expectedTokens) {
      const btn = document.querySelector(`[data-testid^="eng3-s5-tok-"][data-token="${tok}"]`)!;
      fireEvent.click(btn);
    }
    fireEvent.click(screen.getByTestId('btn-submit-eng3-stage5'));
    fireEvent.click(screen.getByTestId('btn-next-eng3-stage5'));

    // 除手動點擊的那 1 次外絕無任何自動發音，且零 SVG Tooltip、零巢狀按鈕
    expect(speakSpy).toHaveBeenCalledTimes(1);
    expect(document.querySelectorAll('svg title, svg [title], [data-tooltip]')).toHaveLength(0);
    expect(document.querySelectorAll('button button')).toHaveLength(0);
    expect(screen.getByTestId('rule-banner-overlay')).toHaveTextContent('英語偵探金盃');
    expect(getStageProgress(loadProgressStore(), 'english-4a-unit03', 'stage-5').badgeUnlocked).toBe(
      true
    );

    // 再挑戰一輪新題目：相鄰輪次自動切換為另一款新思維題型
    fireEvent.click(document.getElementById('btn-rule-replay-new')!);
    const secondKind = screen.getByTestId('eng3-stage5-board').getAttribute('data-new-kind');
    expect(secondKind).not.toBe(firstKind);
    expect(document.querySelectorAll('button button')).toHaveLength(0);
  });
});
