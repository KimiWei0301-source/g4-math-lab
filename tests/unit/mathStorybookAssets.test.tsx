import fs from 'node:fs';
import path from 'node:path';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { HomePage } from '../../src/pages/HomePage';
import { ProgressProvider } from '../../src/storage/ProgressContext';
import type { SubjectId } from '../../src/types/unit';
import { ENGLISH_STORYBOOK_ASSETS } from '../../src/units/english-shared/englishStorybookAssets';
import {
  MATH_STORYBOOK_ASSETS,
  MATH_STORYBOOK_META,
  MATH_UNIT_STORYBOOK_KEY,
} from '../../src/units/math-shared/mathStorybookAssets';
import { UNIT_REGISTRY } from '../../src/units/registry';
import { SOCIAL_STORYBOOK_ASSETS } from '../../src/units/social-shared/socialStorybookAssets';

const REPO_ROOT = path.resolve(__dirname, '../..');

function renderHome(subject: SubjectId, activeUnitId: string | null = null) {
  return render(
    <ProgressProvider>
      <HomePage
        activeUnitId={activeUnitId}
        activeSubject={subject}
        onSelectSubject={() => {}}
        onBackToLobby={() => {}}
        onSelectUnit={() => {}}
        onSelectStage={() => {}}
      />
    </ProgressProvider>
  );
}

