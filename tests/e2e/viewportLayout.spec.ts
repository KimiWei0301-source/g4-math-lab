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

    const nestedButtonCount = document.querySelectorAll(
      'button button, button [role="button"], [role="button"] button'
    ).length;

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
      nestedButtonCount,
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

  expect(
    metrics.nestedButtonCount,
    `${contextLabel}: 嚴禁出現巢狀 <button> 元素`
  ).toBe(0);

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

async function typeDecimalOnPad(page: Page, prefix: string, raw: string) {
  for (const ch of raw) {
    const key = ch === '.' ? 'dot' : ch;
    await page.getByTestId(`${prefix}-key-${key}`).click();
  }
}

async function setStepperOnPage(page: Page, prefix: string, targetWhole: number, targetNum: number) {
  const read = async (part: 'whole' | 'num') =>
    Number((await page.getByTestId(`${prefix}-${part}-val`).textContent())?.trim() ?? '0');

  while ((await read('whole')) < targetWhole) {
    await page.locator(`#${prefix}-whole-inc`).click();
  }
  while ((await read('whole')) > targetWhole) {
    await page.locator(`#${prefix}-whole-dec`).click();
  }
  while ((await read('num')) < targetNum) {
    await page.locator(`#${prefix}-num-inc`).click();
  }
  while ((await read('num')) > targetNum) {
    await page.locator(`#${prefix}-num-dec`).click();
  }
}

