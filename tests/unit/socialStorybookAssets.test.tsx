import fs from 'node:fs';
import path from 'node:path';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ProgressProvider } from '../../src/storage/ProgressContext';
import { StreetHouseAnatomyPanel } from '../../src/units/social-4a-unit03/components/HeritageVisuals';
import { socialUnit03Manifest } from '../../src/units/social-4a-unit03';
import { Stage2EcoRespectAdvisor } from '../../src/units/social-4a-unit03/stages/Stage2EcoRespectAdvisor';
import { SOCIAL_STORYBOOK_ASSETS } from '../../src/units/social-shared/socialStorybookAssets';
import { StorybookFrame } from '../../src/units/social-shared/StorybookFrame';

const REPO_ROOT = path.resolve(__dirname, '../..');

describe('社會 U3／U4 繪本場景資產與元件升級', () => {
  it('public/social/ 僅含 4 張乾淨 JPG（零子目錄、零 __MACOSX、零隱藏檔）', () => {
    const socialDir = path.join(REPO_ROOT, 'public/social');
    expect(fs.existsSync(socialDir)).toBe(true);
    const entries = fs.readdirSync(socialDir, { withFileTypes: true });
    const names = entries.map((e) => e.name).sort();
    expect(entries.every((e) => e.isFile())).toBe(true);
    expect(names).toEqual([
      'social-u3-faith-temple.jpg',
      'social-u3-oldstreet-revival.jpg',
      'social-u4-multicultural-festivals.jpg',
      'social-u4-past-present-clock.jpg',
    ]);
  });

  it('7 張社會繪本路徑皆經由 BASE_URL 載入且對應實體 JPG 檔案存在（復用 atlas 零重複）', () => {
    const baseUrl = import.meta.env.BASE_URL;
    const urls = Object.values(SOCIAL_STORYBOOK_ASSETS);
    expect(urls.length).toBe(7);

    for (const url of urls) {
      expect(url.startsWith(baseUrl)).toBe(true);
      const rel = url.slice(baseUrl.length);
      const fullPath = path.join(REPO_ROOT, 'public', rel);
      expect(fs.existsSync(fullPath)).toBe(true);
      expect(fs.statSync(fullPath).size).toBeGreaterThan(10_000);
    }

    // 確認 3 張圖鑑底圖未重複複製進 public/social/
    for (const atlasFile of [
      'social-u3-oldstreet.jpg',
      'social-u4-indigenous-map.jpg',
      'social-u4-seasonal-wheel.jpg',
    ]) {
      expect(fs.existsSync(path.join(REPO_ROOT, 'public/social', atlasFile))).toBe(false);
    }
  });

  it('StreetHouseAnatomyPanel 復用 atlas/social-u3-oldstreet.jpg 並渲染 4 處無巢狀毛玻璃熱點且零 tooltip', () => {
    const onSelect = vi.fn();
    const { container } = render(
      <StreetHouseAnatomyPanel selectedPart="arcade" onSelectPart={onSelect} />
    );

    const img = container.querySelector('img');
    expect(img?.getAttribute('src')).toBe(SOCIAL_STORYBOOK_ASSETS.u3OldStreetCrossSection);
    expect(img?.getAttribute('alt')?.length).toBeGreaterThan(5);

    for (const part of ['archway', 'arcade', 'front_shop', 'back_home'] as const) {
      const btn = screen.getByTestId(`soc3-s3-part-${part}`);
      expect(btn.tagName).toBe('BUTTON');
      expect(btn.getAttribute('title')).toBeNull();
    }

    fireEvent.click(screen.getByTestId('soc3-s3-part-front_shop'));
    expect(onSelect).toHaveBeenCalledWith('front_shop');
    expect(container.querySelectorAll('button button').length).toBe(0);
    expect(container.querySelectorAll('svg title, [title], [data-tooltip]').length).toBe(0);
  });

  it('U3 關卡 2 繪本場景在送出顧問方案前維持 neutral 待機色調（絕不破梗）且零紅叉', () => {
    const { container } = render(
      <ProgressProvider>
        <Stage2EcoRespectAdvisor
          unit={socialUnit03Manifest}
          onBackToHub={() => {}}
          onNextStage={() => {}}
          rng={() => 0.25}
        />
      </ProgressProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));
    const frame = screen.getByTestId('soc3-s2-scene-art');
    expect(frame.getAttribute('data-storybook-tone')).toBe('neutral');

    const bestOpt = container.querySelector('[data-testid^="soc3-s2-opt-"][data-best="true"]');
    expect(bestOpt).not.toBeNull();
    fireEvent.click(bestOpt!);
    expect(frame.getAttribute('data-storybook-tone')).toBe('neutral');

    fireEvent.click(screen.getByRole('button', { name: '送出顧問方案' }));
    expect(frame.getAttribute('data-storybook-tone')).toBe('bright');
    expect(container.textContent ?? '').not.toMatch(/[❌✖✗]/);
  });

  it('StorybookFrame 輸出乾淨 img 且無 title 或 tooltip 屬性', () => {
    const { container } = render(
      <StorybookFrame
        testId="sample-frame"
        assetKey="u4MulticulturalFestivals"
        alt="多元文化節日繪本"
        tone="vintage"
        caption="歲時共融"
      />
    );
    expect(screen.getByTestId('sample-frame').getAttribute('data-storybook-tone')).toBe('vintage');
    expect(container.querySelectorAll('[title], [data-tooltip]').length).toBe(0);
  });
});
