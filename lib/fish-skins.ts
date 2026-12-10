import { storageNamespace } from './brand';
import { readCache } from './cache';
import { JOURNEY_LEVEL_COUNT, journeyState } from './journey';
import type { JourneyStats } from './journey-stats';

export interface FishSkin {
  id: string;
  name: string;
  tier: string;
  desc: string;
  src: string;
  /** 可选显式指定第几轮解锁（0 表示初始自带；1 起为轮次）。 */
  unlockRound?: number;
  /** 可选显式指定该轮第几关通关解锁（1..40）。 */
  unlockLevel?: number;
}

export const ROUND1_TREASURE_LEVELS = [2, 6, 12, 18, 25, 33, 40] as const;
export const ROUND2_TREASURE_LEVELS = [14, 27, 40] as const;

export interface SkinUnlockTarget {
  /** 0 表示初始自带；1+ 表示第几轮 */
  round: number;
  /** 0 表示初始自带；1..40 表示该轮第几关通关解锁 */
  level: number;
  /** 累计总通关数 (round - 1) * 40 + level（初始自带为 0） */
  totalCleared: number;
}

export const FISH_SKINS = [
  { id: 'classic', name: '原木经典', tier: '基础', desc: '天然檀木，古朴温润', src: '/wooden-fish.png' },
  { id: 'crystal', name: '琉璃水晶', tier: '典藏', desc: '晶莹剔透，空灵清澈', src: '/wooden-fish-crystal.png' },
  { id: 'jade', name: '翡翠白玉', tier: '史诗', desc: '羊脂玉质，温润生光', src: '/wooden-fish-jade.png' },
  { id: 'obsidian', name: '墨曜黑金', tier: '传说', desc: '玄石描金，沉稳庄严', src: '/wooden-fish-obsidian.png' },
  { id: 'gilded', name: '佛光鎏金', tier: '至臻', desc: '金身法器，光明圆满', src: '/wooden-fish-gilded.png' },
  { id: 'sandalwood', name: '紫檀素心', tier: '精工', desc: '小叶紫檀整雕，素麻禅垫', src: '/wooden-fish-sandalwood.png' },
  { id: 'celadon', name: '青瓷冰裂', tier: '典藏', desc: '宋官窑天青釉，金丝开片', src: '/wooden-fish-celadon.png' },
  { id: 'mother-of-pearl', name: '螺钿夜月', tier: '典藏', desc: '大漆嵌贝，虹彩流光', src: '/wooden-fish-mother-of-pearl.png' },
  { id: 'cloisonne', name: '景泰掐丝', tier: '史诗', desc: '孔雀蓝珐琅，金丝莲纹', src: '/wooden-fish-cloisonne.png' },
  { id: 'snow-jade', name: '寒山雪玉', tier: '史诗', desc: '冰种羊脂玉，淡墨山岚', src: '/wooden-fish-snow-jade.png' },
  { id: 'dunhuang', name: '敦煌藻井', tier: '传说', desc: '青金泥金壁画，盛唐藻井', src: '/wooden-fish-dunhuang.png' },
  { id: 'amber', name: '琥珀松烟', tier: '精工', desc: '松脂凝烟，暖光内蕴', src: '/wooden-fish-amber.png' },
  { id: 'moonstone', name: '月魄青岚', tier: '典藏', desc: '月白釉色，青岚云气', src: '/wooden-fish-moonstone.png' },
  { id: 'bronze', name: '青铜古刹', tier: '史诗', desc: '青铜绿锈，饕餮纹饰', src: '/wooden-fish-bronze.png' },
  { id: 'coral-jade', name: '珊瑚碧玉', tier: '史诗', desc: '碧玉珊瑚，珍珠嵌边', src: '/wooden-fish-coral-jade.png' },
  { id: 'agarwood', name: '沉香盘龙', tier: '传说', desc: '沉香整雕，盘龙描金', src: '/wooden-fish-agarwood.png' },
  { id: 'aurora', name: '极光琉璃', tier: '传说', desc: '琉璃流光，极光内旋', src: '/wooden-fish-aurora.png' },
  { id: 'astral-wheel', name: '星穹法轮', tier: '传说', desc: '夜空洒金，法轮镇顶', src: '/wooden-fish-astral-wheel.png' },
  { id: 'lotus', name: '莲华宝相', tier: '至臻', desc: '羊脂白玉，金瓣莲台', src: '/wooden-fish-lotus.png' },
  { id: 'radiance', name: '无相光明', tier: '至臻', desc: '素玉无相，光明圆满', src: '/wooden-fish-radiance.png' },
] as const satisfies readonly FishSkin[];

export type FishSkinId = (typeof FISH_SKINS)[number]['id'];

export const FISH_SKIN_KEY = `${storageNamespace}:fish-skin`;
export const SKIN_UNLOCK_SEEN_KEY = `${storageNamespace}:fish-skin-unlock-seen`;
export const FISH_SKIN_CHANGE_EVENT = 'buddha:fish-skin-change';
export const DEFAULT_FISH_SKIN: FishSkinId = 'classic';

function findSkinIndex(skinOrId: FishSkin | string, skins: readonly FishSkin[]): { skin: FishSkin | undefined; index: number } {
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

export function isSkinUnlocked(
  skinOrId: FishSkin | string,
  totalCleared: number,
  seed = 0,
  skins: readonly FishSkin[] = FISH_SKINS,
): boolean {
  return Math.max(0, Math.floor(totalCleared)) >= skinRequiredCleared(skinOrId, seed, skins);
}

export function getUnlockedFishSkins(
  totalCleared: number,
  seed = 0,
  skins: readonly FishSkin[] = FISH_SKINS,
): FishSkin[] {
  const unlocked = skins.filter((s) => isSkinUnlocked(s, totalCleared, seed, skins));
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

export function resolveFishSkin(storedId: unknown, totalCleared: number, seed = 0): FishSkinId {
  if (isFishSkin(storedId) && isSkinUnlocked(storedId, totalCleared, seed)) return storedId;
  return DEFAULT_FISH_SKIN;
}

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

export function readFishSkin(totalCleared?: number, seed?: number): FishSkinId {
  if (typeof window === 'undefined') return DEFAULT_FISH_SKIN;
  try {
    const raw = window.localStorage.getItem(FISH_SKIN_KEY);
    if (totalCleared !== undefined && seed !== undefined) {
      return resolveFishSkin(raw, totalCleared, seed);
    }
    const cached = readCachedJourneyProgress();
    return resolveFishSkin(raw, totalCleared ?? cached.cleared, seed ?? cached.seed);
  } catch {
    return DEFAULT_FISH_SKIN;
  }
}

export function saveFishSkin(id: FishSkinId | string, totalCleared?: number, seed = 0): boolean {
  if (!isFishSkin(id)) return false;
  if (totalCleared !== undefined && !isSkinUnlocked(id, totalCleared, seed)) return false;
  if (typeof window === 'undefined') return true;
  try {
    window.localStorage.setItem(FISH_SKIN_KEY, id);
    window.dispatchEvent(new Event(FISH_SKIN_CHANGE_EVENT));
    return true;
  } catch {
    /* 忽略配额 / 隐私模式错误 */
    return false;
  }
}

export function readSkinUnlockSeen(): number | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw =
      window.localStorage.getItem(SKIN_UNLOCK_SEEN_KEY) ??
      window.localStorage.getItem('buddha:journey-cleared');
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
