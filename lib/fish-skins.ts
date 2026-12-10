import { storageNamespace } from './brand';

export type FishSkinId = 'classic' | 'crystal' | 'jade' | 'obsidian' | 'gilded';

export interface FishSkin {
  id: FishSkinId;
  name: string;
  tier: string;
  desc: string;
  src: string;
}

export const FISH_SKIN_KEY = `${storageNamespace}:fish-skin`;
export const DEFAULT_FISH_SKIN: FishSkinId = 'classic';

export const FISH_SKINS: readonly FishSkin[] = [
  { id: 'classic', name: '原木经典', tier: '基础', desc: '天然檀木，古朴温润', src: '/wooden-fish.png' },
  { id: 'crystal', name: '琉璃水晶', tier: '典藏', desc: '晶莹剔透，空灵清澈', src: '/wooden-fish-crystal.png' },
  { id: 'jade', name: '翡翠白玉', tier: '史诗', desc: '羊脂玉质，温润生光', src: '/wooden-fish-jade.png' },
  { id: 'obsidian', name: '墨曜黑金', tier: '传说', desc: '玄石描金，沉稳庄严', src: '/wooden-fish-obsidian.png' },
  { id: 'gilded', name: '佛光鎏金', tier: '至臻', desc: '金身法器，光明圆满', src: '/wooden-fish-gilded.png' },
];

export function isFishSkin(value: unknown): value is FishSkinId {
  return typeof value === 'string' && FISH_SKINS.some((s) => s.id === value);
}

export function getFishSkin(id: FishSkinId): FishSkin {
  return FISH_SKINS.find((s) => s.id === id) ?? FISH_SKINS[0];
}

export function readFishSkin(): FishSkinId {
  if (typeof window === 'undefined') return DEFAULT_FISH_SKIN;
  try {
    const raw = window.localStorage.getItem(FISH_SKIN_KEY);
    return isFishSkin(raw) ? raw : DEFAULT_FISH_SKIN;
  } catch {
    return DEFAULT_FISH_SKIN;
  }
}

export function saveFishSkin(id: FishSkinId): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(FISH_SKIN_KEY, id);
    window.dispatchEvent(new Event('buddha:fish-skin-change'));
  } catch {
    /* 忽略配额 / 隐私模式错误 */
  }
}
