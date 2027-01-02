import fs from 'node:fs';
import path from 'node:path';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { SemesterId } from '../../src/core/semesterPacks';
import { HomePage } from '../../src/pages/HomePage';
import { ProgressProvider } from '../../src/storage/ProgressContext';
import type { SubjectId } from '../../src/types/unit';
import { UNIT_REGISTRY } from '../../src/units/registry';
import { InteractiveClassroomMap } from '../../src/units/english-4a-unit04/components/EnglishUnit04Visuals';
import {
  English4bAudioButton,
  English4bSpeedControl,
  g4s2AudioTestBridge,
} from '../../src/units/english-shared/EnglishG4s2Audio';
import {
  ENGLISH_G4S2_STORYBOOK_META,
  ENGLISH_G4S2_UNIT_STORYBOOK_KEY,
  ENGLISH_STORYBOOK_ASSETS,
  getEnglishStorybookAssetByUnitId,
} from '../../src/units/english-shared/englishStorybookAssets';
import { EnglishStorybookFrame } from '../../src/units/english-shared/EnglishStorybookFrame';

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

describe('英語 U3／U4（四上）與 U1／U2（四下）繪本場景資產與元件升級', () => {
  it('public/english/ 扁平包含四上 3 張＋四下 2 張共 5 張乾淨 JPG（零子目錄、零 __MACOSX、零隱藏檔）', () => {
    const englishDir = path.join(REPO_ROOT, 'public/english');
    expect(fs.existsSync(englishDir)).toBe(true);
    const entries = fs.readdirSync(englishDir, { withFileTypes: true });
    const names = entries.map((e) => e.name).sort();
    expect(entries.every((e) => e.isFile())).toBe(true);
    expect(names).toEqual([
      'english-4b-u01-rooms-detective-house.jpg',
      'english-4b-u02-actions-sports-club.jpg',
      'english-u3-honest-return.jpg',
      'english-u3-magic-e-forest.jpg',
      'english-u4-earthquake-drill.jpg',
    ]);
  });

  it('7 張英語繪本路徑（5 張 public/english/ ＋ 2 張唯讀復用 atlas）皆經由 BASE_URL 載入且實體 JPG 存在（零重複）', () => {
    const baseUrl = import.meta.env.BASE_URL;
    const urls = Object.values(ENGLISH_STORYBOOK_ASSETS);
    expect(urls.length).toBe(7);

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

  it('四下英語 U1／U2 繪本資產具備 BASE_URL 路徑、繁中 alt、焦點定位與 unitId 查找 helper', () => {
    const baseUrl = import.meta.env.BASE_URL;
    const g4s2Keys = ['g4s2U1RoomsDetectiveHouse', 'g4s2U2ActionsSportsClub'] as const;

    for (const key of g4s2Keys) {
      const url = ENGLISH_STORYBOOK_ASSETS[key];
      expect(url.startsWith(`${baseUrl}english/`)).toBe(true);
      const rel = url.slice(baseUrl.length);
      const fullPath = path.join(REPO_ROOT, 'public', rel);
      expect(fs.existsSync(fullPath)).toBe(true);
      expect(fs.statSync(fullPath).size).toBeGreaterThan(50_000);

      const meta = ENGLISH_G4S2_STORYBOOK_META[key];
      expect(meta.key).toBe(key);
      expect(meta.src).toBe(url);
      expect(meta.alt.length).toBeGreaterThan(15);
      expect(meta.cardObjectPosition).toMatch(/^object-/);
      expect(meta.objectPositionClass).toMatch(/^object-/);
    }

    const expectedByUnit: ReadonlyArray<[string, string]> = [
      ['g4s2_english_u1', `${baseUrl}english/english-4b-u01-rooms-detective-house.jpg`],
      ['g4s2_english_u2', `${baseUrl}english/english-4b-u02-actions-sports-club.jpg`],
    ];
    for (const [unitId, expectedSrc] of expectedByUnit) {
      const found = getEnglishStorybookAssetByUnitId(unitId);
      expect(found).toBeDefined();
      expect(found?.src).toBe(expectedSrc);
      expect((found?.alt ?? '').length).toBeGreaterThan(15);
    }
    expect(getEnglishStorybookAssetByUnitId('non-existent-english-unit')).toBeUndefined();
    expect(Object.keys(ENGLISH_G4S2_UNIT_STORYBOOK_KEY).sort()).toEqual([
      'g4s2_english_u1',
      'g4s2_english_u2',
    ]);
  });

  it('首頁四下英語雙欄繪本大卡（0 ∕ 85）與 U1／U2 兩座大廳橫幅皆復用 BaseStorybookFrame 且零巢狀按鈕、零 tooltip', () => {
    const homeView = renderHome('english', null, 'g4s2');
    expect(screen.getByTestId('multi-unit-lobby')).toHaveTextContent('0 ∕ 85');
    for (const unitId of ['g4s2_english_u1', 'g4s2_english_u2'] as const) {
      const meta = getEnglishStorybookAssetByUnitId(unitId);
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
        'g4s2_english_u1',
        'g4s2-eng-u1-hub-hero-art',
        ENGLISH_STORYBOOK_ASSETS.g4s2U1RoomsDetectiveHouse,
      ],
      [
        'g4s2_english_u2',
        'g4s2-eng-u2-hub-hero-art',
        ENGLISH_STORYBOOK_ASSETS.g4s2U2ActionsSportsClub,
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

  it('EnglishG4s2Audio 轉接器維持零自動播放、手動點擊觸發 en-US 朗讀，且語速切換零自動播放', () => {
    const spy = vi.spyOn(g4s2AudioTestBridge, 'speakEnglish').mockReturnValue(true);
    const { container, unmount } = render(
      <div>
        <English4bSpeedControl variant="segmented" tone="indigo" />
        <English4bAudioButton
          text="bedroom"
          variant="pill"
          label="聽發音"
          ariaLabel="聽房間英文發音"
          testId="g4s2-audio-sample-btn"
        />
      </div>
    );

    expect(spy).toHaveBeenCalledTimes(0);
    fireEvent.click(screen.getByTestId('english-speech-speed-slow'));
    expect(spy).toHaveBeenCalledTimes(0);
    fireEvent.click(screen.getByTestId('english-speech-speed-normal'));
    expect(spy).toHaveBeenCalledTimes(0);

    fireEvent.click(screen.getByTestId('g4s2-audio-sample-btn'));
    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy.mock.calls[0]?.[0]).toBe('bedroom');
    expect(container.querySelectorAll('button button').length).toBe(0);
    expect(container.querySelectorAll('svg title, [title], [data-tooltip]').length).toBe(0);

    unmount();
    spy.mockRestore();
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
