import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { createSeededRng } from './g4s2MathHelpers';
import { buildStorySkinSchedule, pickNextStorySkin } from './g4s2MathStorySkins';

const SAMPLE_SKINS = [
  { id: 'skin_a', name: '世界 A' },
  { id: 'skin_b', name: '世界 B' },
  { id: 'skin_c', name: '世界 C' },
  { id: 'skin_d', name: '世界 D' },
] as const;

describe('g4s2MathStorySkins 零依賴皮膚輪替輔助工具', () => {
  it('原始碼嚴格零 React 依賴', () => {
    const src = fs.readFileSync(
      path.resolve(process.cwd(), 'src/utils/g4s2MathStorySkins.ts'),
      'utf-8'
    );
    expect(src).not.toMatch(/from\s+['"]react['"]/);
    expect(src).not.toMatch(/import\s+React/);
  });

  it('pickNextStorySkin 連續呼叫 200 次皆不重複上一題 skinId 且能覆蓋全部皮膚', () => {
    const rng = createSeededRng(20260499);
    const seen = new Set<string>();
    let prevId: string | undefined;

    for (let i = 0; i < 200; i++) {
      const picked = pickNextStorySkin(SAMPLE_SKINS, prevId, rng);
      if (prevId !== undefined) {
        expect(picked.id).not.toBe(prevId);
      }
      seen.add(picked.id);
      prevId = picked.id;
    }

    expect(seen.size).toBe(4);
  });

  it('buildStorySkinSchedule 連續 100 輪（每輪 5 題）皆 100% 涵蓋 4 皮膚且相鄰零重複', () => {
    const rng = createSeededRng(20260599);
    let prevRoundLastId: string | undefined;

    for (let round = 0; round < 100; round++) {
      const schedule = buildStorySkinSchedule(SAMPLE_SKINS, 5, rng, prevRoundLastId);
      expect(schedule).toHaveLength(5);

      if (prevRoundLastId !== undefined) {
        expect(schedule[0].id).not.toBe(prevRoundLastId);
      }
      for (let i = 1; i < schedule.length; i++) {
        expect(schedule[i].id).not.toBe(schedule[i - 1].id);
      }
      // 每輪 5 題必完整走訪 4 種不同主題世界
      expect(new Set(schedule.map((s) => s.id)).size).toBe(4);
      prevRoundLastId = schedule[schedule.length - 1].id;
    }
  });

  it('邊界防呆：定值 RNG（0 與 0.9999）、單一皮膚、空陣列與負數長度皆安全處理', () => {
    const zeroSchedule = buildStorySkinSchedule(SAMPLE_SKINS, 5, () => 0, 'skin_b');
    expect(zeroSchedule).toHaveLength(5);
    expect(zeroSchedule[0].id).not.toBe('skin_b');
    for (let i = 1; i < zeroSchedule.length; i++) {
      expect(zeroSchedule[i].id).not.toBe(zeroSchedule[i - 1].id);
    }

    const highSchedule = buildStorySkinSchedule(SAMPLE_SKINS, 8, () => 0.999999);
    expect(highSchedule).toHaveLength(8);
    for (let i = 1; i < highSchedule.length; i++) {
      expect(highSchedule[i].id).not.toBe(highSchedule[i - 1].id);
    }

    const single = [{ id: 'only_one' }] as const;
    expect(pickNextStorySkin(single, 'only_one').id).toBe('only_one');
    expect(buildStorySkinSchedule(single, 3).map((s) => s.id)).toEqual([
      'only_one',
      'only_one',
      'only_one',
    ]);
    expect(buildStorySkinSchedule(SAMPLE_SKINS, 0)).toEqual([]);

    expect(() => pickNextStorySkin([])).toThrow(RangeError);
    expect(() => buildStorySkinSchedule([], 5)).toThrow(RangeError);
    expect(() => buildStorySkinSchedule(SAMPLE_SKINS, -1)).toThrow(RangeError);
  });
});
