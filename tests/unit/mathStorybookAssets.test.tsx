import fs from 'node:fs';
import path from 'node:path';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { SemesterId } from '../../src/core/semesterPacks';
import { HomePage } from '../../src/pages/HomePage';
import { ProgressProvider } from '../../src/storage/ProgressContext';
import type { SubjectId } from '../../src/types/unit';
import { ENGLISH_STORYBOOK_ASSETS } from '../../src/units/english-shared/englishStorybookAssets';
import {
  getMathStorybookAssetByUnitId,
  MATH_STORYBOOK_ASSETS,
  MATH_STORYBOOK_META,
  MATH_UNIT_STORYBOOK_KEY,
} from '../../src/units/math-shared/mathStorybookAssets';
import { UNIT_REGISTRY } from '../../src/units/registry';
import { SOCIAL_STORYBOOK_ASSETS } from '../../src/units/social-shared/socialStorybookAssets';

const REPO_ROOT = path.resolve(__dirname, '../..');

function renderHome(
  subject: SubjectId,
  activeUnitId: string | null = null,
  activeSemesterId: SemesterId = 'g4s1'
) {
  return render(
    <ProgressProvider semesterId={activeSemesterId}>
      <HomePage
        activeUnitId={activeUnitId}
        activeSubject={subject}
        activeSemesterId={activeSemesterId}
        onSelectSubject={() => {}}
        onBackToLobby={() => {}}
        onSelectUnit={() => {}}
        onSelectStage={() => {}}
      />
    </ProgressProvider>
  );
}

