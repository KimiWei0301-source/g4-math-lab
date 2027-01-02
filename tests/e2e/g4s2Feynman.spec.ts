import fs from 'node:fs';
import path from 'node:path';
import { expect, test, type Page } from '@playwright/test';

const SCREENSHOT_DIR =
  process.env.LAYOUT_SCREENSHOT_DIR ||
  '/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/2172aea1-8b33-495c-923c-af81de3596cd/scratch/screenshots/g4s2-feynman';

const VIEWPORTS = [
  { name: 'tablet-1024x768', width: 1024, height: 768 },
  { name: 'desktop-1440x900', width: 1440, height: 900 },
] as const;

async function assertSingleScreenTouchAndCompliance(page: Page, contextLabel: string) {
  const metrics = await page.evaluate(() => {
    const docScroll = document.documentElement.scrollHeight;
    const winHeight = window.innerHeight;
    const docWidth = document.documentElement.scrollWidth;
    const winWidth = window.innerWidth;

    const mainEl = document.querySelector('main');
    const mainOverflowY = mainEl ? mainEl.scrollHeight - mainEl.clientHeight : 0;

    const buttons = Array.from(document.querySelectorAll('button')).filter((btn) => {
      const style = window.getComputedStyle(btn);
      const rect = btn.getBoundingClientRect();
      return style.display !== 'none' && style.visibility !== 'hidden' && rect.width > 0;
    });

    const undersizedButtons = buttons
      .map((btn) => {
        const r = btn.getBoundingClientRect();
        return {
          id: btn.id || btn.dataset.testid || btn.textContent?.trim().slice(0, 20) || 'unnamed-btn',
          width: Math.round(r.width * 10) / 10,
          height: Math.round(r.height * 10) / 10,
        };
      })
      .filter((b) => b.width < 47.5 || b.height < 47.5);

    const svgTooltipCount = document.querySelectorAll(
      'svg title, svg [title], [data-tooltip]'
    ).length;

    const nestedButtonCount = document.querySelectorAll(
      'button button, button [role="button"], [role="button"] button'
    ).length;

    const bodyText = document.body.textContent ?? '';
    const hasRedCross = /[\u274c\u2716\u2717]/.test(bodyText);
    const hasAsciiSlashNum = /(?<![a-zA-Z0-9_-])\d+\s*\/\s*\d+(?![a-zA-Z0-9_-])/.test(bodyText);

    const truncatedHeaders: string[] = [];
    for (const h of Array.from(document.querySelectorAll<HTMLElement>('header h1, header p'))) {
      if (h.scrollWidth > h.clientWidth + 1) {
        truncatedHeaders.push(`${h.tagName}:${h.textContent?.trim() ?? ''}`);
      }
    }

    return {
      docScroll,
      winHeight,
      docWidth,
      winWidth,
      mainOverflowY,
      undersizedButtons,
      svgTooltipCount,
      nestedButtonCount,
      hasRedCross,
      hasAsciiSlashNum,
      truncatedHeaders,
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
    `${contextLabel}: 中央主區域不可產生內部垂直捲動 (overflow=${metrics.mainOverflowY}px)`
  ).toBeLessThanOrEqual(2);

  expect(
    metrics.undersizedButtons,
    `${contextLabel}: 所有可見互動按鈕熱區皆須 >= 48x48px`
  ).toEqual([]);

  expect(metrics.nestedButtonCount, `${contextLabel}: 嚴禁巢狀 <button>`).toBe(0);
  expect(metrics.svgTooltipCount, `${contextLabel}: 嚴禁 SVG <title> 或 tooltip`).toBe(0);
  expect(metrics.hasRedCross, `${contextLabel}: 嚴禁紅叉符號`).toBe(false);
  expect(metrics.hasAsciiSlashNum, `${contextLabel}: 嚴禁 ASCII 斜線數字`).toBe(false);
  expect(metrics.truncatedHeaders, `${contextLabel}: 頂部標題不可出現截斷省略號`).toEqual([]);
}

async function assertNoInternalClip(page: Page, label: string, selectors: string[]) {
  const issues = await page.evaluate((sels) => {
    const problems: string[] = [];
    for (const sel of sels) {
      for (const el of Array.from(document.querySelectorAll<HTMLElement>(sel))) {
        const dy = el.scrollHeight - el.clientHeight;
        const dx = el.scrollWidth - el.clientWidth;
        if (dy > 2) {
          problems.push(`${sel}(${el.dataset.testid ?? el.tagName}) 垂直裁切 ${dy}px`);
        }
        if (dx > 2) {
          problems.push(`${sel}(${el.dataset.testid ?? el.tagName}) 水平裁切 ${dx}px`);
        }
      }
    }
    return problems;
  }, selectors);
  expect(issues, `${label}: 偵測到內部容器裁切或省略號溢出`).toEqual([]);
}

test.beforeAll(() => {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
});

for (const vp of VIEWPORTS) {
  test(`四下期中（g4s2）星狐費曼小老師 22 堂雙解析度回歸（首頁入口、五科濾鏡、五科代表課堂通關含英語 SpeakButton 與 g4s1 零污染）：${vp.name} (${vp.width}x${vp.height})`, async ({
    page,
  }) => {
    test.setTimeout(180000);

    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => {
      pageErrors.push(err.message);
    });

    // 攔截 speechSynthesis.speak 監測自動播放與手動點擊語速／語言（零修改頁面邏輯）
    await page.addInitScript(() => {
      const w = window as unknown as {
        __feynmanSpeeches: Array<{ text: string; lang: string; rate: number }>;
      };
      w.__feynmanSpeeches = [];
      const mockSynth = {
        paused: false,
        speaking: false,
        pending: false,
        cancel: () => {},
        resume: () => {},
        pause: () => {},
        getVoices: () => [],
        addEventListener: () => {},
        removeEventListener: () => {},
        speak: (u: SpeechSynthesisUtterance) => {
          w.__feynmanSpeeches.push({ text: u.text, lang: u.lang, rate: u.rate });
          u.onstart?.(new Event('start') as SpeechSynthesisEvent);
          setTimeout(() => {
            u.onend?.(new Event('end') as SpeechSynthesisEvent);
          }, 10);
        },
      };
      Object.defineProperty(window, 'speechSynthesis', {
        configurable: true,
        writable: true,
        value: mockSynth,
      });
    });

    await page.setViewportSize({ width: vp.width, height: vp.height });

    // 1. g4s2 首頁費曼入口卡（顯示 已教懂 0 ∕ 22）
    await page.goto('/?r=g4s2feynman#/');
    await page.getByTestId('semester-tab-g4s2').click();
    await expect(page.getByTestId('home-page-root')).toHaveAttribute('data-active-semester', 'g4s2');
    await expect(page.getByTestId('multi-unit-lobby')).toContainText('0 ∕ 85');
    const feynmanEntry = page.getByTestId('btn-open-feynman-lab');
    await expect(feynmanEntry).toBeVisible();
    await expect(page.getByTestId('home-feynman-progress')).toContainText('已教懂 0 ∕ 22');
    await page.waitForTimeout(80);
    await assertSingleScreenTouchAndCompliance(page, `${vp.name} g4s2 首頁（含費曼入口卡）`);
    await assertNoInternalClip(page, `${vp.name} g4s2 首頁橫幅`, [
      '[data-testid="home-welcome-banner"]',
      '[data-testid="btn-open-feynman-lab"]',
      '[data-testid="g4s2-midterm-upcoming-card"]',
    ]);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-g4s2-home-feynman-entry.png`),
    });

    // 2. 進入 g4s2 費曼大廳：驗證 4下期中徽章、22 堂雙頁 4×3 與五科篩選
    await feynmanEntry.click();
    await expect(page.getByTestId('feynman-hub')).toHaveAttribute('data-semester-id', 'g4s2');
    await expect(page.getByTestId('feynman-hub-semester-badge')).toContainText('4下期中');
    await expect(page.getByTestId('feynman-hub-taught-count')).toContainText('已教懂 0 ∕ 22');
    await expect(page.getByTestId('feynman-hub-stamped-count')).toContainText('親子口說蓋章 0 ∕ 22');
    await expect(page.locator('[data-testid^="feynman-lesson-card-"]')).toHaveCount(12);
    await expect(page.getByTestId('feynman-lesson-card-feyn_g4s2_math_u1_mul')).toBeVisible();
    await expect(page.getByTestId('feynman-lesson-card-feyn_g4s2_science_u2_metamorphosis')).toBeVisible();

    await page.waitForTimeout(80);
    await assertSingleScreenTouchAndCompliance(page, `${vp.name} g4s2 費曼大廳第 1 頁`);
    await assertNoInternalClip(page, `${vp.name} g4s2 費曼大廳第 1 頁`, [
      '[data-testid="feynman-lesson-grid"]',
      '[data-testid^="feynman-lesson-card-"]',
      '[data-testid^="feynman-card-badge-"]',
    ]);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-g4s2-feynman-hub-p1.png`),
    });

    // 第 2 頁（10 題 ＋ 跨科總進度捷徑卡）
    await page.getByTestId('btn-feynman-page-2').click();
    await expect(page.locator('[data-testid^="feynman-lesson-card-"]')).toHaveCount(10);
    await expect(page.getByTestId('btn-feynman-all-next')).toBeVisible();
    await expect(page.getByTestId('feynman-lesson-card-feyn_g4s2_english_phonics')).toBeVisible();
    await expect(page.getByTestId('feynman-lesson-card-feyn_g4s2_mandarin_l6')).toBeVisible();
    await page.waitForTimeout(80);
    await assertSingleScreenTouchAndCompliance(page, `${vp.name} g4s2 費曼大廳第 2 頁`);
    await assertNoInternalClip(page, `${vp.name} g4s2 費曼大廳第 2 頁`, [
      '[data-testid="feynman-lesson-grid"]',
      '[data-testid^="feynman-lesson-card-"]',
      '[data-testid^="feynman-card-badge-"]',
      '[data-testid="btn-feynman-all-next"]',
    ]);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-g4s2-feynman-hub-p2.png`),
    });

    // 五科單科濾鏡（數 6、自 4、社 3、英 3、國 6）
    const filterChecks = [
      { id: 'math', count: 6, shot: 'math' },
      { id: 'science', count: 4, shot: null },
      { id: 'social', count: 3, shot: 'social' },
      { id: 'english', count: 3, shot: 'english' },
      { id: 'mandarin', count: 6, shot: 'mandarin' },
    ] as const;

    for (const fc of filterChecks) {
      await page.getByTestId(`feynman-filter-${fc.id}`).click();
      await expect(page.locator('[data-testid^="feynman-lesson-card-"]')).toHaveCount(fc.count);
      if (fc.id === 'math') {
        await expect(page.getByTestId('btn-feynman-math-next')).toHaveCount(0);
      }
      await page.waitForTimeout(60);
      await assertSingleScreenTouchAndCompliance(page, `${vp.name} g4s2 費曼大廳（${fc.id}）`);
      await assertNoInternalClip(page, `${vp.name} g4s2 費曼大廳（${fc.id}）`, [
        '[data-testid="feynman-lesson-grid"]',
        '[data-testid^="feynman-lesson-card-"]',
        '[data-testid^="feynman-card-badge-"]',
      ]);
      if (fc.shot) {
        await page.screenshot({
          path: path.join(SCREENSHOT_DIR, `${vp.name}-g4s2-feynman-hub-${fc.shot}.png`),
        });
      }
    }

    // 3. 五科代表課堂完整 3 步驟通關（含英語手動 SpeakButton 與 Phonics 0.65 慢速鍵）
    const representatives = [
      { id: 'feyn_g4s2_math_u1_mul', label: '數學U1乘與除', isEnglish: false, shot: true },
      { id: 'feyn_g4s2_science_u1_buoyancy', label: '自然U1浮力', isEnglish: false, shot: false },
      { id: 'feyn_g4s2_social_u2_population', label: '社會U2人口', isEnglish: false, shot: false },
      { id: 'feyn_g4s2_english_phonics', label: '英語Phonics', isEnglish: true, shot: true },
      { id: 'feyn_g4s2_mandarin_l1', label: '國語L1稻間鴨', isEnglish: false, shot: true },
    ] as const;

    for (const item of representatives) {
      await page.goto(`/?r=${item.id}#/feynman/${item.id}`);
      const stage = page.getByTestId('feynman-stage');
      await expect(stage).toBeVisible();
      await expect(stage).toHaveAttribute('data-lesson-id', item.id);
      await expect(stage).toHaveAttribute('data-step', '1');
      // 作答前零破梗（僅顯示 placeholder、無答案提示）
      await expect(page.getByTestId('feynman-step1-placeholder')).toBeVisible();
      await expect(page.getByTestId('feynman-step1-feedback')).toHaveCount(0);

      await page.waitForTimeout(120);
      const speechesBefore = await page.evaluate(
        () => (window as unknown as { __feynmanSpeeches: Array<{ text: string; lang: string; rate: number }> }).__feynmanSpeeches.length
      );

      if (item.isEnglish) {
        await expect(page.getByTestId('english-speech-speed-toggle')).toBeVisible();
        await expect(page.locator('[data-testid^="feynman-stmt-audio-"]')).toHaveCount(3);
        // 驗證進入畫面零自動播放
        expect(speechesBefore, `${vp.name} ${item.label} 進入時嚴禁自動播放`).toBe(0);
        // 手動點擊第 1 顆 SpeakButton
        await page.locator('[data-testid^="feynman-stmt-audio-"]').first().click();
        await page.waitForTimeout(120);
        const afterStep1Speak = await page.evaluate(
          () => (window as unknown as { __feynmanSpeeches: Array<{ text: string; lang: string; rate: number }> }).__feynmanSpeeches
        );
        expect(afterStep1Speak.length).toBe(1);
        expect(afterStep1Speak[0].lang).toBe('en-US');
        expect(afterStep1Speak[0].rate).toBeCloseTo(0.9, 2);
      } else {
        await expect(page.getByTestId('english-speech-speed-toggle')).toHaveCount(0);
        await expect(page.locator('[data-testid*="-audio-"]')).toHaveCount(0);
      }

      // Step 1 首錯檢查（保留選取＋專屬琥珀提示＋零紅叉＋單屏零捲動）
      await page
        .locator('button[data-testid^="feynman-stmt-"][data-is-misconception="false"]')
        .first()
        .click();
      await page.getByTestId('btn-feynman-step1-submit').click();
      await expect(page.getByTestId('feynman-step1-feedback')).toBeVisible();
      await expect(stage).toHaveAttribute('data-step', '1');
      await page.waitForTimeout(60);
      await assertSingleScreenTouchAndCompliance(page, `${vp.name} ${item.label} Step1 首錯提示`);
      await assertNoInternalClip(page, `${vp.name} ${item.label} Step1 首錯提示`, [
        '[data-testid="feynman-stage"] section',
        '[data-testid="feynman-stage"] aside',
      ]);
      if (item.shot) {
        await page.screenshot({
          path: path.join(SCREENSHOT_DIR, `${vp.name}-${item.id}-step1-hint.png`),
        });
      }

      // Step 1 抓出正確迷思 -> Step 2
      await page
        .locator('button[data-testid^="feynman-stmt-"][data-is-misconception="true"]')
        .click();
      await page.getByTestId('btn-feynman-step1-submit').click();
      await expect(stage).toHaveAttribute('data-step', '2');

      // Step 2 首錯檢查 -> 正解總結
      await page
        .locator('button[data-testid^="feynman-reason-"][data-is-correct="false"]')
        .first()
        .click();
      await page.getByTestId('btn-feynman-step2-submit').click();
      await expect(page.getByTestId('feynman-step2-feedback')).toBeVisible();
      await assertSingleScreenTouchAndCompliance(page, `${vp.name} ${item.label} Step2 首錯提示`);

      await page
        .locator('button[data-testid^="feynman-reason-"][data-is-correct="true"]')
        .click();
      await page.getByTestId('btn-feynman-step2-submit').click();
      await expect(page.getByTestId('feynman-step2-summary')).toBeVisible();
      await page.waitForTimeout(60);
      await assertSingleScreenTouchAndCompliance(page, `${vp.name} ${item.label} Step2 教懂總結`);
      await assertNoInternalClip(page, `${vp.name} ${item.label} Step2 教懂總結`, [
        '[data-testid="feynman-stage"] section',
        '[data-testid="feynman-stage"] aside',
      ]);
      if (item.shot) {
        await page.screenshot({
          path: path.join(SCREENSHOT_DIR, `${vp.name}-${item.id}-step2-solved.png`),
        });
      }

      // Step 3 口說任務卡 ＋ 展開爸媽檢核點 ＋ 蓋章（英語 Phonics 另測慢速 0.65 試聽小卡）
      await page.getByTestId('btn-feynman-step2-submit').click();
      await expect(stage).toHaveAttribute('data-step', '3');
      if (item.isEnglish) {
        await expect(page.getByTestId('feynman-english-chips')).toBeVisible();
        await page.locator('[data-testid^="feynman-chip-audio-"]').first().click();
        await page.waitForTimeout(120);
        const speechesAfterChip = await page.evaluate(
          () => (window as unknown as { __feynmanSpeeches: Array<{ text: string; lang: string; rate: number }> }).__feynmanSpeeches
        );
        expect(speechesAfterChip.length).toBe(2);
        expect(speechesAfterChip[1].lang).toBe('en-US');
        expect(speechesAfterChip[1].rate).toBeCloseTo(0.65, 2);
      }

      await page.getByTestId('btn-feynman-toggle-parent-check').click();
      await expect(page.getByTestId('feynman-parent-check-content')).toBeVisible();
      await page.getByTestId('btn-feynman-stamp-parent').click();
      await expect(stage).toHaveAttribute('data-parent-stamped', 'true');
      await expect(page.getByTestId('starfox-stage-avatar')).toHaveAttribute('data-mood', 'cheer');
      await page.waitForTimeout(60);
      await assertSingleScreenTouchAndCompliance(page, `${vp.name} ${item.label} Step3 蓋章完成`);
      await assertNoInternalClip(page, `${vp.name} ${item.label} Step3 蓋章完成`, [
        '[data-testid="feynman-stage"] section',
        '[data-testid="feynman-stage"] aside',
      ]);
      if (item.shot) {
        await page.screenshot({
          path: path.join(SCREENSHOT_DIR, `${vp.name}-${item.id}-step3-stamped.png`),
        });
      }
    }

    // 4. 確認 g4s2 首頁進度為 5 ∕ 22，切回 g4s1 確認原 22 堂與進度 0 ∕ 22 零污染
    await page.goto('/?r=g4s2feynmandone#/');
    await expect(page.getByTestId('home-page-root')).toHaveAttribute('data-active-semester', 'g4s2');
    await expect(page.getByTestId('home-feynman-progress')).toContainText('已教懂 5 ∕ 22');
    await expect(page.getByTestId('multi-unit-lobby')).toContainText('0 ∕ 85');

    await page.getByTestId('semester-tab-g4s1').click();
    await expect(page.getByTestId('home-page-root')).toHaveAttribute('data-active-semester', 'g4s1');
    await expect(page.getByTestId('home-feynman-progress')).toContainText('已教懂 0 ∕ 22');
    await page.getByTestId('btn-open-feynman-lab').click();
    await expect(page.getByTestId('feynman-hub')).toHaveAttribute('data-semester-id', 'g4s1');
    await expect(page.getByTestId('feynman-hub-taught-count')).toContainText('已教懂 0 ∕ 22');
    await expect(page.getByTestId('feynman-lesson-card-math-u6-congruent')).toBeVisible();
    await page.waitForTimeout(80);
    await assertSingleScreenTouchAndCompliance(page, `${vp.name} 切回 g4s1 費曼大廳零污染回歸`);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-g4s1-feynman-regression.png`),
    });

    expect(consoleErrors, `${vp.name} 不可出現 console error`).toEqual([]);
    expect(pageErrors, `${vp.name} 不可出現未捕獲 pageerror`).toEqual([]);
  });
}
