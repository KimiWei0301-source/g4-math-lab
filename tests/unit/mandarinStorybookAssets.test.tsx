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
import {
  MANDARIN_STORYBOOK_ASSETS,
  MANDARIN_STORYBOOK_META,
} from '../../src/units/mandarin-shared/mandarinStorybookAssets';
import { ALL_UNIT_MANIFESTS, SUBJECT_CATALOG } from '../../src/units/manifests';
import { UNIT_REGISTRY } from '../../src/units/registry';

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

describe('國語第 5 科雙課擴充（L7＋L8）繪本資產與合規驗證', () => {
  it('public/mandarin/ 扁平包含 L7 與 L8 兩張繪本 JPG（零子目錄、零 __MACOSX）', () => {
    const mandarinDir = path.join(REPO_ROOT, 'public/mandarin');
    expect(fs.existsSync(mandarinDir)).toBe(true);
    const entries = fs.readdirSync(mandarinDir, { withFileTypes: true });
    expect(entries.every((e) => e.isFile())).toBe(true);
    expect(entries.map((e) => e.name).sort()).toEqual([
      'mandarin-l07-squirrel-bakery.jpg',
      'mandarin-l08-ordinary-hero.jpg',
    ]);

    for (const filename of ['mandarin-l07-squirrel-bakery.jpg', 'mandarin-l08-ordinary-hero.jpg']) {
      const jpgPath = path.join(mandarinDir, filename);
      const stat = fs.statSync(jpgPath);
      expect(stat.size).toBeGreaterThan(100_000);
      // 確認 JPEG 魔術位元組 FF D8 FF
      const buf = fs.readFileSync(jpgPath);
      expect(buf[0]).toBe(0xff);
      expect(buf[1]).toBe(0xd8);
      expect(buf[2]).toBe(0xff);
    }
  });

  it('mandarinStorybookAssets 經由 Vite BASE_URL 載入 L7＋L8，且全站升級為 5 科 14 館 70 枚徽章', () => {
    const baseUrl = import.meta.env.BASE_URL;
    expect(MANDARIN_STORYBOOK_ASSETS.l07SquirrelBakery).toBe(
      `${baseUrl}mandarin/mandarin-l07-squirrel-bakery.jpg`
    );
    expect(MANDARIN_STORYBOOK_ASSETS.l08OrdinaryHero).toBe(
      `${baseUrl}mandarin/mandarin-l08-ordinary-hero.jpg`
    );
    expect(MANDARIN_STORYBOOK_META.l07SquirrelBakery.alt.length).toBeGreaterThan(12);
    expect(MANDARIN_STORYBOOK_META.l08OrdinaryHero.alt.length).toBeGreaterThan(12);

    expect(SUBJECT_CATALOG.map((s) => s.id)).toEqual([
      'math',
      'science',
      'social',
      'english',
      'mandarin',
    ]);
    expect(ALL_UNIT_MANIFESTS).toHaveLength(14);
    expect(UNIT_REGISTRY).toHaveLength(14);
    const totalStages = ALL_UNIT_MANIFESTS.reduce((sum, u) => sum + u.stages.length, 0);
    expect(totalStages).toBe(70);
  });

  it('首頁五科頁籤顯示 0 ∕ 70，國語分頁展示 L7＋L8 對稱雙繪本大卡＋頁尾 L9 預告膠囊且零巢狀按鈕', () => {
    const { container } = renderHome('mandarin');

    expect(screen.getByTestId('multi-unit-lobby')).toHaveTextContent('0 ∕ 70');
    expect(screen.getByTestId('subject-tab-math')).toBeInTheDocument();
    expect(screen.getByTestId('subject-tab-science')).toBeInTheDocument();
    expect(screen.getByTestId('subject-tab-social')).toBeInTheDocument();
    expect(screen.getByTestId('subject-tab-english')).toBeInTheDocument();
    expect(screen.getByTestId('subject-tab-mandarin')).toBeInTheDocument();

    const l7Card = screen.getByTestId('lobby-unit-card-mandarin-4a-l07');
    expect(l7Card).toHaveTextContent('松鼠先生的麵包');
    expect(l7Card).toHaveTextContent('麵包樹上的烘焙屋');

    const l8Card = screen.getByTestId('lobby-unit-card-mandarin-4a-l08');
    expect(l8Card).toHaveTextContent('平凡的大俠');
    expect(l8Card).toHaveTextContent('雨天騎樓俠義館');

    const l7CoverImg = screen.getByTestId('lobby-cover-img-mandarin-4a-l07').querySelector('img');
    expect(l7CoverImg?.getAttribute('src')).toBe(MANDARIN_STORYBOOK_ASSETS.l07SquirrelBakery);
    expect(l7CoverImg?.getAttribute('draggable')).toBe('false');

    const l8CoverImg = screen.getByTestId('lobby-cover-img-mandarin-4a-l08').querySelector('img');
    expect(l8CoverImg?.getAttribute('src')).toBe(MANDARIN_STORYBOOK_ASSETS.l08OrdinaryHero);
    expect(l8CoverImg?.getAttribute('draggable')).toBe('false');

    // 原 L8 虛線預告槽已由正式大卡取代，頁尾保留精巧單行 L9《王子折箭》預告膠囊
    expect(screen.queryByTestId('mandarin-upcoming-card')).not.toBeInTheDocument();
    expect(screen.getByTestId('mandarin-l9-teaser')).toHaveTextContent(
      '🔜 下一課籌備中：L9《王子折箭》'
    );

    expect(container.querySelectorAll('button button').length).toBe(0);
    expect(container.querySelectorAll('svg title, [title], [data-tooltip]').length).toBe(0);
  });

  it('L7 與 L8 大廳橫幅皆透過 BaseStorybookFrame 嵌入繪本主視覺、顯示 5 關卡與 5 枚徽章槽', () => {
    const l7Render = render(
      <ProgressProvider>
        <MandarinL07Hub unit={mandarinL07Manifest} onSelectStage={() => {}} />
      </ProgressProvider>
    );

    const l7HeroImg = screen.getByTestId('md-l07-hub-hero-art').querySelector('img');
    expect(l7HeroImg?.getAttribute('src')).toBe(MANDARIN_STORYBOOK_ASSETS.l07SquirrelBakery);
    expect(l7HeroImg?.getAttribute('draggable')).toBe('false');

    for (let i = 1; i <= 5; i++) {
      expect(screen.getByTestId(`md-l07-enter-stage-${i}`)).toBeInTheDocument();
      expect(screen.getByTestId(`md-l07-badge-slot-stage-${i}`)).toBeInTheDocument();
    }

    expect(l7Render.container.querySelectorAll('button button').length).toBe(0);
    expect(l7Render.container.querySelectorAll('svg title, [title], [data-tooltip]').length).toBe(0);
    l7Render.unmount();

    const l8Render = render(
      <ProgressProvider>
        <MandarinL08Hub unit={mandarinL08Manifest} onSelectStage={() => {}} />
      </ProgressProvider>
    );

    const l8HeroImg = screen.getByTestId('md-l08-hub-hero-art').querySelector('img');
    expect(l8HeroImg?.getAttribute('src')).toBe(MANDARIN_STORYBOOK_ASSETS.l08OrdinaryHero);
    expect(l8HeroImg?.getAttribute('draggable')).toBe('false');

    for (let i = 1; i <= 5; i++) {
      expect(screen.getByTestId(`md-l08-enter-stage-${i}`)).toBeInTheDocument();
      expect(screen.getByTestId(`md-l08-badge-slot-stage-${i}`)).toBeInTheDocument();
    }

    expect(l8Render.container.querySelectorAll('button button').length).toBe(0);
    expect(l8Render.container.querySelectorAll('svg title, [title], [data-tooltip]').length).toBe(0);
  });

  it('所有國語模組（shared + L7 + L8）嚴格零中文 TTS 語音依賴與零負面紅叉字元', () => {
    const dirs = [
      path.join(REPO_ROOT, 'src/units/mandarin-shared'),
      path.join(REPO_ROOT, 'src/units/mandarin-4a-l07'),
      path.join(REPO_ROOT, 'src/units/mandarin-4a-l08'),
    ];
    const collect = (dir: string): string[] =>
      fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
        const full = path.join(dir, entry.name);
        return entry.isDirectory() ? collect(full) : [full];
      });

    const files = dirs.flatMap(collect);
    expect(files.length).toBeGreaterThanOrEqual(20);

    for (const file of files) {
      const code = fs.readFileSync(file, 'utf8');
      expect(code, `${file} 不得存取語音 API 或匯入語音元件`).not.toMatch(
        /speechSynthesis|SpeechSynthesisUtterance|englishSpeech|SpeakButton|EnglishSpeechSpeedToggle/
      );
      expect(code, `${file} 不得出現紅叉符號`).not.toMatch(/[❌✖✗]/);
    }
  });
});
