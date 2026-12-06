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
  test(`三科跨科學習大廳（數學第 6～10 單元＋自然第 3、4 單元＋社會第 3、4 單元）單屏零捲動及零 Tooltip 檢查：${vp.name} (${vp.width}x${vp.height})`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: vp.width, height: vp.height });

    // 1. 三科學習大廳：數學｜自然｜社會分頁檢查
    await page.goto('/');
    await expect(page.getByTestId('multi-unit-lobby')).toBeVisible();
    await expect(page.getByTestId('subject-tab-math')).toBeVisible();
    await expect(page.getByTestId('subject-tab-science')).toBeVisible();
    await expect(page.getByTestId('subject-tab-social')).toBeVisible();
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
    await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} 三科大廳（數學分頁）`, true);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-lobby-math.png`),
    });

    await page.getByTestId('subject-tab-science').click();
    await expect(page.getByTestId('lobby-unit-card-science-4a-unit03')).toBeVisible();
    await expect(page.getByTestId('lobby-unit-card-science-4a-unit04')).toBeVisible();
    const sci3Box = await page.getByTestId('lobby-unit-card-science-4a-unit03').boundingBox();
    const sci4Box = await page.getByTestId('lobby-unit-card-science-4a-unit04').boundingBox();
    expect(sci3Box).not.toBeNull();
    expect(sci4Box).not.toBeNull();
    expect(
      sci3Box!.x + sci3Box!.width,
      `${vp.name}: 自然大廳第 3、4 單元卡片不得水平重疊`
    ).toBeLessThanOrEqual(sci4Box!.x + 1);
    await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} 三科大廳（自然雙單元分頁）`, true);

    await page.getByTestId('subject-tab-social').click();
    await expect(page.getByTestId('lobby-unit-card-social-4a-unit03')).toBeVisible();
    await expect(page.getByTestId('lobby-unit-card-social-4a-unit04')).toBeVisible();
    await expect(page.getByTestId('social-upcoming-card')).toHaveCount(0);
    await expect(page.getByTestId('multi-unit-lobby')).toContainText('0 ∕ 45');
    const soc3Box = await page.getByTestId('lobby-unit-card-social-4a-unit03').boundingBox();
    const soc4Box = await page.getByTestId('lobby-unit-card-social-4a-unit04').boundingBox();
    expect(soc3Box).not.toBeNull();
    expect(soc4Box).not.toBeNull();
    expect(
      soc3Box!.x + soc3Box!.width,
      `${vp.name}: 社會大廳第 3、4 單元卡片不得水平重疊`
    ).toBeLessThanOrEqual(soc4Box!.x + 1);
    await page.waitForTimeout(80);
    await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} 三科大廳（社會雙單元分頁）`, true);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-lobby-social-dual.png`),
    });

    // 2. 既有 8 大單元大廳迴歸確認（數學 6～10、自然 3～4、社會 3）
    for (const [unitId, testId] of [
      ['math-4a-unit06', 'unit06-hub-root'],
      ['math-4a-unit07', 'unit07-hub-root'],
      ['math-4a-unit08', 'unit08-hub-root'],
      ['math-4a-unit09', 'badge-card-stage-5'],
      ['math-4a-unit10', 'unit10-hub-root'],
      ['science-4a-unit03', 'sci-unit03-hub-root'],
      ['science-4a-unit04', 'sci-unit04-hub-root'],
      ['social-4a-unit03', 'soc-unit03-hub-root'],
    ] as const) {
      await page.goto(`/#/unit/${unitId}`);
      await expect(page.getByTestId(testId)).toBeVisible();
      await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} ${unitId} 大廳`);
    }

    // 3. 康軒四上社會第 4 單元《家鄉的作息、節慶與節日》策展室大廳
    await page.goto('/#/unit/social-4a-unit04');
    await expect(page.getByTestId('soc-unit04-hub-root')).toBeVisible();
    await expect(page.getByTestId('soc4-badge-slot-stage-5')).toBeVisible();
    await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} 社會第 4 單元策展室大廳`, true);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-soc4-hub.png`),
    });

    // 4. 社會第 4 單元關卡 1【古今時鐘對照室】（圓盤判讀＋作息分類）
    await page.goto('/?r=soc4s1#/unit/social-4a-unit04/stage/stage-1');
    await page.locator('#btn-mission-start').click();
    await page.waitForTimeout(120);
    await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} 社會第 4 單元關卡 1（圓盤）`, true);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-soc4-stage1-clock.png`),
    });
    // 前進到第 3 題作息分類確認單屏
    for (let s = 0; s < 2; s++) {
      await page.locator('[data-testid^="soc4-s1-opt-"][data-correct="true"]').click();
      await page.locator('#btn-submit-soc4-stage1').click();
      await page.locator('#btn-next-soc4-stage1').click();
      await page.locator('#btn-mission-start').click();
    }
    await page.waitForTimeout(100);
    await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} 社會第 4 單元關卡 1（分類）`, true);

    // 5. 社會第 4 單元關卡 2【原漢節慶因果推理館】
    await page.goto('/?r=soc4s2#/unit/social-4a-unit04/stage/stage-2');
    await page.locator('#btn-mission-start').click();
    await page.locator('[data-testid^="soc4-s2-opt-"][data-correct="false"]').first().click();
    await page.locator('#btn-submit-soc4-stage2').click();
    await expect(page.getByTestId('soc4-s2-env-keywords')).toBeVisible();
    await page.waitForTimeout(120);
    await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} 社會第 4 單元關卡 2`, true);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-soc4-stage2.png`),
    });

    // 6. 社會第 4 單元關卡 3【國曆 vs 農曆行事曆解謎】
    await page.goto('/?r=soc4s3#/unit/social-4a-unit04/stage/stage-3');
    await page.locator('#btn-mission-start').click();
    await page.waitForTimeout(120);
    await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} 社會第 4 單元關卡 3（雙軌分類）`, true);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-soc4-stage3-sort.png`),
    });

    // 7. 社會第 4 單元關卡 4【家鄉歲時展覽策劃台】
    await page.goto('/?r=soc4s4#/unit/social-4a-unit04/stage/stage-4');
    await page.locator('#btn-mission-start').click();
    await page.waitForTimeout(120);
    await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} 社會第 4 單元關卡 4`, true);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-soc4-stage4.png`),
    });

    // 8. 社會第 4 單元關卡 5【家鄉策展總監邏輯挑戰室】（完整走訪 a / b / c 三大題型）
    await page.goto('/?r=soc4s5#/unit/social-4a-unit04/stage/stage-5');
    await page.locator('#btn-mission-start').click();

    // (a) 菜鳥編輯抓錯偵探
    await expect(page.getByTestId('soc4-s5-myth')).toBeVisible();
    await page.getByTestId('soc4-s5-verdict-wrong').click();
    await page.locator('[data-testid^="soc4-s5-reason-"][data-correct="true"]').click();
    await page.locator('#btn-submit-soc4-stage5').click();
    await page.waitForTimeout(120);
    await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} 社會第 4 單元關卡 5 題型 1`, true);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-soc4-stage5-myth.png`),
    });
    await page.locator('#btn-next-soc4-stage5').click();
    await page.locator('#btn-mission-start').click();

    // (b) 神祕節日線索推理（排除法）
    const elimBoard = page.getByTestId('soc4-s5-elimination');
    await expect(elimBoard).toBeVisible();
    const correctCardId = await elimBoard.getAttribute('data-correct-card');
    const firstWrongCard = page.locator('[data-testid^="soc4-s5-card-"][data-correct="false"]').first();
    const wrongTestId = await firstWrongCard.getAttribute('data-testid');
    const wrongId = wrongTestId!.replace('soc4-s5-card-', '');
    await page.getByTestId(`soc4-s5-elim-${wrongId}`).click();
    await page.getByTestId(`soc4-s5-pick-${correctCardId}`).click();
    await page.waitForTimeout(120);
    await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} 社會第 4 單元關卡 5 題型 2`, true);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-soc4-stage5-elim.png`),
    });
    await page.locator('#btn-submit-soc4-stage5').click();
    await page.locator('#btn-next-soc4-stage5').click();
    await page.locator('#btn-mission-start').click();

    // (c) 家鄉年度文化月曆總監（提交前確認無自動加總結算面板＋完整單屏）
    await expect(page.getByTestId('soc4-s5-curator')).toBeVisible();
    await expect(page.getByTestId('soc4-s5-curator-standby')).toBeVisible();
    await page.getByTestId('soc4-s5-prop-han_solar_craft').click();
    await page.getByTestId('soc4-s5-prop-indigenous_tour').click();
    await page.getByTestId('soc4-s5-prop-immigrant_fair').click();
    await expect(page.getByTestId('soc4-s5-curator-eval')).toHaveCount(0);
    await page.waitForTimeout(120);
    await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} 社會第 4 單元關卡 5 題型 3`, true);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-soc4-stage5-curator.png`),
    });

    // 9. 既有代表關卡迴歸驗證（社會第 3 單元、自然第 4 單元、數學第 10 單元）
    await page.goto('/?r=soc3s3#/unit/social-4a-unit03/stage/stage-3');
    await page.locator('#btn-mission-start').click();
    await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} 社會第 3 單元關卡 3 迴歸`, true);

    await page.goto('/?r=sci4s3#/unit/science-4a-unit04/stage/stage-3');
    await page.locator('#btn-mission-start').click();
    await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} 自然第 4 單元關卡 3 迴歸`, true);

    await page.goto('/?r=u10s1#/unit/math-4a-unit10/stage/stage-1');
    await page.locator('#btn-mission-start').click();
    await typeIntOnPad(page, 'u10-s1-numpad', 1);
    await page.locator('#btn-submit-u10-stage1').click();
    await page.waitForTimeout(120);
    await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} 數學第 10 單元關卡 1 迴歸`, true);
  });
}
