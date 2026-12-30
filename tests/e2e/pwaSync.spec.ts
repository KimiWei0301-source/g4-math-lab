import path from 'node:path';
import { expect, test, type Page } from '@playwright/test';

const SCREENSHOT_DIR =
  process.env.LAYOUT_SCREENSHOT_DIR ||
  '/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/9692ade0-6a62-4eba-ad0c-5821b85ece51/scratch/screenshots';

const VIEWPORTS = [
  { name: 'tablet-1024x768', width: 1024, height: 768 },
  { name: 'desktop-1440x900', width: 1440, height: 900 },
] as const;

async function assertViewportInvariants(page: Page, contextLabel: string) {
  const metrics = await page.evaluate(() => {
    const docScroll = document.documentElement.scrollHeight;
    const winHeight = window.innerHeight;
    const docWidth = document.documentElement.scrollWidth;
    const winWidth = window.innerWidth;

    const buttons = Array.from(document.querySelectorAll('button')).filter((btn) => {
      const style = window.getComputedStyle(btn);
      const rect = btn.getBoundingClientRect();
      return style.display !== 'none' && style.visibility !== 'hidden' && rect.width > 0;
    });

    const undersizedButtons = buttons
      .map((btn) => {
        const r = btn.getBoundingClientRect();
        return {
          id: btn.id || btn.getAttribute('data-testid') || btn.textContent?.trim().slice(0, 20) || 'unnamed',
          width: Math.round(r.width * 10) / 10,
          height: Math.round(r.height * 10) / 10,
        };
      })
      .filter((b) => b.width < 47.5 || b.height < 47.5);

    const nestedButtonCount = document.querySelectorAll(
      'button button, button [role="button"], [role="button"] button'
    ).length;

    const svgTooltipCount = document.querySelectorAll('svg title, svg [title], [data-tooltip]').length;
    const hasRedCross = /[❌✖✗]/.test(document.body.textContent ?? '');

    return {
      docScroll,
      winHeight,
      docWidth,
      winWidth,
      undersizedButtons,
      nestedButtonCount,
      svgTooltipCount,
      hasRedCross,
    };
  });

  expect(
    metrics.docScroll,
    `${contextLabel}: 外層頁面垂直高度不可超出視窗 (${metrics.docScroll} > ${metrics.winHeight})`
  ).toBeLessThanOrEqual(metrics.winHeight);

  expect(
    metrics.docWidth,
    `${contextLabel}: 外層頁面水平寬度不可超出視窗 (${metrics.docWidth} > ${metrics.winWidth})`
  ).toBeLessThanOrEqual(metrics.winWidth);

  expect(
    metrics.undersizedButtons,
    `${contextLabel}: 所有可見互動按鈕熱區皆須 >= 48x48px`
  ).toEqual([]);

  expect(metrics.nestedButtonCount, `${contextLabel}: 嚴禁巢狀 <button>`).toBe(0);
  expect(metrics.svgTooltipCount, `${contextLabel}: 嚴禁 SVG <title> Tooltip`).toBe(0);
  expect(metrics.hasRedCross, `${contextLabel}: 嚴禁出現負面紅叉符號`).toBe(false);
}

async function openParentDrawerByLongPress(page: Page) {
  const trigger = page.locator('#btn-parent-notes');
  await expect(trigger).toBeVisible();
  const box = await trigger.boundingBox();
  expect(box).toBeTruthy();
  await page.mouse.move(box!.x + box!.width / 2, box!.y + box!.height / 2);
  await page.mouse.down();
  await page.waitForTimeout(1050);
  await page.mouse.up();
  await expect(page.getByTestId('parent-notes-drawer')).toBeVisible();
}

