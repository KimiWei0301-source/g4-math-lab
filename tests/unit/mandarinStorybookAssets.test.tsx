import fs from 'node:fs';
import path from 'node:path';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { HomePage } from '../../src/pages/HomePage';
import { ProgressProvider } from '../../src/storage/ProgressContext';
import type { SubjectId } from '../../src/types/unit';
import { mandarinL07Manifest } from '../../src/units/mandarin-4a-l07';
import { MandarinL07Hub } from '../../src/units/mandarin-4a-l07/MandarinL07Hub';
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

describe('國語第 5 科擴充與 L7《松鼠先生的麵包》繪本資產驗證', () => {
  it('public/mandarin/ 僅含乾淨的 mandarin-l07-squirrel-bakery.jpg（零子目錄、零 __MACOSX）', () => {
    const mandarinDir = path.join(REPO_ROOT, 'public/mandarin');
    expect(fs.existsSync(mandarinDir)).toBe(true);
    const entries = fs.readdirSync(mandarinDir, { withFileTypes: true });
    expect(entries.every((e) => e.isFile())).toBe(true);
    expect(entries.map((e) => e.name)).toEqual(['mandarin-l07-squirrel-bakery.jpg']);

    const jpgPath = path.join(mandarinDir, 'mandarin-l07-squirrel-bakery.jpg');
    const stat = fs.statSync(jpgPath);
    expect(stat.size).toBeGreaterThan(100_000);
    // 確認 JPEG 魔術位元組 FF D8 FF
    const buf = fs.readFileSync(jpgPath);
    expect(buf[0]).toBe(0xff);
    expect(buf[1]).toBe(0xd8);
    expect(buf[2]).toBe(0xff);
  });

  it('mandarinStorybookAssets 經由 Vite BASE_URL 載入且全站升級為 5 科 13 館 65 枚徽章', () => {
    const baseUrl = import.meta.env.BASE_URL;
    expect(MANDARIN_STORYBOOK_ASSETS.l07SquirrelBakery).toBe(
      `${baseUrl}mandarin/mandarin-l07-squirrel-bakery.jpg`
    );
    expect(MANDARIN_STORYBOOK_META.l07SquirrelBakery.alt.length).toBeGreaterThan(12);

    expect(SUBJECT_CATALOG.map((s) => s.id)).toEqual([
      'math',
      'science',
      'social',
      'english',
      'mandarin',
    ]);
    expect(ALL_UNIT_MANIFESTS).toHaveLength(13);
    expect(UNIT_REGISTRY).toHaveLength(13);
    const totalStages = ALL_UNIT_MANIFESTS.reduce((sum, u) => sum + u.stages.length, 0);
    expect(totalStages).toBe(65);
  });

  it('首頁五科頁籤完整顯示 0 ∕ 65，國語分頁展示 L7 繪本大卡＋L8《平凡的大俠》預告槽且零巢狀按鈕', () => {
    const { container } = renderHome('mandarin');

    expect(screen.getByTestId('multi-unit-lobby')).toHaveTextContent('0 ∕ 65');
    expect(screen.getByTestId('subject-tab-math')).toBeInTheDocument();
    expect(screen.getByTestId('subject-tab-science')).toBeInTheDocument();
    expect(screen.getByTestId('subject-tab-social')).toBeInTheDocument();
    expect(screen.getByTestId('subject-tab-english')).toBeInTheDocument();
    expect(screen.getByTestId('subject-tab-mandarin')).toBeInTheDocument();

    const l7Card = screen.getByTestId('lobby-unit-card-mandarin-4a-l07');
    expect(l7Card).toHaveTextContent('松鼠先生的麵包');
    expect(l7Card).toHaveTextContent('麵包樹上的烘焙屋');

    const coverFrame = screen.getByTestId('lobby-cover-img-mandarin-4a-l07');
    const coverImg = coverFrame.querySelector('img');
    expect(coverImg?.getAttribute('src')).toBe(MANDARIN_STORYBOOK_ASSETS.l07SquirrelBakery);
    expect(coverImg?.getAttribute('draggable')).toBe('false');

    const upcomingSlot = screen.getByTestId('mandarin-upcoming-card');
    expect(upcomingSlot).toHaveTextContent('L8《平凡的大俠》籌備中');

    expect(container.querySelectorAll('button button').length).toBe(0);
    expect(container.querySelectorAll('svg title, [title], [data-tooltip]').length).toBe(0);
  });

  it('L7 大廳橫幅透過 BaseStorybookFrame 嵌入繪本主視覺、顯示 5 關卡與 5 枚徽章槽', () => {
    const { container } = render(
      <ProgressProvider>
        <MandarinL07Hub unit={mandarinL07Manifest} onSelectStage={() => {}} />
      </ProgressProvider>
    );

    const heroFrame = screen.getByTestId('md-l07-hub-hero-art');
    const heroImg = heroFrame.querySelector('img');
    expect(heroImg?.getAttribute('src')).toBe(MANDARIN_STORYBOOK_ASSETS.l07SquirrelBakery);
    expect(heroImg?.getAttribute('draggable')).toBe('false');

    for (let i = 1; i <= 5; i++) {
      expect(screen.getByTestId(`md-l07-enter-stage-${i}`)).toBeInTheDocument();
      expect(screen.getByTestId(`md-l07-badge-slot-stage-${i}`)).toBeInTheDocument();
    }

    expect(container.querySelectorAll('button button').length).toBe(0);
    expect(container.querySelectorAll('svg title, [title], [data-tooltip]').length).toBe(0);
  });

  it('所有國語模組嚴格零中文 TTS 語音依賴與零負面紅叉字元', () => {
    const dirs = [
      path.join(REPO_ROOT, 'src/units/mandarin-shared'),
      path.join(REPO_ROOT, 'src/units/mandarin-4a-l07'),
    ];
    const collect = (dir: string): string[] =>
      fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
        const full = path.join(dir, entry.name);
        return entry.isDirectory() ? collect(full) : [full];
      });

    const files = dirs.flatMap(collect);
    expect(files.length).toBeGreaterThanOrEqual(10);

    for (const file of files) {
      const code = fs.readFileSync(file, 'utf8');
      expect(code, `${file} 不得存取語音 API 或匯入語音元件`).not.toMatch(
        /speechSynthesis|SpeechSynthesisUtterance|englishSpeech|SpeakButton|EnglishSpeechSpeedToggle/
      );
      expect(code, `${file} 不得出現紅叉符號`).not.toMatch(/[❌✖✗]/);
    }
  });
});
