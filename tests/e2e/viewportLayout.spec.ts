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
    `${contextLabel}: 所有可見互動按鈕與操作格子點擊熱區皆須 >= 48x48px`
  ).toEqual([]);
}

for (const vp of VIEWPORTS) {
  test(`多單元學習大廳、第 9 單元與第 8 單元全關卡單屏零捲動檢查：${vp.name} (${vp.width}x${vp.height})`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: vp.width, height: vp.height });

    // 1. 多單元學習大廳
    await page.goto('/');
    await expect(page.getByTestId('multi-unit-lobby')).toBeVisible();
    await expect(page.getByTestId('lobby-unit-card-math-4a-unit08')).toBeVisible();
    await expect(page.getByTestId('lobby-unit-card-math-4a-unit09')).toBeVisible();
    await assertNoVerticalScrollAndTouchTargets(page, `${vp.name} 多單元學習大廳`);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-multi-unit-lobby.png`),
    });

    // 2. 第 9 單元車庫與抽檢關卡（確認零迴歸）
    await page.getByTestId('lobby-unit-card-math-4a-unit09').click();
    await expect(page.getByTestId('badge-card-stage-5')).toBeVisible();
    await assertNoVerticalScrollAndTouchTargets(page, `${vp.name} 第 9 單元車庫`);

    for (const stId of ['stage-1', 'stage-3', 'stage-5']) {
      await page.goto(`/?r=u9#/unit/math-4a-unit09/stage/${stId}`);
      await page.locator('#btn-mission-start').click();
      await page.waitForTimeout(200);
      await assertNoVerticalScrollAndTouchTargets(page, `${vp.name} 第 9 單元 ${stId}`);
    }

    // 3. 第 8 單元棒球隊經理指揮中心
    await page.goto('/#/unit/math-4a-unit08');
    await expect(page.getByTestId('unit08-hub-root')).toBeVisible();
    await expect(page.getByTestId('u8-badge-card-stage-5')).toBeVisible();
    await assertNoVerticalScrollAndTouchTargets(page, `${vp.name} 第 8 單元指揮中心`);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-unit08-hub.png`),
    });

    // 4. 第 8 單元關卡 1～4（含錯誤因果動畫展開狀態檢查）
    const u8Stages = [
      {
        id: 'stage-1',
        triggerClick: 'u8-s1-pick-right',
        submitBtn: '#btn-submit-u8-stage1',
        shot: 'unit08-stage1',
      },
      {
        id: 'stage-2',
        triggerClick: 'u8-s2-pick-left',
        submitBtn: '#btn-submit-u8-stage2',
        shot: 'unit08-stage2',
      },
      {
        id: 'stage-3',
        triggerClick: 'u8-s3-parens-left',
        submitBtn: '#btn-submit-u8-stage3',
        shot: 'unit08-stage3',
      },
      {
        id: 'stage-4',
        triggerClick: 'u8-s4-pick-left',
        submitBtn: '#btn-submit-u8-stage4',
        shot: 'unit08-stage4',
      },
    ];

    for (const st of u8Stages) {
      await page.goto(`/?r=u8#/unit/math-4a-unit08/stage/${st.id}`);
      await page.locator('#btn-mission-start').click();
      await page.waitForTimeout(180);
      await assertNoVerticalScrollAndTouchTargets(page, `${vp.name} 第 8 單元 ${st.id}（初始）`);

      await page.getByTestId(st.triggerClick).click();
      await page.locator(st.submitBtn).click();
      await page.waitForTimeout(220);
      await assertNoVerticalScrollAndTouchTargets(
        page,
        `${vp.name} 第 8 單元 ${st.id}（提示回饋後）`
      );
      await page.screenshot({
        path: path.join(SCREENSHOT_DIR, `${vp.name}-${st.shot}.png`),
      });
    }

    // 5. 第 8 單元關卡 5【總教練邏輯挑戰室】完整走訪 3 種動態題型
    await page.goto('/?r=u8s5#/unit/math-4a-unit08/stage/stage-5');

    // 題型 1：菜鳥紀錄員抓錯偵探
    await page.locator('#btn-mission-start').click();
    await expect(page.getByTestId('u8-stage5-debug-board')).toBeVisible();
    await assertNoVerticalScrollAndTouchTargets(page, `${vp.name} 第 8 單元關卡 5 題型 1`);
    await page.getByTestId('u8-s5-reason-correct').click();
    await page.getByTestId('u8-s5-step-1').click();
    await page.locator('#btn-submit-u8-stage5').click();
    if (!(await page.locator('#btn-next-u8-stage5').isVisible())) {
      await page.getByTestId('u8-s5-step-2').click();
      await page.locator('#btn-submit-u8-stage5').click();
    }
    await page.waitForTimeout(220);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-unit08-stage5-debug.png`),
    });
    await page.locator('#btn-next-u8-stage5').click();

    // 題型 2：算式遮字倒推解密
    await page.locator('#btn-mission-start').click();
    await expect(page.getByTestId('u8-stage5-blank-board')).toBeVisible();
    await assertNoVerticalScrollAndTouchTargets(page, `${vp.name} 第 8 單元關卡 5 題型 2`);
    await page.locator('#btn-submit-u8-stage5').click();
    await page.waitForTimeout(200);
    await assertNoVerticalScrollAndTouchTargets(
      page,
      `${vp.name} 第 8 單元關卡 5 題型 2（提示後）`
    );
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-unit08-stage5-blank.png`),
    });

    // 解析頁面上遮字算式求精確解以順利推進至題型 3
    const eqText = (await page.getByTestId('u8-s5-blank-equation').textContent()) ?? '';
    const blankAns = await page.evaluate((raw) => {
      const cleaned = raw.replace(/\s+/g, '');
      let m = cleaned.match(/^\(□＋(\d+)\)×(\d+)＝(\d+)$/);
      if (m) return Number(m[3]) / Number(m[2]) - Number(m[1]);
      m = cleaned.match(/^\(□－(\d+)\)÷(\d+)＝(\d+)$/);
      if (m) return Number(m[3]) * Number(m[2]) + Number(m[1]);
      m = cleaned.match(/^(\d+)＋□×(\d+)＝(\d+)$/);
      if (m) return (Number(m[3]) - Number(m[1])) / Number(m[2]);
      m = cleaned.match(/^(\d+)－□×(\d+)＝(\d+)$/);
      if (m) return (Number(m[1]) - Number(m[3])) / Number(m[2]);
      return -1;
    }, eqText);
    expect(blankAns, `應可反推算式 ${eqText}`).toBeGreaterThan(0);

    for (const ch of String(blankAns)) {
      await page.getByTestId(`u8-s5-blank-pad-key-${ch}`).click();
    }
    await page.locator('#btn-submit-u8-stage5').click();
    await expect(page.locator('#btn-next-u8-stage5')).toBeVisible();
    await page.locator('#btn-next-u8-stage5').click();

    // 題型 3：球隊預算採買總監
    await page.locator('#btn-mission-start').click();
    await expect(page.getByTestId('u8-stage5-budget-board')).toBeVisible();
    await page.getByTestId('u8-budget-inc-0').click();
    await page.getByTestId('u8-budget-inc-1').click();
    await page.waitForTimeout(200);
    await assertNoVerticalScrollAndTouchTargets(page, `${vp.name} 第 8 單元關卡 5 題型 3`);

    await page.locator('#btn-submit-u8-stage5').click();
    await page.waitForTimeout(220);
    await assertNoVerticalScrollAndTouchTargets(
      page,
      `${vp.name} 第 8 單元關卡 5 題型 3（檢核帳單後）`
    );
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-unit08-stage5-budget.png`),
    });
  });
}
