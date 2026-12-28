/**
 * 康軒四下（g4s2）數學期中範圍 U1–U5「多主題情境皮膚池」共用輪替工具
 * - 嚴格零 React、零語音依賴
 * - 不修改 g4s2MathHelpers.ts 既有數值核心
 * - 確保同關連續出題時相鄰兩題絕不重複同一主題皮膚（skinId）
 */

import { shuffleWithRng, type RngFn } from './g4s2MathHelpers';

export interface StorySkinIdentity {
  readonly id: string;
}

function clampUnitRng(rng: RngFn): number {
  const raw = rng();
  if (!Number.isFinite(raw) || raw <= 0) return 0;
  if (raw >= 1) return 0.9999999999;
  return raw;
}

/**
 * 自皮膚池中挑選下一個主題皮膚，確保不與 excludeId（上一題皮膚）重複。
 * - 若 skins 僅 1 筆或全部項目同 id，安全回傳首項不拋錯。
 */
export function pickNextStorySkin<T extends StorySkinIdentity>(
  skins: readonly T[],
  excludeId?: string,
  rng: RngFn = Math.random
): T {
  if (skins.length === 0) {
    throw new RangeError('pickNextStorySkin 不可傳入空陣列');
  }
  if (skins.length === 1) {
    return skins[0];
  }
  const candidates =
    excludeId !== undefined ? skins.filter((skin) => skin.id !== excludeId) : skins;
  const pool = candidates.length > 0 ? candidates : skins;
  return pool[Math.floor(clampUnitRng(rng) * pool.length)];
}

/**
 * 產生長度為 count 的輪替皮膚排程：
 * - 以整袋洗牌（bag shuffle）輪替，確保每輪（如 5 題搭配 4 種皮膚）完整走遍所有主題皮膚
 * - 嚴格保證相鄰兩題 skin.id 互異（當 skins 含至少 2 種不同 id 時）
 * - 支援傳入 excludeFirstId，避免跨輪交界連續兩題撞梗
 */
export function buildStorySkinSchedule<T extends StorySkinIdentity>(
  skins: readonly T[],
  count: number,
  rng: RngFn = Math.random,
  excludeFirstId?: string
): T[] {
  if (!Number.isInteger(count) || count < 0) {
    throw new RangeError(`count 必須為非負整數，收到：${count}`);
  }
  if (count === 0) return [];
  if (skins.length === 0) {
    throw new RangeError('buildStorySkinSchedule 不可傳入空陣列');
  }

  const distinctIds = new Set(skins.map((s) => s.id));
  if (distinctIds.size <= 1) {
    return Array.from({ length: count }, () => skins[0]);
  }

  const schedule: T[] = [];
  let prevId = excludeFirstId;

  while (schedule.length < count) {
    const remaining = count - schedule.length;
    if (remaining === 1) {
      const next = pickNextStorySkin(skins, prevId, rng);
      schedule.push(next);
      prevId = next.id;
      break;
    }

    const bag = shuffleWithRng(skins, rng);
    if (prevId !== undefined && bag[0].id === prevId) {
      const swapIndexes: number[] = [];
      for (let i = 1; i < bag.length; i++) {
        if (bag[i].id !== prevId) {
          swapIndexes.push(i);
        }
      }
      if (swapIndexes.length > 0) {
        const swapIdx = swapIndexes[Math.floor(clampUnitRng(rng) * swapIndexes.length)];
        [bag[0], bag[swapIdx]] = [bag[swapIdx], bag[0]];
      }
    }

    for (const skin of bag) {
      if (schedule.length >= count) break;
      if (prevId !== undefined && skin.id === prevId) {
        const alt = pickNextStorySkin(skins, prevId, rng);
        schedule.push(alt);
        prevId = alt.id;
      } else {
        schedule.push(skin);
        prevId = skin.id;
      }
    }
  }

  return schedule;
}
