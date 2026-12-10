import fs from 'node:fs';
import path from 'node:path';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { InteractiveClassroomMap } from '../../src/units/english-4a-unit04/components/EnglishUnit04Visuals';
import { ENGLISH_STORYBOOK_ASSETS } from '../../src/units/english-shared/englishStorybookAssets';
import { EnglishStorybookFrame } from '../../src/units/english-shared/EnglishStorybookFrame';

const REPO_ROOT = path.resolve(__dirname, '../..');

describe('英語 U3／U4 繪本場景資產與元件升級', () => {
  it('public/english/ 僅含 3 張乾淨 JPG（零子目錄、零 __MACOSX、零隱藏檔）', () => {
    const englishDir = path.join(REPO_ROOT, 'public/english');
    expect(fs.existsSync(englishDir)).toBe(true);
    const entries = fs.readdirSync(englishDir, { withFileTypes: true });
    const names = entries.map((e) => e.name).sort();
    expect(entries.every((e) => e.isFile())).toBe(true);
    expect(names).toEqual([
      'english-u3-honest-return.jpg',
      'english-u3-magic-e-forest.jpg',
      'english-u4-earthquake-drill.jpg',
    ]);
  });

  it('5 張英語繪本路徑皆經由 BASE_URL 載入且對應實體 JPG 檔案存在（復用 atlas 零重複）', () => {
    const baseUrl = import.meta.env.BASE_URL;
    const urls = Object.values(ENGLISH_STORYBOOK_ASSETS);
    expect(urls.length).toBe(5);

    for (const url of urls) {
      expect(url.startsWith(baseUrl)).toBe(true);
      const rel = url.slice(baseUrl.length);
      const fullPath = path.join(REPO_ROOT, 'public', rel);
      expect(fs.existsSync(fullPath)).toBe(true);
      expect(fs.statSync(fullPath).size).toBeGreaterThan(10_000);
    }

    // 確認 2 張英語圖鑑底圖未重複複製進 public/english/
    for (const atlasFile of ['english-u3-lost-found.jpg', 'english-u4-classroom-map.jpg']) {
      expect(fs.existsSync(path.join(REPO_ROOT, 'public/english', atlasFile))).toBe(false);
    }
  });

  it('EnglishStorybookFrame 輸出乾淨不可拖曳 img 且零 title 或 tooltip 屬性', () => {
    const { container } = render(
      <EnglishStorybookFrame
        testId="eng-sample-frame"
        assetKey="u3MagicEForest"
        alt="魔法 e 雙岸金色木橋無字繪本"
        caption="短母音森林 ➔ 跨過魔法 e 木橋"
      />
    );
    const frame = screen.getByTestId('eng-sample-frame');
    expect(frame.getAttribute('data-storybook-asset')).toBe('u3MagicEForest');
    expect(frame.getAttribute('data-storybook-tone')).toBe('neutral');
    const img = container.querySelector('img');
    expect(img?.getAttribute('src')).toBe(ENGLISH_STORYBOOK_ASSETS.u3MagicEForest);
    expect(img?.getAttribute('draggable')).toBe('false');
    expect(container.querySelectorAll('svg title, [title], [data-tooltip]').length).toBe(0);
  });

  it('InteractiveClassroomMap 復用 atlas/english-u4-classroom-map.jpg 底圖、過關前零英文破梗、零巢狀按鈕且零 tooltip', () => {
    const onClickSpot = vi.fn();
    const { container } = render(
      <InteractiveClassroomMap
        idPrefix="eng4-test"
        mode="pick"
        showEnglishLabels={false}
        onClickSpot={onClickSpot}
      />
    );

    const img = container.querySelector('img');
    expect(img?.getAttribute('src')).toBe(ENGLISH_STORYBOOK_ASSETS.u4ClassroomMap);
    expect(img?.getAttribute('alt')?.length).toBeGreaterThan(5);
    expect(img?.getAttribute('draggable')).toBe('false');

    const text = container.textContent ?? '';
    for (const enHint of [
      'on the box',
      'in the box',
      'on the chair',
      'under the chair',
      'on the desk',
      'under the desk',
    ]) {
      expect(text).not.toContain(enHint);
    }

    const spots = [
      'on_box',
      'in_box',
      'on_chair',
      'under_chair',
      'on_desk',
      'under_desk',
    ] as const;
    for (const spot of spots) {
      const btn = screen.getByTestId(`eng4-test-spot-${spot}`);
      expect(btn.tagName).toBe('BUTTON');
      expect(btn.getAttribute('title')).toBeNull();
    }

    fireEvent.click(screen.getByTestId('eng4-test-spot-under_desk'));
    expect(onClickSpot).toHaveBeenCalledWith('under_desk');
    expect(container.querySelectorAll('button button').length).toBe(0);
    expect(container.querySelectorAll('svg title, [title], [data-tooltip]').length).toBe(0);
  });

  it('新增與共用繪本模組嚴格維持零 TTS 語音呼叫與零紅叉字元', () => {
    for (const relPath of [
      'src/components/StorybookFrame.tsx',
      'src/units/social-shared/StorybookFrame.tsx',
      'src/units/english-shared/englishStorybookAssets.ts',
      'src/units/english-shared/EnglishStorybookFrame.tsx',
    ]) {
      const content = fs.readFileSync(path.join(REPO_ROOT, relPath), 'utf8');
      expect(content).not.toMatch(/speechSynthesis|SpeechSynthesisUtterance|speakEnglish/);
      expect(content).not.toMatch(/[❌✖✗]/);
    }
  });
});