for (const vp of VIEWPORTS) {
  test(`PWA 離線產物＋首頁零捲動＋ParentNotesDrawer 離線與跨裝置同步完整互動回歸：${vp.name} (${vp.width}x${vp.height})`, async ({
    page,
  }) => {
    test.setTimeout(90000);
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => {
      pageErrors.push(String(err));
    });

    await page.setViewportSize({ width: vp.width, height: vp.height });

    // 1. 驗證 PWA manifest、3 張星狐圖示與 sw.js 皆可存取且採相對路徑
    const manifestRes = await page.request.get('/manifest.webmanifest');
    expect(manifestRes.status()).toBe(200);
    const manifestJson = (await manifestRes.json()) as {
      start_url: string;
      scope: string;
      display: string;
      icons: Array<{ src: string; sizes: string; purpose?: string }>;
    };
    expect(manifestJson.start_url).toBe('./');
    expect(manifestJson.scope).toBe('./');
    expect(manifestJson.display).toBe('standalone');
    expect(manifestJson.icons.every((ic) => ic.src.startsWith('./icons/'))).toBe(true);

    for (const iconPath of [
      '/icons/apple-touch-icon-180.png',
      '/icons/icon-192.png',
      '/icons/icon-512.png',
      '/sw.js',
    ]) {
      const res = await page.request.get(iconPath);
      expect(res.status(), `${iconPath} 應回傳 HTTP 200`).toBe(200);
    }

    // 2. 先建立裝置 B 的進度並匯出同步碼（含 g4s1 2 枚徽章 ＋ g4s2 1 枚徽章）
    await page.goto('/');
    await expect(page.getByTestId('multi-unit-lobby')).toBeVisible();
    await page.evaluate(() => {
      window.localStorage.clear();
      window.sessionStorage.clear();
      window.localStorage.setItem(
        'g4_math_lab_progress_v1',
        JSON.stringify({
          schemaVersion: 1,
          units: {
            'math-4a-unit06': {
              stages: {
                'stage-1': {
                  status: 'completed',
                  playCount: 1,
                  totalMistakes: 0,
                  mistakeReasons: {},
                  badgeUnlocked: true,
                  updatedAt: '2026-03-08T10:00:00.000Z',
                },
                'stage-2': {
                  status: 'completed',
                  playCount: 1,
                  totalMistakes: 0,
                  mistakeReasons: {},
                  badgeUnlocked: true,
                  updatedAt: '2026-03-08T10:05:00.000Z',
                },
              },
            },
          },
        })
      );
      window.localStorage.setItem(
        'g4s2_g4_math_lab_progress_v1',
        JSON.stringify({
          schemaVersion: 1,
          units: {
            g4s2_math_u1: {
              stages: {
                'stage-1': {
                  status: 'completed',
                  playCount: 1,
                  totalMistakes: 0,
                  mistakeReasons: {},
                  badgeUnlocked: true,
                  updatedAt: '2026-03-08T10:10:00.000Z',
                },
              },
            },
          },
        })
      );
    });
    await page.reload();
    await expect(page.getByTestId('multi-unit-lobby')).toContainText('2 ∕ 90');

    // 開啟抽屜切至「🔄 離線與跨裝置同步」產生裝置 B 同步碼
    await openParentDrawerByLongPress(page);
    await page.getByTestId('parent-drawer-mode-sync').click();
    await expect(page.getByTestId('parent-sync-panel')).toBeVisible();
    await page.getByTestId('btn-export-copy-sync-code').click();
    const codeFromDeviceB = await page.getByTestId('exported-sync-code-output').inputValue();
    expect(codeFromDeviceB).toMatch(/^G4SYNC1\.[0-9a-f]{8}\.[A-Za-z0-9_-]+$/);

    // 3. 切換為裝置 A（僅有 unit09 stage-1 共 1 枚徽章），驗證首頁單屏零捲動
    await page.evaluate(() => {
      window.localStorage.clear();
      window.sessionStorage.clear();
      window.localStorage.setItem(
        'g4_math_lab_progress_v1',
        JSON.stringify({
          schemaVersion: 1,
          units: {
            'math-4a-unit09': {
              stages: {
                'stage-1': {
                  status: 'completed',
                  playCount: 1,
                  totalMistakes: 0,
                  mistakeReasons: {},
                  badgeUnlocked: true,
                  updatedAt: '2026-03-07T09:00:00.000Z',
                },
              },
            },
          },
        })
      );
    });
    await page.reload();
    await expect(page.getByTestId('multi-unit-lobby')).toContainText('1 ∕ 90');
    await assertViewportInvariants(page, `${vp.name} 首頁（零膨脹單屏檢查）`);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-pwa-home-zero-scroll.png`),
    });

    // 4. 開啟 ParentNotesDrawer ➔ 切至「🔄 離線與跨裝置同步」驗證完整流程與截圖
    await openParentDrawerByLongPress(page);
    await page.getByTestId('parent-drawer-mode-sync').click();
    await expect(page.getByTestId('parent-pwa-status-card')).toBeVisible();
    await expect(page.getByTestId('sync-local-badges-g4s1')).toHaveText('四上期末：1 枚徽章');
    await assertViewportInvariants(page, `${vp.name} 同步面板初始態`);

    // 4a. 產生本機同步碼並截圖
    await page.getByTestId('btn-export-copy-sync-code').click();
    await expect(page.getByTestId('sync-export-feedback')).toBeVisible();
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-sync-panel-export.png`),
    });

    // 4b. 貼上裝置 B 同步碼（含換行）➔ 驗證預覽卡
    const wrappedCodeB = ` ${codeFromDeviceB.slice(0, 24)}\n${codeFromDeviceB.slice(24)} `;
    await page.getByTestId('sync-code-input').fill(wrappedCodeB);
    await page.getByTestId('btn-inspect-sync-input').click();
    await expect(page.getByTestId('sync-preview-card')).toBeVisible();
    await expect(page.getByTestId('sync-preview-badges-g4s1')).toHaveText('四上期末：2 枚徽章');
    await expect(page.getByTestId('sync-preview-badges-g4s2')).toHaveText('四下新學期：1 枚徽章');
    await assertViewportInvariants(page, `${vp.name} 同步面板預覽態`);
    await page.getByTestId('sync-preview-card').scrollIntoViewIfNeeded();
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-sync-panel-preview.png`),
    });

    // 4c. 執行智慧合併 ➔ 確認本機與背後首頁徽章數即時刷新為 3 ∕ 90（零掉章）且出現單次還原按鈕
    await page.getByTestId('btn-apply-sync-merge').click();
    await expect(page.getByTestId('sync-result-banner')).toBeVisible();
    await expect(page.getByTestId('btn-undo-sync-import')).toBeVisible();
    await expect(page.getByTestId('sync-local-badges-g4s1')).toHaveText('四上期末：3 枚徽章');
    await expect(page.getByTestId('sync-local-badges-g4s2')).toHaveText('四下新學期：1 枚徽章');
    await expect(page.getByTestId('multi-unit-lobby')).toContainText('3 ∕ 90');
    await assertViewportInvariants(page, `${vp.name} 同步面板合併完成與還原鈕態`);
    await page.getByTestId('sync-result-banner').scrollIntoViewIfNeeded();
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-sync-panel-merged-undo.png`),
    });

    // 4d. 點擊還原匯入前狀態 ➔ 確認即時退回 1 ∕ 90 且還原鈕消失
    await page.getByTestId('btn-undo-sync-import').click();
    await expect(page.getByTestId('sync-undo-done-banner')).toBeVisible();
    await expect(page.getByTestId('btn-undo-sync-import')).toHaveCount(0);
    await expect(page.getByTestId('sync-local-badges-g4s1')).toHaveText('四上期末：1 枚徽章');
    await expect(page.getByTestId('sync-local-badges-g4s2')).toHaveText('四下新學期：0 枚徽章');
    await expect(page.getByTestId('multi-unit-lobby')).toContainText('1 ∕ 90');

    // 關閉抽屜再次驗證首頁零捲動
    await page.locator('#btn-close-parent-notes').click();
    await expect(page.getByTestId('parent-notes-drawer')).toHaveCount(0);
    await assertViewportInvariants(page, `${vp.name} 關閉抽屜後首頁`);

    expect(consoleErrors, `${vp.name} 不可出現任何 Console Error`).toEqual([]);
    expect(pageErrors, `${vp.name} 不可出現未捕獲 PageError`).toEqual([]);
  });
}
