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
    `${contextLabel}: 所有可見互動按鈕點擊熱區皆須 >= 48x48px`
  ).toEqual([]);
}

for (const vp of VIEWPORTS) {
  test(`版面與觸控熱區檢查：${vp.name} (${vp.width}x${vp.height})`, async ({ page }) => {
    await page.setViewportSize({ width: vp.width, height: vp.height });

    // 1. 首頁與 F1 車庫
    await page.goto('/');
    await expect(page.getByTestId('home-page-root')).toBeVisible();
    await assertNoVerticalScrollAndTouchTargets(page, `${vp.name} 首頁車庫`);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, `${vp.name}-home.png`) });

    // 2. 關卡 1【油箱裝填手】
    await page.locator('#btn-enter-stage-1').click();
    await expect(page.getByTestId('mission-card-overlay')).toBeVisible();
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, `${vp.name}-stage1-mission.png`) });
    await page.locator('#btn-mission-start').click();
    await page.locator('#btn-pour-cell').click();
    await page.locator('#btn-pour-cell').click();
    await page.locator('#btn-pour-cell').click();
    await assertNoVerticalScrollAndTouchTargets(page, `${vp.name} 關卡 1 操作區`);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, `${vp.name}-stage1-play.png`) });

    // 3. 關卡 2【排位賽油量對決】
    await page.goto('/#/unit/math-4a-unit09/stage/stage-2');
    await page.locator('#btn-mission-start').click();
    await assertNoVerticalScrollAndTouchTargets(page, `${vp.name} 關卡 2 比大小區`);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, `${vp.name}-stage2-play.png`) });

    // 4. 關卡 3【進站加油與衝刺耗油】（檢查逐格可點擊油桶每一小格 >=48x48px 與答錯提示時單屏不捲動）
    await page.goto('/#/unit/math-4a-unit09/stage/stage-3');
    await page.locator('#btn-mission-start').click();
    await page.getByTestId('barrel-1-cell-6').click();
    await page.getByTestId('barrel-2-cell-1').click();
    await page.getByTestId('barrel-2-cell-2').click();
    await page.getByTestId('barrel-2-cell-3').click();
    await assertNoVerticalScrollAndTouchTargets(page, `${vp.name} 關卡 3 逐格點擊補油區`);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, `${vp.name}-stage3-play.png`) });

    // 觸發一次答錯提示，確認雙行工程師提示下仍維持單屏不捲動
    await page.locator('#btn-submit-stage3').click();
    await page.waitForTimeout(220);
    await assertNoVerticalScrollAndTouchTargets(page, `${vp.name} 關卡 3 答錯提示狀態`);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, `${vp.name}-stage3-hint.png`) });

    // 5. 關卡 4【衝刺賽油量精算師】（含賽道條 + 油桶 + 直式分數步進器）
    await page.goto('/#/unit/math-4a-unit09/stage/stage-4');
    await page.locator('#btn-mission-start').click();
    await page.locator('#btn-s4-add-lap').click();
    await page.locator('#btn-s4-add-lap').click();
    await assertNoVerticalScrollAndTouchTargets(page, `${vp.name} 關卡 4 衝刺累加區`);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, `${vp.name}-stage4-play.png`) });

    // 6. 長按 1 秒開啟右上角「家長小筆記」抽屜驗證
    const parentBtn = page.locator('#btn-parent-notes');
    const box = await parentBtn.boundingBox();
    expect(box).not.toBeNull();
    await page.mouse.move(box!.x + box!.width / 2, box!.y + box!.height / 2);
    await page.mouse.down();
    await page.waitForTimeout(1050);
    await page.mouse.up();
    await expect(page.getByTestId('parent-notes-drawer')).toBeVisible();
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, `${vp.name}-parent-drawer.png`) });
  });
}