describe('數學 6 館繪本主視覺與首頁 12 大館封面升級', () => {
  it('public/math/ 僅含 6 張乾淨 JPG（零子目錄、零 __MACOSX、零隱藏檔）', () => {
    const mathDir = path.join(REPO_ROOT, 'public/math');
    expect(fs.existsSync(mathDir)).toBe(true);
    const entries = fs.readdirSync(mathDir, { withFileTypes: true });
    const names = entries.map((e) => e.name).sort();
    expect(entries.every((e) => e.isFile())).toBe(true);
    expect(names).toEqual([
      'math-deep-thinking-lab.jpg',
      'math-u10-baseball-analytics.jpg',
      'math-u6-triangle-forge.jpg',
      'math-u7-f1-timing-tower.jpg',
      'math-u8-baseball-dugout.jpg',
      'math-u9-f1-pit-garage.jpg',
    ]);
  });

  it('6 張數學繪本路徑皆經由 BASE_URL 載入、檔案有效且具備繁中 alt 與焦點定位', () => {
    const baseUrl = import.meta.env.BASE_URL;
    const keys = Object.keys(MATH_STORYBOOK_ASSETS) as Array<keyof typeof MATH_STORYBOOK_ASSETS>;
    expect(keys.length).toBe(6);

    for (const key of keys) {
      const url = MATH_STORYBOOK_ASSETS[key];
      expect(url.startsWith(`${baseUrl}math/`)).toBe(true);
      const rel = url.slice(baseUrl.length);
      const fullPath = path.join(REPO_ROOT, 'public', rel);
      expect(fs.existsSync(fullPath)).toBe(true);
      expect(fs.statSync(fullPath).size).toBeGreaterThan(100_000);

      const meta = MATH_STORYBOOK_META[key];
      expect(meta.key).toBe(key);
      expect(meta.src).toBe(url);
      expect(meta.alt.length).toBeGreaterThan(10);
      expect(meta.cardObjectPosition).toMatch(/^object-/);
    }

    expect(Object.keys(MATH_UNIT_STORYBOOK_KEY).sort()).toEqual([
      'math-4a-deep-thinking',
      'math-4a-unit06',
      'math-4a-unit07',
      'math-4a-unit08',
      'math-4a-unit09',
      'math-4a-unit10',
    ]);
  });

  it('6 座數學大廳橫幅皆嵌入對應繪本主視覺、不可拖曳、零巢狀按鈕且零 tooltip', () => {
    const cases = [
      ['math-4a-unit06', 'math-u6-hub-hero-art', MATH_STORYBOOK_ASSETS.u6TriangleForge],
      ['math-4a-unit07', 'math-u7-hub-hero-art', MATH_STORYBOOK_ASSETS.u7F1TimingTower],
      ['math-4a-unit08', 'math-u8-hub-hero-art', MATH_STORYBOOK_ASSETS.u8BaseballDugout],
      ['math-4a-unit09', 'math-u9-hub-hero-art', MATH_STORYBOOK_ASSETS.u9F1PitGarage],
      ['math-4a-unit10', 'math-u10-hub-hero-art', MATH_STORYBOOK_ASSETS.u10BaseballAnalytics],
      ['math-4a-deep-thinking', 'dt-hub-hero-art', MATH_STORYBOOK_ASSETS.deepThinkingLab],
    ] as const;

    for (const [unitId, testId, expectedSrc] of cases) {
      const entry = UNIT_REGISTRY.find((u) => u.manifest.id === unitId);
      expect(entry).toBeDefined();
      if (!entry) continue;
      const HubComponent = entry.HubComponent;
      const { container, unmount } = render(
        <ProgressProvider>
          <HubComponent unit={entry.manifest} onSelectStage={() => {}} />
        </ProgressProvider>
      );

      const frame = screen.getByTestId(testId);
      const img = frame.querySelector('img');
      expect(img?.getAttribute('src')).toBe(expectedSrc);
      expect(img?.getAttribute('draggable')).toBe('false');
      expect((img?.getAttribute('alt') ?? '').length).toBeGreaterThan(10);
      expect(container.querySelectorAll('button button').length).toBe(0);
      expect(container.querySelectorAll('svg title, [title], [data-tooltip]').length).toBe(0);
      unmount();
    }
  });

  it('首頁四科（12 大館）卡片皆渲染對應繪本封面或亮燈自然 SVG，且零巢狀按鈕與零 tooltip', () => {
    // 數學 6 館
    const mathView = renderHome('math');
    for (const [unitId, assetKey] of Object.entries(MATH_UNIT_STORYBOOK_KEY)) {
      const frame = screen.getByTestId(`lobby-cover-img-${unitId}`);
      const img = frame.querySelector('img');
      expect(img?.getAttribute('src')).toBe(MATH_STORYBOOK_ASSETS[assetKey]);
      expect(img?.getAttribute('draggable')).toBe('false');
    }
    expect(mathView.container.querySelectorAll('button button').length).toBe(0);
    expect(mathView.container.querySelectorAll('svg title, [title], [data-tooltip]').length).toBe(0);
    mathView.unmount();

    // 自然 2 館（亮燈無細字模式）
    const sciView = renderHome('science');
    expect(screen.getByTestId('lobby-cover-svg-science-4a-unit03')).toBeInTheDocument();
    expect(screen.getByTestId('lobby-cover-svg-science-4a-unit04')).toBeInTheDocument();
    expect(screen.getByTestId('svg-science-u3-light-energy')).toHaveAttribute('data-lit', 'true');
    expect(screen.getByTestId('svg-science-u4-circuit-compare')).toHaveAttribute('data-lit', 'true');
    expect(sciView.container.querySelectorAll('button button').length).toBe(0);
    expect(sciView.container.querySelectorAll('svg title, [title], [data-tooltip]').length).toBe(0);
    sciView.unmount();

    // 社會 2 館（唯讀復用 public/social/）
    const socView = renderHome('social');
    expect(
      screen.getByTestId('lobby-cover-img-social-4a-unit03').querySelector('img')?.getAttribute('src')
    ).toBe(SOCIAL_STORYBOOK_ASSETS.u3OldStreetRevival);
    expect(
      screen.getByTestId('lobby-cover-img-social-4a-unit04').querySelector('img')?.getAttribute('src')
    ).toBe(SOCIAL_STORYBOOK_ASSETS.u4PastPresentClock);
    expect(socView.container.querySelectorAll('button button').length).toBe(0);
    expect(socView.container.querySelectorAll('svg title, [title], [data-tooltip]').length).toBe(0);
    socView.unmount();

    // 英語 2 館（唯讀復用 public/english/）
    const engView = renderHome('english');
    expect(
      screen.getByTestId('lobby-cover-img-english-4a-unit03').querySelector('img')?.getAttribute('src')
    ).toBe(ENGLISH_STORYBOOK_ASSETS.u3HonestReturn);
    expect(
      screen.getByTestId('lobby-cover-img-english-4a-unit04').querySelector('img')?.getAttribute('src')
    ).toBe(ENGLISH_STORYBOOK_ASSETS.u4EarthquakeDrill);
    expect(engView.container.querySelectorAll('button button').length).toBe(0);
    expect(engView.container.querySelectorAll('svg title, [title], [data-tooltip]').length).toBe(0);
    engView.unmount();
  });

  it('數學繪本資產模組與 6 座大廳嚴格維持零 TTS 語音呼叫與零紅叉字元', () => {
    for (const relPath of [
      'src/units/math-shared/mathStorybookAssets.ts',
      'src/units/math-4a-unit06/Unit06Hub.tsx',
      'src/units/math-4a-unit07/Unit07Hub.tsx',
      'src/units/math-4a-unit08/Unit08Hub.tsx',
      'src/units/math-4a-unit09/Unit09Hub.tsx',
      'src/units/math-4a-unit10/Unit10Hub.tsx',
      'src/units/math-4a-deep-thinking/DeepThinkingHub.tsx',
      'src/pages/HomePage.tsx',
    ]) {
      const content = fs.readFileSync(path.join(REPO_ROOT, relPath), 'utf8');
      expect(content).not.toMatch(/speechSynthesis|SpeechSynthesisUtterance|speakEnglish/);
      expect(content).not.toMatch(/[❌✖✗]/);
    }
  });
});