for (const vp of VIEWPORTS) {
  test(`五科跨科學習大廳（數學 3+3＋自然雙單元＋社會雙單元＋英語雙單元＋國語 3×2 全滿編 L7–L12）單屏零捲動、零溢出及零 Tooltip 檢查：${vp.name} (${vp.width}x${vp.height})`, async ({
    page,
  }) => {
    test.setTimeout(120000);
    await page.setViewportSize({ width: vp.width, height: vp.height });

    // 1. 五科學習大廳：數學｜自然｜社會｜英語｜國語 頂部分頁單行零換行、零水平溢出檢查
    await page.goto('/');
    await expect(page.getByTestId('multi-unit-lobby')).toBeVisible();
    await expect(page.getByTestId('multi-unit-lobby')).toContainText('0 ∕ 90');
    await expect(page.getByTestId('subject-tab-math')).toBeVisible();
    await expect(page.getByTestId('subject-tab-science')).toBeVisible();
    await expect(page.getByTestId('subject-tab-social')).toBeVisible();
    await expect(page.getByTestId('subject-tab-english')).toBeVisible();
    await expect(page.getByTestId('subject-tab-mandarin')).toBeVisible();

    const subjectTabsOverflow = await page.evaluate(() => {
      const header = document.querySelector('header');
      const nav = document.querySelector('[data-testid="lobby-subject-tabs"]');
      const parentBtn = document.querySelector('#btn-parent-notes');
      if (!header || !nav || !parentBtn) return { ok: false, detail: 'missing header/nav' };
      const hr = header.getBoundingClientRect();
      const nr = nav.getBoundingClientRect();
      const pr = parentBtn.getBoundingClientRect();
      const tabs = Array.from(nav.querySelectorAll('button'));
      const firstTop = tabs[0]?.getBoundingClientRect().top ?? 0;
      const singleRow = tabs.every((t) => Math.abs(t.getBoundingClientRect().top - firstTop) <= 2);
      return {
        ok:
          tabs.length === 5 &&
          singleRow &&
          header.scrollWidth <= header.clientWidth + 1 &&
          nr.right <= pr.left + 1 &&
          pr.right <= hr.right + 1,
        detail: `tabs=${tabs.length}, singleRow=${singleRow}, header=${header.scrollWidth}/${header.clientWidth}, navRight=${Math.round(nr.right)}, parentLeft=${Math.round(pr.left)}, headerRight=${Math.round(hr.right)}`,
      };
    });
    expect(
      subjectTabsOverflow.ok,
      `${vp.name} 頂部五科分頁不可換行、水平溢出或與家長按鈕重疊: ${subjectTabsOverflow.detail}`
    ).toBe(true);

    await expect(page.getByTestId('lobby-unit-card-math-4a-unit06')).toBeVisible();
    await expect(page.getByTestId('lobby-unit-card-math-4a-unit07')).toBeVisible();
    await expect(page.getByTestId('lobby-unit-card-math-4a-unit08')).toBeVisible();
    await expect(page.getByTestId('lobby-unit-card-math-4a-unit09')).toBeVisible();
    await expect(page.getByTestId('lobby-unit-card-math-4a-unit10')).toBeVisible();
    await expect(page.getByTestId('lobby-unit-card-math-4a-deep-thinking')).toBeVisible();

    const card6Box = await page.getByTestId('lobby-unit-card-math-4a-unit06').boundingBox();
    const card9Box = await page.getByTestId('lobby-unit-card-math-4a-unit09').boundingBox();
    const card10Box = await page.getByTestId('lobby-unit-card-math-4a-unit10').boundingBox();
    const cardDtBox = await page.getByTestId('lobby-unit-card-math-4a-deep-thinking').boundingBox();
    expect(card6Box && card9Box && card10Box && cardDtBox).toBeTruthy();
    expect(
      card6Box!.y + card6Box!.height,
      `${vp.name}: 數學大廳第一排卡片底部不得與第二排重疊`
    ).toBeLessThanOrEqual(card9Box!.y + 1);
    expect(
      card9Box!.x + card9Box!.width,
      `${vp.name}: 數學大廳第二排第 9、10 單元卡片不得水平重疊`
    ).toBeLessThanOrEqual(card10Box!.x + 1);
    expect(
      card10Box!.x + card10Box!.width,
      `${vp.name}: 數學大廳第二排第 10 單元與深度思考特別館不得水平重疊`
    ).toBeLessThanOrEqual(cardDtBox!.x + 1);
    expect(
      Math.abs(card9Box!.width - cardDtBox!.width),
      `${vp.name}: 數學大廳 3+3 第二排卡片寬度應對稱相等`
    ).toBeLessThanOrEqual(3);

    await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} 五科大廳（數學 3+3 分頁）`, true);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-lobby-5subj-math.png`),
    });

    await page.getByTestId('subject-tab-science').click();
    await expect(page.getByTestId('lobby-unit-card-science-4a-unit03')).toBeVisible();
    await expect(page.getByTestId('lobby-unit-card-science-4a-unit04')).toBeVisible();
    await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} 五科大廳（自然雙單元分頁）`, true);

    await page.getByTestId('subject-tab-social').click();
    await expect(page.getByTestId('lobby-unit-card-social-4a-unit03')).toBeVisible();
    await expect(page.getByTestId('lobby-unit-card-social-4a-unit04')).toBeVisible();
    await expect(page.getByTestId('multi-unit-lobby')).toContainText('0 ∕ 90');
    await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} 五科大廳（社會雙單元分頁）`, true);

    // 英語雙單元分頁：左側 Unit 3《Be Honest》＋ 右側 Unit 4《Earthquake Drill》（無預告虛線槽）
    await page.getByTestId('subject-tab-english').click();
    await expect(page.getByTestId('english-upcoming-card')).toHaveCount(0);
    await expect(page.getByTestId('lobby-unit-card-english-4a-unit03')).toBeVisible();
    await expect(page.getByTestId('lobby-unit-card-english-4a-unit04')).toBeVisible();
    const eng3Box = await page.getByTestId('lobby-unit-card-english-4a-unit03').boundingBox();
    const eng4Box = await page.getByTestId('lobby-unit-card-english-4a-unit04').boundingBox();
    expect(eng3Box && eng4Box).toBeTruthy();
    expect(
      eng3Box!.x + eng3Box!.width,
      `${vp.name}: 英語大廳 Unit 3 與 Unit 4 雙主卡不得水平重疊`
    ).toBeLessThanOrEqual(eng4Box!.x + 1);
    expect(
      Math.abs(eng3Box!.width - eng4Box!.width),
      `${vp.name}: 英語大廳 Unit 3 與 Unit 4 雙主卡寬度應對稱相等`
    ).toBeLessThanOrEqual(3);
    await page.waitForTimeout(80);
    await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} 五科大廳（英語雙單元分頁）`, true);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-lobby-english-dual.png`),
    });

    // 1a. 英語 Unit 4《Earthquake Drill》防災基地大廳 ＋ 全 5 關單屏零捲動與零 Tooltip
    await page.goto('/#/unit/english-4a-unit04');
    await expect(page.getByTestId('eng-unit04-hub-root')).toBeVisible();
    await expect(page.getByTestId('eng4-badge-slot-stage-5')).toBeVisible();
    await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} 英語 Unit 4 防災基地大廳`, true);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-eng4-hub.png`),
    });

    // U4 關卡 1：魔法 o_e 變身 ＋ 4 字分類
    await page.goto('/?r=e4s1#/unit/english-4a-unit04/stage/stage-1');
    await page.locator('#btn-mission-start').click();
    await page.waitForTimeout(80);
    await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} 英語 U4 關卡 1（魔法 o_e）`, true);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-eng4-stage1-magico.png`),
    });
    for (let s = 0; s < 2; s++) {
      const needsE = (await page.getByTestId('eng4-stage1-board').getAttribute('data-needs-e')) === 'true';
      await page.getByTestId(needsE ? 'eng4-s1-choice-add-e' : 'eng4-s1-choice-keep').click();
      await page.locator('#btn-submit-eng4-stage1').click();
      await page.locator('#btn-next-eng4-stage1').click();
    }
    await page.waitForTimeout(80);
    await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} 英語 U4 關卡 1（4 字分類）`, true);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-eng4-stage1-sort.png`),
    });

    // U4 關卡 2：教室方位與防災裝備箱（先答錯介系詞確認亮起接觸面發光且維持單屏）
    await page.goto('/?r=e4s2#/unit/english-4a-unit04/stage/stage-2');
    await page.locator('#btn-mission-start').click();
    await expect(page.getByTestId('eng4-contact-glow')).toHaveCount(0);
    const u4s2Board = page.getByTestId('eng4-stage2-board');
    const u4s2Prep = (await u4s2Board.getAttribute('data-prep'))!;
    const u4s2Missing = JSON.parse((await u4s2Board.getAttribute('data-missing'))!) as string[];
    for (const part of u4s2Missing) {
      await page.locator(`[data-testid^="eng4-s2-part-"][data-part="${part}"]`).click();
    }
    await page.getByTestId(`eng4-s2-prep-${u4s2Prep === 'on' ? 'under' : 'on'}`).click();
    await page.locator('#btn-submit-eng4-stage2').click();
    await expect(page.getByTestId('eng4-contact-glow')).toBeVisible();
    await page.waitForTimeout(80);
    await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} 英語 U4 關卡 2（方位與裝備箱）`, true);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-eng4-stage2.png`),
    });

    // U4 關卡 3：Where's 尋寶雷達站（完整驗證問句、答句、教室熱區尋寶）
    await page.goto('/?r=e4s3#/unit/english-4a-unit04/stage/stage-3');
    await page.locator('#btn-mission-start').click();
    await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} 英語 U4 關卡 3（組問句）`, true);
    const u4qToks = JSON.parse(
      (await page.getByTestId('eng4-stage3-board').getAttribute('data-expected-tokens'))!
    ) as string[];
    for (const tok of u4qToks) {
      await page.locator(`[data-testid^="eng4-s3-tok-"][data-token="${tok}"]`).click();
    }
    await page.locator('#btn-submit-eng4-stage3').click();
    await page.locator('#btn-next-eng4-stage3').click();
    await page.waitForTimeout(80);
    await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} 英語 U4 關卡 3（看圖組答句）`, true);
    const u4aToks = JSON.parse(
      (await page.getByTestId('eng4-stage3-board').getAttribute('data-expected-tokens'))!
    ) as string[];
    for (const tok of u4aToks) {
      await page.locator(`[data-testid^="eng4-s3-tok-"][data-token="${tok}"]`).click();
    }
    await page.locator('#btn-submit-eng4-stage3').click();
    await page.locator('#btn-next-eng4-stage3').click();
    await page.waitForTimeout(80);
    await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} 英語 U4 關卡 3（教室熱區尋寶）`, true);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-eng4-stage3-hunt.png`),
    });

    // U4 關卡 4：地震防災演練指揮官（驗證排序、掩蔽熱區、安全巡檢）
    await page.goto('/?r=e4s4#/unit/english-4a-unit04/stage/stage-4');
    await page.locator('#btn-mission-start').click();
    await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} 英語 U4 關卡 4（三步驟排序）`, true);
    await page.getByTestId('eng4-s4-drill-drop').click();
    await page.getByTestId('eng4-s4-drill-cover').click();
    await page.getByTestId('eng4-s4-drill-hold_on').click();
    await page.locator('#btn-submit-eng4-stage4').click();
    await page.locator('#btn-next-eng4-stage4').click();
    await page.waitForTimeout(80);
    await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} 英語 U4 關卡 4（安全掩蔽熱區）`, true);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-eng4-stage4-shelter.png`),
    });
    await page.getByTestId('eng4-s4-zone-under_desk').click();
    await page.locator('[data-testid^="eng4-s4-cmd-"][data-correct="true"]').click();
    await page.locator('#btn-submit-eng4-stage4').click();
    await page.locator('#btn-next-eng4-stage4').click();
    await page.waitForTimeout(80);
    await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} 英語 U4 關卡 4（安全巡檢）`, true);

    // U4 關卡 5：英語防災總監邏輯挑戰室（動態 5 選 3：新思維題 ＋ 經典邏輯題 ＋ 多解物資部署）
    await page.goto('/?r=e4s5#/unit/english-4a-unit04/stage/stage-5');
    await page.locator('#btn-mission-start').click();
    await expect(page.getByTestId('english-speech-speed-toggle')).toBeVisible();
    await page.waitForTimeout(80);
    if ((await page.getByTestId('qa-board').count()) > 0) {
      const targetId = (await page.getByTestId('qa-board').getAttribute('data-target-id'))!;
      await page.getByTestId('qa-prompt-0').click();
      await page.locator(`[data-testid^="qa-cand-pick-"][data-candidate-id="${targetId}"]`).click();
      await page.locator('#btn-submit-eng4-stage5').click();
    } else {
      const [cA, cB] = JSON.parse(
        (await page.getByTestId('cc-board').getAttribute('data-conflict-pair'))!
      ) as [string, string];
      await page.locator(`[data-testid^="cc-clue-"][data-clue-id="${cA}"]`).click();
      await page.locator(`[data-testid^="cc-clue-"][data-clue-id="${cB}"]`).click();
      await page.locator('[data-testid^="cc-reason-"][data-correct="true"]').click();
      await page.locator('#btn-submit-eng4-stage5').click();
    }
    await page.waitForTimeout(80);
    await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} 英語 U4 關卡 5(Phase0 新題型過關態)`, true);
    await page.locator('#btn-next-eng4-stage5').click();

    if ((await page.getByTestId('eng4-s5-myth').count()) > 0) {
      await page.getByTestId('eng4-s5-verdict-wrong').click();
      await page.locator('[data-testid^="eng4-s5-reason-"][data-correct="true"]').click();
      await page.waitForTimeout(80);
      await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} 英語 U4 關卡 5(經典抓錯法庭)`, true);
    } else {
      const eng4Elim = page.getByTestId('eng4-s5-elimination');
      const eng4CorrectSpot = (await eng4Elim.getAttribute('data-correct-spot'))!;
      const eng4FirstWrong = page.locator('[data-testid^="eng4-s5-card-"][data-correct="false"]').first();
      const eng4WrongId = (await eng4FirstWrong.getAttribute('data-testid'))!.replace('eng4-s5-card-', '');
      await page.getByTestId(`eng4-s5-elim-${eng4WrongId}`).click();
      await page.getByTestId(`eng4-s5-pick-${eng4CorrectSpot}`).click();
      await page.waitForTimeout(80);
      await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} 英語 U4 關卡 5(經典線索排除)`, true);
    }
    await page.locator('#btn-submit-eng4-stage5').click();
    await page.locator('#btn-next-eng4-stage5').click();

    const depSample = JSON.parse(
      (await page.getByTestId('eng4-s5-deploy').getAttribute('data-sample'))!
    ) as Record<'helmet' | 'flashlight' | 'water', string>;
    for (const item of ['helmet', 'flashlight', 'water'] as const) {
      await page.getByTestId(`eng4-s5-supply-${item}`).click();
      await page.getByTestId(`eng4-s5-dep-spot-${depSample[item]}`).click();
    }
    await expect(page.getByTestId('eng4-s5-deploy')).not.toContainText('通過！');
    await page.waitForTimeout(80);
    await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} 英語 U4 關卡 5(c) 物資部署`, true);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-eng4-stage5-deploy.png`),
    });

    // 1b. 英語 Unit 3《Be Honest》失物招領偵探社大廳 ＋ 全 5 關單屏零捲動、零自動播放與零 Tooltip
    await page.goto('/#/unit/english-4a-unit03');
    await expect(page.getByTestId('eng-unit03-hub-root')).toBeVisible();
    await expect(page.getByTestId('english-speech-speed-toggle')).toBeVisible();
    await expect(page.getByTestId('eng3-badge-slot-stage-5')).toBeVisible();
    await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} 英語 Unit 3 偵探社大廳`, true);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-eng3-hub.png`),
    });

    // 關卡 1：魔法 e 變身 + 4 字雙籃分類
    await page.goto('/?r=e3s1#/unit/english-4a-unit03/stage/stage-1');
    await page.locator('#btn-mission-start').click();
    await page.waitForTimeout(80);
    await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} 英語 U3 關卡 1（魔法 e）`, true);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-eng3-stage1-magice.png`),
    });
    for (let s = 0; s < 2; s++) {
      const needsE = (await page.getByTestId('eng3-stage1-board').getAttribute('data-needs-e')) === 'true';
      await page.getByTestId(needsE ? 'eng3-s1-choice-add-e' : 'eng3-s1-choice-keep').click();
      await page.locator('#btn-submit-eng3-stage1').click();
      await page.locator('#btn-next-eng3-stage1').click();
    }
    await page.waitForTimeout(80);
    await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} 英語 U3 關卡 1（4 字分類）`, true);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-eng3-stage1-sort.png`),
    });

    // 關卡 2：失物招領分類台
    await page.goto('/?r=e3s2#/unit/english-4a-unit03/stage/stage-2');
    await page.locator('#btn-mission-start').click();
    await page.waitForTimeout(80);
    await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} 英語 U3 關卡 2（文具分類）`, true);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-eng3-stage2.png`),
    });

    // 關卡 3：近 this 遠 that 距離雷達
    await page.goto('/?r=e3s3#/unit/english-4a-unit03/stage/stage-3');
    await page.locator('#btn-mission-start').click();
    await page.waitForTimeout(80);
    await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} 英語 U3 關卡 3（距離雷達）`, true);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-eng3-stage3.png`),
    });

    // 關卡 4：誠實偵探對話台
    await page.goto('/?r=e3s4#/unit/english-4a-unit03/stage/stage-4');
    await page.locator('#btn-mission-start').click();
    await page.waitForTimeout(80);
    await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} 英語 U3 關卡 4（誠實對話）`, true);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-eng3-stage4.png`),
    });

    // 關卡 5：英語偵探總監邏輯挑戰室（動態 5 選 3：新思維題 ＋ 經典邏輯題 ＋ 誠實歸還壓軸）
    await page.goto('/?r=e3s5#/unit/english-4a-unit03/stage/stage-5');
    await page.locator('#btn-mission-start').click();
    await expect(page.getByTestId('english-speech-speed-toggle')).toBeVisible();
    await page.waitForTimeout(80);
    if ((await page.getByTestId('qa-board').count()) > 0) {
      const targetId = (await page.getByTestId('qa-board').getAttribute('data-target-id'))!;
      await page.getByTestId('qa-prompt-0').click();
      await page.locator(`[data-testid^="qa-cand-pick-"][data-candidate-id="${targetId}"]`).click();
      await page.locator('#btn-submit-eng3-stage5').click();
    } else {
      const [cA, cB] = JSON.parse(
        (await page.getByTestId('cc-board').getAttribute('data-conflict-pair'))!
      ) as [string, string];
      await page.locator(`[data-testid^="cc-clue-"][data-clue-id="${cA}"]`).click();
      await page.locator(`[data-testid^="cc-clue-"][data-clue-id="${cB}"]`).click();
      await page.locator('[data-testid^="cc-reason-"][data-correct="true"]').click();
      await page.locator('#btn-submit-eng3-stage5').click();
    }
    await page.waitForTimeout(80);
    await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} 英語 U3 關卡 5(Phase0 新題型過關態)`, true);
    await page.locator('#btn-next-eng3-stage5').click();

    if ((await page.getByTestId('eng3-s5-myth').count()) > 0) {
      await page.getByTestId('eng3-s5-verdict-wrong').click();
      await page.locator('[data-testid^="eng3-s5-reason-"][data-correct="true"]').click();
      await page.waitForTimeout(80);
      await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} 英語 U3 關卡 5(經典抓錯法庭)`, true);
    } else {
      const engElim = page.getByTestId('eng3-s5-elimination');
      const engCorrectCard = (await engElim.getAttribute('data-correct-card'))!;
      const engFirstWrong = page.locator('[data-testid^="eng3-s5-card-"][data-correct="false"]').first();
      const engWrongId = (await engFirstWrong.getAttribute('data-testid'))!.replace('eng3-s5-card-', '');
      await page.getByTestId(`eng3-s5-elim-${engWrongId}`).click();
      await page.getByTestId(`eng3-s5-pick-${engCorrectCard}`).click();
      await page.waitForTimeout(80);
      await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} 英語 U3 關卡 5(經典線索排除)`, true);
    }
    await page.locator('#btn-submit-eng3-stage5').click();
    await page.locator('#btn-next-eng3-stage5').click();

    await page.waitForTimeout(80);
    await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} 英語 U3 關卡 5(c) 誠實歸還總監`, true);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-eng3-stage5-return.png`),
    });

    // 2. 特別館【數學深度思考館】大廳 ＋ 頂部 6 顆數學快速切換膠囊零水平溢出迴歸檢查
    await page.goto('/#/unit/math-4a-deep-thinking');
    await expect(page.getByTestId('dt-hub-root')).toBeVisible();
    await expect(page.getByTestId('dt-badge-slot-stage-5')).toBeVisible();
    const navOverflow = await page.evaluate(() => {
      const header = document.querySelector('header');
      const nav = document.querySelector('[data-testid="unit-quick-switch-nav"]');
      const parentBtn = document.querySelector('#btn-parent-notes');
      if (!header || !nav || !parentBtn) return { ok: false, detail: 'missing header/nav' };
      const hr = header.getBoundingClientRect();
      const nr = nav.getBoundingClientRect();
      const pr = parentBtn.getBoundingClientRect();
      return {
        ok:
          header.scrollWidth <= header.clientWidth + 1 &&
          nr.right <= pr.left + 1 &&
          pr.right <= hr.right + 1,
        detail: `header=${header.scrollWidth}/${header.clientWidth}, navRight=${Math.round(nr.right)}, parentLeft=${Math.round(pr.left)}, parentRight=${Math.round(pr.right)}, headerRight=${Math.round(hr.right)}`,
      };
    });
    expect(navOverflow.ok, `${vp.name} 頂部 6 顆數學快速切換膠囊不可溢出重疊: ${navOverflow.detail}`).toBe(true);
    await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} 數學深度思考館大廳`, true);

    // 2a. 深度思考館 關卡 1【變因推演雷達】（先答錯展開結構對照，驗證單屏零捲動）
    await page.goto('/?r=dts1#/unit/math-4a-deep-thinking/stage/stage-1');
    await page.locator('#btn-mission-start').click();
    await expect(page.getByTestId('dt-s1-structure-hint')).toHaveCount(0);
    const s1Board = page.getByTestId('dt-stage1-board');
    const expDir = (await s1Board.getAttribute('data-direction'))!;
    await page.getByTestId(`dt-s1-dir-${expDir === 'bigger' ? 'smaller' : 'bigger'}`).click();
    await page.locator('[data-testid^="dt-s1-delta-"][data-correct="false"]').first().click();
    await page.locator('#btn-submit-dt-stage1').click();
    await expect(page.getByTestId('dt-s1-structure-hint')).toBeVisible();
    await page.waitForTimeout(100);
    await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} 深度思考館關卡 1（展開結構提示）`, true);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-dt-stage1.png`),
    });

    // 2b. 深度思考館 關卡 2【反例獵人法庭】（點選有時成立展開舉證實驗台）
    await page.goto('/?r=dts2#/unit/math-4a-deep-thinking/stage/stage-2');
    await page.locator('#btn-mission-start').click();
    const s2Kind = await page.getByTestId('dt-stage2-board').getAttribute('data-kind');
    if (s2Kind !== 'counterexample_build') {
      const exp = (await page.getByTestId('dt-stage2-board').getAttribute('data-expected'))!;
      await page.getByTestId(`dt-s2-verdict-${exp}`).click();
      await page.locator('#btn-submit-dt-stage2').click();
      await page.locator('#btn-next-dt-stage2').click();
    }
    await page.getByTestId('dt-s2-verdict-sometimes').click();
    await page.waitForTimeout(100);
    await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} 深度思考館關卡 2（反例舉證台）`, true);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-dt-stage2.png`),
    });

    // 2c. 深度思考館 關卡 3【WODB 四選一：誰最特別？】（選第 1 格顯示理由）
    await page.goto('/?r=dts3#/unit/math-4a-deep-thinking/stage/stage-3');
    await page.locator('#btn-mission-start').click();
    await page.locator('[data-testid^="dt-s3-cell-"]').first().click();
    await page.waitForTimeout(100);
    await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} 深度思考館關卡 3（WODB 雙視角）`, true);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-dt-stage3.png`),
    });

    // 2d. 深度思考館 關卡 4【換你當出題總監】（依序驗證 ops_build / decimal_borrow / fraction_borrow）
    await page.goto('/?r=dts4#/unit/math-4a-deep-thinking/stage/stage-4');
    await page.locator('#btn-mission-start').click();
    const s4b1 = page.getByTestId('dt-stage4-board');
    const sample = JSON.parse((await s4b1.getAttribute('data-sample'))!) as {
      a: number;
      b: number;
      c: number;
      parens: 'none' | 'left' | 'right';
    };
    await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} 深度思考館關卡 4（四則造題）`, true);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-dt-stage4-ops.png`),
    });
    await page.locator(`[data-testid^="dt-s4-tile-"][data-val="${sample.a}"]`).click();
    await page.locator(`[data-testid^="dt-s4-tile-"][data-val="${sample.b}"]`).click();
    await page.locator(`[data-testid^="dt-s4-tile-"][data-val="${sample.c}"]`).click();
    await page.getByTestId(`dt-s4-paren-${sample.parens}`).click();
    await page.locator('#btn-submit-dt-stage4').click();
    await page.locator('#btn-next-dt-stage4').click();

    await page.waitForTimeout(80);
    await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} 深度思考館關卡 4（小數借位）`, true);
    const targetCentis = Number((await page.getByTestId('dt-stage4-board').getAttribute('data-target-centis'))!);
    const fmt = (c: number) => `${Math.floor(c / 100)}.${String(c % 100).padStart(2, '0')}`;
    await page.getByTestId('dt-s4-dec-a').click();
    await typeDecimalOnPad(page, 'dt-s4-pad', fmt(targetCentis + 109));
    await page.getByTestId('dt-s4-dec-b').click();
    await typeDecimalOnPad(page, 'dt-s4-pad', '1.09');
    await page.locator('#btn-submit-dt-stage4').click();
    await page.locator('#btn-next-dt-stage4').click();

    await page.waitForTimeout(80);
    await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} 深度思考館關卡 4（分數借位）`, true);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-dt-stage4-frac.png`),
    });

    // 2e. 深度思考館 關卡 5【跨單元總決賽】（完整走訪 Phase 0 / 1 / 2，確認零單元編號標籤）
    await page.goto('/?r=dts5#/unit/math-4a-deep-thinking/stage/stage-5');
    await page.locator('#btn-mission-start').click();
    await page.waitForTimeout(100);
    await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} 深度思考館關卡 5 階段 1`, true);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-dt-stage5-p1.png`),
    });
    const p1Champ = (await page.getByTestId('dt-stage5-board').getAttribute('data-champion'))!;
    const p1Gap = Number((await page.getByTestId('dt-stage5-board').getAttribute('data-gap-centis'))!);
    await page.getByTestId(`dt-s5-p1-player-${p1Champ}`).click();
    await typeDecimalOnPad(page, 'dt-s5-p1-pad', fmt(p1Gap));
    await page.locator('#btn-submit-dt-stage5').click();
    await page.locator('#btn-next-dt-stage5').click();

    await page.waitForTimeout(100);
    await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} 深度思考館關卡 5 階段 2`, true);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-dt-stage5-p2.png`),
    });
    const p2Fuel = JSON.parse((await page.getByTestId('dt-stage5-board').getAttribute('data-fuel-total'))!) as {
      whole: number;
      numerator: number;
    };
    const p2Rem = (await page.getByTestId('dt-stage5-board').getAttribute('data-remaining'))!;
    await setStepperOnPage(page, 'dt-s5-p2-fuel', p2Fuel.whole, p2Fuel.numerator);
    await page.locator('[data-testid^="dt-s5-p2-expr-"][data-correct="true"]').click();
    await typeDecimalOnPad(page, 'dt-s5-p2-pad', p2Rem);
    await page.locator('#btn-submit-dt-stage5').click();
    await page.locator('#btn-next-dt-stage5').click();

    await page.waitForTimeout(100);
    await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} 深度思考館關卡 5 階段 3`, true);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-dt-stage5-p3.png`),
    });

    // 3. 既有 9 大單元大廳迴歸確認（數學 6～10、自然 3～4、社會 3～4）
    for (const [unitId, testId] of [
      ['math-4a-unit06', 'unit06-hub-root'],
      ['math-4a-unit07', 'unit07-hub-root'],
      ['math-4a-unit08', 'unit08-hub-root'],
      ['math-4a-unit09', 'badge-card-stage-5'],
      ['math-4a-unit10', 'unit10-hub-root'],
      ['science-4a-unit03', 'sci-unit03-hub-root'],
      ['science-4a-unit04', 'sci-unit04-hub-root'],
      ['social-4a-unit03', 'soc-unit03-hub-root'],
      ['social-4a-unit04', 'soc-unit04-hub-root'],
    ] as const) {
      await page.goto(`/#/unit/${unitId}`);
      await expect(page.getByTestId(testId)).toBeVisible();
      await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} ${unitId} 大廳`);
    }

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

    // 8. 社會第 4 單元關卡 5【家鄉策展總監邏輯挑戰室】（動態 5 選 3：新思維題 ➔ 既有邏輯題 ➔ 年度月曆總監）
    await page.goto('/?r=soc4s5#/unit/social-4a-unit04/stage/stage-5');
    await page.locator('#btn-mission-start').click();
    await page.waitForTimeout(80);

    // Phase 0：因果骨牌排序 或 矛盾法庭
    const isSoc4Cd = (await page.getByTestId('cd-board').count()) > 0;
    if (isSoc4Cd) {
      const correctOrder = JSON.parse(
        (await page.getByTestId('cd-board').getAttribute('data-correct-order'))!
      ) as string[];
      for (const sid of correctOrder) {
        await page.locator(`[data-testid^="cd-card-"][data-step-id="${sid}"]`).click();
      }
      await page.locator('#btn-submit-soc4-stage5').click();
    } else {
      const [cA, cB] = JSON.parse(
        (await page.getByTestId('cc-board').getAttribute('data-conflict-pair'))!
      ) as [string, string];
      await page.locator(`[data-testid^="cc-clue-"][data-clue-id="${cA}"]`).click();
      await page.locator(`[data-testid^="cc-clue-"][data-clue-id="${cB}"]`).click();
      await page.locator('[data-testid^="cc-reason-"][data-correct="true"]').click();
      await page.locator('#btn-submit-soc4-stage5').click();
    }
    await page.waitForTimeout(160);
    await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} 社會第 4 單元關卡 5 題型 1`, true);
    await page.locator('#btn-next-soc4-stage5').click();
    await page.locator('#btn-mission-start').click();

    // Phase 1：既有經典邏輯題（抓錯偵探 或 神祕節日排除法）
    if ((await page.getByTestId('soc4-s5-myth').count()) > 0) {
      await page.getByTestId('soc4-s5-verdict-wrong').click();
      await page.locator('[data-testid^="soc4-s5-reason-"][data-correct="true"]').click();
      await page.locator('#btn-submit-soc4-stage5').click();
      await page.waitForTimeout(120);
      await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} 社會第 4 單元關卡 5 題型 2`, true);
      await page.screenshot({
        path: path.join(SCREENSHOT_DIR, `${vp.name}-soc4-stage5-myth.png`),
      });
    } else {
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
    }
    await page.locator('#btn-next-soc4-stage5').click();
    await page.locator('#btn-mission-start').click();

    // Phase 2：家鄉年度文化月曆總監（提交前確認無自動加總結算面板＋完整單屏）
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

  test(`數學第 6～10 單元第 5 關「動態 5 選 3」新思維元件（3 問猜真相＋矛盾法庭）單屏零捲動、熱區與零 Tooltip 驗證：${vp.name} (${vp.width}x${vp.height})`, async ({
    page,
  }) => {
    test.setTimeout(120000);
    await page.setViewportSize({ width: vp.width, height: vp.height });

    const mathUnits = [
      { id: 'math-4a-unit06', short: 'u6', label: '第 6 單元三角形', submitId: 'btn-submit-u6-stage5' },
      { id: 'math-4a-unit07', short: 'u7', label: '第 7 單元二位小數', submitId: 'btn-submit-u7-stage5' },
      { id: 'math-4a-unit08', short: 'u8', label: '第 8 單元兩步驟併式', submitId: 'btn-submit-u8-stage5' },
      { id: 'math-4a-unit09', short: 'u9', label: '第 9 單元直式分數', submitId: 'btn-submit-stage5' },
      { id: 'math-4a-unit10', short: 'u10', label: '第 10 單元球隊統計', submitId: 'btn-submit-u10-stage5' },
    ] as const;

    for (const u of mathUnits) {
      const seenKinds: string[] = [];

      // 連續進入兩次：透過 sessionStorage 驗證相鄰輪次自動切換「3 問猜真相 ↔ 矛盾法庭」
      for (const pass of ['a', 'b'] as const) {
        await page.goto(`/?r=${u.short}s5${pass}#/unit/${u.id}/stage/stage-5`);
        await page.locator('#btn-mission-start').click();
        await page.waitForTimeout(80);

        const isQa = (await page.getByTestId('qa-board').count()) > 0;
        const kind = isQa ? 'question_asker' : 'contradiction_court';
        seenKinds.push(kind);

        if (isQa) {
          // 發問 1 題並驗證電腦絕不自動排除任何候選卡
          await page.getByTestId('qa-prompt-0').click();
          for (let i = 0; i < 6; i++) {
            await expect(page.getByTestId(`qa-cand-card-${i}`)).toHaveAttribute(
              'data-eliminated',
              'false'
            );
          }
          // 手動標記排除第 1 張、鎖定第 2 張，確認版面高度穩定無捲動
          await page.getByTestId('qa-cand-elim-0').click();
          await expect(page.getByTestId('qa-cand-card-0')).toHaveAttribute('data-eliminated', 'true');
          await page.getByTestId('qa-cand-pick-1').click();
          if (u.id === 'math-4a-unit09') {
            expect(await page.getByTestId('vertical-fraction').count()).toBeGreaterThanOrEqual(6);
          }
          await page.waitForTimeout(160);
          await assertNoVerticalScrollTouchAndZeroTooltips(
            page,
            `${vp.name} ${u.label} 第 5 關【3 問猜真相】`,
            true
          );
          await page.screenshot({
            path: path.join(SCREENSHOT_DIR, `${vp.name}-${u.short}-stage5-qa.png`),
          });
        } else {
          await expect(page.getByTestId('cc-board')).toBeVisible();
          // 點選 2 張線索＋1 句理由，確認零紅叉與單屏零捲動
          await page.getByTestId('cc-clue-A').click();
          await page.getByTestId('cc-clue-B').click();
          await page.getByTestId('cc-reason-0').click();
          // 觸發一次送出（若剛好答對或答錯皆維持單屏）
          await page.locator(`#${u.submitId}`).click();
          await page.waitForTimeout(160);
          await assertNoVerticalScrollTouchAndZeroTooltips(
            page,
            `${vp.name} ${u.label} 第 5 關【矛盾法庭】`,
            true
          );
          await page.screenshot({
            path: path.join(SCREENSHOT_DIR, `${vp.name}-${u.short}-stage5-cc.png`),
          });
        }
      }

      expect(
        new Set(seenKinds).size,
        `${vp.name} ${u.label} 兩次進入第 5 關應自動切換不同新思維題型，實際：${seenKinds.join(', ')}`
      ).toBe(2);
    }
  });

  test(`英語 Unit 3 & 4 語速切換鍵持久化與第 5 關「3 問猜真相＋矛盾法庭」單屏零捲動、零巢狀按鈕與熱區驗證：${vp.name} (${vp.width}x${vp.height})`, async ({
    page,
  }) => {
    test.setTimeout(120000);
    await page.setViewportSize({ width: vp.width, height: vp.height });

    // 1. 確認非英語科（數學）絕不出現英語語速切換鍵
    await page.goto('/?r=mathcheck#/unit/math-4a-unit09/stage/stage-1');
    await page.locator('#btn-mission-start').click();
    await expect(page.getByTestId('english-speech-speed-toggle')).toHaveCount(0);

    // 2. Unit 3 大廳 segmented 語速切換鍵 -> 切換為「慢速」並驗證 localStorage 持久化與重整保留
    await page.goto('/?r=eng3hub#/unit/english-4a-unit03');
    const hubToggle = page.getByTestId('english-speech-speed-toggle');
    await expect(hubToggle).toBeVisible();
    await expect(hubToggle).toHaveAttribute('data-speed', 'normal');
    await page.getByTestId('english-speech-speed-slow').click();
    await expect(hubToggle).toHaveAttribute('data-speed', 'slow');
    const savedSpeed = await page.evaluate(() =>
      window.localStorage.getItem('g4_math_lab_english_speech_speed_v1')
    );
    expect(savedSpeed).toBe('slow');
    await page.waitForTimeout(120);
    await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} 英語 U3 大廳（慢速切換）`, true);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-eng3-hub-slow.png`),
    });

    // 進入 Unit 4 大廳確認同樣保留 slow 狀態
    await page.goto('/?r=eng4hub#/unit/english-4a-unit04');
    await expect(page.getByTestId('english-speech-speed-toggle')).toHaveAttribute('data-speed', 'slow');
    await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} 英語 U4 大廳（慢速同步）`, true);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-eng4-hub-slow.png`),
    });

    // 3. 連續進入 Unit 3 & Unit 4 第 5 關各兩次，驗證相鄰輪次自動切換 QA ↔ CC、零自動排除、零巢狀按鈕與單屏零捲動
    const engUnits = [
      { id: 'english-4a-unit03', short: 'eng3', label: '英語 Unit 3', submitId: 'btn-submit-eng3-stage5' },
      { id: 'english-4a-unit04', short: 'eng4', label: '英語 Unit 4', submitId: 'btn-submit-eng4-stage5' },
    ] as const;

    for (const u of engUnits) {
      const seenKinds: string[] = [];
      for (const pass of ['a', 'b'] as const) {
        await page.goto(`/?r=${u.short}s5${pass}#/unit/${u.id}/stage/stage-5`);
        await page.locator('#btn-mission-start').click();
        await page.waitForTimeout(80);

        // 頂部列 compact 語速鍵可見、無水平溢出且與大廳同步
        const stageToggle = page.getByTestId('english-speech-speed-toggle');
        await expect(stageToggle).toBeVisible();
        if (pass === 'a' && u.short === 'eng3') {
          await expect(stageToggle).toHaveAttribute('data-speed', 'slow');
          await stageToggle.click();
          await expect(stageToggle).toHaveAttribute('data-speed', 'normal');
        }

        // 驗證 header 內按鈕無水平溢出
        const headerOverflow = await page.evaluate(() => {
          const h = document.querySelector('header');
          return h ? h.scrollWidth - h.clientWidth : 0;
        });
        expect(headerOverflow, `${vp.name} ${u.label} 關卡頂部列不可水平溢出`).toBeLessThanOrEqual(1);

        const isQa = (await page.getByTestId('qa-board').count()) > 0;
        const kind = isQa ? 'question_asker' : 'contradiction_court';
        seenKinds.push(kind);

        if (isQa) {
          // 確認英文問題卡與候選卡皆附非巢狀 sibling SpeakButton
          expect(await page.locator(`[data-testid^="${u.short}-qa-prompt-speak-"]`).count()).toBe(5);
          expect(await page.locator(`[data-testid^="${u.short}-qa-cand-speak-"]`).count()).toBe(6);

          await page.getByTestId('qa-prompt-0').click();
          for (let i = 0; i < 6; i++) {
            await expect(page.getByTestId(`qa-cand-card-${i}`)).toHaveAttribute(
              'data-eliminated',
              'false'
            );
          }
          await page.getByTestId('qa-cand-elim-0').click();
          await expect(page.getByTestId('qa-cand-card-0')).toHaveAttribute('data-eliminated', 'true');
          await page.getByTestId('qa-cand-pick-1').click();
          await page.waitForTimeout(160);
          await assertNoVerticalScrollTouchAndZeroTooltips(
            page,
            `${vp.name} ${u.label} 第 5 關【3 問猜真相】`,
            true
          );
          await page.screenshot({
            path: path.join(SCREENSHOT_DIR, `${vp.name}-${u.short}-stage5-qa.png`),
          });
        } else {
          await expect(page.getByTestId('cc-board')).toBeVisible();
          expect(
            await page.locator(`[data-testid^="${u.short}-cc-clue-speak-"]`).count()
          ).toBeGreaterThanOrEqual(2);
          await page.getByTestId('cc-clue-A').click();
          await page.getByTestId('cc-clue-B').click();
          await page.getByTestId('cc-reason-0').click();
          await page.locator(`#${u.submitId}`).click();
          await page.waitForTimeout(160);
          await assertNoVerticalScrollTouchAndZeroTooltips(
            page,
            `${vp.name} ${u.label} 第 5 關【矛盾法庭】`,
            true
          );
          await page.screenshot({
            path: path.join(SCREENSHOT_DIR, `${vp.name}-${u.short}-stage5-cc.png`),
          });
        }
      }

      expect(
        new Set(seenKinds).size,
        `${vp.name} ${u.label} 兩次進入第 5 關應自動切換不同新思維題型，實際：${seenKinds.join(', ')}`
      ).toBe(2);
    }
  });

  test(`[${vp.name}] 自然 U3/U4 & 社會 U3/U4 第 5 關動態 5 選 3（因果骨牌↔矛盾法庭輪換、送出前零破梗、零英語語速鍵、單屏零捲動與零巢狀按鈕）`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: vp.width, height: vp.height });
    await page.addInitScript(() => {
      window.localStorage.clear();
    });

    const sciSocUnits = [
      {
        id: 'science-4a-unit03',
        short: 'sci3',
        label: '自然 U3',
        submitId: 'btn-submit-sci3-stage5',
        resetId: 'btn-reset-sci3-stage5',
      },
      {
        id: 'science-4a-unit04',
        short: 'sci4',
        label: '自然 U4',
        submitId: 'btn-submit-sci4-stage5',
        resetId: 'btn-reset-sci4-stage5',
      },
      {
        id: 'social-4a-unit03',
        short: 'soc3',
        label: '社會 U3',
        submitId: 'btn-submit-soc3-stage5',
        resetId: 'btn-reset-soc3-stage5',
      },
      {
        id: 'social-4a-unit04',
        short: 'soc4',
        label: '社會 U4',
        submitId: 'btn-submit-soc4-stage5',
        resetId: 'btn-reset-soc4-stage5',
      },
    ] as const;

    for (const u of sciSocUnits) {
      const seenKinds: string[] = [];
      for (const pass of ['a', 'b'] as const) {
        await page.goto(`/?r=${u.short}s5${pass}#/unit/${u.id}/stage/stage-5`);
        await page.locator('#btn-mission-start').click();
        await page.waitForTimeout(80);

        // 自然與社會科絕不出現英語語速切換鍵（中文零 TTS 守門）
        await expect(page.getByTestId('english-speech-speed-toggle')).toHaveCount(0);

        const isCd = (await page.getByTestId('cd-board').count()) > 0;
        const kind = isCd ? 'causal_domino' : 'contradiction_court';
        seenKinds.push(kind);

        if (isCd) {
          const cdBoard = page.getByTestId('cd-board');
          await expect(cdBoard).toBeVisible();
          await expect(page.locator(`#${u.resetId}`)).toContainText('全部重排');

          const correctOrder = JSON.parse(
            (await cdBoard.getAttribute('data-correct-order'))!
          ) as [string, string, string, string];

          // 依序點擊放入 4 格，驗證按下「推倒骨牌驗證！」前絕無提前標記
          for (const sid of correctOrder) {
            await page.locator(`[data-testid^="cd-card-"][data-step-id="${sid}"]`).click();
          }
          await expect(cdBoard).toHaveAttribute('data-solved', 'false');
          for (let i = 0; i < 4; i++) {
            await expect(page.getByTestId(`cd-slot-${i}`)).toHaveAttribute('data-flagged', 'false');
            await expect(page.getByTestId(`cd-slot-${i}`)).toHaveAttribute('data-solved', 'false');
          }

          // 驗證點擊第 2 格退回且第 3 格不左移，再點回放滿
          await page.getByTestId('cd-slot-1').click();
          await expect(page.getByTestId('cd-slot-1')).toHaveAttribute('data-step-id', '');
          await expect(page.getByTestId('cd-slot-2')).toHaveAttribute(
            'data-step-id',
            correctOrder[2]
          );
          await page.locator(`[data-testid^="cd-card-"][data-step-id="${correctOrder[1]}"]`).click();

          // 自然 U3 / 社會 U3 截圖「破關連鎖亮燈態」，自然 U4 / 社會 U4 先檢查錯位琥珀框再破關截圖
          if (u.short === 'sci4' || u.short === 'soc4') {
            await page.getByTestId('cd-slot-1').click();
            await page.getByTestId('cd-slot-2').click();
            await page
              .locator(`[data-testid^="cd-card-"][data-step-id="${correctOrder[2]}"]`)
              .click();
            await page
              .locator(`[data-testid^="cd-card-"][data-step-id="${correctOrder[1]}"]`)
              .click();
            await page.locator(`#${u.submitId}`).click();
            await expect(page.getByTestId('cd-slot-1')).toHaveAttribute('data-flagged', 'true');
            await page.waitForTimeout(140);
            await assertNoVerticalScrollTouchAndZeroTooltips(
              page,
              `${vp.name} ${u.label} 第 5 關【因果骨牌錯位引導】`,
              true
            );
            // 改回正解
            await page.locator(`#${u.resetId}`).click();
            for (const sid of correctOrder) {
              await page.locator(`[data-testid^="cd-card-"][data-step-id="${sid}"]`).click();
            }
          }

          await page.locator(`#${u.submitId}`).click();
          await expect(cdBoard).toHaveAttribute('data-solved', 'true');
          for (let i = 0; i < 3; i++) {
            await expect(page.getByTestId(`cd-link-${i}`)).toHaveAttribute('data-lit', 'true');
          }
          await page.waitForTimeout(260);
          await assertNoVerticalScrollTouchAndZeroTooltips(
            page,
            `${vp.name} ${u.label} 第 5 關【因果骨牌排序】`,
            true
          );
          await page.screenshot({
            path: path.join(SCREENSHOT_DIR, `${vp.name}-${u.short}-stage5-cd.png`),
          });
        } else {
          await expect(page.getByTestId('cc-board')).toBeVisible();
          await page.getByTestId('cc-clue-A').click();
          await page.getByTestId('cc-clue-B').click();
          await page.getByTestId('cc-reason-0').click();
          await page.locator(`#${u.submitId}`).click();
          await page.waitForTimeout(160);
          await assertNoVerticalScrollTouchAndZeroTooltips(
            page,
            `${vp.name} ${u.label} 第 5 關【矛盾法庭】`,
            true
          );
          await page.screenshot({
            path: path.join(SCREENSHOT_DIR, `${vp.name}-${u.short}-stage5-cc.png`),
          });
        }
      }

      expect(
        new Set(seenKinds).size,
        `${vp.name} ${u.label} 兩次進入第 5 關應自動切換不同新思維題型，實際：${seenKinds.join(', ')}`
      ).toBe(2);
    }
  });

  test(`[${vp.name}] 考前 3 分鐘互動圖像記憶圖鑑（五科 11 張、4×3 大廳、數／國篩選與看圖＋拼圖模式單屏零捲動、熱區與語音隔離）`, async ({
    page,
  }) => {
    test.setTimeout(180000);
    await page.setViewportSize({ width: vp.width, height: vp.height });
    await page.addInitScript(() => {
      if (!window.sessionStorage.getItem('__atlas_e2e_cleared')) {
        window.localStorage.clear();
        window.sessionStorage.setItem('__atlas_e2e_cleared', '1');
      }
    });

    // 1. 首頁大廳入口按鈕可見（0 ∕ 11）且不破壞 0 ∕ 90 與 0 ∕ 22 單屏零捲動
    await page.goto('/?r=atlashome#/');
    const entryBtn = page.getByTestId('btn-open-visual-atlas');
    await expect(entryBtn).toBeVisible();
    await expect(entryBtn).toContainText('已完成 0 ∕ 11');
    await expect(page.getByTestId('multi-unit-lobby')).toContainText('0 ∕ 90');
    await expect(page.getByTestId('home-feynman-progress')).toContainText('已教懂 0 ∕ 22');
    await page.waitForTimeout(100);
    await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} 首頁大廳（含圖像記憶圖鑑入口）`, true);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-home-with-atlas-entry.png`),
    });

    // 2. 進入圖鑑大廳（頂部 6 顆單行篩選膠囊、全部 11 為 4×3 單屏零捲動、零省略號零裁切、6 張 JPG 縮圖載入）
    await entryBtn.click();
    await expect(page.getByTestId('visual-atlas-hub')).toBeVisible();
    await expect(page.getByTestId('atlas-hub-progress')).toContainText('已完成 0 ∕ 11');
    await expect(page.getByTestId('english-speech-speed-toggle')).toHaveCount(0);
    await expect(page.locator('[data-testid^="atlas-card-"]')).toHaveCount(11);
    await expect(page.getByTestId('atlas-hub-summary-card')).toBeVisible();

    // 確認頂部 6 顆科目篩選膠囊單行不換行且無水平溢出
    const hubFilterCheck = await page.evaluate(() => {
      const nav = document.querySelector<HTMLElement>('[data-testid="atlas-subject-filter-nav"]');
      const resetBtn = document.querySelector<HTMLElement>('[data-testid="btn-atlas-reset"]');
      if (!nav || !resetBtn) return { ok: false, detail: 'missing nav or reset' };
      const btns = Array.from(nav.querySelectorAll<HTMLButtonElement>('button'));
      const firstTop = btns[0]?.getBoundingClientRect().top ?? 0;
      const singleRow = btns.every((b) => Math.abs(b.getBoundingClientRect().top - firstTop) <= 2);
      const nr = nav.getBoundingClientRect();
      const rr = resetBtn.getBoundingClientRect();
      const parent = nav.parentElement!;
      return {
        ok:
          btns.length === 6 &&
          singleRow &&
          nr.right <= rr.left + 1 &&
          parent.scrollWidth <= parent.clientWidth + 1,
        detail: `btns=${btns.length}, singleRow=${singleRow}, navRight=${Math.round(nr.right)}, resetLeft=${Math.round(rr.left)}, parent=${parent.scrollWidth}/${parent.clientWidth}`,
      };
    });
    expect(hubFilterCheck.ok, `${vp.name} 圖鑑大廳 6 科篩選列必須單行零溢出: ${hubFilterCheck.detail}`).toBe(true);

    // 確認「全部 11」為 4 欄 × 3 列、全部 6 張 JPG 縮圖 naturalWidth > 0、所有標題零截斷零裁切
    await expect
      .poll(async () =>
        page.locator('[data-testid^="atlas-thumb-img-"]').evaluateAll((imgs) =>
          imgs.every((el) => {
            const img = el as HTMLImageElement;
            return img.complete && img.naturalWidth > 0;
          })
        )
      )
      .toBe(true);

    const gridCheck = await page.evaluate(() => {
      const cards = Array.from(document.querySelectorAll<HTMLElement>('[data-testid^="atlas-card-"]'));
      const summary = document.querySelector<HTMLElement>('[data-testid="atlas-hub-summary-card"]');
      const allCells = summary ? [...cards, summary] : cards;
      const xs = Array.from(new Set(allCells.map((el) => Math.round(el.getBoundingClientRect().left / 10) * 10)));
      const ys = Array.from(new Set(allCells.map((el) => Math.round(el.getBoundingClientRect().top / 10) * 10)));
      const clipped: string[] = [];
      for (const titleEl of Array.from(document.querySelectorAll<HTMLElement>('[data-testid^="atlas-title-"]'))) {
        if (titleEl.scrollWidth > titleEl.clientWidth + 2) {
          clipped.push(`${titleEl.dataset.testid}: scrollW=${titleEl.scrollWidth} > clientW=${titleEl.clientWidth}`);
        }
      }
      for (const cell of allCells) {
        if (cell.scrollHeight > cell.clientHeight + 2) {
          clipped.push(`${cell.dataset.testid}: scrollH=${cell.scrollHeight} > clientH=${cell.clientHeight}`);
        }
      }
      return { cols: xs.length, rows: ys.length, total: allCells.length, clipped };
    });
    expect(gridCheck.total).toBe(12);
    expect(gridCheck.cols, `${vp.name} 全部 11 必須為 4 欄`).toBe(4);
    expect(gridCheck.rows, `${vp.name} 全部 11 必須為 3 列`).toBe(3);
    expect(gridCheck.clipped, `${vp.name} 4×3 卡片與標題不得有省略號或裁切`).toEqual([]);

    await page.waitForTimeout(120);
    await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} 圖像記憶圖鑑大廳（全部 11・4×3）`, true);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-atlas-hub-all11.png`),
    });

    // 2a. 驗證「數學 2」與「國語 2」單科篩選大卡
    await page.getByTestId('atlas-filter-math').click();
    await expect(page.locator('[data-testid^="atlas-card-"]')).toHaveCount(2);
    await page.waitForTimeout(80);
    await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} 圖鑑大廳（數學 2 篩選）`, true);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-atlas-hub-math2.png`),
    });

    await page.getByTestId('atlas-filter-mandarin').click();
    await expect(page.locator('[data-testid^="atlas-card-"]')).toHaveCount(2);
    await page.waitForTimeout(80);
    await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} 圖鑑大廳（國語 2 篩選）`, true);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-atlas-hub-mandarin2.png`),
    });

    await page.getByTestId('atlas-filter-all').click();

    const assertSlotsCleanGeometry = async (label: string, atlasId: string) => {
      const result = await page.evaluate((id) => {
        const mapEl = document.querySelector(`[data-testid="atlas-map-${id}"]`);
        const frame = mapEl?.querySelector('.aspect-video');
        if (!frame) return { ok: false, reason: '找不到 aspect-video 畫布容器' };
        const fr = frame.getBoundingClientRect();
        const btns = Array.from(frame.querySelectorAll<HTMLButtonElement>('[data-testid^="atlas-slot-"]'));
        const rects = btns.map((b) => ({
          id: b.getAttribute('data-testid') ?? '',
          r: b.getBoundingClientRect(),
        }));
        const issues: string[] = [];
        for (const item of rects) {
          if (item.r.left < fr.left - 2 || item.r.right > fr.right + 2) {
            issues.push(`${item.id} 水平超出畫布 (${Math.round(item.r.left - fr.left)}, ${Math.round(fr.right - item.r.right)})`);
          }
          if (item.r.top < fr.top - 2 || item.r.bottom > fr.bottom + 2) {
            issues.push(`${item.id} 垂直超出畫布 (${Math.round(item.r.top - fr.top)}, ${Math.round(fr.bottom - item.r.bottom)})`);
          }
        }
        for (let i = 0; i < rects.length; i++) {
          for (let j = i + 1; j < rects.length; j++) {
            const a = rects[i].r;
            const b = rects[j].r;
            const ox = Math.min(a.right, b.right) - Math.max(a.left, b.left);
            const oy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
            if (ox > 1 && oy > 1) {
              issues.push(`${rects[i].id} 與 ${rects[j].id} 重疊 ${Math.round(ox)}×${Math.round(oy)}px`);
            }
          }
        }
        return { ok: issues.length === 0, reason: issues.join('；') };
      }, atlasId);
      expect(result.ok, `${label} 槽位幾何異常：${result.reason}`).toBe(true);
    };

    // 3. 完整驗證全部 11 張圖鑑（看圖記結構 ＋ 考前拼圖）底圖載入、發光回饋、直式分數、無重疊與雙解析度截圖
    const allAtlases = [
      { id: 'social-u3-oldstreet', label: '社會 U3 老街與廟口', hasImg: true, isEnglish: false, isNew: false },
      { id: 'social-u4-indigenous-map', label: '社會 U4 原住民族祭典', hasImg: true, isEnglish: false, isNew: false },
      { id: 'social-u4-seasonal-wheel', label: '社會 U4 四季節慶輪', hasImg: true, isEnglish: false, isNew: false },
      { id: 'science-u3-light-energy', label: '自然 U3 光束與能源', hasImg: false, isEnglish: false, isNew: false },
      { id: 'science-u4-circuit-compare', label: '自然 U4 串並聯電路', hasImg: false, isEnglish: false, isNew: false },
      { id: 'english-u3-lost-found', label: '英語 U3 失物招領桌', hasImg: true, isEnglish: true, isNew: false },
      { id: 'english-u4-classroom-map', label: '英語 U4 教室防災圖', hasImg: true, isEnglish: true, isNew: false },
      { id: 'math-geo-number', label: '數學 幾何＆數感圖解站', hasImg: false, isEnglish: false, isNew: true },
      { id: 'math-ops-charts', label: '數學 四則＆圖表避雷雷達', hasImg: false, isEnglish: false, isNew: true },
      { id: 'mandarin-radical-microscope', label: '國語 易錯部件＆多音字顯微鏡', hasImg: false, isEnglish: false, isNew: true },
      { id: 'mandarin-six-lessons-islands', label: '國語 六課文體＆寫作策略雙島圖', hasImg: true, isEnglish: false, isNew: true },
    ] as const;

    for (const item of allAtlases) {
      await page.goto(`/?r=atlas-${item.id}#/atlas/${item.id}`);
      await expect(page.getByTestId('visual-atlas-stage')).toBeVisible();

      if (item.hasImg) {
        const img = page.getByTestId(`atlas-backdrop-img-${item.id}`);
        await expect(img).toBeVisible();
        await expect
          .poll(async () =>
            img.evaluate((el: HTMLImageElement) => (el.complete ? el.naturalWidth : 0))
          )
          .toBeGreaterThan(0);
      } else {
        await expect(page.getByTestId(`svg-${item.id}`)).toHaveAttribute('data-lit', 'true');
      }

      if (item.isEnglish) {
        await expect(page.getByTestId('english-speech-speed-toggle')).toBeVisible();
        await expect(page.locator('[data-testid^="atlas-study-speak-"]')).toHaveCount(6);
      } else {
        await expect(page.getByTestId('english-speech-speed-toggle')).toHaveCount(0);
        await expect(page.locator('[data-testid^="atlas-study-speak-"]')).toHaveCount(0);
      }

      // 數學幾何數感站：特別切至分數槽位 5 確認直式 <Fraction /> 單屏零溢出
      if (item.id === 'math-geo-number') {
        await page.getByTestId('atlas-slot-fraction_denom_size').click();
        await expect(page.locator('[data-testid="vertical-fraction"]').first()).toBeVisible();
      }

      await page.waitForTimeout(120);
      await assertSlotsCleanGeometry(`${vp.name} ${item.label}（看圖）`, item.id);
      await assertNoVerticalScrollTouchAndZeroTooltips(
        page,
        `${vp.name} ${item.label}（看圖記結構）`,
        true
      );
      if (item.isNew) {
        await page.screenshot({
          path: path.join(SCREENSHOT_DIR, `${vp.name}-atlas-${item.id}-study.png`),
        });
      }

      // 切換至考前拼圖模式
      await page.getByTestId('btn-atlas-start-quiz').click();
      await expect(page.getByTestId('atlas-quiz-tray')).toBeVisible();

      if (!item.hasImg) {
        await expect(page.getByTestId(`svg-${item.id}`)).toHaveAttribute('data-lit', 'false');
      }

      const slotIds = await page
        .locator('[data-testid^="atlas-slot-"]')
        .evaluateAll((els) =>
          els
            .map((el) => ({
              id: el.getAttribute('data-testid')!.replace('atlas-slot-', ''),
              order: Number(el.getAttribute('data-slot-order') ?? '0'),
            }))
            .sort((a, b) => a.order - b.order)
            .map((x) => x.id)
        );

      if (item.id === 'social-u4-seasonal-wheel' || item.id === 'math-geo-number') {
        const wrongOrder = [slotIds[1], slotIds[0], ...slotIds.slice(2)];
        for (const id of wrongOrder) {
          await page.getByTestId(`atlas-card-choice-${id}`).click();
        }
        await expect(page.getByTestId(`atlas-slot-${slotIds[0]}`)).toHaveAttribute(
          'data-flagged',
          'false'
        );
        await page.getByTestId('btn-atlas-check').click();
        await expect(page.getByTestId(`atlas-slot-${slotIds[0]}`)).toHaveAttribute(
          'data-flagged',
          'true'
        );
        await page.waitForTimeout(80);
        await assertNoVerticalScrollTouchAndZeroTooltips(
          page,
          `${vp.name} ${item.label}（拼圖錯位琥珀框）`,
          true
        );
        await page.getByTestId('btn-atlas-clear').click();
      }

      if (item.isNew) {
        // 截 1 張拼圖作答中（未亮燈＋防破梗狀態）供雙解析度目視確認
        await page.getByTestId(`atlas-card-choice-${slotIds[0]}`).click();
        await assertSlotsCleanGeometry(`${vp.name} ${item.label}（作答中）`, item.id);
        await assertNoVerticalScrollTouchAndZeroTooltips(
          page,
          `${vp.name} ${item.label}（拼圖作答中）`,
          true
        );
        await page.screenshot({
          path: path.join(SCREENSHOT_DIR, `${vp.name}-atlas-${item.id}-midquiz.png`),
        });
        await page.getByTestId('btn-atlas-clear').click();
      }

      for (const id of slotIds) {
        await page.getByTestId(`atlas-card-choice-${id}`).click();
      }
      await page.getByTestId('btn-atlas-check').click();
      await expect(page.getByTestId('visual-atlas-stage')).toHaveAttribute(
        'data-atlas-solved',
        'true'
      );
      if (!item.hasImg) {
        await expect(page.getByTestId(`svg-${item.id}`)).toHaveAttribute('data-lit', 'true');
      }
      await page.waitForTimeout(120);
      await assertSlotsCleanGeometry(`${vp.name} ${item.label}（拼圖完成）`, item.id);
      await assertNoVerticalScrollTouchAndZeroTooltips(
        page,
        `${vp.name} ${item.label}（考前拼圖完成）`,
        true
      );
      if (item.isNew) {
        await page.screenshot({
          path: path.join(SCREENSHOT_DIR, `${vp.name}-atlas-${item.id}-quiz.png`),
        });
      }
    }

    // 4. 確認大廳跨頁持久化更新為 11 ∕ 11 且全站徽章維持 0 ∕ 90
    await page.goto('/?r=atlashubdone#/atlas');
    await expect(page.getByTestId('atlas-hub-progress')).toContainText('已完成 11 ∕ 11');
  });
}

