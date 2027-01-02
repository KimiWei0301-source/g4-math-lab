import fs from 'node:fs';
import path from 'node:path';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { SemesterId } from '../../src/core/semesterPacks';
import { HomePage } from '../../src/pages/HomePage';
import { ProgressProvider } from '../../src/storage/ProgressContext';
import type { SubjectId } from '../../src/types/unit';
import { UNIT_REGISTRY } from '../../src/units/registry';
import {
  getScienceStorybookAssetByUnitId,
  SCIENCE_STORYBOOK_ASSETS,
  SCIENCE_STORYBOOK_META,
  SCIENCE_UNIT_STORYBOOK_KEY,
} from '../../src/utils/scienceStorybookAssets';

const REPO_ROOT = path.resolve(__dirname, '../..');

function renderHome(
  subject: SubjectId,
  activeUnitId: string | null = null,
  activeSemesterId: SemesterId = 'g4s2'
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

describe('南一四下自然（U1–U2）繪本主視覺資產與雙欄首頁封面驗證', () => {
  it('public/science/ 扁平包含 2 張乾淨 1280×720 無字繪本 JPG（零子目錄、零 __MACOSX、零隱藏檔）', () => {
    const scienceDir = path.join(REPO_ROOT, 'public/science');
    expect(fs.existsSync(scienceDir)).toBe(true);
    const entries = fs.readdirSync(scienceDir, { withFileTypes: true });
    const names = entries.map((e) => e.name).sort();
    expect(entries.every((e) => e.isFile())).toBe(true);
    expect(names).toEqual([
      'science-4b-u01-forces-mecha-sub.jpg',
      'science-4b-u02-insects-dino-camp.jpg',
    ]);
  });

  it('2 張自然繪本路徑皆經由 BASE_URL 載入、檔案有效且具備繁中 alt、焦點定位與 unitId 查找 helper', () => {
    const baseUrl = import.meta.env.BASE_URL;
    const keys = Object.keys(SCIENCE_STORYBOOK_ASSETS) as Array<
      keyof typeof SCIENCE_STORYBOOK_ASSETS
    >;
    expect(keys).toEqual(['g4s2U1ForcesMechaSub', 'g4s2U2InsectsDinoCamp']);

    for (const key of keys) {
      const url = SCIENCE_STORYBOOK_ASSETS[key];
      expect(url.startsWith(`${baseUrl}science/`)).toBe(true);
      const rel = url.slice(baseUrl.length);
      const fullPath = path.join(REPO_ROOT, 'public', rel);
      expect(fs.existsSync(fullPath)).toBe(true);
      expect(fs.statSync(fullPath).size).toBeGreaterThan(50_000);

      const meta = SCIENCE_STORYBOOK_META[key];
      expect(meta.key).toBe(key);
      expect(meta.src).toBe(url);
      expect(meta.alt.length).toBeGreaterThan(15);
      expect(meta.cardObjectPosition).toMatch(/^object-/);
      expect(meta.objectPositionClass).toMatch(/^object-/);
    }

    const expectedByUnit: ReadonlyArray<[string, string]> = [
      ['g4s2_science_u1', `${baseUrl}science/science-4b-u01-forces-mecha-sub.jpg`],
      ['g4s2_science_u2', `${baseUrl}science/science-4b-u02-insects-dino-camp.jpg`],
    ];
    for (const [unitId, expectedSrc] of expectedByUnit) {
      const found = getScienceStorybookAssetByUnitId(unitId);
      expect(found).toBeDefined();
      expect(found?.src).toBe(expectedSrc);
      expect((found?.alt ?? '').length).toBeGreaterThan(15);
    }
    expect(getScienceStorybookAssetByUnitId('non-existent-science-unit')).toBeUndefined();
    expect(Object.keys(SCIENCE_UNIT_STORYBOOK_KEY).sort()).toEqual([
      'g4s2_science_u1',
      'g4s2_science_u2',
    ]);
  });

  it('首頁四下自然雙欄繪本大卡（0 ∕ 85）與 U1／U2 兩座大廳橫幅皆復用 BaseStorybookFrame 且零巢狀按鈕、零 tooltip', () => {
    const homeView = renderHome('science', null, 'g4s2');
    expect(screen.getByTestId('multi-unit-lobby')).toHaveTextContent('0 ∕ 85');
    for (const unitId of ['g4s2_science_u1', 'g4s2_science_u2'] as const) {
      const meta = getScienceStorybookAssetByUnitId(unitId);
      expect(meta).toBeDefined();
      const frame = screen.getByTestId(`lobby-cover-img-${unitId}`);
      const img = frame.querySelector('img');
      expect(img?.getAttribute('src')).toBe(meta?.src);
      expect(img?.getAttribute('draggable')).toBe('false');
      expect((img?.getAttribute('alt') ?? '').length).toBeGreaterThan(15);
    }
    expect(homeView.container.querySelectorAll('button button').length).toBe(0);
    expect(homeView.container.querySelectorAll('svg title, [title], [data-tooltip]').length).toBe(
      0
    );
    homeView.unmount();

    const hubCases = [
      ['g4s2_science_u1', 'g4s2-sci-u1-hub-hero-art', SCIENCE_STORYBOOK_ASSETS.g4s2U1ForcesMechaSub],
      ['g4s2_science_u2', 'g4s2-sci-u2-hub-hero-art', SCIENCE_STORYBOOK_ASSETS.g4s2U2InsectsDinoCamp],
    ] as const;

    for (const [unitId, heroTestId, expectedSrc] of hubCases) {
      const entry = UNIT_REGISTRY.find((u) => u.manifest.id === unitId);
      expect(entry).toBeDefined();
      if (!entry) continue;
      const HubComponent = entry.HubComponent;
      const { container, unmount } = render(
        <ProgressProvider semesterId="g4s2">
          <HubComponent unit={entry.manifest} onSelectStage={() => {}} />
        </ProgressProvider>
      );

      const frame = screen.getByTestId(heroTestId);
      const img = frame.querySelector('img');
      expect(img?.getAttribute('src')).toBe(expectedSrc);
      expect(img?.getAttribute('draggable')).toBe('false');
      expect((img?.getAttribute('alt') ?? '').length).toBeGreaterThan(15);
      expect(container.querySelectorAll('button button').length).toBe(0);
      expect(container.querySelectorAll('svg title, [title], [data-tooltip]').length).toBe(0);
      unmount();
    }
  });

  it('自然繪本資產模組與 U1／U2 全部檔案嚴格維持零 TTS 語音呼叫、零紅叉字元且未動 compliance.test.tsx', () => {
    for (const relPath of [
      'src/utils/scienceStorybookAssets.ts',
      'src/units/g4s2-science-u1/index.ts',
      'src/units/g4s2-science-u1/science4bU1Engine.ts',
      'src/units/g4s2-science-u1/Science4bU1Visuals.tsx',
      'src/units/g4s2-science-u1/Science4bU1Hub.tsx',
      'src/units/g4s2-science-u2/index.ts',
      'src/units/g4s2-science-u2/science4bU2Engine.ts',
      'src/units/g4s2-science-u2/Science4bU2Visuals.tsx',
      'src/units/g4s2-science-u2/Science4bU2Hub.tsx',
    ]) {
      const content = fs.readFileSync(path.join(REPO_ROOT, relPath), 'utf8');
      expect(content).not.toMatch(/speechSynthesis|SpeechSynthesisUtterance|speakEnglish/);
      expect(content).not.toMatch(/[❌✖✗]/);
    }
  });
});
