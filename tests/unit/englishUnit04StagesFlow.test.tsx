import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ProgressProvider } from '../../src/storage/ProgressContext';
import {
  getStageProgress,
  loadProgressStore,
  resetProgressStore,
} from '../../src/storage/progressStorage';
import { englishUnit04Manifest } from '../../src/units/english-4a-unit04';
import { Stage1MagicOWorkshop } from '../../src/units/english-4a-unit04/stages/Stage1MagicOWorkshop';
import { Stage2ClassroomPrepositions } from '../../src/units/english-4a-unit04/stages/Stage2ClassroomPrepositions';
import { Stage3WhereTreasureRadar } from '../../src/units/english-4a-unit04/stages/Stage3WhereTreasureRadar';
import { Stage4EarthquakeCommander } from '../../src/units/english-4a-unit04/stages/Stage4EarthquakeCommander';
import { Stage5SafetyLogicLab } from '../../src/units/english-4a-unit04/stages/Stage5SafetyLogicLab';
import * as englishSpeech from '../../src/utils/englishSpeech';
import type { ClassroomSpotId, PrepId, SupplyItemId } from '../../src/utils/englishUnit04Engine';
import { playNewThinkingStep } from './thinkingTestHelper';

function createSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

describe('康軒四上英語 Unit 4《Earthquake Drill》全 5 關整合流程測試', () => {
  beforeEach(() => {
    window.localStorage.clear();
    resetProgressStore();
    vi.restoreAllMocks();
  });

  it('關卡 1【魔法靜音 o_e 拼讀工坊】：零自動播放、手動點小喇叭才發音、完成變身與分類並重玩', () => {
    const speakSpy = vi.spyOn(englishSpeech, 'speakEnglish').mockReturnValue(true);
    render(
      <ProgressProvider>
        <Stage1MagicOWorkshop
          unit={englishUnit04Manifest}
          onBackToHub={vi.fn()}
          rng={createSeededRng(4101)}
        />
      </ProgressProvider>
    );

    fireEvent.click(document.getElementById('btn-mission-start')!);
    expect(speakSpy).toHaveBeenCalledTimes(0);

    fireEvent.click(screen.getByTestId('eng4-s1-speak-target'));
    expect(speakSpy).toHaveBeenCalledTimes(1);

    // 2 題魔法 o_e 變身（第 1 題先答錯一次）
    for (let s = 0; s < 2; s++) {
      const board = screen.getByTestId('eng4-stage1-board');
      const needsE = board.getAttribute('data-needs-e') === 'true';
      if (s === 0) {
        fireEvent.click(screen.getByTestId(needsE ? 'eng4-s1-choice-keep' : 'eng4-s1-choice-add-e'));
        fireEvent.click(screen.getByTestId('btn-submit-eng4-stage1'));
      }
      fireEvent.click(screen.getByTestId(needsE ? 'eng4-s1-choice-add-e' : 'eng4-s1-choice-keep'));
      fireEvent.click(screen.getByTestId('btn-submit-eng4-stage1'));
      fireEvent.click(screen.getByTestId('btn-next-eng4-stage1'));
    }

    // 第 3 題 4 字雙籃分類
    const cards = Array.from(document.querySelectorAll('[data-testid^="eng4-s1-word-"]'));
    expect(cards).toHaveLength(4);
    for (const card of cards) {
      const word = card.getAttribute('data-testid')!.replace('eng4-s1-word-', '');
      const kind = card.getAttribute('data-kind')!;
      fireEvent.click(screen.getByTestId(`eng4-s1-assign-${word}-${kind}`));
    }
    fireEvent.click(screen.getByTestId('btn-submit-eng4-stage1'));
    fireEvent.click(screen.getByTestId('btn-next-eng4-stage1'));

    expect(screen.getByTestId('rule-banner-overlay')).toHaveTextContent('魔法 o_e 徽章');
    const saved = getStageProgress(loadProgressStore(), 'english-4a-unit04', 'stage-1');
    expect(saved.badgeUnlocked).toBe(true);
    expect(saved.totalMistakes).toBe(1);

    // 再挑戰一輪新題目
    fireEvent.click(document.getElementById('btn-rule-replay-new')!);
    expect(screen.queryByTestId('rule-banner-overlay')).not.toBeInTheDocument();
  });

  it('關卡 2【教室方位與防災裝備箱】：預設無發光提示，答錯介系詞才亮起 eng4-contact-glow', () => {
    const speakSpy = vi.spyOn(englishSpeech, 'speakEnglish').mockReturnValue(true);
    render(
      <ProgressProvider>
        <Stage2ClassroomPrepositions
          unit={englishUnit04Manifest}
          onBackToHub={vi.fn()}
          rng={createSeededRng(4102)}
        />
      </ProgressProvider>
    );

    fireEvent.click(document.getElementById('btn-mission-start')!);
    expect(speakSpy).toHaveBeenCalledTimes(0);

    for (let s = 0; s < 3; s++) {
      // 預設絕不提前亮起接觸面提示
      expect(screen.queryByTestId('eng4-contact-glow')).not.toBeInTheDocument();

      const board = screen.getByTestId('eng4-stage2-board');
      const expectedPrep = board.getAttribute('data-prep') as PrepId;
      const missing = JSON.parse(board.getAttribute('data-missing')!) as string[];

      for (const part of missing) {
        const btn = document.querySelector(`[data-testid^="eng4-s2-part-"][data-part="${part}"]`)!;
        fireEvent.click(btn);
      }

      if (s === 0) {
        // 故意選錯介系詞 -> 應記錄試錯並亮起 eng4-contact-glow
        const wrongPrep: PrepId = expectedPrep === 'on' ? 'under' : 'on';
        fireEvent.click(screen.getByTestId(`eng4-s2-prep-${wrongPrep}`));
        fireEvent.click(screen.getByTestId('btn-submit-eng4-stage2'));
        expect(screen.getByTestId('eng4-contact-glow')).toBeInTheDocument();
      }

      fireEvent.click(screen.getByTestId(`eng4-s2-prep-${expectedPrep}`));
      fireEvent.click(screen.getByTestId('btn-submit-eng4-stage2'));
      fireEvent.click(screen.getByTestId('btn-next-eng4-stage2'));
    }

    expect(screen.getByTestId('rule-banner-overlay')).toHaveTextContent('方位探索章');
    const saved = getStageProgress(loadProgressStore(), 'english-4a-unit04', 'stage-2');
    expect(saved.badgeUnlocked).toBe(true);
    expect(saved.totalMistakes).toBe(1);
    expect(speakSpy).toHaveBeenCalledTimes(0);
  });

  it("關卡 3【Where's 尋寶雷達站】：完成問句、答句與教室熱區直接尋寶（送出前無英文標籤）", () => {
    const speakSpy = vi.spyOn(englishSpeech, 'speakEnglish').mockReturnValue(true);
    render(
      <ProgressProvider>
        <Stage3WhereTreasureRadar
          unit={englishUnit04Manifest}
          onBackToHub={vi.fn()}
          rng={createSeededRng(4103)}
        />
      </ProgressProvider>
    );

    fireEvent.click(document.getElementById('btn-mission-start')!);
    expect(speakSpy).toHaveBeenCalledTimes(0);

    // 題 1：build_question
    const b1 = screen.getByTestId('eng4-stage3-board');
    expect(b1.getAttribute('data-mode')).toBe('build_question');
    const qTokens = JSON.parse(b1.getAttribute('data-expected-tokens')!) as string[];
    // 先試 What's 干擾詞確認溫和引導
    for (const tok of ["What's", qTokens[1], qTokens[2], qTokens[3]]) {
      fireEvent.click(document.querySelector(`[data-testid^="eng4-s3-tok-"][data-token="${tok}"]`)!);
    }
    fireEvent.click(screen.getByTestId('btn-submit-eng4-stage3'));
    expect(screen.getByTestId('engineer-feedback-bar')).toHaveTextContent("Where's");
    // 退回重排正確問句
    fireEvent.click(document.getElementById('btn-reset-eng4-stage3')!);
    for (const tok of qTokens) {
      fireEvent.click(document.querySelector(`[data-testid^="eng4-s3-tok-"][data-token="${tok}"]`)!);
    }
    fireEvent.click(screen.getByTestId('btn-submit-eng4-stage3'));
    fireEvent.click(screen.getByTestId('btn-next-eng4-stage3'));

    // 題 2：build_answer
    const b2 = screen.getByTestId('eng4-stage3-board');
    expect(b2.getAttribute('data-mode')).toBe('build_answer');
    const aTokens = JSON.parse(b2.getAttribute('data-expected-tokens')!) as string[];
    for (const tok of aTokens) {
      fireEvent.click(document.querySelector(`[data-testid^="eng4-s3-tok-"][data-token="${tok}"]`)!);
    }
    fireEvent.click(screen.getByTestId('btn-submit-eng4-stage3'));
    fireEvent.click(screen.getByTestId('btn-next-eng4-stage3'));

    // 題 3：hotspot_hunt（送出前地圖不顯示英文片語防破梗）
    const b3 = screen.getByTestId('eng4-stage3-board');
    expect(b3.getAttribute('data-mode')).toBe('hotspot_hunt');
    expect(screen.getByTestId('eng4-s3-hunt-map')).not.toHaveTextContent('under the desk');
    const targetSpot = b3.getAttribute('data-target-spot') as ClassroomSpotId;
    fireEvent.click(screen.getByTestId(`eng4-s3-hunt-spot-${targetSpot}`));
    fireEvent.click(screen.getByTestId('btn-submit-eng4-stage3'));
    fireEvent.click(screen.getByTestId('btn-next-eng4-stage3'));

    expect(screen.getByTestId('rule-banner-overlay')).toHaveTextContent('尋寶雷達章');
    const saved = getStageProgress(loadProgressStore(), 'english-4a-unit04', 'stage-3');
    expect(saved.badgeUnlocked).toBe(true);
    expect(saved.totalMistakes).toBe(1);
    expect(speakSpy).toHaveBeenCalledTimes(0);
  });

  it('關卡 4【地震防災演練指揮官】：完成 Drop/Cover/Hold on 排序、掩蔽點熱區與 2 項安全巡檢', () => {
    const speakSpy = vi.spyOn(englishSpeech, 'speakEnglish').mockReturnValue(true);
    render(
      <ProgressProvider>
        <Stage4EarthquakeCommander
          unit={englishUnit04Manifest}
          onBackToHub={vi.fn()}
          rng={createSeededRng(4104)}
        />
      </ProgressProvider>
    );

    fireEvent.click(document.getElementById('btn-mission-start')!);
    expect(speakSpy).toHaveBeenCalledTimes(0);

    // 題 1：drill_order（手動點 1 次小喇叭確認可發音）
    fireEvent.click(screen.getByTestId('eng4-s4-speak-drop'));
    expect(speakSpy).toHaveBeenCalledWith('Drop!', expect.any(Object));

    fireEvent.click(screen.getByTestId('eng4-s4-drill-drop'));
    fireEvent.click(screen.getByTestId('eng4-s4-drill-cover'));
    fireEvent.click(screen.getByTestId('eng4-s4-drill-hold_on'));
    fireEvent.click(screen.getByTestId('btn-submit-eng4-stage4'));
    fireEvent.click(screen.getByTestId('btn-next-eng4-stage4'));

    // 題 2：shelter_hotspot（先誤選 window 確認溫和引導）
    fireEvent.click(screen.getByTestId('eng4-s4-zone-window'));
    fireEvent.click(document.querySelector('[data-testid^="eng4-s4-cmd-"][data-correct="true"]')!);
    fireEvent.click(screen.getByTestId('btn-submit-eng4-stage4'));
    expect(screen.getByTestId('engineer-feedback-bar')).toHaveTextContent('玻璃');

    fireEvent.click(screen.getByTestId('eng4-s4-zone-under_desk'));
    fireEvent.click(screen.getByTestId('btn-submit-eng4-stage4'));
    fireEvent.click(screen.getByTestId('btn-next-eng4-stage4'));

    // 題 3：kit_aisle_check
    const safeBtns = Array.from(
      document.querySelectorAll('[data-testid^="eng4-s4-kit-"][data-safe="true"]')
    );
    expect(safeBtns).toHaveLength(2);
    for (const btn of safeBtns) {
      fireEvent.click(btn);
    }
    fireEvent.click(screen.getByTestId('btn-submit-eng4-stage4'));
    fireEvent.click(screen.getByTestId('btn-next-eng4-stage4'));

    expect(screen.getByTestId('rule-banner-overlay')).toHaveTextContent('防災演練章');
    const saved = getStageProgress(loadProgressStore(), 'english-4a-unit04', 'stage-4');
    expect(saved.badgeUnlocked).toBe(true);
    expect(saved.totalMistakes).toBe(1);
  });

  it('關卡 5【英語防災總監邏輯挑戰室】：動態 5 選 3（新思維題＋經典邏輯題＋多解物資部署）、零巢狀按鈕、語速鍵與相鄰輪換', () => {
    const speakSpy = vi.spyOn(englishSpeech, 'speakEnglish').mockReturnValue(true);
    render(
      <ProgressProvider>
        <Stage5SafetyLogicLab
          unit={englishUnit04Manifest}
          onBackToHub={vi.fn()}
          rng={createSeededRng(4105)}
        />
      </ProgressProvider>
    );

    expect(screen.getByTestId('english-speech-speed-toggle')).toBeInTheDocument();
    fireEvent.click(document.getElementById('btn-mission-start')!);
    expect(speakSpy).toHaveBeenCalledTimes(0);
    expect(document.querySelectorAll('button button')).toHaveLength(0);

    // Phase 0：新思維題（先手動點 1 次 sibling 小喇叭確認可發音）
    const firstSpeakBtn = document.querySelector<HTMLButtonElement>(
      '[data-testid^="eng4-qa-prompt-speak-"], [data-testid^="eng4-cc-clue-speak-"]'
    );
    expect(firstSpeakBtn).not.toBeNull();
    fireEvent.click(firstSpeakBtn!);
    expect(speakSpy).toHaveBeenCalledTimes(1);

    const firstKind = playNewThinkingStep({
      submitBtnId: 'btn-submit-eng4-stage5',
      nextBtnId: 'btn-next-eng4-stage5',
    });

    // Phase 1：既有經典題（抓錯法庭 或 線索排除）
    if (screen.queryByTestId('eng4-s5-myth')) {
      fireEvent.click(screen.getByTestId('eng4-s5-verdict-wrong'));
      fireEvent.click(document.querySelector('[data-testid^="eng4-s5-reason-"][data-correct="true"]')!);
      fireEvent.click(screen.getByTestId('btn-submit-eng4-stage5'));
      fireEvent.click(screen.getByTestId('btn-next-eng4-stage5'));
    } else {
      const elimBoard = screen.getByTestId('eng4-s5-elimination');
      const correctSpot = elimBoard.getAttribute('data-correct-spot')!;
      const firstWrong = document.querySelector(
        '[data-testid^="eng4-s5-card-"][data-correct="false"]'
      )!;
      const wrongSpot = firstWrong.getAttribute('data-testid')!.replace('eng4-s5-card-', '');
      fireEvent.click(screen.getByTestId(`eng4-s5-elim-${wrongSpot}`));
      expect(screen.getByTestId(`eng4-s5-card-${wrongSpot}`)).toHaveAttribute(
        'data-eliminated',
        'true'
      );
      fireEvent.click(screen.getByTestId(`eng4-s5-pick-${correctSpot}`));
      fireEvent.click(screen.getByTestId('btn-submit-eng4-stage5'));
      fireEvent.click(screen.getByTestId('btn-next-eng4-stage5'));
    }

    // Phase 2（壓軸）：開放式多解物資部署
    const depBoard = screen.getByTestId('eng4-s5-deploy');
    expect(Number(depBoard.getAttribute('data-solution-count'))).toBeGreaterThanOrEqual(2);
    const sample = JSON.parse(depBoard.getAttribute('data-sample')!) as Record<
      SupplyItemId,
      ClassroomSpotId
    >;

    // 放置 3 件合法物資，但「尚未」按下驗收鈕前絕不顯示任何「通過！」或違規提示
    for (const item of ['helmet', 'flashlight', 'water'] as const) {
      fireEvent.click(screen.getByTestId(`eng4-s5-supply-${item}`));
      fireEvent.click(screen.getByTestId(`eng4-s5-dep-spot-${sample[item]}`));
    }
    expect(depBoard).not.toHaveTextContent('通過！');
    expect(depBoard).not.toHaveTextContent('請再檢查！');

    // 按下「啟動地震演練驗收」才統一檢核通過
    const submitBtn = screen.getByTestId('btn-submit-eng4-stage5');
    expect(submitBtn).toHaveTextContent('啟動地震演練驗收');
    fireEvent.click(submitBtn);
    expect(depBoard).toHaveTextContent('通過！');
    fireEvent.click(screen.getByTestId('btn-next-eng4-stage5'));

    expect(screen.getByTestId('rule-banner-overlay')).toHaveTextContent('防災指揮官金盃');
    const saved = getStageProgress(loadProgressStore(), 'english-4a-unit04', 'stage-5');
    expect(saved.badgeUnlocked).toBe(true);
    expect(saved.status).toBe('completed');
    expect(speakSpy).toHaveBeenCalledTimes(1);
    expect(document.querySelectorAll('svg title, svg [title], [data-tooltip]')).toHaveLength(0);
    expect(document.querySelectorAll('button button')).toHaveLength(0);

    // 再挑戰一輪新題目：相鄰輪次自動切換為另一款新思維題型
    fireEvent.click(document.getElementById('btn-rule-replay-new')!);
    const board = screen.getByTestId('eng4-stage5-board');
    expect(board).toHaveAttribute('data-phase', '0');
    expect(board.getAttribute('data-new-kind')).not.toBe(firstKind);
    expect(document.querySelectorAll('button button')).toHaveLength(0);
  });
});
