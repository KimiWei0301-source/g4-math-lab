import fs from 'node:fs';
import path from 'node:path';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { HomePage } from '../../src/pages/HomePage';
import { ProgressProvider } from '../../src/storage/ProgressContext';
import type { SubjectId } from '../../src/types/unit';
import { mandarinL07Manifest } from '../../src/units/mandarin-4a-l07';
import { MandarinL07Hub } from '../../src/units/mandarin-4a-l07/MandarinL07Hub';
import { mandarinL08Manifest } from '../../src/units/mandarin-4a-l08';
import { MandarinL08Hub } from '../../src/units/mandarin-4a-l08/MandarinL08Hub';
import { mandarinL09Manifest } from '../../src/units/mandarin-4a-l09';
import { MandarinL09Hub } from '../../src/units/mandarin-4a-l09/MandarinL09Hub';
import { mandarinL10Manifest } from '../../src/units/mandarin-4a-l10';
import { MandarinL10Hub } from '../../src/units/mandarin-4a-l10/MandarinL10Hub';
import { mandarinL11Manifest } from '../../src/units/mandarin-4a-l11';
import { MandarinL11Hub } from '../../src/units/mandarin-4a-l11/MandarinL11Hub';
import { mandarinL12Manifest } from '../../src/units/mandarin-4a-l12';
import { MandarinL12Hub } from '../../src/units/mandarin-4a-l12/MandarinL12Hub';
import {
  MANDARIN_STORYBOOK_ASSETS,
  MANDARIN_STORYBOOK_META,
} from '../../src/units/mandarin-shared/mandarinStorybookAssets';
import {
  ALL_UNIT_MANIFESTS,
  getUnitsBySemester,
  SUBJECT_CATALOG,
} from '../../src/units/manifests';
import { getRegisteredUnitsBySemester, UNIT_REGISTRY } from '../../src/units/registry';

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

