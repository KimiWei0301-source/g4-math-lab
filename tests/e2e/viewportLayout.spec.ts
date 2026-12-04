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
      `${contextLabel}: 提示列不得與頂部導覽列重疊`
    ).toBeGreaterThanOrEqual(metrics.headerBottom - 1);
  }

  expect(
    metrics.undersizedButtons,
    `${contextLabel}: 所有可見互動按鈕與釘板格點熱區皆須 >= 48x48px`
  ).toEqual([]);
}

for (const vp of VIEWPORTS) {
  test(`三單元學習大廳與第 6、8、9 單元單屏零捲動檢查：${vp.name} (${vp.width}x${vp.height})`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: vp.width, height: vp.height });

    // 1. 三單元學習大廳（依序顯示第 6、8、9 單元）
    await page.goto('/');
    await expect(page.getByTestId('multi-unit-lobby')).toBeVisible();
    await expect(page.getByTestId('lobby-unit-card-math-4a-unit06')).toBeVisible();
    await expect(page.getByTestId('lobby-unit-card-math-4a-unit08')).toBeVisible();
    await expect(page.getByTestId('lobby-unit-card-math-4a-unit09')).toBeVisible();
    await assertNoVerticalScrollAndTouchTargets(page, `${vp.name} 三單元學習大廳`);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-3unit-lobby.png`),
    });

    // 2. 第 8、9 單元大廳迴歸確認
    await page.goto('/#/unit/math-4a-unit08');
    await expect(page.getByTestId('unit08-hub-root')).toBeVisible();
    await assertNoVerticalScrollAndTouchTargets(page, `${vp.name} 第 8 單元指揮中心`);

    await page.goto('/#/unit/math-4a-unit09');
    await expect(page.getByTestId('badge-card-stage-5')).toBeVisible();
    await assertNoVerticalScrollAndTouchTargets(page, `${vp.name} 第 9 單元車庫`);

    // 3. 第 6 單元精靈護盾鍛造所大廳
    await page.goto('/#/unit/math-4a-unit06');
    await expect(page.getByTestId('unit06-hub-root')).toBeVisible();
    await expect(page.getByTestId('u6-badge-card-stage-5')).toBeVisible();
    await assertNoVerticalScrollAndTouchTargets(page, `${vp.name} 第 6 單元鍛造所`);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-unit06-hub.png`),
    });

    // 4. 第 6 單元關卡 1【護盾邊長鍛造爐】
    await page.goto('/?r=u6s1#/unit/math-4a-unit06/stage/stage-1');
    await page.locator('#btn-mission-start').click();
    await page.getByTestId('u6-s1-edge-0').click();
    await page.getByTestId('u6-s1-edge-1').click();
    await page.getByTestId('u6-s1-edge-2').click();
    await page.waitForTimeout(200);
    await assertNoVerticalScrollAndTouchTargets(page, `${vp.name} 第 6 單元關卡 1`);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-unit06-stage1.png`),
    });

    // 5. 第 6 單元關卡 2【角度雷達道館】（測試 90° 角尺與答錯最大角亮標）
    await page.goto('/?r=u6s2#/unit/math-4a-unit06/stage/stage-2');
    await page.locator('#btn-mission-start').click();
    await page.getByTestId('u6-s2-vertex-0').click();
    await page.getByTestId('u6-s2-type-acute').click();
    await page.locator('#btn-submit-u6-stage2').click();
    await page.waitForTimeout(220);
    await assertNoVerticalScrollAndTouchTargets(page, `${vp.name} 第 6 單元關卡 2`);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-unit06-stage2.png`),
    });

    // 6. 第 6 單元關卡 3【雙重屬性進化釘板】（7×7 釘板每點 >= 50×50px）
    await page.goto('/?r=u6s3#/unit/math-4a-unit06/stage/stage-3');
    await page.locator('#btn-mission-start').click();
    await page.getByTestId('u6-s3-peg-1-1').click();
    await page.getByTestId('u6-s3-peg-5-1').click();
    await page.getByTestId('u6-s3-peg-1-5').click();
    await page.locator('#btn-submit-u6-stage3').click();
    await page.waitForTimeout(220);
    await assertNoVerticalScrollAndTouchTargets(page, `${vp.name} 第 6 單元關卡 3（7×7 釘板）`);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-unit06-stage3.png`),
    });

    // 7. 第 6 單元關卡 4【全等護盾疊合祭壇】
    await page.goto('/?r=u6s4#/unit/math-4a-unit06/stage/stage-4');
    await page.locator('#btn-mission-start').click();
    await page.getByTestId('u6-s4-rotate').click();
    await page.getByTestId('u6-s4-overlay-btn').click();
    await page.waitForTimeout(220);
    await assertNoVerticalScrollAndTouchTargets(page, `${vp.name} 第 6 單元關卡 4（疊合祭壇）`);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-unit06-stage4.png`),
    });

    // 8. 第 6 單元關卡 5【道館館主邏輯挑戰室】（完整走訪 3 種題型）
    await page.goto('/?r=u6s5#/unit/math-4a-unit06/stage/stage-5');

    // 題型 1：菜鳥訓練家抓錯偵探
    await page.locator('#btn-mission-start').click();
    await expect(page.getByTestId('u6-stage5-myth-board')).toBeVisible();
    await page.getByTestId('u6-s5-verdict-false').click();
    await page.getByTestId('u6-s5-reason-correct').click();
    await page.locator('#btn-submit-u6-stage5').click();
    await page.waitForTimeout(200);
    await assertNoVerticalScrollAndTouchTargets(page, `${vp.name} 第 6 單元關卡 5 題型 1`);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-unit06-stage5-myth.png`),
    });
    await page.locator('#btn-next-u6-stage5').click();

    // 題型 2：神秘護盾線索推理（排除法）
    await page.locator('#btn-mission-start').click();
    await expect(page.getByTestId('u6-stage5-clue-board')).toBeVisible();
    await page.getByTestId('u6-s5-elim-0').click();
    await page.waitForTimeout(200);
    await assertNoVerticalScrollAndTouchTargets(page, `${vp.name} 第 6 單元關卡 5 題型 2`);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-unit06-stage5-clue.png`),
    });

    // 逐張嘗試鎖定找出唯一真身以進入題型 3
    for (let idx = 0; idx < 4; idx++) {
      if (await page.locator('#btn-next-u6-stage5').isVisible()) break;
      await page.getByTestId(`u6-s5-pick-${idx}`).click();
      await page.locator('#btn-submit-u6-stage5').click();
    }
    await expect(page.locator('#btn-next-u6-stage5')).toBeVisible();
    await page.locator('#btn-next-u6-stage5').click();

    // 題型 3：釘板多條件鍛造總監
    await page.locator('#btn-mission-start').click();
    await expect(page.getByTestId('u6-stage5-pegboard-board')).toBeVisible();
    await page.getByTestId('u6-s5-peg-1-1').click();
    await page.getByTestId('u6-s5-peg-4-1').click();
    await page.getByTestId('u6-s5-peg-1-4').click();
    await page.locator('#btn-submit-u6-stage5').click();
    await page.waitForTimeout(220);
    await assertNoVerticalScrollAndTouchTargets(page, `${vp.name} 第 6 單元關卡 5 題型 3`);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-unit06-stage5-pegboard.png`),
    });
  });
}
