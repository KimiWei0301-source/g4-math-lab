import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ProgressProvider } from '../../src/storage/ProgressContext';
import { loadProgressStore } from '../../src/storage/progressStorage';
import {
  findValidMayorPlans,
  type MayorChallengeSpec,
} from '../../src/utils/socialUnit03Engine';
import { socialUnit03Manifest } from '../../src/units/social-4a-unit03';
import { Stage1TimeDetective } from '../../src/units/social-4a-unit03/stages/Stage1TimeDetective';
import { Stage2EcoRespectAdvisor } from '../../src/units/social-4a-unit03/stages/Stage2EcoRespectAdvisor';
import { Stage3OldStreetAnatomy } from '../../src/units/social-4a-unit03/stages/Stage3OldStreetAnatomy';
import { Stage4TimeArchive } from '../../src/units/social-4a-unit03/stages/Stage4TimeArchive';
import { Stage5CultureDirectorLab } from '../../src/units/social-4a-unit03/stages/Stage5CultureDirectorLab';
import { playNewThinkingStep } from './thinkingTestHelper';

function assertZeroSvgTooltips(container: HTMLElement) {
  expect(container.querySelectorAll('svg title').length).toBe(0);
  expect(container.querySelectorAll('svg [title]').length).toBe(0);
}

