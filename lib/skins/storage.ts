import { storageNamespace } from '../brand';
import { readCache } from '../cache';
import { journeyState } from '../journey';
import type { JourneyStats } from '../journey-stats';
import { DEFAULT_FISH_SKIN, FISH_SKINS, type FishSkinId } from './catalog';
import type { FishSkin } from './types';
import { getNewlyUnlockedFishSkins, isFishSkin, isSkinUnlocked, resolveFishSkin } from './unlock-rules';

export const FISH_SKIN_KEY = `${storageNamespace}:fish-skin`;
export const SKIN_UNLOCK_SEEN_KEY = `${storageNamespace}:fish-skin-unlock-seen`;
export const FISH_SKIN_CHANGE_EVENT = 'muyu:fish-skin-change';

export function readCachedJourneyProgress(): { cleared: number; seed: number } {
  const cached = readCache<JourneyStats>('journey');
  if (!cached || typeof cached.seconds !== 'number') return { cleared: 0, seed: 0 };
  return {
    cleared: journeyState(cached.seconds).totalCleared,
    seed: typeof cached.seed === 'number' ? cached.seed : 0,
  };
}

export function readCachedJourneyCleared(): number {
  return readCachedJourneyProgress().cleared;
}

export function readFishSkin(
  totalCleared?: number,
  seed?: number,
  bonusIds?: ReadonlySet<string> | readonly string[],
): FishSkinId {
  if (typeof window === 'undefined') return DEFAULT_FISH_SKIN;
  try {
    const raw = window.localStorage.getItem(FISH_SKIN_KEY);
    if (totalCleared !== undefined && seed !== undefined) {
      return resolveFishSkin(raw, totalCleared, seed, bonusIds);
    }
    const cached = readCachedJourneyProgress();
    return resolveFishSkin(raw, totalCleared ?? cached.cleared, seed ?? cached.seed, bonusIds);
  } catch {
    return DEFAULT_FISH_SKIN;
  }
}

export function saveFishSkin(
  id: FishSkinId | string,
  totalCleared?: number,
  seed = 0,
  bonusIds?: ReadonlySet<string> | readonly string[],
): boolean {
  if (!isFishSkin(id)) return false;
  if (totalCleared !== undefined && !isSkinUnlocked(id, totalCleared, seed, FISH_SKINS, bonusIds)) return false;
  if (typeof window === 'undefined') return true;
  try {
    window.localStorage.setItem(FISH_SKIN_KEY, id);
    window.dispatchEvent(new Event(FISH_SKIN_CHANGE_EVENT));
    return true;
  } catch {
    return false;
  }
}

export function readSkinUnlockSeen(): number | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw =
      window.localStorage.getItem(SKIN_UNLOCK_SEEN_KEY) ??
      window.localStorage.getItem('muyu:journey-cleared');
    if (raw === null) return null;
    const num = Number(raw);
    if (!Number.isFinite(num) || num < 0) return null;
    return Math.floor(num);
  } catch {
    return null;
  }
}

export function saveSkinUnlockSeen(cleared: number): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SKIN_UNLOCK_SEEN_KEY, String(Math.max(0, Math.floor(cleared))));
  } catch {
    /* 忽略配额 / 隐私模式错误 */
  }
}

/**
 * 对比上次已确认的通关水位与当前通关数：
 * - 首次无记录仅记录当前水位，不向老进度补弹；
 * - 有跨关且解锁了新款木鱼时更新水位并返回最新解锁款。
 */
export function checkNewSkinUnlock(
  totalCleared: number,
  seed = 0,
  skins: readonly FishSkin[] = FISH_SKINS,
): FishSkin | null {
  const current = Math.max(0, Math.floor(totalCleared));
  const seen = readSkinUnlockSeen();
  if (seen === null) {
    saveSkinUnlockSeen(current);
    return null;
  }
  if (current <= seen) return null;
  const newly = getNewlyUnlockedFishSkins(seen, current, seed, skins);
  saveSkinUnlockSeen(current);
  return newly.length > 0 ? newly[newly.length - 1] : null;
}
