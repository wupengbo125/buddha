import { JOURNEY_LEVEL_COUNT } from '../journey';
import {
  DEFAULT_FISH_SKIN,
  FISH_SKINS,
  ROUND1_TREASURE_LEVELS,
  ROUND2_TREASURE_LEVELS,
  type FishSkinId,
} from './catalog';
import type { FishSkin, SkinUnlockTarget } from './types';

function findSkinIndex(
  skinOrId: FishSkin | string,
  skins: readonly FishSkin[],
): { skin: FishSkin | undefined; index: number } {
  if (typeof skinOrId === 'string') {
    const index = skins.findIndex((s) => s.id === skinOrId);
    return { skin: index >= 0 ? skins[index] : undefined, index };
  }
  const index = skins.findIndex((s) => s.id === skinOrId.id);
  return { skin: skinOrId, index };
}

/** 第 3 轮及以后每轮放 1 个皮肤，随机（按用户 seed + 轮次确定性分布）落在第 1..40 关。 */
export function randomTreasureLevel(round: number, seed = 0): number {
  let x = ((seed >>> 0) ^ Math.imul(round >>> 0, 2654435761)) >>> 0;
  x ^= x >>> 16;
  x = Math.imul(x, 0x85ebca6b) >>> 0;
  x ^= x >>> 13;
  x = Math.imul(x, 0xc2b2ae35) >>> 0;
  x ^= x >>> 16;
  return ((x >>> 0) % JOURNEY_LEVEL_COUNT) + 1;
}

/** 计算某款木鱼的解锁目标（所在轮次、通关第几关、累计总关数）。 */
export function skinUnlockTarget(
  skinOrId: FishSkin | string,
  seed = 0,
  skins: readonly FishSkin[] = FISH_SKINS,
): SkinUnlockTarget {
  const { skin, index } = findSkinIndex(skinOrId, skins);
  if (skin?.unlockRound !== undefined && skin?.unlockLevel !== undefined) {
    const round = Math.max(0, Math.floor(skin.unlockRound));
    const level = round === 0 ? 0 : Math.min(JOURNEY_LEVEL_COUNT, Math.max(1, Math.floor(skin.unlockLevel)));
    return {
      round,
      level,
      totalCleared: round === 0 ? 0 : (round - 1) * JOURNEY_LEVEL_COUNT + level,
    };
  }
  if (index <= 0) return { round: 0, level: 0, totalCleared: 0 };

  let round: number;
  let level: number;
  if (index <= ROUND1_TREASURE_LEVELS.length) {
    round = 1;
    level = ROUND1_TREASURE_LEVELS[index - 1];
  } else if (index <= ROUND1_TREASURE_LEVELS.length + ROUND2_TREASURE_LEVELS.length) {
    round = 2;
    level = ROUND2_TREASURE_LEVELS[index - ROUND1_TREASURE_LEVELS.length - 1];
  } else {
    round = 3 + (index - 1 - ROUND1_TREASURE_LEVELS.length - ROUND2_TREASURE_LEVELS.length);
    level = randomTreasureLevel(round, seed);
  }
  return {
    round,
    level,
    totalCleared: (round - 1) * JOURNEY_LEVEL_COUNT + level,
  };
}

/** 解锁该款木鱼至少需要的累计通关数（totalCleared）。 */
export function skinRequiredCleared(
  skinOrId: FishSkin | string,
  seed = 0,
  skins: readonly FishSkin[] = FISH_SKINS,
): number {
  return skinUnlockTarget(skinOrId, seed, skins).totalCleared;
}

function hasBonusSkin(skinOrId: FishSkin | string, bonusIds?: ReadonlySet<string> | readonly string[]): boolean {
  if (!bonusIds) return false;
  const id = typeof skinOrId === 'string' ? skinOrId : skinOrId.id;
  return bonusIds instanceof Set ? bonusIds.has(id) : (bonusIds as readonly string[]).includes(id);
}

export function isSkinUnlocked(
  skinOrId: FishSkin | string,
  totalCleared: number,
  seed = 0,
  skins: readonly FishSkin[] = FISH_SKINS,
  bonusIds?: ReadonlySet<string> | readonly string[],
): boolean {
  if (hasBonusSkin(skinOrId, bonusIds)) return true;
  return Math.max(0, Math.floor(totalCleared)) >= skinRequiredCleared(skinOrId, seed, skins);
}

export function getUnlockedFishSkins(
  totalCleared: number,
  seed = 0,
  skins: readonly FishSkin[] = FISH_SKINS,
  bonusIds?: ReadonlySet<string> | readonly string[],
): FishSkin[] {
  const unlocked = skins.filter((s) => isSkinUnlocked(s, totalCleared, seed, skins, bonusIds));
  if (unlocked.length > 0) return unlocked;
  return skins.length > 0 ? [skins[0]] : [];
}

export function getNextLockedFishSkin(
  totalCleared: number,
  seed = 0,
  skins: readonly FishSkin[] = FISH_SKINS,
): { skin: FishSkin; round: number; level: number; requiredCleared: number } | null {
  let best: { skin: FishSkin; round: number; level: number; requiredCleared: number } | null = null;
  for (const s of skins) {
    if (isSkinUnlocked(s, totalCleared, seed, skins)) continue;
    const target = skinUnlockTarget(s, seed, skins);
    if (!best || target.totalCleared < best.requiredCleared) {
      best = { skin: s, round: target.round, level: target.level, requiredCleared: target.totalCleared };
    }
  }
  return best;
}

export function getNewlyUnlockedFishSkins(
  prevCleared: number,
  nextCleared: number,
  seed = 0,
  skins: readonly FishSkin[] = FISH_SKINS,
): FishSkin[] {
  const prev = Math.max(0, Math.floor(prevCleared));
  const next = Math.max(0, Math.floor(nextCleared));
  if (next <= prev) return [];
  return skins.filter((s) => {
    const req = skinRequiredCleared(s, seed, skins);
    return req > prev && req <= next;
  });
}

/** 获取指定轮次内所有宝藏关卡（1..40 -> FishSkin）的映射，供西游路线标出含法器关卡。 */
export function getRoundTreasureSkins(
  round: number,
  seed = 0,
  skins: readonly FishSkin[] = FISH_SKINS,
): Map<number, FishSkin> {
  const map = new Map<number, FishSkin>();
  for (const skin of skins) {
    const target = skinUnlockTarget(skin, seed, skins);
    if (target.round === round && target.level >= 1) {
      map.set(target.level, skin);
    }
  }
  return map;
}

export function isFishSkin(value: unknown): value is FishSkinId {
  return typeof value === 'string' && FISH_SKINS.some((s) => s.id === value);
}

export function getFishSkin(id: FishSkinId): FishSkin {
  return FISH_SKINS.find((s) => s.id === id) ?? FISH_SKINS[0];
}

export function resolveFishSkin(
  storedId: unknown,
  totalCleared: number,
  seed = 0,
  bonusIds?: ReadonlySet<string> | readonly string[],
): FishSkinId {
  if (isFishSkin(storedId) && isSkinUnlocked(storedId, totalCleared, seed, FISH_SKINS, bonusIds)) return storedId;
  return DEFAULT_FISH_SKIN;
}