for (const vp of VIEWPORTS) {
  test(`星狐小老師：費曼特訓室（首頁入口 X ∕ 22、大廳五科 6 篩選＋4×3 雙頁全部 22 題＋國語 6 題 3×2 與 L7／L11 代表題 Step 1➔2➔3）單屏零捲動與零裁切：${vp.name} (${vp.width}x${vp.height})`, async ({
    page,
  }) => {
    test.setTimeout(180000);
    await page.setViewportSize({ width: vp.width, height: vp.height });

    // 清除費曼進度，並塞入主進度哨兵驗證隔離
    await page.addInitScript(() => {
      if (!window.sessionStorage.getItem('feynman_e2e_initialized')) {
        window.localStorage.removeItem('g4_math_lab_feynman_v1');
        window.sessionStorage.setItem('feynman_e2e_initialized', '1');
      }
    });

    const assertNoOverflowOrClip = async (label: string, selectors: string[]) => {
      const issues = await page.evaluate((sels) => {
        const problems: string[] = [];
        for (const sel of sels) {
          const els = Array.from(document.querySelectorAll<HTMLElement>(sel));
          for (const el of els) {
            const style = window.getComputedStyle(el);
            if (style.display === 'none' || style.visibility === 'hidden') continue;
            const dy = el.scrollHeight - el.clientHeight;
            const dx = el.scrollWidth - el.clientWidth;
            if (dy > 2) {
              problems.push(`${sel}(${el.dataset.testid ?? el.tagName}) 垂直裁切/溢出 ${dy}px`);
            }
            if (dx > 2) {
              problems.push(`${sel}(${el.dataset.testid ?? el.tagName}) 水平裁切/溢出 ${dx}px`);
            }
          }
        }
        return problems;
      }, selectors);
      expect(issues, `${label}: 偵測到內部容器裁切或溢出`).toEqual([]);
    };

    // 1. 首頁歡迎橫幅入口：已教懂 0 ∕ 22（保留 0 ∕ 90 與 0 ∕ 11）與圖鑑按鈕零重疊、不溢出
    await page.goto('/?r=feynmanhome#/');
    const feynmanEntry = page.getByTestId('btn-open-feynman-lab');
    const atlasEntry = page.getByTestId('btn-open-visual-atlas');
    await expect(feynmanEntry).toBeVisible();
    await expect(atlasEntry).toBeVisible();
    await expect(feynmanEntry).toContainText('已教懂 0 ∕ 22');
    await expect(atlasEntry).toContainText('已完成 0 ∕ 11');
    await expect(page.getByTestId('multi-unit-lobby')).toContainText('0 ∕ 90');

    const bannerCheck = await page.evaluate(() => {
      const feynman = document.querySelector<HTMLElement>('[data-testid="btn-open-feynman-lab"]');
      const atlas = document.querySelector<HTMLElement>('[data-testid="btn-open-visual-atlas"]');
      const banner = feynman?.closest('section');
      const card6 = document.querySelector<HTMLElement>('[data-testid="lobby-unit-card-math-4a-unit06"]');
      if (!feynman || !atlas || !banner || !card6) return { ok: false, detail: 'missing elements' };
      const br = banner.getBoundingClientRect();
      const ar = atlas.getBoundingClientRect();
      const fr = feynman.getBoundingClientRect();
      const c6 = card6.getBoundingClientRect();
      const noOverlap = ar.right <= fr.left + 1;
      const insideBanner =
        fr.right <= br.right + 1 &&
        fr.bottom <= br.bottom + 1 &&
        banner.scrollWidth <= banner.clientWidth + 1;
      const coverOk = c6.height >= 200;
      return {
        ok: noOverlap && insideBanner && coverOk,
        detail: `banner=${Math.round(br.width)}x${Math.round(br.height)}, atlasRight=${Math.round(ar.right)}, feynmanLeft=${Math.round(fr.left)}, feynmanRight=${Math.round(fr.right)}, bannerRight=${Math.round(br.right)}, card6H=${Math.round(c6.height)}`,
      };
    });
    expect(bannerCheck.ok, `${vp.name} 首頁歡迎橫幅與費曼入口幾何檢查失敗: ${bannerCheck.detail}`).toBe(
      true
    );
    await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} 首頁（含星狐費曼入口）`, true);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-home-with-feynman-entry.png`),
    });

    // 2. 進入星狐特訓室大廳：6 顆篩選膠囊單行不擠壓 ＋「全部 22」寬敞 4×3 第 1 頁（12 題）
    await feynmanEntry.click();
    await expect(page.getByTestId('feynman-hub')).toBeVisible();
    await expect(page.getByTestId('feynman-hub-taught-count')).toContainText('已教懂 0 ∕ 22');
    await expect(page.getByTestId('feynman-hub-stamped-count')).toContainText('親子口說蓋章 0 ∕ 22');
    await expect(page.getByTestId('english-speech-speed-toggle')).toHaveCount(0);
    await expect(page.locator('[data-testid^="feynman-lesson-card-"]')).toHaveCount(12);
    await expect(page.getByTestId('btn-feynman-page-1')).toContainText('第 1 頁（12 題）');
    await expect(page.getByTestId('btn-feynman-page-2')).toContainText('第 2 頁（10 題）');

    const hubPage1Check = await page.evaluate(() => {
      const nav = document.querySelector<HTMLElement>('[data-testid="feynman-subject-filter-nav"]');
      const resetBtn = document.querySelector<HTMLElement>('[data-testid="btn-feynman-reset"]');
      const p1Btn = document.querySelector<HTMLElement>('[data-testid="btn-feynman-page-1"]');
      const p2Btn = document.querySelector<HTMLElement>('[data-testid="btn-feynman-page-2"]');
      const cards = Array.from(
        document.querySelectorAll<HTMLElement>('[data-testid^="feynman-lesson-card-"]')
      );
      if (!nav || !resetBtn || !p1Btn || !p2Btn || cards.length !== 12) {
        return { ok: false, detail: `nav=${Boolean(nav)}, reset=${Boolean(resetBtn)}, cards=${cards.length}` };
      }
      const tabs = Array.from(nav.querySelectorAll('button'));
      const firstTop = tabs[0]?.getBoundingClientRect().top ?? 0;
      const tabsSingleRow = tabs.every((t) => Math.abs(t.getBoundingClientRect().top - firstTop) <= 2);
      const navNoOverflow = nav.scrollWidth <= nav.clientWidth + 1;
      const noTabResetOverlap = nav.getBoundingClientRect().right <= resetBtn.getBoundingClientRect().left + 1;
      const p1Rect = p1Btn.getBoundingClientRect();
      const p2Rect = p2Btn.getBoundingClientRect();
      const pageTouchOk = p1Rect.width >= 48 && p1Rect.height >= 48 && p2Rect.width >= 48 && p2Rect.height >= 48;

      const cols = new Set(cards.map((c) => Math.round(c.getBoundingClientRect().left / 10)));
      const rows = new Set(cards.map((c) => Math.round(c.getBoundingClientRect().top / 10)));
      return {
        ok:
          tabs.length === 6 &&
          tabsSingleRow &&
          navNoOverflow &&
          noTabResetOverlap &&
          pageTouchOk &&
          cols.size === 4 &&
          rows.size === 3,
        detail: `tabs=${tabs.length}, tabsSingleRow=${tabsSingleRow}, nav=${nav.scrollWidth}/${nav.clientWidth}, noOverlap=${noTabResetOverlap}, pageTouchOk=${pageTouchOk}, grid=${cols.size}x${rows.size}`,
      };
    });
    expect(
      hubPage1Check.ok,
      `${vp.name} 費曼大廳第 1 頁須為 6 顆單行篩選膠囊＋寬敞 4×3（12 題）: ${hubPage1Check.detail}`
    ).toBe(true);

    await page.waitForTimeout(100);
    await assertNoVerticalScrollTouchAndZeroTooltips(
      page,
      `${vp.name} 費曼特訓室大廳（全部 22 第 1 頁 4×3）`,
      true
    );
    await assertNoOverflowOrClip(`${vp.name} 費曼特訓室大廳（全部 22 第 1 頁 4×3）`, [
      '[data-testid="feynman-lesson-grid"]',
      '[data-testid^="feynman-lesson-card-"]',
      '[data-testid^="feynman-card-badge-"]',
    ]);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-feynman-hub-all-p1.png`),
    });

    // 2b. 切換至「全部 22」第 2 頁（10 題＋跨科總進度捷徑卡，維持寬敞 4×3、零省略號）
    await page.getByTestId('btn-feynman-page-2').click();
    await expect(page.getByTestId('feynman-lesson-grid')).toHaveAttribute('data-page', '2');
    await expect(page.locator('[data-testid^="feynman-lesson-card-"]')).toHaveCount(10);
    await expect(page.getByTestId('btn-feynman-all-next')).toBeVisible();
    await expect(page.getByTestId('feynman-lesson-card-man-l07-notice-vs-insight')).toBeVisible();
    await expect(page.getByTestId('feynman-lesson-card-man-l11-dash-vs-ellipsis')).toBeVisible();

    const hubPage2Check = await page.evaluate(() => {
      const cards = Array.from(
        document.querySelectorAll<HTMLElement>('[data-testid^="feynman-lesson-card-"]')
      );
      const helper = document.querySelector<HTMLElement>('[data-testid="btn-feynman-all-next"]');
      if (cards.length !== 10 || !helper) {
        return { ok: false, detail: `cards=${cards.length}, helper=${Boolean(helper)}` };
      }
      const allItems = [...cards, helper];
      const cols = new Set(cards.map((c) => Math.round(c.getBoundingClientRect().left / 10)));
      const rows = new Set(allItems.map((c) => Math.round(c.getBoundingClientRect().top / 10)));
      return {
        ok: cols.size === 4 && rows.size === 3,
        detail: `grid=${cols.size}x${rows.size}`,
      };
    });
    expect(
      hubPage2Check.ok,
      `${vp.name} 費曼大廳第 2 頁須為寬敞 4×3（10 題＋跨科進度卡）: ${hubPage2Check.detail}`
    ).toBe(true);

    await page.waitForTimeout(80);
    await assertNoVerticalScrollTouchAndZeroTooltips(
      page,
      `${vp.name} 費曼特訓室大廳（全部 22 第 2 頁 4×3）`,
      true
    );
    await assertNoOverflowOrClip(`${vp.name} 費曼特訓室大廳（全部 22 第 2 頁 4×3）`, [
      '[data-testid="feynman-lesson-grid"]',
      '[data-testid^="feynman-lesson-card-"]',
      '[data-testid^="feynman-card-badge-"]',
      '[data-testid="btn-feynman-all-next"]',
    ]);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-feynman-hub-all-p2.png`),
    });

    // 2c. 切換至「國語 6」單科篩選：驗證 3×2 一屏呈現 L7–L12 全 6 課、零捲動、零裁切
    await page.getByTestId('feynman-filter-mandarin').click();
    await expect(page.getByTestId('feynman-all-pagination')).toHaveCount(0);
    await expect(page.locator('[data-testid^="feynman-lesson-card-"]')).toHaveCount(6);
    await expect(page.getByTestId('feynman-lesson-card-man-l07-notice-vs-insight')).toBeVisible();
    await expect(page.getByTestId('feynman-lesson-card-man-l08-flashback')).toBeVisible();
    await expect(page.getByTestId('feynman-lesson-card-man-l09-script-stage')).toBeVisible();
    await expect(page.getByTestId('feynman-lesson-card-man-l10-condense-sentence')).toBeVisible();
    await expect(page.getByTestId('feynman-lesson-card-man-l11-dash-vs-ellipsis')).toBeVisible();
    await expect(page.getByTestId('feynman-lesson-card-man-l12-polysemy-jiaoyang')).toBeVisible();

    const mandarinGridCheck = await page.evaluate(() => {
      const cards = Array.from(
        document.querySelectorAll<HTMLElement>('[data-testid^="feynman-lesson-card-"]')
      );
      const cols = new Set(cards.map((c) => Math.round(c.getBoundingClientRect().left / 10)));
      const rows = new Set(cards.map((c) => Math.round(c.getBoundingClientRect().top / 10)));
      return { ok: cards.length === 6 && cols.size === 3 && rows.size === 2, detail: `${cols.size}x${rows.size}` };
    });
    expect(
      mandarinGridCheck.ok,
      `${vp.name} 國語 6 單科須為 3×2 一屏網格: ${mandarinGridCheck.detail}`
    ).toBe(true);

    await page.waitForTimeout(80);
    await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} 費曼特訓室大廳（國語 6 篩選 3×2）`, true);
    await assertNoOverflowOrClip(`${vp.name} 費曼特訓室大廳（國語 6 篩選 3×2）`, [
      '[data-testid="feynman-lesson-grid"]',
      '[data-testid^="feynman-lesson-card-"]',
      '[data-testid^="feynman-card-badge-"]',
    ]);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-feynman-hub-mandarin.png`),
    });

    await page.getByTestId('feynman-filter-math').click();
    await expect(page.locator('[data-testid^="feynman-lesson-card-"]')).toHaveCount(5);
    await expect(page.getByTestId('btn-feynman-math-next')).toBeVisible();
    await page.waitForTimeout(80);
    await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} 費曼特訓室大廳（數學篩選）`, true);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-feynman-hub-math.png`),
    });

    // 3. 五科代表題＋新增國語 L7／L11 完整 Step 1（選錯琥珀提示）➔ Step 2（為什麼卡總結）➔ Step 3（展開檢核點＋口說蓋章）
    const representativeLessons = [
      { id: 'math-u9-fraction-denom', label: '數學U9分數', isEnglish: false, hasFraction: true },
      { id: 'sci-u4-series-bulb', label: '自然U4串聯燈泡', isEnglish: false, hasFraction: false },
      { id: 'soc-u4-qingming-calendar', label: '社會U4清明曆法', isEnglish: false, hasFraction: false },
      { id: 'eng-u3-this-that', label: '英語U3遠近指示詞', isEnglish: true, hasFraction: false },
      { id: 'man-l07-notice-vs-insight', label: '國語L7啟事啟示', isEnglish: false, hasFraction: false },
      { id: 'man-l11-dash-vs-ellipsis', label: '國語L11破折號刪節號', isEnglish: false, hasFraction: false },
    ] as const;

    for (const item of representativeLessons) {
      await page.goto(`/?r=feynman-${item.id}#/feynman/${item.id}`);
      const stage = page.getByTestId('feynman-stage');
      await expect(stage).toBeVisible();
      await expect(stage).toHaveAttribute('data-step', '1');

      if (item.isEnglish) {
        await expect(page.getByTestId('english-speech-speed-toggle')).toBeVisible();
        await expect(page.locator('[data-testid^="feynman-stmt-audio-"]')).toHaveCount(3);
      } else {
        await expect(page.getByTestId('english-speech-speed-toggle')).toHaveCount(0);
        await expect(page.locator('[data-testid*="-audio-"]')).toHaveCount(0);
      }
      if (item.hasFraction) {
        expect(await page.locator('[data-testid="vertical-fraction"]').count()).toBeGreaterThan(0);
      }

      // Step 1：先點 1 句非迷思 -> 送出看琥珀提示（保留選取、零紅叉、零裁切）
      const wrongStmt = page
        .locator('button[data-testid^="feynman-stmt-"][data-is-misconception="false"]')
        .first();
      await wrongStmt.click();
      await page.getByTestId('btn-feynman-step1-submit').click();
      await expect(page.getByTestId('feynman-step1-feedback')).toBeVisible();
      await expect(stage).toHaveAttribute('data-step', '1');
      await page.waitForTimeout(80);
      await assertNoVerticalScrollTouchAndZeroTooltips(
        page,
        `${vp.name} ${item.label} Step1 琥珀提示`,
        true
      );
      await assertNoOverflowOrClip(`${vp.name} ${item.label} Step1 琥珀提示`, [
        '[data-testid="feynman-stage"] section',
        '[data-testid="feynman-stage"] aside',
      ]);
      await page.screenshot({
        path: path.join(SCREENSHOT_DIR, `${vp.name}-feynman-${item.id}-step1-hint.png`),
      });

      // Step 1 抓對迷思 -> 進入 Step 2
      await page
        .locator('button[data-testid^="feynman-stmt-"][data-is-misconception="true"]')
        .click();
      await page.getByTestId('btn-feynman-step1-submit').click();
      await expect(stage).toHaveAttribute('data-step', '2');

      // Step 2：先點錯 1 張理由檢查琥珀提示零裁切，再選對顯示總結
      await page
        .locator('button[data-testid^="feynman-reason-"][data-is-correct="false"]')
        .first()
        .click();
      await page.getByTestId('btn-feynman-step2-submit').click();
      await expect(page.getByTestId('feynman-step2-feedback')).toBeVisible();
      await assertNoVerticalScrollTouchAndZeroTooltips(
        page,
        `${vp.name} ${item.label} Step2 琥珀提示`,
        true
      );
      await assertNoOverflowOrClip(`${vp.name} ${item.label} Step2 琥珀提示`, [
        '[data-testid="feynman-stage"] section',
        '[data-testid="feynman-stage"] aside',
      ]);

      await page
        .locator('button[data-testid^="feynman-reason-"][data-is-correct="true"]')
        .click();
      await page.getByTestId('btn-feynman-step2-submit').click();
      await expect(page.getByTestId('feynman-step2-summary')).toContainText(
        '✨ 你的理由和老師的理由一樣嗎？'
      );
      await page.waitForTimeout(80);
      await assertNoVerticalScrollTouchAndZeroTooltips(
        page,
        `${vp.name} ${item.label} Step2 教懂總結`,
        true
      );
      await assertNoOverflowOrClip(`${vp.name} ${item.label} Step2 教懂總結`, [
        '[data-testid="feynman-stage"] section',
        '[data-testid="feynman-stage"] aside',
      ]);
      await page.screenshot({
        path: path.join(SCREENSHOT_DIR, `${vp.name}-feynman-${item.id}-step2-solved.png`),
      });

      // Step 3：進入親子 30 秒口說任務卡，展開爸媽聽講檢核點並蓋小老師章
      await page.getByTestId('btn-feynman-step2-submit').click();
      await expect(stage).toHaveAttribute('data-step', '3');
      await page.getByTestId('btn-feynman-toggle-parent-check').click();
      await expect(page.getByTestId('feynman-parent-check-content')).toBeVisible();
      await page.getByTestId('btn-feynman-stamp-parent').click();
      await expect(stage).toHaveAttribute('data-parent-stamped', 'true');
      await expect(page.getByTestId('starfox-stage-avatar')).toHaveAttribute('data-mood', 'cheer');
      await page.waitForTimeout(80);
      await assertNoVerticalScrollTouchAndZeroTooltips(
        page,
        `${vp.name} ${item.label} Step3 親子口說蓋章`,
        true
      );
      await assertNoOverflowOrClip(`${vp.name} ${item.label} Step3 親子口說蓋章`, [
        '[data-testid="feynman-stage"] section',
        '[data-testid="feynman-stage"] aside',
      ]);
      await page.screenshot({
        path: path.join(SCREENSHOT_DIR, `${vp.name}-feynman-${item.id}-step3-stamped.png`),
      });
    }

    // 3b. 其餘 4 題國語費曼（L8／L9／L10／L12）單屏零捲動、零中文 TTS 快速巡檢
    for (const mid of [
      'man-l08-flashback',
      'man-l09-script-stage',
      'man-l10-condense-sentence',
      'man-l12-polysemy-jiaoyang',
    ]) {
      await page.goto(`/?r=feynman-${mid}#/feynman/${mid}`);
      await expect(page.getByTestId('feynman-stage')).toBeVisible();
      await expect(page.getByTestId('english-speech-speed-toggle')).toHaveCount(0);
      await expect(page.locator('[data-testid*="-audio-"]')).toHaveCount(0);
      await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} 國語費曼 ${mid} 巡檢`, true);
    }

    // 4. 確認回首頁進度持久化為 6 ∕ 22，且全站徽章維持 0 ∕ 90
    await page.goto('/?r=feynmanhomedone#/');
    await expect(page.getByTestId('home-feynman-progress')).toContainText('已教懂 6 ∕ 22');
    await expect(page.getByTestId('multi-unit-lobby')).toContainText('0 ∕ 90');
  });
}

for (const vp of VIEWPORTS) {
  test(`第 5 科「國語（翰林四上）」首頁 3×2 全 6 課滿編網格（L7–L12）、6 課大廳單行切換、L12 大廳與全 5 關（含 L7–L11 回歸）雙解析度驗收：${vp.name} (${vp.width}x${vp.height})`, async ({
    page,
  }) => {
    test.setTimeout(300000);
    await page.setViewportSize({ width: vp.width, height: vp.height });

    const assertNoRedCrossAndImageLoaded = async (label: string, imgSelector?: string) => {
      const check = await page.evaluate((sel) => {
        const bodyText = document.body.textContent ?? '';
        const hasRedCross = /[❌✖✗]/.test(bodyText);
        let imgOk = true;
        let imgDetail = 'no-img-check';
        if (sel) {
          const img = document.querySelector<HTMLImageElement>(sel);
          imgOk = Boolean(img && img.complete && img.naturalWidth > 0);
          imgDetail = img
            ? `complete=${img.complete}, naturalWidth=${img.naturalWidth}, naturalHeight=${img.naturalHeight}`
            : `missing ${sel}`;
        }
        return { hasRedCross, imgOk, imgDetail };
      }, imgSelector ?? null);

      expect(check.hasRedCross, `${label}: 不可出現負面紅叉符號`).toBe(false);
      expect(check.imgOk, `${label}: 繪本圖片必須載入完成且 naturalWidth > 0 (${check.imgDetail})`).toBe(
        true
      );
    };

    // 1. 首頁 5 科頁籤單行無換行無擠壓 ➔ 先量測數學 3×2 卡片高度作為對齊基準 ➔ 切換至「國語（翰林四上）」滿編 3×2 分頁
    await page.goto('/?r=mandarinhome#/');
    await expect(page.getByTestId('multi-unit-lobby')).toContainText('0 ∕ 90');

    const tabsCheck = await page.evaluate(() => {
      const header = document.querySelector('header');
      const nav = document.querySelector('[data-testid="lobby-subject-tabs"]');
      const parentBtn = document.querySelector('#btn-parent-notes');
      if (!header || !nav || !parentBtn) return { ok: false, detail: 'missing header/nav/parent' };
      const tabs = Array.from(nav.querySelectorAll('button'));
      const firstTop = tabs[0]?.getBoundingClientRect().top ?? 0;
      const singleRow = tabs.every((t) => Math.abs(t.getBoundingClientRect().top - firstTop) <= 2);
      let noOverlap = true;
      for (let i = 0; i < tabs.length - 1; i++) {
        const a = tabs[i].getBoundingClientRect();
        const b = tabs[i + 1].getBoundingClientRect();
        if (a.right > b.left + 1) noOverlap = false;
      }
      const hr = header.getBoundingClientRect();
      const nr = nav.getBoundingClientRect();
      const pr = parentBtn.getBoundingClientRect();
      return {
        ok:
          tabs.length === 5 &&
          singleRow &&
          noOverlap &&
          header.scrollWidth <= header.clientWidth + 1 &&
          nr.right <= pr.left + 1 &&
          pr.right <= hr.right + 1,
        detail: `tabs=${tabs.length}, singleRow=${singleRow}, noOverlap=${noOverlap}, header=${header.scrollWidth}/${header.clientWidth}, navRight=${Math.round(nr.right)}, parentLeft=${Math.round(pr.left)}`,
      };
    });
    expect(tabsCheck.ok, `${vp.name} 頂部 5 科頁籤必須單行不換行零擠壓: ${tabsCheck.detail}`).toBe(
      true
    );

    const mathRefBox = await page.getByTestId('lobby-unit-card-math-4a-unit06').boundingBox();
    expect(mathRefBox).toBeTruthy();

    await page.getByTestId('subject-tab-mandarin').click();
    await expect(page.getByTestId('lobby-unit-card-mandarin-4a-l07')).toBeVisible();
    await expect(page.getByTestId('lobby-unit-card-mandarin-4a-l08')).toBeVisible();
    await expect(page.getByTestId('lobby-unit-card-mandarin-4a-l09')).toBeVisible();
    await expect(page.getByTestId('lobby-unit-card-mandarin-4a-l10')).toBeVisible();
    await expect(page.getByTestId('lobby-unit-card-mandarin-4a-l11')).toBeVisible();
    await expect(page.getByTestId('lobby-unit-card-mandarin-4a-l12')).toBeVisible();
    await expect(page.locator('[data-testid^="mandarin-upcoming-card-"]')).toHaveCount(0);

    const l7Box = await page.getByTestId('lobby-unit-card-mandarin-4a-l07').boundingBox();
    const l8Box = await page.getByTestId('lobby-unit-card-mandarin-4a-l08').boundingBox();
    const l9Box = await page.getByTestId('lobby-unit-card-mandarin-4a-l09').boundingBox();
    const l10Box = await page.getByTestId('lobby-unit-card-mandarin-4a-l10').boundingBox();
    const l11Box = await page.getByTestId('lobby-unit-card-mandarin-4a-l11').boundingBox();
    const l12Box = await page.getByTestId('lobby-unit-card-mandarin-4a-l12').boundingBox();
    expect(l7Box && l8Box && l9Box && l10Box && l11Box && l12Box).toBeTruthy();

    // 3×2 全滿編網格：第 1 列 L7-L8-L9、第 2 列 L10-L11-L12 零重疊、等寬等高並與數學 3×2 對齊
    expect(l7Box!.x + l7Box!.width, `${vp.name}: L7 與 L8 不可水平重疊`).toBeLessThanOrEqual(
      l8Box!.x + 1
    );
    expect(l8Box!.x + l8Box!.width, `${vp.name}: L8 與 L9 不可水平重疊`).toBeLessThanOrEqual(
      l9Box!.x + 1
    );
    expect(l10Box!.x + l10Box!.width, `${vp.name}: L10 與 L11 不可水平重疊`).toBeLessThanOrEqual(
      l11Box!.x + 1
    );
    expect(l11Box!.x + l11Box!.width, `${vp.name}: L11 與 L12 不可水平重疊`).toBeLessThanOrEqual(
      l12Box!.x + 1
    );
    expect(l7Box!.y + l7Box!.height, `${vp.name}: 第 1 列與第 2 列不可垂直重疊`).toBeLessThanOrEqual(
      l10Box!.y + 1
    );
    for (const box of [l7Box!, l8Box!, l9Box!, l10Box!, l11Box!, l12Box!]) {
      expect(
        Math.abs(box.width - l7Box!.width),
        `${vp.name}: 國語 3×2 全滿編六格寬度須對稱相等`
      ).toBeLessThanOrEqual(3);
      expect(
        Math.abs(box.height - l7Box!.height),
        `${vp.name}: 國語 3×2 全滿編六格高度須對稱相等`
      ).toBeLessThanOrEqual(3);
    }
    expect(
      Math.abs(l12Box!.height - mathRefBox!.height),
      `${vp.name}: 國語 3×2 卡片高度應對齊數學 3×2 卡片高度`
    ).toBeLessThanOrEqual(4);

    // 確認 L7～L12 全 6 卡單行短描述零水平溢出裁切、底部徽章按鈕零裁切
    const allMandarinIds = [
      'mandarin-4a-l07',
      'mandarin-4a-l08',
      'mandarin-4a-l09',
      'mandarin-4a-l10',
      'mandarin-4a-l11',
      'mandarin-4a-l12',
    ];
    const cardClipCheck = await page.evaluate((ids) => {
      const issues: string[] = [];
      for (const id of ids) {
        const card = document.querySelector<HTMLElement>(`[data-testid="lobby-unit-card-${id}"]`);
        const desc = document.querySelector<HTMLElement>(`[data-testid="lobby-card-desc-${id}"]`);
        if (!card || !desc) {
          issues.push(`missing ${id}`);
          continue;
        }
        if (desc.scrollWidth > desc.clientWidth + 1) {
          issues.push(`${id} desc overflow (${desc.scrollWidth}/${desc.clientWidth})`);
        }
        if (card.scrollHeight > card.clientHeight + 2) {
          issues.push(`${id} vertical clip (${card.scrollHeight}/${card.clientHeight})`);
        }
      }
      return issues;
    }, allMandarinIds);
    expect(cardClipCheck, `${vp.name} 國語 3×2 全 6 卡短描述與底部按鈕絕不可溢出或裁切`).toEqual([]);

    await page.waitForTimeout(120);
    for (const id of allMandarinIds) {
      await assertNoRedCrossAndImageLoaded(
        `${vp.name} 首頁國語 3×2 ${id}`,
        `[data-testid="lobby-cover-img-${id}"] img`
      );
    }
    await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} 首頁國語 3×2 全滿編卡片網格`, true);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-mandarin-lobby.png`),
    });

    // 2. 進入 L7 ➔ 同科快速切換 L8 ➔ L9 ➔ L10 ➔ L11 ➔ L12 大廳，驗證頂部 6 課快速切換短標單行零溢出與 L12 繪本載入
    await page.getByTestId('lobby-unit-card-mandarin-4a-l07').click();
    await expect(page.getByTestId('md-l07-hub-root')).toBeVisible();
    await page.locator('#btn-unit-switch-mandarin-4a-l08').click();
    await expect(page.getByTestId('md-l08-hub-root')).toBeVisible();
    await page.locator('#btn-unit-switch-mandarin-4a-l09').click();
    await expect(page.getByTestId('md-l09-hub-root')).toBeVisible();
    await page.locator('#btn-unit-switch-mandarin-4a-l10').click();
    await expect(page.getByTestId('md-l10-hub-root')).toBeVisible();
    await page.locator('#btn-unit-switch-mandarin-4a-l11').click();
    await expect(page.getByTestId('md-l11-hub-root')).toBeVisible();
    await page.locator('#btn-unit-switch-mandarin-4a-l12').click();
    await expect(page.getByTestId('md-l12-hub-root')).toBeVisible();
    await expect(page.getByTestId('md-l12-badge-slot-stage-5')).toBeVisible();

    const hubHeaderCheck = await page.evaluate(() => {
      const header = document.querySelector('header');
      const nav = document.querySelector('[data-testid="unit-quick-switch-nav"]');
      const parentBtn = document.querySelector('#btn-parent-notes');
      if (!header || !nav || !parentBtn) return { ok: false, detail: 'missing header/nav/parent' };
      const pills = Array.from(nav.querySelectorAll('button'));
      const firstTop = pills[0]?.getBoundingClientRect().top ?? 0;
      const singleRow = pills.every((p) => Math.abs(p.getBoundingClientRect().top - firstTop) <= 2);
      const nr = nav.getBoundingClientRect();
      const pr = parentBtn.getBoundingClientRect();
      return {
        ok:
          pills.length === 6 &&
          singleRow &&
          header.scrollWidth <= header.clientWidth + 1 &&
          nr.right <= pr.left + 1,
        detail: `pills=${pills.length}, singleRow=${singleRow}, header=${header.scrollWidth}/${header.clientWidth}, navRight=${Math.round(nr.right)}, parentLeft=${Math.round(pr.left)}`,
      };
    });
    expect(
      hubHeaderCheck.ok,
      `${vp.name}: 國語 6 課大廳頂部快速切換短標必須單行零溢出: ${hubHeaderCheck.detail}`
    ).toBe(true);

    await page.waitForTimeout(120);
    await assertNoRedCrossAndImageLoaded(
      `${vp.name} L12 深海寧靜音樂廳大廳`,
      '[data-testid="md-l12-hub-hero-art"] img'
    );
    await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} L12 深海寧靜音樂廳大廳`, true);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-mandarin-l12-hub.png`),
    });

    // 3. L12 第 1 關｜「夂／夊」辨字音符站
    await page.goto('/#/unit/mandarin-4a-l12/stage/stage-1');
    await page.getByRole('button', { name: '我讀懂任務了，出發！' }).click();
    await expect(page.getByTestId('md-l12-s1-root')).toBeVisible();
    await page.getByTestId('md-l12-s1-opt-0').click();
    await page.getByTestId('md-l12-s1-submit').click();
    await expect(page.getByTestId('engineer-feedback-bar')).toBeVisible();
    await page.waitForTimeout(80);
    await assertNoRedCrossAndImageLoaded(`${vp.name} L12 第 1 關`);
    await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} L12 第 1 關`, true);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-mandarin-l12-stage1.png`),
    });

    // 4. L12 第 2 關｜「教養」多義詞語彙館
    await page.goto('/#/unit/mandarin-4a-l12/stage/stage-2');
    await page.getByRole('button', { name: '我讀懂任務了，出發！' }).click();
    await expect(page.getByTestId('md-l12-s2-root')).toBeVisible();
    await page.getByTestId('md-l12-s2-opt-0').click();
    await page.waitForTimeout(80);
    await assertNoRedCrossAndImageLoaded(`${vp.name} L12 第 2 關`);
    await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} L12 第 2 關`, true);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-mandarin-l12-stage2.png`),
    });

    // 5. L12 第 3 關｜深海詩歌意象共鳴台（驗證互動 SVG 舞台光暈切換）
    await page.goto('/#/unit/mandarin-4a-l12/stage/stage-3');
    await page.getByRole('button', { name: '我讀懂任務了，出發！' }).click();
    await expect(page.getByTestId('md-l12-s3-stage-svg')).toBeVisible();
    await expect(page.getByTestId('md-l12-s3-root')).toHaveAttribute('data-resonance-mode', 'calm');
    await page.getByTestId('md-l12-s3-glow-bright').click();
    await expect(page.getByTestId('md-l12-s3-root')).toHaveAttribute('data-resonance-mode', 'bright');
    await page.waitForTimeout(80);
    await assertNoRedCrossAndImageLoaded(`${vp.name} L12 第 3 關深海詩歌意象舞台`);
    await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} L12 第 3 關深海詩歌意象舞台`, true);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-mandarin-l12-stage3.png`),
    });

    // 6. L12 第 4 關｜海洋三課主旨整合台（驗證第肆單元 L10/L11/L12 對照儀表板）
    await page.goto('/#/unit/mandarin-4a-l12/stage/stage-4');
    await page.getByRole('button', { name: '我讀懂任務了，出發！' }).click();
    await expect(page.getByTestId('md-l12-s4-dashboard')).toBeVisible();
    await page.getByTestId('md-l12-s4-lesson-l12').click();
    await page.waitForTimeout(80);
    await assertNoRedCrossAndImageLoaded(`${vp.name} L12 第 4 關海洋三課主旨整合台`);
    await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} L12 第 4 關海洋三課主旨整合台`, true);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-mandarin-l12-stage4.png`),
    });

    // 7. L12 第 5 關｜深海嘉賓邏輯挑戰室（動態 5 選 3：深海因果骨牌／中性標籤深海矛盾法庭）
    await page.goto('/#/unit/mandarin-4a-l12/stage/stage-5');
    await page.getByRole('button', { name: '我讀懂任務了，出發！' }).click();
    await expect(page.getByTestId('md-l12-s5-root')).toBeVisible();
    await page.waitForTimeout(80);
    await assertNoRedCrossAndImageLoaded(`${vp.name} L12 第 5 關邏輯挑戰室`);
    await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} L12 第 5 關邏輯挑戰室`, true);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-mandarin-l12-stage5.png`),
    });

    // 8. L7、L8、L9、L10、L11 全 5 關快速回歸（維持既有 5 課完整保護）
    for (const prefix of ['l07', 'l08', 'l09', 'l10', 'l11'] as const) {
      for (let st = 1; st <= 5; st++) {
        await page.goto(`/#/unit/mandarin-4a-${prefix}/stage/stage-${st}`);
        await page.getByRole('button', { name: '我讀懂任務了，出發！' }).click();
        await expect(page.getByTestId(`md-${prefix}-s${st}-root`)).toBeVisible();
        await assertNoVerticalScrollTouchAndZeroTooltips(
          page,
          `${vp.name} ${prefix.toUpperCase()} 第 ${st} 關回歸`,
          true
        );
      }
    }
  });
}