describe('數學 11 館（四上 6 館＋四下 5 館）繪本主視覺與首頁封面升級', () => {
  it('public/math/ 扁平包含四上 6 張與四下 5 張共 11 張乾淨 JPG（零子目錄、零 __MACOSX、零隱藏檔）', () => {
    const mathDir = path.join(REPO_ROOT, 'public/math');
    expect(fs.existsSync(mathDir)).toBe(true);
    const entries = fs.readdirSync(mathDir, { withFileTypes: true });
    const names = entries.map((e) => e.name).sort();
    expect(entries.every((e) => e.isFile())).toBe(true);
    expect(names).toEqual([
      'math-4b-u01-multi-digit.jpg',
      'math-4b-u02-quadrilaterals.jpg',
      'math-4b-u03-rounding.jpg',
      'math-4b-u04-patterns.jpg',
      'math-4b-u05-decimal-mul.jpg',
      'math-deep-thinking-lab.jpg',
      'math-u10-baseball-analytics.jpg',
      'math-u6-triangle-forge.jpg',
      'math-u7-f1-timing-tower.jpg',
      'math-u8-baseball-dugout.jpg',
      'math-u9-f1-pit-garage.jpg',
    ]);
  });

  it('11 張數學繪本路徑皆經由 BASE_URL 載入、檔案有效且具備繁中 alt、焦點定位與 unitId 查找 helper', () => {
    const baseUrl = import.meta.env.BASE_URL;
    const keys = Object.keys(MATH_STORYBOOK_ASSETS) as Array<keyof typeof MATH_STORYBOOK_ASSETS>;
    expect(keys.length).toBe(11);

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

    const g4s2Expected: ReadonlyArray<[string, string]> = [
      ['g4s2_math_u1', `${baseUrl}math/math-4b-u01-multi-digit.jpg`],
      ['g4s2_math_u2', `${baseUrl}math/math-4b-u02-quadrilaterals.jpg`],
      ['g4s2_math_u3', `${baseUrl}math/math-4b-u03-rounding.jpg`],
      ['g4s2_math_u4', `${baseUrl}math/math-4b-u04-patterns.jpg`],
      ['g4s2_math_u5', `${baseUrl}math/math-4b-u05-decimal-mul.jpg`],
    ];
    for (const [unitId, expectedSrc] of g4s2Expected) {
      const found = getMathStorybookAssetByUnitId(unitId);
      expect(found).toBeDefined();
      expect(found?.src).toBe(expectedSrc);
      expect(found?.src).toContain('math/math-4b-');
      expect((found?.alt ?? '').length).toBeGreaterThan(12);
    }
    expect(getMathStorybookAssetByUnitId('non-existent-unit')).toBeUndefined();

    expect(Object.keys(MATH_UNIT_STORYBOOK_KEY).sort()).toEqual([
      'g4s2_math_u1',
      'g4s2_math_u2',
      'g4s2_math_u3',
      'g4s2_math_u4',
      'g4s2_math_u5',
      'math-4a-deep-thinking',
      'math-4a-unit06',
      'math-4a-unit07',
      'math-4a-unit08',
      'math-4a-unit09',
      'math-4a-unit10',
    ]);
  });

  it('四上 6 座與四下 5 座共 11 座數學大廳橫幅皆嵌入對應繪本主視覺、不可拖曳、零巢狀按鈕且零 tooltip', () => {
    const cases = [
      ['g4s1', 'math-4a-unit06', 'math-u6-hub-hero-art', MATH_STORYBOOK_ASSETS.u6TriangleForge],
      ['g4s1', 'math-4a-unit07', 'math-u7-hub-hero-art', MATH_STORYBOOK_ASSETS.u7F1TimingTower],
      ['g4s1', 'math-4a-unit08', 'math-u8-hub-hero-art', MATH_STORYBOOK_ASSETS.u8BaseballDugout],
      ['g4s1', 'math-4a-unit09', 'math-u9-hub-hero-art', MATH_STORYBOOK_ASSETS.u9F1PitGarage],
      ['g4s1', 'math-4a-unit10', 'math-u10-hub-hero-art', MATH_STORYBOOK_ASSETS.u10BaseballAnalytics],
      ['g4s1', 'math-4a-deep-thinking', 'dt-hub-hero-art', MATH_STORYBOOK_ASSETS.deepThinkingLab],
      ['g4s2', 'g4s2_math_u1', 'g4s2-u1-hub-hero-art', MATH_STORYBOOK_ASSETS.g4s2U1MultiDigit],
      ['g4s2', 'g4s2_math_u2', 'g4s2-u2-hub-hero-art', MATH_STORYBOOK_ASSETS.g4s2U2Quadrilaterals],
      ['g4s2', 'g4s2_math_u3', 'g4s2-u3-hub-hero-art', MATH_STORYBOOK_ASSETS.g4s2U3Rounding],
      ['g4s2', 'g4s2_math_u4', 'g4s2-u4-hub-hero-art', MATH_STORYBOOK_ASSETS.g4s2U4Patterns],
      ['g4s2', 'g4s2_math_u5', 'g4s2-u5-hub-hero-art', MATH_STORYBOOK_ASSETS.g4s2U5DecimalMul],
    ] as const;

    for (const [semesterId, unitId, testId, expectedSrc] of cases) {
      const entry = UNIT_REGISTRY.find((u) => u.manifest.id === unitId);
      expect(entry).toBeDefined();
      if (!entry) continue;
      const HubComponent = entry.HubComponent;
      const { container, unmount } = render(
        <ProgressProvider semesterId={semesterId}>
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

  it('首頁四上（12 大館）與四下數學（5 大館）卡片皆渲染對應繪本封面或亮燈自然 SVG，且零巢狀按鈕與零 tooltip', () => {
    // 四上數學 6 館
    const g4s1MathIds = [
      'math-4a-unit06',
      'math-4a-unit07',
      'math-4a-unit08',
      'math-4a-unit09',
      'math-4a-unit10',
      'math-4a-deep-thinking',
    ] as const;
    const mathView = renderHome('math', null, 'g4s1');
    for (const unitId of g4s1MathIds) {
      const meta = getMathStorybookAssetByUnitId(unitId);
      expect(meta).toBeDefined();
      const frame = screen.getByTestId(`lobby-cover-img-${unitId}`);
      const img = frame.querySelector('img');
      expect(img?.getAttribute('src')).toBe(meta?.src);
      expect(img?.getAttribute('draggable')).toBe('false');
    }
    expect(mathView.container.querySelectorAll('button button').length).toBe(0);
    expect(mathView.container.querySelectorAll('svg title, [title], [data-tooltip]').length).toBe(0);
    mathView.unmount();

    // 四下數學 5 館
    const g4s2MathIds = [
      'g4s2_math_u1',
      'g4s2_math_u2',
      'g4s2_math_u3',
      'g4s2_math_u4',
      'g4s2_math_u5',
    ] as const;
    const g4s2MathView = renderHome('math', null, 'g4s2');
    for (const unitId of g4s2MathIds) {
      const meta = getMathStorybookAssetByUnitId(unitId);
      expect(meta).toBeDefined();
      const frame = screen.getByTestId(`lobby-cover-img-${unitId}`);
      const img = frame.querySelector('img');
      expect(img?.getAttribute('src')).toBe(meta?.src);
      expect(img?.getAttribute('draggable')).toBe('false');
      expect((img?.getAttribute('alt') ?? '').length).toBeGreaterThan(12);
    }
    expect(g4s2MathView.container.querySelectorAll('button button').length).toBe(0);
    expect(
      g4s2MathView.container.querySelectorAll('svg title, [title], [data-tooltip]').length
    ).toBe(0);
    g4s2MathView.unmount();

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

  it('數學繪本資產模組與四上 6 館＋四下 5 館大廳嚴格維持零 TTS 語音呼叫與零紅叉字元', () => {
    for (const relPath of [
      'src/units/math-shared/mathStorybookAssets.ts',
      'src/units/math-4a-unit06/Unit06Hub.tsx',
      'src/units/math-4a-unit07/Unit07Hub.tsx',
      'src/units/math-4a-unit08/Unit08Hub.tsx',
      'src/units/math-4a-unit09/Unit09Hub.tsx',
      'src/units/math-4a-unit10/Unit10Hub.tsx',
      'src/units/math-4a-deep-thinking/DeepThinkingHub.tsx',
      'src/units/g4s2/MathU1Game.tsx',
      'src/units/g4s2/MathU2Game.tsx',
      'src/units/g4s2/MathU3Game.tsx',
      'src/units/g4s2/MathU4Game.tsx',
      'src/units/g4s2/MathU5Game.tsx',
      'src/pages/HomePage.tsx',
    ]) {
      const content = fs.readFileSync(path.join(REPO_ROOT, relPath), 'utf8');
      expect(content).not.toMatch(/speechSynthesis|SpeechSynthesisUtterance|speakEnglish/);
      expect(content).not.toMatch(/[❌✖✗]/);
    }
  });
});
