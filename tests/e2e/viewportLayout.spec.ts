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
  test(`跨科學習大廳（數學第 6～10 單元＋自然第 3 單元）單屏零捲動及零 Tooltip 檢查：${vp.name} (${vp.width}x${vp.height})`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: vp.width, height: vp.height });

    // 1. 跨科學習大廳：數學分頁（第 6～10 單元）＋自然分頁（第 3 單元《光和能源》）
    await page.goto('/');
    await expect(page.getByTestId('multi-unit-lobby')).toBeVisible();
    await expect(page.getByTestId('subject-tab-math')).toBeVisible();
    await expect(page.getByTestId('subject-tab-science')).toBeVisible();
    await expect(page.getByTestId('lobby-unit-card-math-4a-unit06')).toBeVisible();
    await expect(page.getByTestId('lobby-unit-card-math-4a-unit07')).toBeVisible();
    await expect(page.getByTestId('lobby-unit-card-math-4a-unit08')).toBeVisible();
    await expect(page.getByTestId('lobby-unit-card-math-4a-unit09')).toBeVisible();
    await expect(page.getByTestId('lobby-unit-card-math-4a-unit10')).toBeVisible();
    const card6Box = await page.getByTestId('lobby-unit-card-math-4a-unit06').boundingBox();
    const card9Box = await page.getByTestId('lobby-unit-card-math-4a-unit09').boundingBox();
    expect(card6Box).not.toBeNull();
    expect(card9Box).not.toBeNull();
    expect(
      card6Box!.y + card6Box!.height,
      `${vp.name}: 數學大廳第一排卡片底部不得與第二排重疊`
    ).toBeLessThanOrEqual(card9Box!.y + 1);
    await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} 跨科大廳（數學分頁）`, true);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-lobby-math.png`),
    });

    await page.getByTestId('subject-tab-science').click();
    await expect(page.getByTestId('lobby-unit-card-science-4a-unit03')).toBeVisible();
    await expect(page.getByTestId('science-upcoming-card')).toBeVisible();
    await page.waitForTimeout(80);
    await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} 跨科大廳（自然分頁）`, true);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-lobby-science.png`),
    });

    // 2. 第 6、7、8、9、10 數學單元大廳迴歸確認
    for (const [unitId, testId] of [
      ['math-4a-unit06', 'unit06-hub-root'],
      ['math-4a-unit07', 'unit07-hub-root'],
      ['math-4a-unit08', 'unit08-hub-root'],
      ['math-4a-unit09', 'badge-card-stage-5'],
      ['math-4a-unit10', 'unit10-hub-root'],
    ] as const) {
      await page.goto(`/#/unit/${unitId}`);
      await expect(page.getByTestId(testId)).toBeVisible();
      await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} ${unitId} 大廳`);
    }

    // 3. 南一四上自然第 3 單元《光和能源》光能基地大廳
    await page.goto('/#/unit/science-4a-unit03');
    await expect(page.getByTestId('sci-unit03-hub-root')).toBeVisible();
    await expect(page.getByTestId('sci3-badge-slot-stage-5')).toBeVisible();
    await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} 自然第 3 單元光能基地大廳`, true);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-sci3-hub.png`),
    });

    // 4. 自然第 3 單元關卡 1【影子方向實驗桌】
    await page.goto('/?r=sci3s1#/unit/science-4a-unit03/stage/stage-1');
    await page.locator('#btn-mission-start').click();
    await page.getByTestId('sci3-s1-light-left_low').click();
    await page.locator('#btn-submit-sci3-stage1').click();
    await page.waitForTimeout(160);
    await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} 自然第 3 單元關卡 1`, true);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-sci3-stage1.png`),
    });

    // 5. 自然第 3 單元關卡 2【精靈神殿鏡面迷宮】
    await page.goto('/?r=sci3s2#/unit/science-4a-unit03/stage/stage-2');
    await page.locator('#btn-mission-start').click();
    await page.locator('#btn-fire-beam').click();
    await page.waitForTimeout(160);
    await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} 自然第 3 單元關卡 2`, true);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-sci3-stage2.png`),
    });

    // 6. 自然第 3 單元關卡 3【太陽能賽車充電站】
    await page.goto('/?r=sci3s3#/unit/science-4a-unit03/stage/stage-3');
    await page.locator('#btn-mission-start').click();
    await page.waitForTimeout(160);
    await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} 自然第 3 單元關卡 3`, true);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-sci3-stage3.png`),
    });

    // 7. 自然第 3 單元關卡 4【低碳小鎮能源調度】
    await page.goto('/?r=sci3s4#/unit/science-4a-unit03/stage/stage-4');
    await page.locator('#btn-mission-start').click();
    await page.waitForTimeout(160);
    await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} 自然第 3 單元關卡 4`, true);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-sci3-stage4.png`),
    });

    // 8. 自然第 3 單元關卡 5【首席科學家邏輯挑戰室】（完整走訪 3 種題型）
    await page.goto('/?r=sci3s5#/unit/science-4a-unit03/stage/stage-5');
    await page.locator('#btn-mission-start').click();

    // (a) 菜鳥助手抓錯偵探
    await expect(page.getByTestId('sci3-s5-myth')).toBeVisible();
    await page.getByTestId('sci3-s5-verdict-wrong').click();
    for (let i = 0; i < 3; i++) {
      const btn = page.getByTestId(`sci3-s5-reason-${i}`);
      if ((await btn.getAttribute('data-correct')) === 'true') {
        await btn.click();
        break;
      }
    }
    await page.locator('#btn-submit-sci3-stage5').click();
    await page.waitForTimeout(160);
    await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} 自然第 3 單元關卡 5 題型 1`, true);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-sci3-stage5-myth.png`),
    });
    await page.locator('#btn-next-sci3-stage5').click();
    await page.locator('#btn-mission-start').click();

    // (b) 暗房光影逆向推理
    const darkroom = page.getByTestId('sci3-s5-darkroom');
    await expect(darkroom).toBeVisible();
    const subKind = await darkroom.getAttribute('data-subkind');
    const expectedDr = await darkroom.getAttribute('data-expected');
    if (subKind === 'mystery_box') {
      await page
        .getByTestId(`sci3-s5-box-mirror-${expectedDr === '/' ? 'slash' : 'backslash'}`)
        .click();
    } else {
      await page.getByTestId(`sci3-s5-shadow-${expectedDr}`).click();
    }
    await page.locator('#btn-submit-sci3-stage5').click();
    await page.waitForTimeout(160);
    await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} 自然第 3 單元關卡 5 題型 2`, true);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-sci3-stage5-darkroom.png`),
    });
    await page.locator('#btn-next-sci3-stage5').click();
    await page.locator('#btn-mission-start').click();

    // (c) 低碳小鎮供電總監
    await expect(page.getByTestId('sci3-s5-power-director')).toBeVisible();
    await page.getByTestId('sci3-s5-inc-solar').click();
    await page.getByTestId('sci3-s5-inc-hydro').click();
    await page.locator('#btn-submit-sci3-stage5').click();
    await page.waitForTimeout(160);
    await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} 自然第 3 單元關卡 5 題型 3`, true);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-sci3-stage5-power.png`),
    });

    // 9. 保留第 10 單元代表關卡迴歸驗證
    await page.goto('/?r=u10s1#/unit/math-4a-unit10/stage/stage-1');
    await page.locator('#btn-mission-start').click();
    await typeIntOnPad(page, 'u10-s1-numpad', 1);
    await page.locator('#btn-submit-u10-stage1').click();
    await page.waitForTimeout(160);
    await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} 數學第 10 單元關卡 1 迴歸`, true);
  });
}