for (const vp of VIEWPORTS) {
  test(`🏆 期末實戰模擬考＋考後弱點診斷卡（首頁 3 鈕單行不壓縮、五科選卷大廳、代表考場隱藏單元名、考後診斷雙欄＋三合一傳送門跳轉）雙解析度驗收：${vp.name} (${vp.width}x${vp.height})`, async ({
    page,
  }) => {
    test.setTimeout(180000);
    await page.setViewportSize({ width: vp.width, height: vp.height });

    const assertNoInternalClipAndNoRedCross = async (label: string, selectors: string[]) => {
      const result = await page.evaluate((sels) => {
        const issues: string[] = [];
        const bodyText = document.body.textContent ?? '';
        if (/[❌✖✗]/.test(bodyText)) {
          issues.push('偵測到負面紅叉符號');
        }
        for (const sel of sels) {
          for (const el of Array.from(document.querySelectorAll<HTMLElement>(sel))) {
            const rect = el.getBoundingClientRect();
            if (rect.width === 0 || rect.height === 0) continue;
            if (el.scrollHeight > el.clientHeight + 2) {
              issues.push(`${sel} 垂直裁切 (${el.scrollHeight}/${el.clientHeight})`);
            }
            if (el.scrollWidth > el.clientWidth + 2) {
              issues.push(`${sel} 水平溢出 (${el.scrollWidth}/${el.clientWidth})`);
            }
          }
        }
        return issues;
      }, selectors);
      expect(result, `${label}: 偵測到內部裁切、水平溢出或紅叉`).toEqual([]);
    };

    // 1. 首頁歡迎橫幅：🗺️ 圖鑑 ＋ 🦊 費曼 ＋ 🏆 期末模擬考 ＋ 榮譽收集單行不換行、零重疊、不壓縮下方大館高度
    await page.goto('/?r=mockhome#/');
    await expect(page.getByTestId('btn-open-visual-atlas')).toBeVisible();
    await expect(page.getByTestId('btn-open-feynman-lab')).toBeVisible();
    await expect(page.getByTestId('btn-open-mock-exam')).toBeVisible();
    await expect(page.getByTestId('home-mock-exam-progress')).toContainText('已練 0 ∕ 5 科');
    await expect(page.getByTestId('multi-unit-lobby')).toContainText('0 ∕ 90');

    const homeBannerCheck = await page.evaluate(() => {
      const atlas = document.querySelector<HTMLElement>('[data-testid="btn-open-visual-atlas"]');
      const feynman = document.querySelector<HTMLElement>('[data-testid="btn-open-feynman-lab"]');
      const mock = document.querySelector<HTMLElement>('[data-testid="btn-open-mock-exam"]');
      const banner = document.querySelector<HTMLElement>('[data-testid="home-welcome-banner"]');
      const card6 = document.querySelector<HTMLElement>(
        '[data-testid="lobby-unit-card-math-4a-unit06"]'
      );
      if (!atlas || !feynman || !mock || !banner || !card6) {
        return { ok: false, detail: 'missing banner elements' };
      }
      const br = banner.getBoundingClientRect();
      const ar = atlas.getBoundingClientRect();
      const fr = feynman.getBoundingClientRect();
      const mr = mock.getBoundingClientRect();
      const c6 = card6.getBoundingClientRect();
      const singleRow =
        Math.abs(ar.top - fr.top) <= 2 && Math.abs(fr.top - mr.top) <= 2;
      const noOverlap = ar.right <= fr.left + 1 && fr.right <= mr.left + 1;
      const insideBanner =
        mr.right <= br.right + 1 &&
        mr.bottom <= br.bottom + 1 &&
        banner.scrollWidth <= banner.clientWidth + 1;
      const cardHeightOk = c6.height >= 200;
      return {
        ok: singleRow && noOverlap && insideBanner && cardHeightOk,
        detail: `banner=${Math.round(br.width)}x${Math.round(br.height)}, singleRow=${singleRow}, noOverlap=${noOverlap}, card6H=${Math.round(c6.height)}, bannerScroll=${banner.scrollWidth}/${banner.clientWidth}`,
      };
    });
    expect(
      homeBannerCheck.ok,
      `${vp.name} 首頁 3 顆功能膠囊單行排列且不壓縮卡片高度檢查失敗: ${homeBannerCheck.detail}`
    ).toBe(true);
    await assertNoVerticalScrollTouchAndZeroTooltips(
      page,
      `${vp.name} 首頁（含圖鑑＋費曼＋期末模擬考三鈕）`,
      true
    );
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-home-mock-exam-entry.png`),
    });

    // 2. 進入五科模擬考選卷大廳（#/mock-exam）
    await page.getByTestId('btn-open-mock-exam').click();
    await expect(page.getByTestId('mock-exam-hub')).toBeVisible();
    for (const subj of ['math', 'science', 'social', 'english', 'mandarin']) {
      await expect(page.getByTestId(`mock-exam-card-${subj}`)).toBeVisible();
      await expect(page.getByTestId(`btn-start-mock-${subj}`)).toBeVisible();
    }
    await page.waitForTimeout(80);
    await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} 五科模擬考大廳`, true);
    await assertNoInternalClipAndNoRedCross(`${vp.name} 五科模擬考大廳`, [
      '[data-testid^="mock-exam-card-"]',
      '[data-testid="mock-exam-recommend-card"]',
    ]);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-mock-exam-hub.png`),
    });

    // 3. 數學模擬考實戰作答（隱藏單元名、直式分數、零 TTS、未答交卷溫和引導）
    await page.getByTestId('btn-start-mock-math').click();
    await expect(page.getByTestId('mock-exam-stage')).toBeVisible();
    await expect(page.getByTestId('english-speech-speed-toggle')).toHaveCount(0);
    await expect(page.locator('[data-testid*="-audio-"]')).toHaveCount(0);

    // 確認作答畫面隱藏所有數學單元名稱
    const mathStageText = (await page.getByTestId('mock-exam-stage').textContent()) ?? '';
    for (const hiddenUnit of ['U6 三角形', 'U7 小數', 'U8 整數四則', 'U9 分數', 'U10 統計圖']) {
      expect(mathStageText, `${vp.name} 作答中不得洩露單元名稱 ${hiddenUnit}`).not.toContain(
        hiddenUnit
      );
    }

    // 找出一題含直式分數的 U9 題目並截圖檢查
    let u9Index = -1;
    const mathPaper1Ids: string[] = [];
    for (let i = 0; i < 8; i++) {
      await page.getByTestId(`mock-exam-qnav-${i + 1}`).click();
      const qid = (await page.getByTestId('mock-exam-stage').getAttribute('data-question-id'))!;
      mathPaper1Ids.push(qid);
      if (qid.startsWith('math-u9-') && u9Index < 0) {
        u9Index = i + 1;
      }
    }
    expect(u9Index).toBeGreaterThan(0);
    await page.getByTestId(`mock-exam-qnav-${u9Index}`).click();
    expect(await page.locator('[data-testid="vertical-fraction"]').count()).toBeGreaterThan(0);
    await page.waitForTimeout(80);
    await assertNoVerticalScrollTouchAndZeroTooltips(
      page,
      `${vp.name} 數學模擬考作答畫面（含直式分數）`,
      true
    );
    await assertNoInternalClipAndNoRedCross(`${vp.name} 數學模擬考作答畫面`, [
      '[data-testid="mock-exam-question-panel"]',
    ]);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-mock-exam-math-stage.png`),
    });

    // 未作答直接按交卷 ➔ 溫和提醒
    await page.getByTestId('btn-mock-submit-exam').click();
    await expect(page.getByTestId('mock-exam-unanswered-notice')).toBeVisible();

    // 作答全部 8 題（第 1 題選選項 d，其餘選選項 a，穩定製造待補強題以檢視弱點診斷卡）
    for (let i = 0; i < 8; i++) {
      await page.getByTestId(`mock-exam-qnav-${i + 1}`).click();
      const pick = i === 0 ? 'd' : 'a';
      await page.getByTestId(`mock-exam-option-${pick}`).click();
    }
    await page.getByTestId('btn-mock-submit-exam').click();

    // 4. 數學考後弱點診斷卡（單屏雙欄、零紅叉、左欄各單元掌握度條＋右欄解析與三合一傳送門）
    await expect(page.getByTestId('mock-exam-diagnosis')).toBeVisible();
    await expect(page.getByTestId('diagnosis-revealed-unit-tag')).toContainText('所屬單元：');
    await expect(page.getByTestId('btn-portal-feynman')).toBeVisible();
    await expect(page.getByTestId('btn-portal-atlas')).toBeVisible();
    await expect(page.getByTestId('btn-portal-unit')).toBeVisible();
    await page.waitForTimeout(80);
    await assertNoVerticalScrollTouchAndZeroTooltips(
      page,
      `${vp.name} 數學考後弱點診斷卡`,
      true
    );
    await assertNoInternalClipAndNoRedCross(`${vp.name} 數學考後弱點診斷卡`, [
      '[data-testid="diagnosis-left-column"]',
      '[data-testid="diagnosis-right-column"]',
    ]);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-mock-exam-math-diagnosis.png`),
    });

    // 驗證「🔄 再考一份新模擬卷」抽出零重複新卷
    await page.getByTestId('btn-diagnosis-bottom-retake').click();
    await expect(page.getByTestId('mock-exam-stage')).toBeVisible();
    const mathPaper2Ids: string[] = [];
    for (let i = 0; i < 8; i++) {
      await page.getByTestId(`mock-exam-qnav-${i + 1}`).click();
      mathPaper2Ids.push(
        (await page.getByTestId('mock-exam-stage').getAttribute('data-question-id'))!
      );
    }
    expect(mathPaper2Ids.filter((id) => mathPaper1Ids.includes(id))).toEqual([]);

    // 5. 英語模擬考作答畫面（驗證手動發音鍵與語速鍵＋零巢狀 button）
    await page.goto('/?r=mockeng#/mock-exam/english');
    await expect(page.getByTestId('mock-exam-stage')).toBeVisible();
    await expect(page.getByTestId('english-speech-speed-toggle')).toBeVisible();
    expect(await page.locator('[data-testid*="-audio-"]').count()).toBeGreaterThan(0);
    await page.waitForTimeout(80);
    await assertNoVerticalScrollTouchAndZeroTooltips(
      page,
      `${vp.name} 英語模擬考作答畫面`,
      true
    );
    await assertNoInternalClipAndNoRedCross(`${vp.name} 英語模擬考作答畫面`, [
      '[data-testid="mock-exam-question-panel"]',
    ]);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-mock-exam-english-stage.png`),
    });

    // 6. 國語模擬考（6 課混抽、零 TTS）➔ 完考確認 6 課掌握度進度條於單屏零捲動 ＋ 一鍵跳轉星狐特訓室
    await page.goto('/?r=mockman#/mock-exam/mandarin');
    await expect(page.getByTestId('mock-exam-stage')).toBeVisible();
    await expect(page.getByTestId('english-speech-speed-toggle')).toHaveCount(0);
    await expect(page.locator('[data-testid*="-audio-"]')).toHaveCount(0);
    for (let i = 0; i < 8; i++) {
      await page.getByTestId(`mock-exam-qnav-${i + 1}`).click();
      await page.getByTestId(`mock-exam-option-${i === 0 ? 'b' : 'a'}`).click();
    }
    await page.getByTestId('btn-mock-submit-exam').click();
    await expect(page.getByTestId('mock-exam-diagnosis')).toBeVisible();
    await expect(page.locator('[data-testid^="diagnosis-unit-row-mandarin-"]')).toHaveCount(6);
    await page.waitForTimeout(80);
    await assertNoVerticalScrollTouchAndZeroTooltips(
      page,
      `${vp.name} 國語 6 課考後弱點診斷卡`,
      true
    );
    await assertNoInternalClipAndNoRedCross(`${vp.name} 國語 6 課考後弱點診斷卡`, [
      '[data-testid="diagnosis-left-column"]',
      '[data-testid="diagnosis-right-column"]',
    ]);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-mock-exam-mandarin-diagnosis.png`),
    });

    // 一鍵點擊「🦊 去星狐特訓室破解迷思」確認實機路由跳轉成功
    const targetFeynmanId = (await page
      .getByTestId('btn-portal-feynman')
      .getAttribute('data-feynman-id'))!;
    await page.getByTestId('btn-portal-feynman').click();
    await expect(page.getByTestId('feynman-stage')).toBeVisible();
    await expect(page.getByTestId('feynman-stage')).toHaveAttribute(
      'data-lesson-id',
      targetFeynmanId
    );
  });
}

for (const vp of VIEWPORTS) {
  test(`🌱 多學期可插拔架構（SemesterPack 4上期末｜4下切換膠囊、首頁零擠壓、4下準備啟航預覽、切回與三大引擎回歸）雙解析度驗收：${vp.name} (${vp.width}x${vp.height})`, async ({
    page,
  }) => {
    test.setTimeout(120000);
    await page.setViewportSize({ width: vp.width, height: vp.height });

    const assertNoInternalClipOrRedCross = async (label: string, selectors: string[]) => {
      const issues = await page.evaluate((sels) => {
        const list: string[] = [];
        const bodyText = document.body.textContent ?? '';
        if (/[❌✖✗]/.test(bodyText)) {
          list.push('偵測到負面紅叉符號');
        }
        for (const sel of sels) {
          for (const el of Array.from(document.querySelectorAll<HTMLElement>(sel))) {
            const r = el.getBoundingClientRect();
            if (r.width === 0 || r.height === 0) continue;
            if (el.scrollHeight > el.clientHeight + 2) {
              list.push(`${sel} 垂直裁切 (${el.scrollHeight}/${el.clientHeight})`);
            }
            if (el.scrollWidth > el.clientWidth + 2) {
              list.push(`${sel} 水平溢出 (${el.scrollWidth}/${el.clientWidth})`);
            }
          }
        }
        return list;
      }, selectors);
      expect(issues, `${label}: 不可出現內部裁切、水平溢出或紅叉`).toEqual([]);
    };

    // 1. 首頁預設 4上期末：驗證頂部學期切換膠囊 + 5 科頁籤 + 家長小筆記單行零重疊，且下方 3 功能鍵與 18 館卡片零擠壓
    await page.goto('/?r=semhome#/');
    await expect(page.getByTestId('home-page-root')).toHaveAttribute('data-active-semester', 'g4s1');
    await expect(page.getByTestId('semester-switcher')).toBeVisible();
    await expect(page.getByTestId('semester-tab-g4s1')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByTestId('semester-tab-g4s2')).toHaveAttribute('aria-pressed', 'false');
    await expect(page.getByTestId('multi-unit-lobby')).toContainText('0 ∕ 90');

    const headerGeometry = await page.evaluate(() => {
      const header = document.querySelector<HTMLElement>('header');
      const switcher = document.querySelector<HTMLElement>('[data-testid="semester-switcher"]');
      const g4s1Btn = document.querySelector<HTMLElement>('[data-testid="semester-tab-g4s1"]');
      const g4s2Btn = document.querySelector<HTMLElement>('[data-testid="semester-tab-g4s2"]');
      const nav = document.querySelector<HTMLElement>('[data-testid="lobby-subject-tabs"]');
      const parentBtn = document.querySelector<HTMLElement>('#btn-parent-notes');
      const card6 = document.querySelector<HTMLElement>(
        '[data-testid="lobby-unit-card-math-4a-unit06"]'
      );
      if (!header || !switcher || !g4s1Btn || !g4s2Btn || !nav || !parentBtn || !card6) {
        return { ok: false, detail: 'missing header elements' };
      }
      const hr = header.getBoundingClientRect();
      const sr = switcher.getBoundingClientRect();
      const b1 = g4s1Btn.getBoundingClientRect();
      const b2 = g4s2Btn.getBoundingClientRect();
      const nr = nav.getBoundingClientRect();
      const pr = parentBtn.getBoundingClientRect();
      const c6 = card6.getBoundingClientRect();
      const switcherSingleRow = Math.abs(b1.top - b2.top) <= 2 && b1.right <= b2.left + 1;
      const switcherTouchOk =
        b1.width >= 47.5 && b1.height >= 47.5 && b2.width >= 47.5 && b2.height >= 47.5;
      const noHeaderOverlap =
        sr.right <= nr.left + 1 &&
        nr.right <= pr.left + 1 &&
        pr.right <= hr.right + 1 &&
        header.scrollWidth <= header.clientWidth + 1;
      const cardHeightOk = c6.height >= 200;
      return {
        ok: switcherSingleRow && switcherTouchOk && noHeaderOverlap && cardHeightOk,
        detail: `switcherSingleRow=${switcherSingleRow}, touch=${Math.round(b1.width)}x${Math.round(b1.height)}/${Math.round(b2.width)}x${Math.round(b2.height)}, srRight=${Math.round(sr.right)}, nrLeft=${Math.round(nr.left)}, nrRight=${Math.round(nr.right)}, prLeft=${Math.round(pr.left)}, headerScroll=${header.scrollWidth}/${header.clientWidth}, card6H=${Math.round(c6.height)}`,
      };
    });
    expect(
      headerGeometry.ok,
      `${vp.name} 首頁 4上期末頂部學期切換膠囊與 5 科頁籤／卡片高度檢查失敗: ${headerGeometry.detail}`
    ).toBe(true);

    await page.waitForTimeout(80);
    await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} 首頁 4上期末（含學期切換膠囊）`, true);
    await assertNoInternalClipOrRedCross(`${vp.name} 首頁 4上期末`, [
      '[data-testid="home-welcome-banner"]',
      '[data-testid^="lobby-unit-card-"]',
    ]);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-semester-g4s1-home.png`),
    });

    // 2. 切換至「4下」：呈現單屏零捲動「康軒四下數學 U1–U5 ＋ 南一四下自然 U1–U2 ＋ 翰林四下國語 L1–L6（共 65 徽章）」大廳
    await page.getByTestId('semester-tab-g4s2').click();
    await expect(page.getByTestId('home-page-root')).toHaveAttribute('data-active-semester', 'g4s2');
    await expect(page.getByTestId('multi-unit-lobby')).toBeVisible();
    await expect(page.getByTestId('multi-unit-lobby')).toContainText('0 ∕ 85');
    await expect(page.getByTestId('lobby-unit-card-g4s2_math_u1')).toBeVisible();
    await expect(page.getByTestId('lobby-unit-card-g4s2_math_u2')).toBeVisible();
    await expect(page.getByTestId('lobby-unit-card-g4s2_math_u3')).toBeVisible();
    await expect(page.getByTestId('lobby-unit-card-g4s2_math_u4')).toBeVisible();
    await expect(page.getByTestId('lobby-unit-card-g4s2_math_u5')).toBeVisible();
    await expect(page.getByTestId('g4s2-midterm-upcoming-card')).toBeVisible();

    await page.waitForTimeout(80);
    await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} 4下數學期中 U1–U5 大廳`, true);
    await assertNoInternalClipOrRedCross(`${vp.name} 4下數學期中 U1–U5 大廳`, [
      '[data-testid="home-welcome-banner"]',
      '[data-testid^="lobby-unit-card-"]',
      '[data-testid="g4s2-midterm-upcoming-card"]',
    ]);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-semester-g4s2-math-lobby.png`),
    });

    // 3. 點擊頂部「4上期末」切回四上期末並確認零擠壓回歸
    await page.getByTestId('semester-tab-g4s1').click();
    await expect(page.getByTestId('home-page-root')).toHaveAttribute('data-active-semester', 'g4s1');
    await expect(page.getByTestId('multi-unit-lobby')).toBeVisible();
    await expect(page.getByTestId('multi-unit-lobby')).toContainText('0 ∕ 90');
    await page.waitForTimeout(80);
    await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} 切回 4上期末首頁回歸`, true);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-semester-g4s1-returned.png`),
    });

    // 4. 圖鑑／費曼／模擬考三大引擎回歸確認
    await page.getByTestId('btn-open-visual-atlas').click();
    await expect(page.getByTestId('visual-atlas-hub')).toBeVisible();
    await page.waitForTimeout(80);
    await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} 圖像記憶圖鑑回歸`, true);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-semester-regression-atlas.png`),
    });

    await page.getByTestId('btn-atlas-back-lobby').click();
    await page.getByTestId('btn-open-feynman-lab').click();
    await expect(page.getByTestId('feynman-hub')).toBeVisible();
    await page.waitForTimeout(80);
    await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} 星狐費曼特訓室回歸`, true);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-semester-regression-feynman.png`),
    });

    await page.getByTestId('btn-feynman-back-lobby').click();
    await page.getByTestId('btn-open-mock-exam').click();
    await expect(page.getByTestId('mock-exam-hub')).toBeVisible();
    await page.waitForTimeout(80);
    await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} 期末模擬考大廳回歸`, true);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-semester-regression-mock-exam.png`),
    });
  });

  test(`🚀 康軒四下數學期中範圍 g4s2（U1–U5 全 5 大廳＋25 關卡）雙視口單屏零捲動、零 Console Error、零 Tooltip 驗收：${vp.name} (${vp.width}x${vp.height})`, async ({
    page,
  }) => {
    test.setTimeout(180000);
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });
    page.on('pageerror', (err) => {
      pageErrors.push(err.message);
    });

    await page.setViewportSize({ width: vp.width, height: vp.height });

    // 1. 切換至 4下 並檢查數學大廳（5 張繪本封面 naturalWidth > 0）＋ 籌備中分頁單屏零捲動
    await page.goto('/?r=g4s2#/');
    await page.getByTestId('semester-tab-g4s2').click();
    await expect(page.getByTestId('home-page-root')).toHaveAttribute('data-active-semester', 'g4s2');
    await expect(page.getByTestId('lobby-unit-card-g4s2_math_u1')).toBeVisible();
    await expect(page.getByTestId('lobby-unit-card-g4s2_math_u5')).toBeVisible();
    await page.waitForTimeout(120);

    const g4s2Units = [
      {
        id: 'g4s2_math_u1',
        hubTestId: 'g4s2-u1-hub-root',
        heroTestId: 'g4s2-u1-hub-hero-art',
        label: 'U1 多位數乘除',
      },
      {
        id: 'g4s2_math_u2',
        hubTestId: 'g4s2-u2-hub-root',
        heroTestId: 'g4s2-u2-hub-hero-art',
        label: 'U2 四邊形',
      },
      {
        id: 'g4s2_math_u3',
        hubTestId: 'g4s2-u3-hub-root',
        heroTestId: 'g4s2-u3-hub-hero-art',
        label: 'U3 概數',
      },
      {
        id: 'g4s2_math_u4',
        hubTestId: 'g4s2-u4-hub-root',
        heroTestId: 'g4s2-u4-hub-hero-art',
        label: 'U4 數量規律',
      },
      {
        id: 'g4s2_math_u5',
        hubTestId: 'g4s2-u5-hub-root',
        heroTestId: 'g4s2-u5-hub-hero-art',
        label: 'U5 小數乘法',
      },
    ] as const;

    const lobbyMathImagesOk = await page.evaluate((ids) => {
      return ids.map((id) => {
        const host = document.querySelector<HTMLElement>(`[data-testid="lobby-cover-img-${id}"]`);
        const img =
          host instanceof HTMLImageElement ? host : host?.querySelector<HTMLImageElement>('img') ?? null;
        return {
          id,
          exists: Boolean(img),
          complete: Boolean(img?.complete),
          naturalWidth: img?.naturalWidth ?? 0,
        };
      });
    }, g4s2Units.map((u) => u.id));

    for (const imgInfo of lobbyMathImagesOk) {
      expect(
        imgInfo.exists && imgInfo.complete && imgInfo.naturalWidth > 0,
        `${vp.name} 4下數學大廳繪本封面載入異常: ${JSON.stringify(imgInfo)}`
      ).toBe(true);
    }

    await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} g4s2 數學大廳`, true);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-g4s2-math-storybook-lobby.png`),
    });

    await page.getByTestId('subject-tab-social').click();
    await expect(page.getByTestId('lobby-unit-card-g4s2_social_u1')).toBeVisible();
    await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} g4s2 社會雙欄大廳`, true);
    await page.getByTestId('subject-tab-math').click();
    await expect(page.getByTestId('lobby-unit-card-g4s2_math_u1')).toBeVisible();

    // 2. 逐一巡檢 U1–U5 全 5 座單元大廳（繪本主視覺 naturalWidth > 0）與全 25 關卡（5 單元 × 5 關）
    for (const u of g4s2Units) {
      await page.goto(`/#/unit/${u.id}`);
      await expect(page.getByTestId(u.hubTestId)).toBeVisible();
      await page.waitForTimeout(100);

      const hubHeroWidth = await page.evaluate((heroId) => {
        const host = document.querySelector<HTMLElement>(`[data-testid="${heroId}"]`);
        const img =
          host instanceof HTMLImageElement ? host : host?.querySelector<HTMLImageElement>('img') ?? null;
        return img && img.complete ? img.naturalWidth : 0;
      }, u.heroTestId);
      expect(
        hubHeroWidth,
        `${vp.name} ${u.label} 大廳繪本主視覺 naturalWidth 須 > 0`
      ).toBeGreaterThan(0);

      await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} ${u.label} 大廳`, true);
      await page.screenshot({
        path: path.join(SCREENSHOT_DIR, `${vp.name}-${u.id}-hub.png`),
      });

      for (let s = 1; s <= 5; s++) {
        await page.goto(`/?r=${u.id}s${s}#/unit/${u.id}/stage/stage-${s}`);
        await expect(page.locator('#btn-mission-start')).toBeVisible();
        await page.locator('#btn-mission-start').click();
        await page.waitForTimeout(80);
        await assertNoVerticalScrollTouchAndZeroTooltips(
          page,
          `${vp.name} ${u.label} 關卡 ${s}`,
          true
        );
        if (s === 1 || s === 5 || (u.id === 'g4s2_math_u5' && s === 4)) {
          await page.screenshot({
            path: path.join(SCREENSHOT_DIR, `${vp.name}-${u.id}-stage-${s}.png`),
          });
        }
      }
    }

    expect(consoleErrors, `${vp.name} g4s2 巡檢過程不可出現 console error`).toEqual([]);
    expect(pageErrors, `${vp.name} g4s2 巡檢過程不可出現未捕獲 pageerror`).toEqual([]);
  });

  test(`📚 翰林四下國語期中範圍 g4s2（L1–L6 滿編 3×2 繪本大廳、6 課頂部單行切換、6 大廳與代表關卡）雙視口驗收：${vp.name} (${vp.width}x${vp.height})`, async ({
    page,
  }) => {
    test.setTimeout(240000);
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });
    page.on('pageerror', (err) => {
      pageErrors.push(err.message);
    });

    await page.setViewportSize({ width: vp.width, height: vp.height });

    // 1. 切換至 4下 ➔ 國語分頁：驗證 3×2 六張繪本大卡 naturalWidth > 0、零裁切、零紅叉、單屏零捲動
    await page.goto('/?r=g4s2md#/');
    await page.getByTestId('semester-tab-g4s2').click();
    await expect(page.getByTestId('home-page-root')).toHaveAttribute('data-active-semester', 'g4s2');
    await page.getByTestId('subject-tab-mandarin').click();
    await expect(page.getByTestId('multi-unit-lobby')).toHaveAttribute(
      'data-active-subject',
      'mandarin'
    );
    await expect(page.getByTestId('multi-unit-lobby')).toContainText('0 ∕ 85');

    const g4s2MandarinLessons = [
      {
        id: 'mandarin-4b-l01',
        hubTestId: 'md-4b-l01-hub-root',
        heroTestId: 'md-4b-l01-hub-hero-art',
        label: 'L1 稻間鴨',
        captureStages: [1, 3, 5],
      },
      {
        id: 'mandarin-4b-l02',
        hubTestId: 'md-4b-l02-hub-root',
        heroTestId: 'md-4b-l02-hub-hero-art',
        label: 'L2 綠色魔法學校',
        captureStages: [3, 4, 5],
      },
      {
        id: 'mandarin-4b-l03',
        hubTestId: 'md-4b-l03-hub-root',
        heroTestId: 'md-4b-l03-hub-hero-art',
        label: 'L3 石虎兄妹',
        captureStages: [3, 4, 5],
      },
      {
        id: 'mandarin-4b-l04',
        hubTestId: 'md-4b-l04-hub-root',
        heroTestId: 'md-4b-l04-hub-hero-art',
        label: 'L4 阿里棒棒',
        captureStages: [3, 4, 5],
      },
      {
        id: 'mandarin-4b-l05',
        hubTestId: 'md-4b-l05-hub-root',
        heroTestId: 'md-4b-l05-hub-hero-art',
        label: 'L5 快樂兒童日',
        captureStages: [3, 4, 5],
      },
      {
        id: 'mandarin-4b-l06',
        hubTestId: 'md-4b-l06-hub-root',
        heroTestId: 'md-4b-l06-hub-hero-art',
        label: 'L6 阿公的祕密',
        captureStages: [3, 4, 5],
      },
    ] as const;

    for (const lesson of g4s2MandarinLessons) {
      await expect(page.getByTestId(`lobby-unit-card-${lesson.id}`)).toBeVisible();
    }
    await page.waitForTimeout(120);

    const lobbyImagesOk = await page.evaluate((ids) => {
      return ids.map((id) => {
        const host = document.querySelector<HTMLElement>(`[data-testid="lobby-cover-img-${id}"]`);
        const img =
          host instanceof HTMLImageElement ? host : host?.querySelector<HTMLImageElement>('img') ?? null;
        return {
          id,
          exists: Boolean(img),
          complete: Boolean(img?.complete),
          naturalWidth: img?.naturalWidth ?? 0,
        };
      });
    }, g4s2MandarinLessons.map((l) => l.id));

    for (const imgInfo of lobbyImagesOk) {
      expect(
        imgInfo.exists && imgInfo.complete && imgInfo.naturalWidth > 0,
        `${vp.name} 4下國語大廳繪本封面載入異常: ${JSON.stringify(imgInfo)}`
      ).toBe(true);
    }

    await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} g4s2 國語 3×2 大廳`, true);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-g4s2-mandarin-lobby.png`),
    });

    // 2. 逐一巡檢 L1–L6 大廳（含頂部 6 課單行快速切換無溢出、無重疊家長按鈕、繪本 hero naturalWidth > 0）與全 30 關單屏零捲動
    for (const lesson of g4s2MandarinLessons) {
      await page.goto(`/#/unit/${lesson.id}`);
      await expect(page.getByTestId(lesson.hubTestId)).toBeVisible();
      await page.waitForTimeout(100);

      // 驗證頂部 6 課快速切換列單行零換行、不與家長小筆記重疊
      const quickNavCheck = await page.evaluate(() => {
        const header = document.querySelector<HTMLElement>('header');
        const nav = document.querySelector<HTMLElement>('[data-testid="unit-quick-switch-nav"]');
        const parentBtn = document.querySelector<HTMLElement>('#btn-parent-notes');
        if (!header || !nav || !parentBtn) return { ok: false, detail: 'missing header/nav' };
        const hr = header.getBoundingClientRect();
        const nr = nav.getBoundingClientRect();
        const pr = parentBtn.getBoundingClientRect();
        const btns = Array.from(nav.querySelectorAll('button'));
        const firstTop = btns[0]?.getBoundingClientRect().top ?? 0;
        const singleRow = btns.every((b) => Math.abs(b.getBoundingClientRect().top - firstTop) <= 2);
        return {
          ok:
            btns.length === 6 &&
            singleRow &&
            header.scrollWidth <= header.clientWidth + 1 &&
            nr.right <= pr.left + 1 &&
            pr.right <= hr.right + 1,
          detail: `btns=${btns.length}, singleRow=${singleRow}, header=${header.scrollWidth}/${header.clientWidth}, navRight=${Math.round(nr.right)}, parentLeft=${Math.round(pr.left)}`,
        };
      });
      expect(
        quickNavCheck.ok,
        `${vp.name} ${lesson.label} 頂部 6 課單行切換列檢查失敗: ${quickNavCheck.detail}`
      ).toBe(true);

      const heroNaturalWidth = await page.evaluate((heroId) => {
        const host = document.querySelector<HTMLElement>(`[data-testid="${heroId}"]`);
        const img =
          host instanceof HTMLImageElement ? host : host?.querySelector<HTMLImageElement>('img') ?? null;
        return img && img.complete ? img.naturalWidth : 0;
      }, lesson.heroTestId);
      expect(
        heroNaturalWidth,
        `${vp.name} ${lesson.label} 大廳繪本主視覺 naturalWidth 須 > 0`
      ).toBeGreaterThan(0);

      await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} ${lesson.label} 大廳`, true);
      await page.screenshot({
        path: path.join(SCREENSHOT_DIR, `${vp.name}-${lesson.id}-hub.png`),
      });

      // 巡檢該課全部 5 關
      for (let s = 1; s <= 5; s++) {
        await page.goto(`/?r=${lesson.id}s${s}#/unit/${lesson.id}/stage/stage-${s}`);
        await expect(page.locator('#btn-mission-start')).toBeVisible();
        await page.locator('#btn-mission-start').click();
        await page.waitForTimeout(80);
        await assertNoVerticalScrollTouchAndZeroTooltips(
          page,
          `${vp.name} ${lesson.label} 關卡 ${s}`,
          true
        );

        const redCrossOrTts = await page.evaluate(() => {
          const text = document.body.textContent ?? '';
          const hasRedCross = /[❌✖✗]/.test(text);
          const hasAudioBtn = document.querySelectorAll('[data-testid*="-audio-"]').length > 0;
          return { hasRedCross, hasAudioBtn };
        });
        expect(redCrossOrTts.hasRedCross, `${vp.name} ${lesson.label} 關卡 ${s} 不可有紅叉`).toBe(
          false
        );
        expect(
          redCrossOrTts.hasAudioBtn,
          `${vp.name} ${lesson.label} 關卡 ${s} 嚴格零中文 TTS 按鈕`
        ).toBe(false);

        if ((lesson.captureStages as readonly number[]).includes(s)) {
          await page.screenshot({
            path: path.join(SCREENSHOT_DIR, `${vp.name}-${lesson.id}-stage-${s}.png`),
          });
        }
      }
    }

    expect(consoleErrors, `${vp.name} g4s2 國語巡檢不可出現 console error`).toEqual([]);
    expect(pageErrors, `${vp.name} g4s2 國語巡檢不可出現未捕獲 pageerror`).toEqual([]);
  });

  test(`🔬 南一四下自然期中範圍 g4s2（U1–U2 雙欄繪本大卡、2 大廳與全 10 關卡）雙視口單屏零捲動、零 Console Error、零 Tooltip 驗收：${vp.name} (${vp.width}x${vp.height})`, async ({
    page,
  }) => {
    test.setTimeout(180000);
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });
    page.on('pageerror', (err) => {
      pageErrors.push(err.message);
    });

    await page.setViewportSize({ width: vp.width, height: vp.height });

    // 1. 切換至 4下 ➔ 自然分頁：驗證 U1–U2 雙欄繪本大卡 naturalWidth > 0、0 ∕ 85 總徽章、單屏零捲動
    await page.goto('/?r=g4s2sci#/');
    await page.getByTestId('semester-tab-g4s2').click();
    await expect(page.getByTestId('home-page-root')).toHaveAttribute('data-active-semester', 'g4s2');
    await page.getByTestId('subject-tab-science').click();
    await expect(page.getByTestId('multi-unit-lobby')).toHaveAttribute(
      'data-active-subject',
      'science'
    );
    await expect(page.getByTestId('multi-unit-lobby')).toContainText('0 ∕ 85');

    const g4s2ScienceUnits = [
      {
        id: 'g4s2_science_u1',
        hubTestId: 'g4s2-sci-u1-hub-root',
        heroTestId: 'g4s2-sci-u1-hub-hero-art',
        label: 'U1 生活中有趣的力',
      },
      {
        id: 'g4s2_science_u2',
        hubTestId: 'g4s2-sci-u2-hub-root',
        heroTestId: 'g4s2-sci-u2-hub-hero-art',
        label: 'U2 昆蟲家族',
      },
    ] as const;

    for (const u of g4s2ScienceUnits) {
      await expect(page.getByTestId(`lobby-unit-card-${u.id}`)).toBeVisible();
    }
    await page.waitForTimeout(120);

    const lobbyScienceImagesOk = await page.evaluate((ids) => {
      return ids.map((id) => {
        const host = document.querySelector<HTMLElement>(`[data-testid="lobby-cover-img-${id}"]`);
        const img =
          host instanceof HTMLImageElement ? host : host?.querySelector<HTMLImageElement>('img') ?? null;
        return {
          id,
          exists: Boolean(img),
          complete: Boolean(img?.complete),
          naturalWidth: img?.naturalWidth ?? 0,
        };
      });
    }, g4s2ScienceUnits.map((u) => u.id));

    for (const imgInfo of lobbyScienceImagesOk) {
      expect(
        imgInfo.exists && imgInfo.complete && imgInfo.naturalWidth > 0,
        `${vp.name} 4下自然雙欄大廳繪本封面載入異常: ${JSON.stringify(imgInfo)}`
      ).toBe(true);
    }

    await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} g4s2 自然雙欄大廳`, true);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-g4s2-science-lobby.png`),
    });

    // 2. 逐一巡檢 U1–U2 兩座大廳（繪本 hero naturalWidth > 0）與全 10 關卡（2 單元 × 5 關）
    for (const u of g4s2ScienceUnits) {
      await page.goto(`/#/unit/${u.id}`);
      await expect(page.getByTestId(u.hubTestId)).toBeVisible();
      await page.waitForTimeout(100);

      const heroNaturalWidth = await page.evaluate((heroId) => {
        const host = document.querySelector<HTMLElement>(`[data-testid="${heroId}"]`);
        const img =
          host instanceof HTMLImageElement ? host : host?.querySelector<HTMLImageElement>('img') ?? null;
        return img && img.complete ? img.naturalWidth : 0;
      }, u.heroTestId);
      expect(
        heroNaturalWidth,
        `${vp.name} ${u.label} 大廳繪本主視覺 naturalWidth 須 > 0`
      ).toBeGreaterThan(0);

      await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} ${u.label} 大廳`, true);
      await page.screenshot({
        path: path.join(SCREENSHOT_DIR, `${vp.name}-${u.id}-hub.png`),
      });

      for (let s = 1; s <= 5; s++) {
        await page.goto(`/?r=${u.id}s${s}#/unit/${u.id}/stage/stage-${s}`);
        await expect(page.locator('#btn-mission-start')).toBeVisible();
        await page.locator('#btn-mission-start').click();
        await page.waitForTimeout(80);
        await assertNoVerticalScrollTouchAndZeroTooltips(
          page,
          `${vp.name} ${u.label} 關卡 ${s}`,
          true
        );

        const redCrossOrTts = await page.evaluate(() => {
          const text = document.body.textContent ?? '';
          const hasRedCross = /[❌✖✗]/.test(text);
          const hasAudioBtn = document.querySelectorAll('[data-testid*="-audio-"]').length > 0;
          return { hasRedCross, hasAudioBtn };
        });
        expect(redCrossOrTts.hasRedCross, `${vp.name} ${u.label} 關卡 ${s} 不可有紅叉`).toBe(false);
        expect(
          redCrossOrTts.hasAudioBtn,
          `${vp.name} ${u.label} 關卡 ${s} 嚴格零中文 TTS 按鈕`
        ).toBe(false);

        await page.screenshot({
          path: path.join(SCREENSHOT_DIR, `${vp.name}-${u.id}-stage-${s}.png`),
        });
      }
    }

    expect(consoleErrors, `${vp.name} g4s2 自然巡檢過程不可出現 console error`).toEqual([]);
    expect(pageErrors, `${vp.name} g4s2 自然巡檢過程不可出現未捕獲 pageerror`).toEqual([]);
  });

  test(`🏛️ 康軒四下社會期中範圍 g4s2（U1–U2 雙欄繪本大卡、2 大廳無副標省略號與全 10 關卡）雙視口單屏零捲動、零 Console Error、零 Tooltip 驗收：${vp.name} (${vp.width}x${vp.height})`, async ({
    page,
  }) => {
    test.setTimeout(180000);
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });
    page.on('pageerror', (err) => {
      pageErrors.push(err.message);
    });

    await page.setViewportSize({ width: vp.width, height: vp.height });

    // 1. 切換至 4下 ➔ 社會分頁：驗證 U1–U2 雙欄繪本大卡 naturalWidth > 0、0 ∕ 85 總徽章、單屏零捲動
    await page.goto('/?r=g4s2soc#/');
    await page.getByTestId('semester-tab-g4s2').click();
    await expect(page.getByTestId('home-page-root')).toHaveAttribute('data-active-semester', 'g4s2');
    await page.getByTestId('subject-tab-social').click();
    await expect(page.getByTestId('multi-unit-lobby')).toHaveAttribute(
      'data-active-subject',
      'social'
    );
    await expect(page.getByTestId('multi-unit-lobby')).toContainText('0 ∕ 85');

    const g4s2SocialUnits = [
      {
        id: 'g4s2_social_u1',
        hubTestId: 'g4s2-soc-u1-hub-root',
        heroTestId: 'g4s2-soc-u1-hub-hero-art',
        enterPrefix: 'g4s2-soc-u1-enter-stage-',
        label: 'U1 家鄉的產業',
      },
      {
        id: 'g4s2_social_u2',
        hubTestId: 'g4s2-soc-u2-hub-root',
        heroTestId: 'g4s2-soc-u2-hub-hero-art',
        enterPrefix: 'g4s2-soc-u2-enter-stage-',
        label: 'U2 家鄉的人口',
      },
    ] as const;

    for (const u of g4s2SocialUnits) {
      await expect(page.getByTestId(`lobby-unit-card-${u.id}`)).toBeVisible();
    }
    await page.waitForTimeout(120);

    const lobbySocialImagesOk = await page.evaluate((ids) => {
      return ids.map((id) => {
        const host = document.querySelector<HTMLElement>(`[data-testid="lobby-cover-img-${id}"]`);
        const img =
          host instanceof HTMLImageElement ? host : host?.querySelector<HTMLImageElement>('img') ?? null;
        return {
          id,
          exists: Boolean(img),
          complete: Boolean(img?.complete),
          naturalWidth: img?.naturalWidth ?? 0,
        };
      });
    }, g4s2SocialUnits.map((u) => u.id));

    for (const imgInfo of lobbySocialImagesOk) {
      expect(
        imgInfo.exists && imgInfo.complete && imgInfo.naturalWidth > 0,
        `${vp.name} 4下社會雙欄大廳繪本封面載入異常: ${JSON.stringify(imgInfo)}`
      ).toBe(true);
    }

    await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} g4s2 社會雙欄大廳`, true);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-g4s2-social-lobby.png`),
    });

    // 2. 逐一巡檢 U1–U2 兩座大廳（繪本 hero naturalWidth > 0、零大廳副標省略號）與全 10 關卡（2 單元 × 5 關）
    for (const u of g4s2SocialUnits) {
      await page.goto(`/#/unit/${u.id}`);
      await expect(page.getByTestId(u.hubTestId)).toBeVisible();
      await page.waitForTimeout(100);

      const heroNaturalWidth = await page.evaluate((heroId) => {
        const host = document.querySelector<HTMLElement>(`[data-testid="${heroId}"]`);
        const img =
          host instanceof HTMLImageElement ? host : host?.querySelector<HTMLImageElement>('img') ?? null;
        return img && img.complete ? img.naturalWidth : 0;
      }, u.heroTestId);
      expect(
        heroNaturalWidth,
        `${vp.name} ${u.label} 大廳繪本主視覺 naturalWidth 須 > 0`
      ).toBeGreaterThan(0);

      // 檢核大廳 5 關副標皆完整顯示、無省略號裁切（scrollWidth <= clientWidth）
      const truncatedSubtitles = await page.evaluate((prefix) => {
        const bad: Array<{ testId: string; text: string; scrollW: number; clientW: number }> = [];
        for (let s = 1; s <= 5; s++) {
          const btn = document.querySelector<HTMLElement>(`[data-testid="${prefix}${s}"]`);
          const p = btn?.querySelector<HTMLElement>('p');
          if (p && p.scrollWidth > p.clientWidth + 1) {
            bad.push({
              testId: `${prefix}${s}`,
              text: p.textContent?.trim() ?? '',
              scrollW: p.scrollWidth,
              clientW: p.clientWidth,
            });
          }
        }
        return bad;
      }, u.enterPrefix);
      expect(
        truncatedSubtitles,
        `${vp.name} ${u.label} 大廳關卡副標不得出現省略號截斷`
      ).toEqual([]);

      await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} ${u.label} 大廳`, true);
      await page.screenshot({
        path: path.join(SCREENSHOT_DIR, `${vp.name}-${u.id}-hub.png`),
      });

      for (let s = 1; s <= 5; s++) {
        await page.goto(`/?r=${u.id}s${s}#/unit/${u.id}/stage/stage-${s}`);
        await expect(page.locator('#btn-mission-start')).toBeVisible();
        await page.locator('#btn-mission-start').click();
        await page.waitForTimeout(80);
        await assertNoVerticalScrollTouchAndZeroTooltips(
          page,
          `${vp.name} ${u.label} 關卡 ${s}`,
          true
        );

        const redCrossOrTts = await page.evaluate(() => {
          const text = document.body.textContent ?? '';
          const hasRedCross = /[❌✖✗]/.test(text);
          const hasAudioBtn = document.querySelectorAll('[data-testid*="-audio-"]').length > 0;
          return { hasRedCross, hasAudioBtn };
        });
        expect(redCrossOrTts.hasRedCross, `${vp.name} ${u.label} 關卡 ${s} 不可有紅叉`).toBe(false);
        expect(
          redCrossOrTts.hasAudioBtn,
          `${vp.name} ${u.label} 關卡 ${s} 嚴格零中文 TTS 按鈕`
        ).toBe(false);

        await page.screenshot({
          path: path.join(SCREENSHOT_DIR, `${vp.name}-${u.id}-stage-${s}.png`),
        });
      }
    }

    expect(consoleErrors, `${vp.name} g4s2 社會巡檢過程不可出現 console error`).toEqual([]);
    expect(pageErrors, `${vp.name} g4s2 社會巡檢過程不可出現未捕獲 pageerror`).toEqual([]);
  });

  test(`🇬🇧 康軒四下英語期中範圍 g4s2（U1–U2 雙欄繪本大卡、2 大廳、全 10 關卡、家長筆記英語分頁與零自動播放）雙視口驗收：${vp.name} (${vp.width}x${vp.height})`, async ({
    page,
  }) => {
    test.setTimeout(180000);
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });
    page.on('pageerror', (err) => {
      pageErrors.push(err.message);
    });

    // 掛載全域語音自動播放監測（驗證任何大廳與關卡進入皆嚴格零自動播放）
    await page.addInitScript(() => {
      (window as unknown as { __g4s2AutoplaySpeakCount: number }).__g4s2AutoplaySpeakCount = 0;
      const synth = window.speechSynthesis;
      if (synth && typeof synth.speak === 'function') {
        const origSpeak = synth.speak.bind(synth);
        synth.speak = ((utterance: SpeechSynthesisUtterance) => {
          (window as unknown as { __g4s2AutoplaySpeakCount: number }).__g4s2AutoplaySpeakCount += 1;
          return origSpeak(utterance);
        }) as typeof synth.speak;
      }
    });

    await page.setViewportSize({ width: vp.width, height: vp.height });

    // 1. 切換至 4下 ➔ 英語分頁：驗證 U1–U2 雙欄繪本大卡 naturalWidth > 0、0 ∕ 85 總徽章、單屏零捲動
    await page.goto('/?r=g4s2eng#/');
    await page.getByTestId('semester-tab-g4s2').click();
    await expect(page.getByTestId('home-page-root')).toHaveAttribute('data-active-semester', 'g4s2');
    await page.getByTestId('subject-tab-english').click();
    await expect(page.getByTestId('multi-unit-lobby')).toHaveAttribute(
      'data-active-subject',
      'english'
    );
    await expect(page.getByTestId('multi-unit-lobby')).toContainText('0 ∕ 85');

    const g4s2EnglishUnits = [
      {
        id: 'g4s2_english_u1',
        hubTestId: 'g4s2-eng-u1-hub-root',
        heroTestId: 'g4s2-eng-u1-hub-hero-art',
        enterPrefix: 'g4s2-eng-u1-enter-stage-',
        label: 'U1 小小偵探屋探案',
      },
      {
        id: 'g4s2_english_u2',
        hubTestId: 'g4s2-eng-u2-hub-root',
        heroTestId: 'g4s2-eng-u2-hub-hero-art',
        enterPrefix: 'g4s2-eng-u2-enter-stage-',
        label: 'U2 熱血球社視訊特訓',
      },
    ] as const;

    for (const u of g4s2EnglishUnits) {
      await expect(page.getByTestId(`lobby-unit-card-${u.id}`)).toBeVisible();
    }
    await page.waitForTimeout(120);

    const lobbyEnglishImagesOk = await page.evaluate((ids) => {
      return ids.map((id) => {
        const host = document.querySelector<HTMLElement>(`[data-testid="lobby-cover-img-${id}"]`);
        const img =
          host instanceof HTMLImageElement ? host : host?.querySelector<HTMLImageElement>('img') ?? null;
        return {
          id,
          exists: Boolean(img),
          complete: Boolean(img?.complete),
          naturalWidth: img?.naturalWidth ?? 0,
        };
      });
    }, g4s2EnglishUnits.map((u) => u.id));

    for (const imgInfo of lobbyEnglishImagesOk) {
      expect(
        imgInfo.exists && imgInfo.complete && imgInfo.naturalWidth > 0,
        `${vp.name} 4下英語雙欄大廳繪本封面載入異常: ${JSON.stringify(imgInfo)}`
      ).toBe(true);
    }

    await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} g4s2 英語雙欄大廳`, true);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-g4s2-english-lobby.png`),
    });

    // 2. 開啟家長小筆記抽屜 ➔ 切換四下英語分頁：驗證 U1／U2 合計 10 句親子陪聊與迷思追蹤
    const parentTrigger = page.getByRole('button', { name: /家長小筆記/ });
    const box = await parentTrigger.boundingBox();
    expect(box).not.toBeNull();
    if (box) {
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await page.mouse.down();
      await page.waitForTimeout(1050);
      await page.mouse.up();
    }
    await expect(page.getByTestId('parent-notes-drawer')).toBeVisible();
    await expect(page.getByTestId('parent-notes-drawer')).toHaveAttribute(
      'data-semester-id',
      'g4s2'
    );
    await page.getByTestId('parent-subject-tab-english').click();
    await expect(page.getByTestId('parent-g4s2-misconception-stats')).toContainText(
      '四下英語（康軒）'
    );
    await expect(page.getByTestId('parent-tab-g4s2_english_u1')).toBeVisible();
    await expect(page.getByTestId('parent-tab-g4s2_english_u2')).toBeVisible();
    await expect(page.locator('[data-testid^="misconception-card-"]')).toHaveCount(5);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${vp.name}-g4s2-english-parent-drawer.png`),
    });
    await page.getByTestId('parent-tab-g4s2_english_u2').click();
    await expect(page.locator('[data-testid^="misconception-card-"]')).toHaveCount(5);
    await page.getByRole('button', { name: '關閉家長小筆記' }).click();
    await expect(page.getByTestId('parent-notes-drawer')).not.toBeVisible();

    // 3. 逐一巡檢 U1–U2 兩座大廳（繪本 hero naturalWidth > 0、零副標省略號）與全 10 關卡（2 單元 × 5 關）
    for (const u of g4s2EnglishUnits) {
      await page.goto(`/#/unit/${u.id}`);
      await expect(page.getByTestId(u.hubTestId)).toBeVisible();
      await expect(page.getByTestId('english-speech-speed-toggle')).toBeVisible();
      await page.waitForTimeout(100);

      const heroNaturalWidth = await page.evaluate((heroId) => {
        const host = document.querySelector<HTMLElement>(`[data-testid="${heroId}"]`);
        const img =
          host instanceof HTMLImageElement ? host : host?.querySelector<HTMLImageElement>('img') ?? null;
        return img && img.complete ? img.naturalWidth : 0;
      }, u.heroTestId);
      expect(
        heroNaturalWidth,
        `${vp.name} ${u.label} 大廳繪本主視覺 naturalWidth 須 > 0`
      ).toBeGreaterThan(0);

      const truncatedSubtitles = await page.evaluate((prefix) => {
        const bad: Array<{ testId: string; text: string; scrollW: number; clientW: number }> = [];
        for (let s = 1; s <= 5; s++) {
          const btn = document.querySelector<HTMLElement>(`[data-testid="${prefix}${s}"]`);
          const p = btn?.querySelector<HTMLElement>('p');
          if (p && p.scrollWidth > p.clientWidth + 1) {
            bad.push({
              testId: `${prefix}${s}`,
              text: p.textContent?.trim() ?? '',
              scrollW: p.scrollWidth,
              clientW: p.clientWidth,
            });
          }
        }
        return bad;
      }, u.enterPrefix);
      expect(
        truncatedSubtitles,
        `${vp.name} ${u.label} 大廳關卡副標不得出現省略號截斷`
      ).toEqual([]);

      await assertNoVerticalScrollTouchAndZeroTooltips(page, `${vp.name} ${u.label} 大廳`, true);
      await page.screenshot({
        path: path.join(SCREENSHOT_DIR, `${vp.name}-${u.id}-hub.png`),
      });

      for (let s = 1; s <= 5; s++) {
        await page.goto(`/?r=${u.id}s${s}#/unit/${u.id}/stage/stage-${s}`);
        await expect(page.locator('#btn-mission-start')).toBeVisible();
        await page.locator('#btn-mission-start').click();
        await page.waitForTimeout(100);

        await assertNoVerticalScrollTouchAndZeroTooltips(
          page,
          `${vp.name} ${u.label} 關卡 ${s}`,
          true
        );

        await expect(page.getByTestId('english-speech-speed-toggle')).toBeVisible();

        const stageCheck = await page.evaluate(() => {
          const text = document.body.textContent ?? '';
          const hasRedCross = /[❌✖✗]/.test(text);
          const speakButtons = document.querySelectorAll('[data-speech-status]').length;
          const autoplayCount =
            (window as unknown as { __g4s2AutoplaySpeakCount?: number }).__g4s2AutoplaySpeakCount ??
            0;
          const h1 = document.querySelector<HTMLElement>('header h1');
          const headerTruncated = Boolean(h1 && h1.scrollWidth > h1.clientWidth + 1);
          return { hasRedCross, speakButtons, autoplayCount, headerTruncated };
        });

        expect(stageCheck.hasRedCross, `${vp.name} ${u.label} 關卡 ${s} 不可有紅叉`).toBe(false);
        expect(
          stageCheck.autoplayCount,
          `${vp.name} ${u.label} 關卡 ${s} 嚴格零自動播放`
        ).toBe(0);
        expect(
          stageCheck.headerTruncated,
          `${vp.name} ${u.label} 關卡 ${s} 頂部標題不可被截斷省略號`
        ).toBe(false);
        if (s <= 4) {
          expect(
            stageCheck.speakButtons,
            `${vp.name} ${u.label} 關卡 ${s} 須掛載手動英文小喇叭`
          ).toBeGreaterThanOrEqual(1);
        }

        await page.screenshot({
          path: path.join(SCREENSHOT_DIR, `${vp.name}-${u.id}-stage-${s}.png`),
        });
      }
    }

    expect(consoleErrors, `${vp.name} g4s2 英語巡檢過程不可出現 console error`).toEqual([]);
    expect(pageErrors, `${vp.name} g4s2 英語巡檢過程不可出現未捕獲 pageerror`).toEqual([]);
  });
}




