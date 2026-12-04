import path from 'node:path';
import { expect, test, type Page } from '@playwright/test';

const SCREENSHOT_DIR =
  process.env.LAYOUT_SCREENSHOT_DIR ||
  '/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/110d69a8-25ee-4668-a863-13bc59fa14ea/scratch/screenshots';

const VIEWPORTS = [
  { name: 'tablet-1024x768', width: 1024, height: 768 },
  { name: 'desktop-1440x900', width: 1440, height: 900 },
] as const;

async function assertNoVerticalScrollTouchAndZeroTooltips(
  page: Page,
  contextLabel: string,
  checkZeroSvgTooltips: boolean = false
) {
  const metrics = await page.evaluate((checkTooltips) => {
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

    const svgTooltipCount = checkTooltips
      ? document.querySelectorAll('svg title, svg [title], [data-tooltip]').length
      : 0;

    return {
      docScroll,
      winHeight,
      docWidth,
      winWidth,
      mainOverflowY,
      headerBottom: headerRect?.bottom ?? 0,
      feedbackTop: feedbackRect?.top ?? null,
      undersizedButtons,
      svgTooltipCount,
    };
  }, checkZeroSvgTooltips);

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
    `${contextLabel}: 所有可見互動按鈕熱區皆須 >= 48x48px`
  ).toEqual([]);

  if (checkZeroSvgTooltips) {
    expect(
      metrics.svgTooltipCount,
      `${contextLabel}: 統計圖 SVG 嚴禁任何 <title> 或 Tooltip 洩題元素`
    ).toBe(0);
  }
}

async function typeIntOnPad(page: Page, prefix: string, value: number) {
  for (const ch of String(value)) {
    await page.getByTestId(`${prefix}-key-${ch}`).click();
  }
}

for (const vp of VIEWPORTS) {
  test(`五單元學習大廳與第 6～10 單元單屏零捲動及零 Tooltip 檢查：${vp.name} (${vp.width}x${vp.height})`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: vp.width, height: vp.height });

    // 1. 五單元學習大廳（依課本順序上 3 下 2 顯示第 6、7、8、9、10 單元）
    await page.goto('/');
    await expect(page.getByTestId('multi-unit-lobby')).toBeVisible();
    await expect(page.getByTestId('lobby-unit-card-math-4a-unit06')).toBeVisible();
    await expect(page.getByTestId('lobby-unit-card-math-4a-unit07')).toBeVisible();
    await expect(page.getByTestId('lobby-unit-card-math-4a-unit08')).toBeVisible();
    await expect(page.getByTestId('lobby-unit-card-math-4a-unit09')).toBeVisible();
    await expect(page.getByTestId('lobby-unit-card-math-4a-unit10')).toBeVisible();
    await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} 五單元學習大廳`);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-5unit-lobby.png`),
    });

    // 2. 第 6、7、8、9 單元大廳迴歸確認（含頂部五單元快速切換列）
    for (const [unitId, testId] of [
      ['math-4a-unit06', 'unit06-hub-root'],
      ['math-4a-unit07', 'unit07-hub-root'],
      ['math-4a-unit08', 'unit08-hub-root'],
      ['math-4a-unit09', 'badge-card-stage-5'],
    ] as const) {
      await page.goto(`/#/unit/${unitId}`);
      await expect(page.getByTestId(testId)).toBeVisible();
      await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} ${unitId} 大廳`);
    }

    // 3. 第 10 單元棒球數據情報室大廳
    await page.goto('/#/unit/math-4a-unit10');
    await expect(page.getByTestId('unit10-hub-root')).toBeVisible();
    await expect(page.getByTestId('u10-badge-slot-stage-5')).toBeVisible();
    await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} 第 10 單元情報室大廳`);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-unit10-hub.png`),
    });

    // 4. 第 10 單元關卡 1【球探看圖入門】
    await page.goto('/?r=u10s1#/unit/math-4a-unit10/stage/stage-1');
    await page.locator('#btn-mission-start').click();
    await typeIntOnPad(page, 'u10-s1-numpad', 1);
    await page.locator('#btn-submit-u10-stage1').click();
    await page.waitForTimeout(180);
    await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} 第 10 單元關卡 1`, true);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-unit10-stage1.png`),
    });

    // 5. 第 10 單元關卡 2【安打長條繪圖師】
    await page.goto('/?r=u10s2#/unit/math-4a-unit10/stage/stage-2');
    await page.locator('#btn-mission-start').click();
    await page.getByTestId('u10-s2-inc-0').click();
    await page.getByTestId('u10-s2-inc-0').click();
    await page.getByTestId('u10-s2-inc-1').click();
    await page.locator('#btn-submit-u10-stage2').click();
    await page.waitForTimeout(180);
    await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} 第 10 單元關卡 2`, true);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-unit10-stage2.png`),
    });

    // 6. 第 10 單元關卡 3【王牌投手球速折線圖】
    await page.goto('/?r=u10s3#/unit/math-4a-unit10/stage/stage-3');
    await page.locator('#btn-mission-start').click();
    await page.waitForTimeout(180);
    await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} 第 10 單元關卡 3`, true);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-unit10-stage3.png`),
    });

    // 7. 第 10 單元關卡 4【主客場雙強對決圖】
    await page.goto('/?r=u10s4#/unit/math-4a-unit10/stage/stage-4');
    await page.locator('#btn-mission-start').click();
    await page.waitForTimeout(180);
    await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} 第 10 單元關卡 4`, true);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-unit10-stage4.png`),
    });

    // 8. 第 10 單元關卡 5【球團總經理邏輯挑戰室】（完整走訪 3 種題型）
    await page.goto('/?r=u10s5#/unit/math-4a-unit10/stage/stage-5');
    await page.locator('#btn-mission-start').click();

    // 題型 1：菜鳥播報員抓錯偵探
    await expect(page.getByTestId('u10-s5-announcer')).toBeVisible();
    await page.getByTestId('u10-s5-verdict-false').click();
    for (let i = 0; i < 3; i++) {
      const btn = page.getByTestId(`u10-s5-reason-${i}`);
      if ((await btn.getAttribute('data-correct')) === 'true') {
        await btn.click();
        break;
      }
    }
    await page.locator('#btn-submit-u10-stage5').click();
    await page.waitForTimeout(180);
    await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} 第 10 單元關卡 5 題型 1`, true);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-unit10-stage5-announcer.png`),
    });
    await page.locator('#btn-next-u10-stage5').click();

    // 題型 2：墨水汙損數據倒推
    await expect(page.getByTestId('u10-s5-ink')).toBeVisible();
    await page.waitForTimeout(180);
    await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} 第 10 單元關卡 5 題型 2`, true);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-unit10-stage5-ink.png`),
    });
    const inkAns = Number(await page.getByTestId('u10-s5-ink').getAttribute('data-answer'));
    await typeIntOnPad(page, 'u10-s5-numpad', inkAns);
    await page.locator('#btn-submit-u10-stage5').click();
    await page.locator('#btn-next-u10-stage5').click();

    // 題型 3：訓練目標長條圖規劃總監
    await expect(page.getByTestId('u10-s5-planner')).toBeVisible();
    await page.getByTestId('u10-s5-plan-inc-0').click();
    await page.getByTestId('u10-s5-plan-inc-0').click();
    await page.getByTestId('u10-s5-plan-inc-1').click();
    await page.waitForTimeout(180);
    await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} 第 10 單元關卡 5 題型 3`, true);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-unit10-stage5-planner.png`),
    });
  });
}
