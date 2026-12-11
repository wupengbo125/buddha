// 真实木鱼音色目录：全部源自真实木鱼采样，仅区分木材与尺寸共鸣，不含合成/钢琴音色。

export interface FishSound {
  readonly id: FishSoundId;
  readonly name: string;
  readonly size: string;
  readonly desc: string;
  readonly src: string;
}

export const FISH_SOUNDS = [
  {
    id: 'camphor-warm',
    name: '温润香樟',
    size: '中大号',
    desc: '布包槌轻敲，柔和圆润',
    src: '/sounds/muyu-camphor-warm.wav',
  },
  {
    id: 'cypress-mellow',
    name: '老柏柔木',
    size: '大号',
    desc: '温厚绵长，久听不噪',
    src: '/sounds/muyu-cypress-mellow.wav',
  },
  {
    id: 'sandalwood-deep',
    name: '古刹大檀',
    size: '特大号',
    desc: '紫檀厚重，低沉浑厚',
    src: '/sounds/muyu-sandalwood-deep.wav',
  },
  {
    id: 'hall-big',
    name: '法堂巨木',
    size: '殿堂级',
    desc: '深沉空灵，堂音微润',
    src: '/sounds/muyu-hall-big.wav',
  },
  {
    id: 'nanmu-crisp',
    name: '小巧楠木',
    size: '中小号',
    desc: '轻灵清越，明快利落',
    src: '/sounds/muyu-nanmu-crisp.wav',
  },
  {
    id: 'classic-air',
    name: '原声微润',
    size: '标准号',
    desc: '经典原声，轻度去干',
    src: '/sounds/muyu-classic-air.wav',
  },
] as const;

export type FishSoundId = (typeof FISH_SOUNDS)[number]['id'];

export const DEFAULT_FISH_SOUND: FishSoundId = 'camphor-warm';

export function resolveFishSound(value: unknown): FishSoundId {
  if (typeof value === 'string') {
    const hit = FISH_SOUNDS.find((s) => s.id === value);
    if (hit) return hit.id;
  }
  return DEFAULT_FISH_SOUND;
}

export function getFishSound(id: unknown): FishSound {
  const resolved = resolveFishSound(id);
  return FISH_SOUNDS.find((s) => s.id === resolved) ?? FISH_SOUNDS[0];
}