describe('國語第 5 科 3×2 全滿編繪本大廳（L7–L12）繪本資產與合規驗證', () => {
  it('public/mandarin/ 扁平包含 L7～L12 六張繪本 JPG（零子目錄、零 __MACOSX）', () => {
    const mandarinDir = path.join(REPO_ROOT, 'public/mandarin');
    expect(fs.existsSync(mandarinDir)).toBe(true);
    const entries = fs.readdirSync(mandarinDir, { withFileTypes: true });
    expect(entries.every((e) => e.isFile())).toBe(true);
    expect(entries.map((e) => e.name).sort()).toEqual([
      'mandarin-l07-squirrel-bakery.jpg',
      'mandarin-l08-ordinary-hero.jpg',
      'mandarin-l09-prince-arrows.jpg',
      'mandarin-l10-coral-reef.jpg',
      'mandarin-l11-food-island.jpg',
      'mandarin-l12-quiet-concert.jpg',
    ]);

    for (const filename of [
      'mandarin-l07-squirrel-bakery.jpg',
      'mandarin-l08-ordinary-hero.jpg',
      'mandarin-l09-prince-arrows.jpg',
      'mandarin-l10-coral-reef.jpg',
      'mandarin-l11-food-island.jpg',
      'mandarin-l12-quiet-concert.jpg',
    ]) {
      const jpgPath = path.join(mandarinDir, filename);
      const stat = fs.statSync(jpgPath);
      expect(stat.size).toBeGreaterThan(100_000);
      const buf = fs.readFileSync(jpgPath);
      expect(buf[0]).toBe(0xff);
      expect(buf[1]).toBe(0xd8);
      expect(buf[2]).toBe(0xff);
    }
  });

  it('mandarinStorybookAssets 經由 Vite BASE_URL 載入 L7–L12，且全站升級為大滿貫 5 科 18 館 90 枚徽章', () => {
    const baseUrl = import.meta.env.BASE_URL;
    expect(MANDARIN_STORYBOOK_ASSETS.l07SquirrelBakery).toBe(
      `${baseUrl}mandarin/mandarin-l07-squirrel-bakery.jpg`
    );
    expect(MANDARIN_STORYBOOK_ASSETS.l08OrdinaryHero).toBe(
      `${baseUrl}mandarin/mandarin-l08-ordinary-hero.jpg`
    );
    expect(MANDARIN_STORYBOOK_ASSETS.l09PrinceArrows).toBe(
      `${baseUrl}mandarin/mandarin-l09-prince-arrows.jpg`
    );
    expect(MANDARIN_STORYBOOK_ASSETS.l10CoralReef).toBe(
      `${baseUrl}mandarin/mandarin-l10-coral-reef.jpg`
    );
    expect(MANDARIN_STORYBOOK_ASSETS.l11FoodIsland).toBe(
      `${baseUrl}mandarin/mandarin-l11-food-island.jpg`
    );
    expect(MANDARIN_STORYBOOK_ASSETS.l12QuietConcert).toBe(
      `${baseUrl}mandarin/mandarin-l12-quiet-concert.jpg`
    );
    expect(MANDARIN_STORYBOOK_META.l07SquirrelBakery.alt.length).toBeGreaterThan(12);
    expect(MANDARIN_STORYBOOK_META.l08OrdinaryHero.alt.length).toBeGreaterThan(12);
    expect(MANDARIN_STORYBOOK_META.l09PrinceArrows.alt.length).toBeGreaterThan(12);
    expect(MANDARIN_STORYBOOK_META.l10CoralReef.alt.length).toBeGreaterThan(12);
    expect(MANDARIN_STORYBOOK_META.l11FoodIsland.alt.length).toBeGreaterThan(12);
    expect(MANDARIN_STORYBOOK_META.l12QuietConcert.alt.length).toBeGreaterThan(12);

    expect(SUBJECT_CATALOG.map((s) => s.id)).toEqual([
      'math',
      'science',
      'social',
      'english',
      'mandarin',
    ]);
    const g4s1Manifests = getUnitsBySemester('g4s1');
    const g4s1Registry = getRegisteredUnitsBySemester('g4s1');
    expect(g4s1Manifests).toHaveLength(18);
    expect(g4s1Registry).toHaveLength(18);
    const totalG4s1Stages = g4s1Manifests.reduce((sum, u) => sum + u.stages.length, 0);
    expect(totalG4s1Stages).toBe(90);
    expect(ALL_UNIT_MANIFESTS.length).toBe(UNIT_REGISTRY.length);
  });

  it('首頁五科頁籤顯示 0 ∕ 90，國語分頁正式滿編為 3×2 全 6 課繪本大卡（L7–L12、零預告槽）且零巢狀按鈕', () => {
    const { container } = renderHome('mandarin');

    expect(screen.getByTestId('multi-unit-lobby')).toHaveTextContent('0 ∕ 90');
    expect(screen.getByTestId('subject-tab-math')).toBeInTheDocument();
    expect(screen.getByTestId('subject-tab-science')).toBeInTheDocument();
    expect(screen.getByTestId('subject-tab-social')).toBeInTheDocument();
    expect(screen.getByTestId('subject-tab-english')).toBeInTheDocument();
    expect(screen.getByTestId('subject-tab-mandarin')).toBeInTheDocument();

    expect(screen.getByTestId('lobby-unit-card-mandarin-4a-l07')).toHaveTextContent('松鼠先生的麵包');
    expect(screen.getByTestId('lobby-unit-card-mandarin-4a-l08')).toHaveTextContent('平凡的大俠');
    expect(screen.getByTestId('lobby-unit-card-mandarin-4a-l09')).toHaveTextContent('王子折箭');
    expect(screen.getByTestId('lobby-unit-card-mandarin-4a-l10')).toHaveTextContent('海中的熱帶雨林');
    expect(screen.getByTestId('lobby-unit-card-mandarin-4a-l11')).toHaveTextContent('美食島');
    const l12Card = screen.getByTestId('lobby-unit-card-mandarin-4a-l12');
    expect(l12Card).toHaveTextContent('寧靜的音樂會');
    expect(l12Card).toHaveTextContent('深海寧靜音樂廳');

    const l7CoverImg = screen.getByTestId('lobby-cover-img-mandarin-4a-l07').querySelector('img');
    expect(l7CoverImg?.getAttribute('src')).toBe(MANDARIN_STORYBOOK_ASSETS.l07SquirrelBakery);
    const l8CoverImg = screen.getByTestId('lobby-cover-img-mandarin-4a-l08').querySelector('img');
    expect(l8CoverImg?.getAttribute('src')).toBe(MANDARIN_STORYBOOK_ASSETS.l08OrdinaryHero);
    const l9CoverImg = screen.getByTestId('lobby-cover-img-mandarin-4a-l09').querySelector('img');
    expect(l9CoverImg?.getAttribute('src')).toBe(MANDARIN_STORYBOOK_ASSETS.l09PrinceArrows);
    const l10CoverImg = screen.getByTestId('lobby-cover-img-mandarin-4a-l10').querySelector('img');
    expect(l10CoverImg?.getAttribute('src')).toBe(MANDARIN_STORYBOOK_ASSETS.l10CoralReef);
    const l11CoverImg = screen.getByTestId('lobby-cover-img-mandarin-4a-l11').querySelector('img');
    expect(l11CoverImg?.getAttribute('src')).toBe(MANDARIN_STORYBOOK_ASSETS.l11FoodIsland);
    const l12CoverImg = screen.getByTestId('lobby-cover-img-mandarin-4a-l12').querySelector('img');
    expect(l12CoverImg?.getAttribute('src')).toBe(MANDARIN_STORYBOOK_ASSETS.l12QuietConcert);
    expect(l12CoverImg?.getAttribute('draggable')).toBe('false');

    expect(container.querySelectorAll('[data-testid^="mandarin-upcoming-card-"]')).toHaveLength(0);
    expect(container.querySelectorAll('button button').length).toBe(0);
    expect(container.querySelectorAll('svg title, [title], [data-tooltip]').length).toBe(0);
  });

  it('L7～L12 六大國語大廳橫幅皆透過 BaseStorybookFrame 嵌入繪本主視覺、顯示 5 關卡與 5 枚徽章槽', () => {
    const hubs = [
      {
        comp: <MandarinL07Hub unit={mandarinL07Manifest} onSelectStage={() => {}} />,
        prefix: 'md-l07',
        src: MANDARIN_STORYBOOK_ASSETS.l07SquirrelBakery,
      },
      {
        comp: <MandarinL08Hub unit={mandarinL08Manifest} onSelectStage={() => {}} />,
        prefix: 'md-l08',
        src: MANDARIN_STORYBOOK_ASSETS.l08OrdinaryHero,
      },
      {
        comp: <MandarinL09Hub unit={mandarinL09Manifest} onSelectStage={() => {}} />,
        prefix: 'md-l09',
        src: MANDARIN_STORYBOOK_ASSETS.l09PrinceArrows,
      },
      {
        comp: <MandarinL10Hub unit={mandarinL10Manifest} onSelectStage={() => {}} />,
        prefix: 'md-l10',
        src: MANDARIN_STORYBOOK_ASSETS.l10CoralReef,
      },
      {
        comp: <MandarinL11Hub unit={mandarinL11Manifest} onSelectStage={() => {}} />,
        prefix: 'md-l11',
        src: MANDARIN_STORYBOOK_ASSETS.l11FoodIsland,
      },
      {
        comp: <MandarinL12Hub unit={mandarinL12Manifest} onSelectStage={() => {}} />,
        prefix: 'md-l12',
        src: MANDARIN_STORYBOOK_ASSETS.l12QuietConcert,
      },
    ];

    for (const h of hubs) {
      const rendered = render(<ProgressProvider>{h.comp}</ProgressProvider>);
      const heroImg = screen.getByTestId(`${h.prefix}-hub-hero-art`).querySelector('img');
      expect(heroImg?.getAttribute('src')).toBe(h.src);
      expect(heroImg?.getAttribute('draggable')).toBe('false');

      for (let i = 1; i <= 5; i++) {
        expect(screen.getByTestId(`${h.prefix}-enter-stage-${i}`)).toBeInTheDocument();
        expect(screen.getByTestId(`${h.prefix}-badge-slot-stage-${i}`)).toBeInTheDocument();
      }
      expect(rendered.container.querySelectorAll('button button').length).toBe(0);
      expect(rendered.container.querySelectorAll('svg title, [title], [data-tooltip]').length).toBe(
        0
      );
      rendered.unmount();
    }
  });

  it('所有國語模組（shared + L7～L12 全 6 課）嚴格零中文 TTS 語音依賴與零負面紅叉字元', () => {
    const dirs = [
      path.join(REPO_ROOT, 'src/units/mandarin-shared'),
      path.join(REPO_ROOT, 'src/units/mandarin-4a-l07'),
      path.join(REPO_ROOT, 'src/units/mandarin-4a-l08'),
      path.join(REPO_ROOT, 'src/units/mandarin-4a-l09'),
      path.join(REPO_ROOT, 'src/units/mandarin-4a-l10'),
      path.join(REPO_ROOT, 'src/units/mandarin-4a-l11'),
      path.join(REPO_ROOT, 'src/units/mandarin-4a-l12'),
    ];
    const collect = (dir: string): string[] =>
      fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
        const full = path.join(dir, entry.name);
        return entry.isDirectory() ? collect(full) : [full];
      });

    const files = dirs.flatMap(collect);
    expect(files.length).toBeGreaterThanOrEqual(60);

    for (const file of files) {
      const code = fs.readFileSync(file, 'utf8');
      expect(code, `${file} 不得存取語音 API 或匯入語音元件`).not.toMatch(
        /speechSynthesis|SpeechSynthesisUtterance|englishSpeech|SpeakButton|EnglishSpeechSpeedToggle/
      );
      expect(code, `${file} 不得出現紅叉符號`).not.toMatch(/[❌✖✗]/);
    }
  });
});
