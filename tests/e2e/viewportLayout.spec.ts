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
    `${contextLabel}: 所有可見互動按鈕熱區皆須 >= 48x48px`
  ).toEqual([]);
}

async function typeOnDecimalPad(page: Page, prefix: string, text: string) {
  for (const ch of text) {
    if (ch === '.') {
      await page.getByTestId(`${prefix}-key-dot`).click();
    } else {
      await page.getByTestId(`${prefix}-key-${ch}`).click();
    }
  }
}

for (const vp of VIEWPORTS) {
  test(`四單元學習大廳與第 6、7、8、9 單元單屏零捲動檢查：${vp.name} (${vp.width}x${vp.height})`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: vp.width, height: vp.height });

    // 1. 四單元學習大廳（依課本順序 2×2 顯示第 6、7、8、9 單元）
    await page.goto('/');
    await expect(page.getByTestId('multi-unit-lobby')).toBeVisible();
    await expect(page.getByTestId('lobby-unit-card-math-4a-unit06')).toBeVisible();
    await expect(page.getByTestId('lobby-unit-card-math-4a-unit07')).toBeVisible();
    await expect(page.getByTestId('lobby-unit-card-math-4a-unit08')).toBeVisible();
    await expect(page.getByTestId('lobby-unit-card-math-4a-unit09')).toBeVisible();
    await assertNoVerticalScrollAndTouchTargets(page, `${vp.name} 四單元學習大廳`);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-4unit-lobby.png`),
    });

    // 2. 第 6、8、9 單元大廳迴歸確認
    await page.goto('/#/unit/math-4a-unit06');
    await expect(page.getByTestId('unit06-hub-root')).toBeVisible();
    await assertNoVerticalScrollAndTouchTargets(page, `${vp.name} 第 6 單元鍛造所`);

    await page.goto('/#/unit/math-4a-unit08');
    await expect(page.getByTestId('unit08-hub-root')).toBeVisible();
    await assertNoVerticalScrollAndTouchTargets(page, `${vp.name} 第 8 單元指揮中心`);

    await page.goto('/#/unit/math-4a-unit09');
    await expect(page.getByTestId('badge-card-stage-5')).toBeVisible();
    await assertNoVerticalScrollAndTouchTargets(page, `${vp.name} 第 9 單元車庫`);

    // 3. 第 7 單元 F1 賽道計時塔大廳
    await page.goto('/#/unit/math-4a-unit07');
    await expect(page.getByTestId('unit07-hub-root')).toBeVisible();
    await expect(page.getByTestId('u7-badge-slot-stage-5')).toBeVisible();
    await assertNoVerticalScrollAndTouchTargets(page, `${vp.name} 第 7 單元計時塔大廳`);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-unit07-hub.png`),
    });

    // 4. 第 7 單元關卡 1【計時晶片組裝台】
    await page.goto('/?r=u7s1#/unit/math-4a-unit07/stage/stage-1');
    await page.locator('#btn-mission-start').click();
    await page.getByTestId('u7-s1-one-0').click();
    await page.getByTestId('u7-s1-tenth-0').click();
    await page.getByTestId('u7-s1-hundredth-0').click();
    await page.getByTestId('u7-s1-hundredth-1').click();
    await page.waitForTimeout(180);
    await assertNoVerticalScrollAndTouchTargets(page, `${vp.name} 第 7 單元關卡 1`);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-unit07-stage1.png`),
    });

    // 5. 第 7 單元關卡 2【賽車整備捲尺站】（測試答錯後展開尾翼對比畫面亦零捲動）
    await page.goto('/?r=u7s2#/unit/math-4a-unit07/stage/stage-2');
    await page.locator('#btn-mission-start').click();
    const u7s2Unit = await page.getByTestId('u7-stage2-board').getAttribute('data-answer-unit');
    await typeOnDecimalPad(page, 'u7-s2-numpad', u7s2Unit === 'cm' ? '15' : '0.25');
    await page.locator('#btn-submit-u7-stage2').click();
    await expect(page.getByTestId('u7-s2-wing-mismatch')).toBeVisible();
    await page.waitForTimeout(180);
    await assertNoVerticalScrollAndTouchTargets(page, `${vp.name} 第 7 單元關卡 2（含答錯對比）`);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-unit07-stage2.png`),
    });

    // 6. 第 7 單元關卡 3【排位賽計時塔對決】（測試答錯展開百格對齊條亦零捲動）
    await page.goto('/?r=u7s3#/unit/math-4a-unit07/stage/stage-3');
    await page.locator('#btn-mission-start').click();
    const expectedSym = await page.getByTestId('u7-stage3-board').getAttribute('data-expected');
    const wrongSym = expectedSym === '>' ? 'lt' : 'gt';
    await page.getByTestId(`u7-s3-sym-${wrongSym}`).click();
    await page.locator('#btn-submit-u7-stage3').click();
    await expect(page.getByTestId('u7-s3-compare-bars')).toBeVisible();
    await page.waitForTimeout(180);
    await assertNoVerticalScrollAndTouchTargets(page, `${vp.name} 第 7 單元關卡 3（含展開對齊條）`);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-unit07-stage3.png`),
    });

    // 7. 第 7 單元關卡 4【進站秒差直式計時板】（測試錯位警報與對齊鎖定）
    await page.goto('/?r=u7s4#/unit/math-4a-unit07/stage/stage-4');
    await page.locator('#btn-mission-start').click();
    await page.getByTestId('u7-s4-lock-align').click();
    await expect(page.getByTestId('u7-s4-vertical-board')).toHaveAttribute('data-alarm', 'true');
    await page.waitForTimeout(180);
    await assertNoVerticalScrollAndTouchTargets(page, `${vp.name} 第 7 單元關卡 4（步驟 A 錯位警報）`);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-unit07-stage4.png`),
    });

    // 8. 第 7 單元關卡 5【賽事總監邏輯挑戰室】（完整走訪 3 種題型）
    await page.goto('/?r=u7s5#/unit/math-4a-unit07/stage/stage-5');
    await page.locator('#btn-mission-start').click();

    // 題型 1：菜鳥計時員抓錯偵探
    await expect(page.getByTestId('u7-s5-detective')).toBeVisible();
    const wrongStep = await page.getByTestId('u7-s5-detective').getAttribute('data-wrong-step');
    await page.getByTestId(`u7-s5-step-${wrongStep}`).click();
    for (let i = 0; i < 3; i++) {
      const btn = page.getByTestId(`u7-s5-reason-${i}`);
      if ((await btn.getAttribute('data-correct')) === 'true') {
        await btn.click();
        break;
      }
    }
    await page.locator('#btn-submit-u7-stage5').click();
    await page.waitForTimeout(180);
    await assertNoVerticalScrollAndTouchTargets(page, `${vp.name} 第 7 單元關卡 5 題型 1`);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-unit07-stage5-detective.png`),
    });
    await page.locator('#btn-next-u7-stage5').click();

    // 題型 2：排位賽秒差逆向倒推
    await expect(page.getByTestId('u7-s5-reverse')).toBeVisible();
    await page.waitForTimeout(180);
    await assertNoVerticalScrollAndTouchTargets(page, `${vp.name} 第 7 單元關卡 5 題型 2`);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-unit07-stage5-reverse.png`),
    });
    const revCentis = Number(await page.getByTestId('u7-s5-reverse').getAttribute('data-answer-centis'));
    const revWhole = Math.floor(revCentis / 100);
    const revFrac = String(revCentis % 100).padStart(2, '0');
    await typeOnDecimalPad(page, 'u7-s5-numpad', `${revWhole}.${revFrac}`);
    await page.locator('#btn-submit-u7-stage5').click();
    await page.locator('#btn-next-u7-stage5').click();

    // 題型 3：空力零件配重總監
    await expect(page.getByTestId('u7-s5-ballast')).toBeVisible();
    await page.getByTestId('u7-s5-part-inc-0').click();
    await page.getByTestId('u7-s5-part-inc-1').click();
    await page.getByTestId('u7-s5-part-inc-2').click();
    await page.waitForTimeout(180);
    await assertNoVerticalScrollAndTouchTargets(page, `${vp.name} 第 7 單元關卡 5 題型 3`);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-unit07-stage5-ballast.png`),
    });
  });
}
