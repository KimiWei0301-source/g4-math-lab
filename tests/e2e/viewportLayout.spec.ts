import path from 'node:path';
import { expect, test, type Page } from '@playwright/test';

const SCREENSHOT_DIR =
  process.env.LAYOUT_SCREENSHOT_DIR ||
  '/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/110d69a8-25ee-4668-a863-13bc59fa14ea/scratch/screenshots';

const VIEWPORTS = [
  { name: 'tablet-1024x768', width: 1024, height: 768 },
  { name: 'desktop-1440x900', width: 1440, height: 900 },
] as const;

async function assertNoVerticalScrollAndTouchTargets(page: Page, contextLabel: string) {
  const metrics = await page.evaluate(() => {
    const docScroll = document.documentElement.scrollHeight;
    const winHeight = window.innerHeight;
    const docWidth = document.documentElement.scrollWidth;
    const winWidth = window.innerWidth;

    const mainEl = document.querySelector('main');
    const mainOverflowY = mainEl ? mainEl.scrollHeight - mainEl.clientHeight : 0;

    const headerRect = document.querySelector('header')?.getBoundingClientRect();
    const footerRect = document.querySelector('footer')?.getBoundingClientRect();
    const feedbackRect = document
      .querySelector('[data-testid="engineer-feedback-bar"]')
      ?.getBoundingClientRect();

    const buttons = Array.from(document.querySelectorAll('button')).filter((btn) => {
      const style = window.getComputedStyle(btn);
      const rect = btn.getBoundingClientRect();
      return style.display !== 'none' && style.visibility !== 'hidden' && rect.width > 0;
    });

    const undersizedButtons = buttons
      .map((btn) => {
        const r = btn.getBoundingClientRect();
        return {
          id: btn.id || btn.textContent?.trim().slice(0, 20) || 'unnamed-btn',
          width: Math.round(r.width * 10) / 10,
          height: Math.round(r.height * 10) / 10,
        };
      })
      .filter((b) => b.width < 47.5 || b.height < 47.5);

    return {
      docScroll,
      winHeight,
      docWidth,
      winWidth,
      mainOverflowY,
      headerBottom: headerRect?.bottom ?? 0,
      footerTop: footerRect?.top ?? winHeight,
      feedbackTop: feedbackRect?.top ?? null,
      undersizedButtons,
    };
  });

  expect(
    metrics.docScroll,
    `${contextLabel}: 頁面垂直高度不可超出視窗 (${metrics.docScroll} > ${metrics.winHeight})`
  ).toBeLessThanOrEqual(metrics.winHeight);

  expect(
    metrics.docWidth,
    `${contextLabel}: 頁面水平寬度不可超出視窗 (${metrics.docWidth} > ${metrics.winWidth})`
  ).toBeLessThanOrEqual(metrics.winWidth);

  expect(
    metrics.mainOverflowY,
    `${contextLabel}: 中央互動區內容不可被裁切或需內部捲動 (overflow=${metrics.mainOverflowY}px)`
  ).toBeLessThanOrEqual(2);

  if (metrics.feedbackTop !== null) {
    expect(
      metrics.feedbackTop,
      `${contextLabel}: 工程師提示列不得與頂部導覽列重疊`
    ).toBeGreaterThanOrEqual(metrics.headerBottom - 1);
  }

  expect(
    metrics.undersizedButtons,
    `${contextLabel}: 所有可見互動按鈕與油桶格子點擊熱區皆須 >= 48x48px`
  ).toEqual([]);
}

