import fs from 'node:fs';
import path from 'node:path';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { SemesterId } from '../../src/core/semesterPacks';
import { HomePage } from '../../src/pages/HomePage';
import { ProgressProvider } from '../../src/storage/ProgressContext';
import type { SubjectId } from '../../src/types/unit';
import { UNIT_REGISTRY } from '../../src/units/registry';
import { StreetHouseAnatomyPanel } from '../../src/units/social-4a-unit03/components/HeritageVisuals';
import { socialUnit03Manifest } from '../../src/units/social-4a-unit03';
import { Stage2EcoRespectAdvisor } from '../../src/units/social-4a-unit03/stages/Stage2EcoRespectAdvisor';
import {
  getSocialStorybookAssetByUnitId,
  SOCIAL_G4S2_STORYBOOK_META,
  SOCIAL_G4S2_UNIT_STORYBOOK_KEY,
  SOCIAL_STORYBOOK_ASSETS,
} from '../../src/units/social-shared/socialStorybookAssets';
import { StorybookFrame } from '../../src/units/social-shared/StorybookFrame';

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

describe('社會 U3／U4（四上）與 U1／U2（四下）繪本場景資產與元件升級', () => {
  it('public/social/ 扁平包含四上 4 張＋四下 2 張共 6 張乾淨 1280×720 JPG（零子目錄、零 __MACOSX、零隱藏檔）', () => {
    const socialDir = path.join(REPO_ROOT, 'public/social');
    expect(fs.existsSync(socialDir)).toBe(true);
    const entries = fs.readdirSync(socialDir, { withFileTypes: true });
    const names = entries.map((e) => e.name).sort();
    expect(entries.every((e) => e.isFile())).toBe(true);
    expect(names).toEqual([
      'social-4b-u01-industries-brick-city.jpg',
      'social-4b-u02-population-rail-dispatch.jpg',
      'social-u3-faith-temple.jpg',
      'social-u3-oldstreet-revival.jpg',
      'social-u4-multicultural-festivals.jpg',
      'social-u4-past-present-clock.jpg',
    ]);
  });

  it('9 張社會繪本路徑（6 張 public/social/ ＋ 3 張唯讀復用 atlas）皆經由 BASE_URL 載入且實體 JPG 存在（零重複）', () => {
    const baseUrl = import.meta.env.BASE_URL;
    const urls = Object.values(SOCIAL_STORYBOOK_ASSETS);
    expect(urls.length).toBe(9);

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

  it('四下社會 U1／U2 繪本資產具備 BASE_URL 路徑、繁中 alt、焦點定位與 unitId 查找 helper', () => {
    const baseUrl = import.meta.env.BASE_URL;
    const g4s2Keys = ['g4s2U1IndustriesBrickCity', 'g4s2U2PopulationRailDispatch'] as const;

    for (const key of g4s2Keys) {
      const url = SOCIAL_STORYBOOK_ASSETS[key];
      expect(url.startsWith(`${baseUrl}social/`)).toBe(true);
      const rel = url.slice(baseUrl.length);
      const fullPath = path.join(REPO_ROOT, 'public', rel);
      expect(fs.existsSync(fullPath)).toBe(true);
      expect(fs.statSync(fullPath).size).toBeGreaterThan(50_000);

      const meta = SOCIAL_G4S2_STORYBOOK_META[key];
      expect(meta.key).toBe(key);
      expect(meta.src).toBe(url);
      expect(meta.alt.length).toBeGreaterThan(15);
      expect(meta.cardObjectPosition).toMatch(/^object-/);
      expect(meta.objectPositionClass).toMatch(/^object-/);
    }

    const expectedByUnit: ReadonlyArray<[string, string]> = [
      ['g4s2_social_u1', `${baseUrl}social/social-4b-u01-industries-brick-city.jpg`],
      ['g4s2_social_u2', `${baseUrl}social/social-4b-u02-population-rail-dispatch.jpg`],
    ];
    for (const [unitId, expectedSrc] of expectedByUnit) {
      const found = getSocialStorybookAssetByUnitId(unitId);
      expect(found).toBeDefined();
      expect(found?.src).toBe(expectedSrc);
      expect((found?.alt ?? '').length).toBeGreaterThan(15);
    }
    expect(getSocialStorybookAssetByUnitId('non-existent-social-unit')).toBeUndefined();
    expect(Object.keys(SOCIAL_G4S2_UNIT_STORYBOOK_KEY).sort()).toEqual([
      'g4s2_social_u1',
      'g4s2_social_u2',
    ]);
  });

  it('首頁四下社會雙欄繪本大卡（0 ∕ 75）與 U1／U2 兩座大廳橫幅皆復用 BaseStorybookFrame 且零巢狀按鈕、零 tooltip', () => {
    const homeView = renderHome('social', null, 'g4s2');
    expect(screen.getByTestId('multi-unit-lobby')).toHaveTextContent('0 ∕ 75');
    for (const unitId of ['g4s2_social_u1', 'g4s2_social_u2'] as const) {
      const meta = getSocialStorybookAssetByUnitId(unitId);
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
      [
        'g4s2_social_u1',
        'g4s2-soc-u1-hub-hero-art',
        SOCIAL_STORYBOOK_ASSETS.g4s2U1IndustriesBrickCity,
      ],
      [
        'g4s2_social_u2',
        'g4s2-soc-u2-hub-hero-art',
        SOCIAL_STORYBOOK_ASSETS.g4s2U2PopulationRailDispatch,
      ],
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

  it('社會繪本資產模組與四下 U1／U2 全部檔案嚴格維持零 TTS 語音呼叫與零紅叉字元', () => {
    for (const relPath of [
      'src/units/social-shared/socialStorybookAssets.ts',
      'src/units/g4s2-social-u1/index.ts',
      'src/units/g4s2-social-u1/social4bU1Engine.ts',
      'src/units/g4s2-social-u1/Social4bU1Visuals.tsx',
      'src/units/g4s2-social-u1/Social4bU1Hub.tsx',
      'src/units/g4s2-social-u2/index.ts',
      'src/units/g4s2-social-u2/social4bU2Engine.ts',
      'src/units/g4s2-social-u2/Social4bU2Visuals.tsx',
      'src/units/g4s2-social-u2/Social4bU2Hub.tsx',
    ]) {
      const content = fs.readFileSync(path.join(REPO_ROOT, relPath), 'utf8');
      expect(content).not.toMatch(/speechSynthesis|SpeechSynthesisUtterance|speakEnglish/);
      expect(content).not.toMatch(/[❌✖✗]/);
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
