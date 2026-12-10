import { storageNamespace } from './brand';
import { readCache } from './cache';
import { journeyState } from './journey';
import type { JourneyStats } from './journey-stats';

export interface FishSkin {
  id: string;
  name: string;
  tier: string;
  desc: string;
  src: string;
  /** 进入第几关解锁（从 1 开始；未指定时按第 1、3、5… 关递增）。 */
  unlockLevel?: number;
}

export const SKIN_UNLOCK_STEP = 2;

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

/** 计算某款木鱼进入第几关时解锁（1-based，第 1 款默认第 1 关即可用）。 */
export function skinUnlockLevel(skinOrId: FishSkin | string, skins: readonly FishSkin[] = FISH_SKINS): number {
  const { skin, index } = findSkinIndex(skinOrId, skins);
  if (skin?.unlockLevel !== undefined) return Math.max(1, Math.floor(skin.unlockLevel));
  if (index >= 0) return index * SKIN_UNLOCK_STEP + 1;
  return 1;
}

/** 解锁该款木鱼至少需要通关的数量（cleared）。 */
export function skinRequiredCleared(skinOrId: FishSkin | string, skins: readonly FishSkin[] = FISH_SKINS): number {
  return Math.max(0, skinUnlockLevel(skinOrId, skins) - 1);
}

export function isSkinUnlocked(
  skinOrId: FishSkin | string,
  cleared: number,
  skins: readonly FishSkin[] = FISH_SKINS,
): boolean {
  return Math.max(0, Math.floor(cleared)) >= skinRequiredCleared(skinOrId, skins);
}

export function getUnlockedFishSkins(cleared: number, skins: readonly FishSkin[] = FISH_SKINS): FishSkin[] {
  const unlocked = skins.filter((s) => isSkinUnlocked(s, cleared, skins));
  if (unlocked.length > 0) return unlocked;
  return skins.length > 0 ? [skins[0]] : [];
}

export function getNextLockedFishSkin(
  cleared: number,
  skins: readonly FishSkin[] = FISH_SKINS,
): { skin: FishSkin; unlockLevel: number; requiredCleared: number } | null {
  const next = skins.find((s) => !isSkinUnlocked(s, cleared, skins));
  if (!next) return null;
  return {
    skin: next,
    unlockLevel: skinUnlockLevel(next, skins),
    requiredCleared: skinRequiredCleared(next, skins),
  };
}

export function getNewlyUnlockedFishSkins(
  prevCleared: number,
  nextCleared: number,
  skins: readonly FishSkin[] = FISH_SKINS,
): FishSkin[] {
  const prev = Math.max(0, Math.floor(prevCleared));
  const next = Math.max(0, Math.floor(nextCleared));
  if (next <= prev) return [];
  return skins.filter((s) => {
    const req = skinRequiredCleared(s, skins);
    return req > prev && req <= next;
  });
}

export function isFishSkin(value: unknown): value is FishSkinId {
  return typeof value === 'string' && FISH_SKINS.some((s) => s.id === value);
}

export function getFishSkin(id: FishSkinId): FishSkin {
  return FISH_SKINS.find((s) => s.id === id) ?? FISH_SKINS[0];
}

export function resolveFishSkin(storedId: unknown, cleared: number): FishSkinId {
  if (isFishSkin(storedId) && isSkinUnlocked(storedId, cleared)) return storedId;
  return DEFAULT_FISH_SKIN;
}

export function readCachedJourneyCleared(): number {
  const cached = readCache<JourneyStats>('journey');
  if (!cached || typeof cached.seconds !== 'number') return 0;
  return journeyState(cached.seconds).cleared;
}

export function readFishSkin(cleared?: number): FishSkinId {
  if (typeof window === 'undefined') return DEFAULT_FISH_SKIN;
  try {
    const raw = window.localStorage.getItem(FISH_SKIN_KEY);
    return resolveFishSkin(raw, cleared ?? readCachedJourneyCleared());
  } catch {
    return DEFAULT_FISH_SKIN;
  }
}

export function saveFishSkin(id: FishSkinId | string, cleared?: number): boolean {
  if (!isFishSkin(id)) return false;
  if (cleared !== undefined && !isSkinUnlocked(id, cleared)) return false;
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
export function checkNewSkinUnlock(cleared: number, skins: readonly FishSkin[] = FISH_SKINS): FishSkin | null {
  const current = Math.max(0, Math.floor(cleared));
  const seen = readSkinUnlockSeen();
  if (seen === null) {
    saveSkinUnlockSeen(current);
    return null;
  }
  if (current <= seen) return null;
  const newly = getNewlyUnlockedFishSkins(seen, current, skins);
  saveSkinUnlockSeen(current);
  return newly.length > 0 ? newly[newly.length - 1] : null;
}
