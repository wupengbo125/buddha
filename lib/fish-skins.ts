import { storageNamespace } from './brand';
import { readCache } from './cache';
import { JOURNEY_LEVEL_COUNT, journeyState } from './journey';
import type { JourneyStats } from './journey-stats';

export type FishSkinTier = '基础' | '精工' | '典藏' | '史诗' | '传说' | '至臻';
export type FishSkinTierKey = 'basic' | 'craft' | 'collector' | 'epic' | 'legendary' | 'mythic';

export interface FishSkinScene {
  /** 传说 / 至臻专属全屏场景背景图 */
  bgImage?: string;
  /** 史诗微光氛围底色，或背景图加载前的氛围底色 */
  backdrop: string;
  /** 覆盖在全屏背景上的柔和渐变遮罩，保证顶部标题与底部计数清晰可读 */
  scrim?: string;
  /** 皮肤主题光效色（呼吸光晕 / 敲击涟漪 / 高阶卡片边框） */
  accent: string;
  /** 皮肤辅助光效色（双层光环 / 渐变更柔和的层次） */
  accentSoft: string;
}

export interface FishSkin {
  id: string;
  name: string;
  tier: FishSkinTier;
  desc: string;
  src: string;
  /** 史诗及以上附带氛围光效；传说与至臻附带专属全屏场景背景 */
  scene?: FishSkinScene;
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

export const TIER_KEYS: Record<FishSkinTier, FishSkinTierKey> = {
  基础: 'basic',
  精工: 'craft',
  典藏: 'collector',
  史诗: 'epic',
  传说: 'legendary',
  至臻: 'mythic',
};

export function skinTierKey(tier: FishSkinTier | string): FishSkinTierKey {
  return TIER_KEYS[tier as FishSkinTier] ?? 'basic';
}

export function hasSkinSceneBackground(skin: FishSkin): boolean {
  return Boolean(skin.scene?.bgImage);
}

/**
 * 20 款木鱼皮肤按品级从低到高排序：
 * - 基础 / 精工 / 典藏：仅更换木鱼本体，保持极简禅意底色
 * - 史诗：木鱼本体 + 专属微光氛围与定制敲击涟漪
 * - 传说 / 至臻：木鱼本体 + 专属全屏意境场景背景 + 呼吸光环 + 定制光效
 */
export const FISH_SKINS = [
  // 基础（初始自带）
  {
    id: 'classic',
    name: '原木经典',
    tier: '基础',
    desc: '天然檀木，古朴温润',
    src: '/wooden-fish.png',
  },

  // 精工（第 1 轮前段解锁，仅换木鱼）
  {
    id: 'sandalwood',
    name: '紫檀素心',
    tier: '精工',
    desc: '小叶紫檀整雕，素麻禅垫',
    src: '/wooden-fish-sandalwood.png',
  },
  {
    id: 'celadon',
    name: '青瓷冰裂',
    tier: '精工',
    desc: '宋官窑天青釉，金丝开片',
    src: '/wooden-fish-celadon.png',
  },
  {
    id: 'amber',
    name: '琥珀松烟',
    tier: '精工',
    desc: '金珀双鱼雕，松烟内蕴',
    src: '/skins/fish-amber.png',
  },

  // 典藏（第 1 轮后段解锁，仅换木鱼）
  {
    id: 'crystal',
    name: '琉璃水晶',
    tier: '典藏',
    desc: '晶莹剔透，空灵清澈',
    src: '/wooden-fish-crystal.png',
  },
  {
    id: 'jade',
    name: '翡翠白玉',
    tier: '典藏',
    desc: '羊脂玉质，温润生光',
    src: '/wooden-fish-jade.png',
  },
  {
    id: 'mother-of-pearl',
    name: '螺钿夜月',
    tier: '典藏',
    desc: '大漆嵌贝，虹彩流光',
    src: '/wooden-fish-mother-of-pearl.png',
  },
  {
    id: 'moonstone',
    name: '月魄青岚',
    tier: '典藏',
    desc: '月白釉色，青岚云气',
    src: '/wooden-fish-moonstone.png',
  },

  // 史诗（木鱼 + 专属微光氛围 & 定制涟漪）
  {
    id: 'cloisonne',
    name: '景泰掐丝',
    tier: '史诗',
    desc: '孔雀蓝珐琅，金丝莲纹',
    src: '/wooden-fish-cloisonne.png',
    scene: {
      backdrop: 'radial-gradient(circle at 50% 44%, rgba(34, 152, 178, 0.22), transparent 62%)',
      accent: '#2ea8c4',
      accentSoft: '#e5b96b',
    },
  },
  {
    id: 'snow-jade',
    name: '寒山雪玉',
    tier: '史诗',
    desc: '冰种羊脂玉，淡墨山岚',
    src: '/wooden-fish-snow-jade.png',
    scene: {
      backdrop: 'radial-gradient(circle at 50% 44%, rgba(164, 198, 212, 0.22), transparent 62%)',
      accent: '#9cc5d4',
      accentSoft: '#dcebf0',
    },
  },
  {
    id: 'bronze',
    name: '青铜古刹',
    tier: '史诗',
    desc: '古铜鎏金莲，岁痕包浆',
    src: '/skins/fish-bronze.png',
    scene: {
      backdrop: 'radial-gradient(circle at 50% 44%, rgba(182, 138, 72, 0.2), transparent 62%)',
      accent: '#c89b54',
      accentSoft: '#6a9b88',
    },
  },
  {
    id: 'coral-jade',
    name: '红珊翠玉',
    tier: '史诗',
    desc: '翠玉嵌红珊，金丝缀珠',
    src: '/skins/fish-coral-jade.png',
    scene: {
      backdrop: 'radial-gradient(circle at 50% 44%, rgba(44, 146, 108, 0.22), transparent 62%)',
      accent: '#e0644a',
      accentSoft: '#43a87e',
    },
  },

  // 传说（全屏专属意境背景 + 顶级木鱼法器）
  {
    id: 'obsidian',
    name: '墨曜黑金',
    tier: '传说',
    desc: '玄石描金，曼陀罗金境',
    src: '/wooden-fish-obsidian.png',
    scene: {
      bgImage: '/skins/bg-obsidian.jpg',
      backdrop: 'radial-gradient(circle at 50% 40%, #1b1712 0%, #090807 100%)',
      scrim: 'linear-gradient(180deg, rgba(8,7,6,0.52) 0%, rgba(8,7,6,0.12) 42%, rgba(8,7,6,0.68) 100%)',
      accent: '#e6be73',
      accentSoft: '#f7dca4',
    },
  },
  {
    id: 'agarwood',
    name: '沉香盘龙',
    tier: '传说',
    desc: '古刹沉香烟，盘龙护法',
    src: '/wooden-fish-agarwood.png',
    scene: {
      bgImage: '/skins/bg-agarwood.jpg',
      backdrop: 'radial-gradient(circle at 50% 40%, #241810 0%, #0d0805 100%)',
      scrim: 'linear-gradient(180deg, rgba(14,9,5,0.52) 0%, rgba(14,9,5,0.16) 44%, rgba(14,9,5,0.72) 100%)',
      accent: '#e3a857',
      accentSoft: '#f6d294',
    },
  },
  {
    id: 'dunhuang',
    name: '敦煌飞天',
    tier: '传说',
    desc: '青金飞天画，盛唐藻井境',
    src: '/skins/fish-dunhuang.png',
    scene: {
      bgImage: '/skins/bg-dunhuang.jpg',
      backdrop: 'radial-gradient(circle at 50% 42%, #132c48 0%, #091627 100%)',
      scrim: 'linear-gradient(180deg, rgba(8,20,36,0.54) 0%, rgba(8,20,36,0.14) 44%, rgba(8,20,36,0.7) 100%)',
      accent: '#f0c05a',
      accentSoft: '#59c3b8',
    },
  },
  {
    id: 'aurora',
    name: '极光幻璃',
    tier: '传说',
    desc: '极夜琉璃光，冰湖星穹',
    src: '/skins/fish-aurora.png',
    scene: {
      bgImage: '/skins/bg-aurora.jpg',
      backdrop: 'radial-gradient(circle at 50% 40%, #10243a 0%, #070d18 100%)',
      scrim: 'linear-gradient(180deg, rgba(7,12,24,0.48) 0%, rgba(7,12,24,0.14) 45%, rgba(7,12,24,0.72) 100%)',
      accent: '#69f0c8',
      accentSoft: '#a78bfa',
    },
  },
  {
    id: 'astral-wheel',
    name: '星穹法轮',
    tier: '传说',
    desc: '星轨金轮转，浩瀚天穹',
    src: '/wooden-fish-astral-wheel.png',
    scene: {
      bgImage: '/skins/bg-astral-wheel.jpg',
      backdrop: 'radial-gradient(circle at 50% 42%, #12183a 0%, #060918 100%)',
      scrim: 'linear-gradient(180deg, rgba(6,9,24,0.5) 0%, rgba(6,9,24,0.1) 44%, rgba(6,9,24,0.68) 100%)',
      accent: '#f2ca70',
      accentSoft: '#7ea2ff',
    },
  },

  // 至臻（王者典藏级全屏仙境背景 + 流光特效）
  {
    id: 'gilded',
    name: '佛光鎏金',
    tier: '至臻',
    desc: '云海金光临，法身圆满',
    src: '/wooden-fish-gilded.png',
    scene: {
      bgImage: '/skins/bg-gilded.jpg',
      backdrop: 'radial-gradient(circle at 50% 38%, #6e4816 0%, #241506 100%)',
      scrim: 'linear-gradient(180deg, rgba(28,16,5,0.58) 0%, rgba(28,16,5,0.14) 38%, rgba(28,16,5,0.2) 64%, rgba(24,13,4,0.76) 100%)',
      accent: '#ffd87a',
      accentSoft: '#fff0b8',
    },
  },
  {
    id: 'lotus',
    name: '莲华仙境',
    tier: '至臻',
    desc: '羊脂金莲台，晓雾荷塘',
    src: '/skins/fish-lotus.png',
    scene: {
      bgImage: '/skins/bg-lotus.jpg',
      backdrop: 'radial-gradient(circle at 50% 42%, #143638 0%, #08181b 100%)',
      scrim: 'linear-gradient(180deg, rgba(8,22,24,0.52) 0%, rgba(8,22,24,0.12) 44%, rgba(8,22,24,0.72) 100%)',
      accent: '#f5d98e',
      accentSoft: '#7dd3c0',
    },
  },
  {
    id: 'radiance',
    name: '霓裳梵光',
    tier: '至臻',
    desc: '九天七彩云，宝光无相',
    src: '/skins/fish-radiance.png',
    scene: {
      bgImage: '/skins/bg-radiance.jpg',
      backdrop: 'radial-gradient(circle at 50% 42%, #3a2b52 0%, #151024 100%)',
      scrim: 'linear-gradient(180deg, rgba(22,15,38,0.58) 0%, rgba(22,15,38,0.12) 38%, rgba(22,15,38,0.22) 64%, rgba(18,12,32,0.76) 100%)',
      accent: '#f7c6ff',
      accentSoft: '#9be7ff',
    },
  },
] as const satisfies readonly FishSkin[];

export type FishSkinId = (typeof FISH_SKINS)[number]['id'];

export const FISH_SKIN_KEY = `${storageNamespace}:fish-skin`;
export const SKIN_UNLOCK_SEEN_KEY = `${storageNamespace}:fish-skin-unlock-seen`;
export const FISH_SKIN_CHANGE_EVENT = 'muyu:fish-skin-change';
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
