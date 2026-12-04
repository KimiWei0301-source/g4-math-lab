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
      `${contextLabel}: 工程師提示列不得與頂部導覽列重疊`
    ).toBeGreaterThanOrEqual(metrics.headerBottom - 1);
  }

  expect(
    metrics.undersizedButtons,
    `${contextLabel}: 所有可見互動按鈕與油桶格子點擊熱區皆須 >= 48x48px`
  ).toEqual([]);
}

for (const vp of VIEWPORTS) {
  test(`受控隨機全關卡版面與觸控熱區檢查：${vp.name} (${vp.width}x${vp.height})`, async ({ page }) => {
    await page.setViewportSize({ width: vp.width, height: vp.height });

    // 1. 首頁與車庫（含 5 關卡與 5 枚徽章）
    await page.goto('/');
    await expect(page.getByTestId('home-page-root')).toBeVisible();
    await expect(page.getByTestId('badge-card-stage-5')).toBeVisible();
    await assertNoVerticalScrollAndTouchTargets(page, `${vp.name} 首頁車庫（5 關卡）`);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-home-5stages.png`),
    });

    // 2. 連續隨機抽查關卡 1～4，確認無論抽到分母 3, 4, 5, 6, 8 皆零捲動且每格 >= 48x48px
    const stages = [
      { id: 'stage-1', submitBtn: '#btn-submit-stage1', cellPrefix: 's1-barrel-0-cell-1' },
      { id: 'stage-2', submitBtn: '#btn-compare-gt', cellPrefix: null },
      { id: 'stage-3', submitBtn: '#btn-submit-stage3', cellPrefix: null },
      { id: 'stage-4', submitBtn: '#btn-submit-stage4', cellPrefix: 's4-barrel-0-cell-1' },
    ];

    for (const st of stages) {
      for (let sample = 0; sample < 2; sample++) {
        await page.goto(`/?r=${sample}#/unit/math-4a-unit09/stage/${st.id}`);
        await page.locator('#btn-mission-start').click();

        if (st.cellPrefix) {
          const cell = page.getByTestId(st.cellPrefix);
          if (await cell.isVisible()) {
            await cell.click();
          }
        }
        await page.waitForTimeout(220);
        await assertNoVerticalScrollAndTouchTargets(
          page,
          `${vp.name} ${st.id} 隨機樣本 #${sample + 1}（操作區）`
        );

        const submitEl = page.locator(st.submitBtn);
        if (await submitEl.isVisible()) {
          await submitEl.click();
          await page.waitForTimeout(220);
          await assertNoVerticalScrollAndTouchTargets(
            page,
            `${vp.name} ${st.id} 隨機樣本 #${sample + 1}（提示回饋後）`
          );
        }
      }
    }

    // 3. 關卡 5【總監邏輯挑戰室】：完整走訪 3 種動態邏輯題型並檢查零捲動與熱區
    await page.goto('/?r=s5#/unit/math-4a-unit09/stage/stage-5');

    // 題型 1：菜鳥工程師抓錯偵探
    await page.locator('#btn-mission-start').click();
    await expect(page.getByTestId('stage5-debug-board')).toBeVisible();
    await page.waitForTimeout(220);
    await assertNoVerticalScrollAndTouchTargets(page, `${vp.name} 關卡 5 題型 1（抓錯偵探）`);

    // 觸發一次錯誤提示確認提示列不擠出畫面，再選出正確步驟與理由進入題型 2
    await page.getByTestId('s5-step-0').click();
    await page.locator('#btn-submit-stage5').click();
    await page.waitForTimeout(200);
    await assertNoVerticalScrollAndTouchTargets(page, `${vp.name} 關卡 5 題型 1（提示回饋後）`);

    await page.getByTestId('s5-reason-correct').click();
    await page.getByTestId('s5-step-1').click();
    await page.locator('#btn-submit-stage5').click();
    if (!(await page.locator('#btn-next-step-stage5').isVisible())) {
      await page.getByTestId('s5-step-2').click();
      await page.locator('#btn-submit-stage5').click();
    }
    await page.waitForTimeout(240);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-stage5-type1-debug.png`),
    });
    await page.locator('#btn-next-step-stage5').click();

    // 題型 2：賽道逆向倒推（含草稿油箱）
    await page.locator('#btn-mission-start').click();
    await expect(page.getByTestId('stage5-reverse-board')).toBeVisible();
    await page.getByTestId('s5-scratch-0-cell-1').click();
    await page.waitForTimeout(240);
    await assertNoVerticalScrollAndTouchTargets(page, `${vp.name} 關卡 5 題型 2（逆向倒推）`);

    // 故意按送出觸發錯誤提示檢查版面
    await page.locator('#btn-submit-stage5').click();
    await page.waitForTimeout(220);
    await assertNoVerticalScrollAndTouchTargets(page, `${vp.name} 關卡 5 題型 2（提示回饋後）`);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-stage5-type2-reverse.png`),
    });

    // 為了也能完整截圖題型 3，用頁面內遍歷試出正解或驗證題型 3（利用小步試探解出 Q2：最多 32 格）
    let solvedQ2 = await page.locator('#btn-next-step-stage5').isVisible();
    for (let n = 1; n <= 32 && !solvedQ2; n++) {
      await page.locator('#s5-rev-ans-num-inc').click();
      await page.locator('#btn-submit-stage5').click();
      solvedQ2 = await page.locator('#btn-next-step-stage5').isVisible();
    }
    expect(solvedQ2, `${vp.name} 應可順利解開關卡 5 題型 2`).toBe(true);
    await page.locator('#btn-next-step-stage5').click();

    // 題型 3：進站策略總監（多條件決策＋賽道動畫＋草稿油箱）
    await page.locator('#btn-mission-start').click();
    await expect(page.getByTestId('stage5-strategy-board')).toBeVisible();
    await page.getByTestId('s5-lap-0').click();
    await page.getByTestId('s5-lap-1').click();
    await page.getByTestId('s5-strat-scratch-0-cell-1').click();
    await page.waitForTimeout(240);
    await assertNoVerticalScrollAndTouchTargets(page, `${vp.name} 關卡 5 題型 3（進站策略總監）`);

    await page.locator('#btn-submit-stage5').click();
    await page.waitForTimeout(260);
    await assertNoVerticalScrollAndTouchTargets(page, `${vp.name} 關卡 5 題型 3（檢驗動畫後）`);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-stage5-type3-strategy.png`),
    });
  });
}