describe('康軒四上社會第 3 單元《家鄉的傳統信仰與老街》五大關卡整合測試', () => {
  it('關卡 1【時空生活偵探】：預設不顯示提示，答錯才點亮環境關鍵線索，完成 3 題並可再玩新一輪', () => {
    const { container } = render(
      <ProgressProvider>
        <Stage1TimeDetective
          unit={socialUnit03Manifest}
          onBackToHub={vi.fn()}
          onNextStage={vi.fn()}
        />
      </ProgressProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));
    assertZeroSvgTooltips(container);

    // 第 1 題：答錯前不顯示關鍵線索
    expect(screen.queryByTestId('soc3-s1-env-clue')).not.toBeInTheDocument();

    // 刻意先選錯誤選項，驗證關鍵線索才出現
    const wrongOpt = container.querySelector('[data-testid^="soc3-s1-opt-"][data-correct="false"]');
    expect(wrongOpt).not.toBeNull();
    fireEvent.click(wrongOpt!);
    fireEvent.click(screen.getByRole('button', { name: '送出偵探推理' }));
    expect(screen.getByTestId('soc3-s1-env-clue')).toBeInTheDocument();

    // 完成全部 3 題
    for (let step = 0; step < 3; step++) {
      const correctOpt = container.querySelector(
        '[data-testid^="soc3-s1-opt-"][data-correct="true"]'
      );
      expect(correctOpt).not.toBeNull();
      fireEvent.click(correctOpt!);
      fireEvent.click(screen.getByRole('button', { name: '送出偵探推理' }));
      fireEvent.click(
        screen.getByRole('button', { name: /前往下一份時空檔案|領取時空偵探章與規律/ })
      );
      if (step < 2) {
        fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));
      }
    }

    expect(screen.getByTestId('rule-banner-overlay')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '再挑戰一輪新題目' }));
    expect(screen.getByTestId('mission-card-overlay')).toBeInTheDocument();
  });

  it('關卡 2【環保與多元信仰顧問】：送出前儀表維持待機，送出後反映社區空氣與和諧度並完成 3 題', () => {
    const { container } = render(
      <ProgressProvider>
        <Stage2EcoRespectAdvisor
          unit={socialUnit03Manifest}
          onBackToHub={vi.fn()}
          onNextStage={vi.fn()}
        />
      </ProgressProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));
    assertZeroSvgTooltips(container);

    const board = screen.getByTestId('soc3-stage2-board');
    expect(board).toHaveAttribute('data-air-score', '');

    // 先選錯誤方案觀察分數變化
    const badOpt = container.querySelector('[data-testid^="soc3-s2-opt-"][data-best="false"]');
    fireEvent.click(badOpt!);
    fireEvent.click(screen.getByRole('button', { name: '送出顧問方案' }));
    expect(board.getAttribute('data-air-score')).not.toBe('');

    for (let step = 0; step < 3; step++) {
      const bestOpt = container.querySelector('[data-testid^="soc3-s2-opt-"][data-best="true"]');
      expect(bestOpt).not.toBeNull();
      fireEvent.click(bestOpt!);
      fireEvent.click(screen.getByRole('button', { name: '送出顧問方案' }));
      expect(Number(board.getAttribute('data-harmony-score'))).toBeGreaterThanOrEqual(85);
      fireEvent.click(
        screen.getByRole('button', { name: /前往下一件顧問提案|領取永續共融章與規律/ })
      );
      if (step < 2) {
        fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));
      }
    }

    expect(screen.getByTestId('rule-banner-overlay')).toBeInTheDocument();
  });

  it('關卡 3【老街選址與建築解剖室】：古早地圖選址＋2 題直接在街屋剖面圖點擊牌樓／騎樓／前店／後住', () => {
    const { container } = render(
      <ProgressProvider>
        <Stage3OldStreetAnatomy
          unit={socialUnit03Manifest}
          onBackToHub={vi.fn()}
          onNextStage={vi.fn()}
        />
      </ProgressProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));
    assertZeroSvgTooltips(container);

    // 題 1：古早地圖選址
    const board = screen.getByTestId('soc3-stage3-board');
    expect(board).toHaveAttribute('data-kind', 'map_location');
    const correctMapOpt = container.querySelector(
      '[data-testid^="soc3-s3-map-opt-"][data-correct="true"]'
    );
    fireEvent.click(correctMapOpt!);
    fireEvent.click(screen.getByRole('button', { name: '驗證選址推理' }));
    fireEvent.click(screen.getByRole('button', { name: '前往下一個解剖任務' }));
    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));

    // 題 2 & 題 3：街屋剖面解剖點擊
    for (let step = 0; step < 2; step++) {
      expect(board).toHaveAttribute('data-kind', 'street_anatomy');
      expect(screen.getByTestId('street-house-anatomy')).toBeInTheDocument();
      const targetPart = board.getAttribute('data-target-part')!;

      // 先刻意點錯一處構造，確認引導會解釋該構造的真實功能
      if (step === 0) {
        const wrongPart = targetPart === 'arcade' ? 'archway' : 'arcade';
        fireEvent.click(screen.getByTestId(`soc3-s3-part-${wrongPart}`));
        fireEvent.click(screen.getByRole('button', { name: '確認解剖構造' }));
        expect(screen.getByTestId('engineer-feedback-bar')).toHaveTextContent('它的功能是');
      }

      fireEvent.click(screen.getByTestId(`soc3-s3-part-${targetPart}`));
      fireEvent.click(screen.getByRole('button', { name: '確認解剖構造' }));
      expect(screen.getByTestId('engineer-feedback-bar')).toHaveTextContent('解剖成功');
      fireEvent.click(
        screen.getByRole('button', { name: /前往下一個解剖任務|領取老街建築章與規律/ })
      );
      if (step === 0) {
        fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));
      }
    }

    expect(screen.getByTestId('rule-banner-overlay')).toBeInTheDocument();
  });

  it('關卡 4【老街時光變遷檔案】：呈現三時期店鋪對照表並完成 3 題變遷研判', () => {
    const { container } = render(
      <ProgressProvider>
        <Stage4TimeArchive
          unit={socialUnit03Manifest}
          onBackToHub={vi.fn()}
          onNextStage={vi.fn()}
        />
      </ProgressProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));
    assertZeroSvgTooltips(container);
    expect(screen.getByTestId('soc3-s4-archive-table')).toHaveTextContent('100 年前');
    expect(screen.getByTestId('soc3-s4-archive-table')).toHaveTextContent('30 年前');
    expect(screen.getByTestId('soc3-s4-archive-table')).toHaveTextContent('現代');

    for (let step = 0; step < 3; step++) {
      const correctOpt = container.querySelector(
        '[data-testid^="soc3-s4-opt-"][data-correct="true"]'
      );
      fireEvent.click(correctOpt!);
      fireEvent.click(screen.getByRole('button', { name: '送出檔案研判' }));
      fireEvent.click(
        screen.getByRole('button', { name: /翻開下一頁歷史檔案|領取古蹟再生章與規律/ })
      );
      if (step < 2) {
        fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));
      }
    }

    expect(screen.getByTestId('rule-banner-overlay')).toBeInTheDocument();
  });

  it('關卡 5【家鄉文化總監邏輯挑戰室】：動態 5 選 3（因果骨牌↔矛盾法庭、既有邏輯題、小鎮長不代算）、解鎖金盃與重玩輪換', () => {
    const { container } = render(
      <ProgressProvider>
        <Stage5CultureDirectorLab
          unit={socialUnit03Manifest}
          onBackToHub={vi.fn()}
          onNextStage={vi.fn()}
        />
      </ProgressProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));
    assertZeroSvgTooltips(container);
    expect(container.querySelectorAll('button button').length).toBe(0);

    // Phase 0：新思維題（因果骨牌排序 或 矛盾法庭）
    const firstKind = screen.getByTestId('soc3-s5-root').getAttribute('data-new-kind');
    expect(['causal_domino', 'contradiction_court']).toContain(firstKind);
    const playedKind = playNewThinkingStep({
      submitBtnId: 'btn-submit-soc3-stage5',
      nextBtnId: 'btn-next-soc3-stage5',
      triggerOneMistake: true,
    });
    expect(playedKind).toBe(firstKind);
    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));

    // Phase 1：既有經典邏輯題（抓錯偵探 或 老街地圖排除法）
    if (screen.queryByTestId('soc3-s5-myth')) {
      fireEvent.click(screen.getByTestId('soc3-s5-verdict-wrong'));
      const correctReason = container.querySelector(
        '[data-testid^="soc3-s5-reason-"][data-correct="true"]'
      );
      fireEvent.click(correctReason!);
      fireEvent.click(screen.getByRole('button', { name: '送出偵探報告' }));
    } else {
      const elimBoard = screen.getByTestId('soc3-s5-elimination');
      const correctDistrictId = elimBoard.getAttribute('data-correct-district')!;
      const wrongCard = container.querySelector(
        '[data-testid^="soc3-s5-district-"][data-correct="false"]'
      )!;
      const wrongId = wrongCard.getAttribute('data-testid')!.replace('soc3-s5-district-', '');

      fireEvent.click(screen.getByTestId(`soc3-s5-elim-${wrongId}`));
      expect(screen.getByTestId(`soc3-s5-district-${wrongId}`)).toHaveAttribute(
        'data-eliminated',
        'true'
      );
      expect(screen.getByTestId(`soc3-s5-elim-badge-${wrongId}`)).toHaveTextContent('已排除');
      expect(elimBoard.textContent).not.toMatch(/[❌✖✗]/);

      fireEvent.click(screen.getByTestId(`soc3-s5-pick-${correctDistrictId}`));
      fireEvent.click(screen.getByRole('button', { name: '鎖定目標老街' }));
    }
    fireEvent.click(screen.getByRole('button', { name: '進入下一道文化挑戰' }));
    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));

    // Phase 2：老街復興小鎮長（100% 保留）：勾選提案後按下「提交鎮民大會表決」前絕不提前代算總經費或總分！
    const mayorBoard = screen.getByTestId('soc3-s5-mayor');
    const spec: MayorChallengeSpec = JSON.parse(mayorBoard.getAttribute('data-spec') ?? '{}');
    expect(screen.queryByTestId('soc3-s5-mayor-eval')).not.toBeInTheDocument();
    expect(screen.getByTestId('soc3-s5-mayor-standby')).toBeInTheDocument();

    fireEvent.click(screen.getByTestId('soc3-s5-prop-demolish_parking'));
    fireEvent.click(screen.getByTestId('soc3-s5-prop-restore_archway'));
    expect(screen.queryByTestId('soc3-s5-mayor-eval')).not.toBeInTheDocument();
    expect(mayorBoard.textContent).not.toContain('總經費：');

    fireEvent.click(screen.getByRole('button', { name: '提交鎮民大會表決' }));
    expect(screen.getByTestId('soc3-s5-mayor-eval')).toBeInTheDocument();
    expect(screen.getByTestId('engineer-feedback-bar')).toHaveTextContent('拆除百年老屋');

    fireEvent.click(screen.getByTestId('soc3-s5-prop-demolish_parking'));
    fireEvent.click(screen.getByTestId('soc3-s5-prop-restore_archway'));
    expect(screen.queryByTestId('soc3-s5-mayor-eval')).not.toBeInTheDocument();

    const validPlans = findValidMayorPlans(spec);
    expect(validPlans.length).toBeGreaterThanOrEqual(3);
    for (const pid of validPlans[0]) {
      fireEvent.click(screen.getByTestId(`soc3-s5-prop-${pid}`));
    }
    expect(screen.queryByTestId('soc3-s5-mayor-eval')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '提交鎮民大會表決' }));
    expect(screen.getByTestId('engineer-feedback-bar')).toHaveTextContent('鎮民大會高票通過');
    fireEvent.click(screen.getByRole('button', { name: '領取文化總監金盃！' }));
    expect(screen.getByTestId('rule-banner-overlay')).toHaveTextContent('文化總監金盃');

    const stored = loadProgressStore();
    expect(stored.units['social-4a-unit03']?.stages['stage-5']?.badgeUnlocked).toBe(true);

    // 點「再挑戰一輪新題目」-> 驗證相鄰輪次自動切換不同款新思維題型
    fireEvent.click(document.getElementById('btn-rule-replay-new')!);
    const secondKind = screen.getByTestId('soc3-s5-root').getAttribute('data-new-kind');
    expect(['causal_domino', 'contradiction_court']).toContain(secondKind);
    expect(secondKind).not.toBe(firstKind);
    expect(container.querySelectorAll('button button').length).toBe(0);
    assertZeroSvgTooltips(container);
  });
});