for (const vp of VIEWPORTS) {
  test(`全關卡版面與逐格點擊熱區檢查：${vp.name} (${vp.width}x${vp.height})`, async ({ page }) => {
    await page.setViewportSize({ width: vp.width, height: vp.height });

    // 1. 首頁與 F1 車庫
    await page.goto('/');
    await expect(page.getByTestId('home-page-root')).toBeVisible();
    await assertNoVerticalScrollAndTouchTargets(page, `${vp.name} 首頁車庫`);

    // 2. 關卡 1【油箱裝填手】：驗證逐格點油 + 直式分數步進器 + 答錯才提示
    await page.locator('#btn-enter-stage-1').click();
    await page.locator('#btn-mission-start').click();
    await page.getByTestId('s1-barrel-0-cell-1').click();
    await page.getByTestId('s1-barrel-0-cell-2').click();
    await page.getByTestId('s1-barrel-0-cell-3').click();
    await page.waitForTimeout(240);
    await assertNoVerticalScrollAndTouchTargets(page, `${vp.name} 關卡 1 逐格點油區`);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, `${vp.name}-stage1-play.png`) });

    // 3. 關卡 2【排位賽油量對決】：測試回合 1（雙車 3 桶）、回合 3（雙車 4 桶 6 格）與回合 4（橫向 8 格）
    await page.goto('/#/unit/math-4a-unit09/stage/stage-2');
    await page.locator('#btn-mission-start').click();
    await page.getByTestId('interactive-sealed-s2-blue-0').click();
    await page.waitForTimeout(240);
    await assertNoVerticalScrollAndTouchTargets(page, `${vp.name} 關卡 2 回合 1 開桶比大小`);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, `${vp.name}-stage2-play.png`) });

    // 快速通過回合 1、2 檢查最密集的回合 3（雙方各 4 支 6 格桶）與回合 4（3 支橫向 8 格桶）
    await page.locator('#btn-compare-lt').click();
    await page.locator('#btn-next-step-stage2').click();
    await page.locator('#btn-mission-start').click();
    await page.locator('#btn-compare-eq').click();
    await page.locator('#btn-next-step-stage2').click();
    await page.locator('#btn-mission-start').click();
    await page.waitForTimeout(240);
    await assertNoVerticalScrollAndTouchTargets(page, `${vp.name} 關卡 2 回合 3（雙車 4×6 格）`);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, `${vp.name}-stage2-q3.png`) });

    await page.locator('#btn-compare-gt').click();
    await page.locator('#btn-next-step-stage2').click();
    await page.locator('#btn-mission-start').click();
    await page.getByTestId('interactive-sealed-s2-conv-0').click();
    await page.waitForTimeout(240);
    await assertNoVerticalScrollAndTouchTargets(page, `${vp.name} 關卡 2 回合 4（橫向 8 格桶）`);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, `${vp.name}-stage2-q4.png`) });

    // 4. 關卡 3【進站加油與衝刺耗油】：檢查逐格點油與雙行答錯提示
    await page.goto('/#/unit/math-4a-unit09/stage/stage-3');
    await page.locator('#btn-mission-start').click();
    await page.getByTestId('barrel-1-cell-6').click();
    await page.getByTestId('barrel-2-cell-1').click();
    await page.getByTestId('barrel-2-cell-2').click();
    await page.getByTestId('barrel-2-cell-3').click();
    await page.waitForTimeout(240);
    await assertNoVerticalScrollAndTouchTargets(page, `${vp.name} 關卡 3 逐格點擊補油區`);
    await page.locator('#btn-submit-stage3').click();
    await page.waitForTimeout(240);
    await assertNoVerticalScrollAndTouchTargets(page, `${vp.name} 關卡 3 答錯提示狀態`);

    // 5. 關卡 4【衝刺賽油量精算師】：檢查 5 格逐格點油 + 賽道條，以及第 3 題橫向 7 格與 21 細格拋錨對照
    await page.goto('/#/unit/math-4a-unit09/stage/stage-4');
    await page.locator('#btn-mission-start').click();
    await page.getByTestId('s4-barrel-0-cell-1').click();
    await page.getByTestId('s4-barrel-0-cell-2').click();
    await page.getByTestId('s4-barrel-0-cell-3').click();
    await page.waitForTimeout(240);
    await assertNoVerticalScrollAndTouchTargets(page, `${vp.name} 關卡 4 題目 1（5 格逐格點油）`);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, `${vp.name}-stage4-play.png`) });

    // 完成題 1、題 2 進入題 3 檢查橫向 7 格油桶與 6/21 切細格拋錨動畫版面
    await page.getByTestId('s4-barrel-0-cell-4').click();
    await page.getByTestId('s4-barrel-0-cell-5').click();
    for (let c = 1; c <= 5; c++) await page.getByTestId(`s4-barrel-1-cell-${c}`).click();
    await page.getByTestId('s4-barrel-2-cell-1').click();
    await page.getByTestId('s4-barrel-2-cell-2').click();
    await page.locator('#s4-ans-whole-inc').click();
    await page.locator('#s4-ans-whole-inc').click();
    await page.locator('#s4-ans-num-inc').click();
    await page.locator('#s4-ans-num-inc').click();
    await page.locator('#btn-submit-stage4').click();
    await page.locator('#btn-next-step-stage4').click();

    await page.locator('#btn-mission-start').click();
    for (let b = 0; b < 3; b++) {
      for (let c = 1; c <= 4; c++) await page.getByTestId(`s4-barrel-${b}-cell-${c}`).click();
    }
    for (let c = 1; c <= 3; c++) await page.getByTestId(`s4-barrel-3-cell-${c}`).click();
    for (let i = 0; i < 3; i++) {
      await page.locator('#s4-ans-whole-inc').click();
      await page.locator('#s4-ans-num-inc').click();
    }
    await page.locator('#btn-submit-stage4').click();
    await page.locator('#btn-next-step-stage4').click();

    await page.locator('#btn-mission-start').click();
    await page.getByTestId('s4-barrel-0-cell-1').click();
    await page.getByTestId('s4-barrel-0-cell-2').click();
    await page.waitForTimeout(240);
    await assertNoVerticalScrollAndTouchTargets(page, `${vp.name} 關卡 4 題目 3（橫向 7 格油桶）`);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, `${vp.name}-stage4-q3.png`) });

    // 觸發 6/21 迷思拋錨動畫確認零捲動
    await page.locator('#btn-opt-trap-21').click();
    await page.locator('#btn-submit-stage4-trap').click();
    await page.waitForTimeout(250);
    await assertNoVerticalScrollAndTouchTargets(page, `${vp.name} 關卡 4 題目 3（6/21 拋錨對照）`);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, `${vp.name}-stage4-trap21.png`) });
  });
}
