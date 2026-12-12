import { storageNamespace } from './brand';
import { readCache } from './cache';
import { JOURNEY_LEVEL_COUNT, journeyState } from './journey';
import type { JourneyStats } from './journey-stats';

export type FishSkinTier = '基础' | '精工' | '典藏' | '史诗' | '传说' | '至臻';
export type FishSkinTierKey = 'basic' | 'craft' | 'collector' | 'epic' | 'legendary' | 'mythic';
export type FishSkinEffect =
  | 'glow'
  | 'mandala'
  | 'incense'
  | 'dunhuang'
  | 'aurora'
  | 'astral'
  | 'sunburst'
  | 'lotus'
  | 'prism';

export interface FishSkinScene {
  /** 环绕木鱼的舞台光相特效类型 */
  effect: FishSkinEffect;
  /** 柔和径向氛围光晕（自然融进浅/深底色，不截断上下栏） */
  backdrop: string;
  /** 主光效色（呼吸光晕 / 敲击涟漪 / 法阵线稿 / 高阶卡片边框） */
  accent: string;
  /** 辅助光效色（双层光环 / 丝带 / 逸散微粒） */
  accentSoft: string;
}

export interface FishSkin {
  id: string;
  name: string;
  tier: FishSkinTier;
  desc: string;
  src: string;
  /** 史诗及以上附带周围光相特效；传说与至臻带动态法阵/丝带/微粒与双环敲击回响 */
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

export function hasSkinStageEffect(skin: FishSkin): boolean {
  return Boolean(skin.scene && skin.scene.effect !== 'glow');
}

/** 兼容旧引用：传说与至臻拥有专属环绕动态光相特效。 */
export function hasSkinSceneBackground(skin: FishSkin): boolean {
  return hasSkinStageEffect(skin);
}

/**
 * 20 款木鱼皮肤（品级混排，前期即可爆出传说与至臻）：
 * - 基础 / 精工 / 典藏：仅更换木鱼本体
 * - 史诗：木鱼本体 + 周围柔和氛围光晕与定制涟漪
 * - 传说 / 至臻：木鱼本体 + 环绕动态法阵/飘带/檀烟/光束/微粒 + 双环敲击回响
 */
export const FISH_SKINS = [
  // 初始自带
  {
    id: 'classic',
    name: '原木经典',
    tier: '基础',
    desc: '天然檀木，古朴温润',
    src: '/wooden-fish.png',
  },

  // 第 1 轮（7 关：第 2/6/12/18/25/33/40 关，各品级穿插）
  {
    id: 'sandalwood',
    name: '紫檀素心',
    tier: '精工',
    desc: '小叶紫檀整雕，素麻禅垫',
    src: '/wooden-fish-sandalwood.png',
  },
  {
    id: 'dunhuang',
    name: '敦煌飞天',
    tier: '传说',
    desc: '青金飞天画，藻井飘带环绕',
    src: '/skins/fish-dunhuang.png?v=5',
    scene: {
      effect: 'dunhuang',
      backdrop: 'radial-gradient(circle at 50% 50%, rgba(240, 192, 90, 0.24) 0%, rgba(45, 132, 158, 0.14) 44%, transparent 72%)',
      accent: '#e5a93c',
      accentSoft: '#3caea3',
    },
  },
  {
    id: 'crystal',
    name: '琉璃水晶',
    tier: '典藏',
    desc: '晶莹剔透，空灵清澈',
    src: '/skins/fish-crystal.png?v=5',
  },
  {
    id: 'cloisonne',
    name: '景泰掐丝',
    tier: '史诗',
    desc: '孔雀蓝珐琅，金丝莲纹',
    src: '/skins/fish-cloisonne.png?v=5',
    scene: {
      effect: 'glow',
      backdrop: 'radial-gradient(circle at 50% 50%, rgba(46, 168, 196, 0.22), transparent 68%)',
      accent: '#2ea8c4',
      accentSoft: '#e5b96b',
    },
  },
  {
    id: 'lotus',
    name: '莲华仙境',
    tier: '至臻',
    desc: '羊脂金莲台，光莲灵萤环绕',
    src: '/skins/fish-lotus.png?v=5',
    scene: {
      effect: 'lotus',
      backdrop: 'radial-gradient(circle at 50% 50%, rgba(242, 206, 126, 0.26) 0%, rgba(92, 184, 162, 0.14) 46%, transparent 72%)',
      accent: '#e6b85c',
      accentSoft: '#6bc4ae',
    },
  },
  {
    id: 'celadon',
    name: '青瓷冰裂',
    tier: '精工',
    desc: '宋官窑天青釉，金丝开片',
    src: '/wooden-fish-celadon.png',
  },
  {
    id: 'aurora',
    name: '极光幻璃',
    tier: '传说',
    desc: '极夜琉璃光，极光丝带流转',
    src: '/skins/fish-aurora.png?v=5',
    scene: {
      effect: 'aurora',
      backdrop: 'radial-gradient(circle at 50% 50%, rgba(74, 212, 178, 0.24) 0%, rgba(138, 112, 232, 0.16) 46%, transparent 72%)',
      accent: '#42cfa8',
      accentSoft: '#9b7ef5',
    },
  },

  // 第 2 轮（3 关：第 14/27/40 关）
  {
    id: 'jade',
    name: '翡翠白玉',
    tier: '典藏',
    desc: '羊脂玉质，温润生光',
    src: '/skins/fish-jade.png?v=5',
  },
  {
    id: 'gilded',
    name: '佛光鎏金',
    tier: '至臻',
    desc: '金身法器，佛光圣轮普照',
    src: '/skins/fish-gilded.png?v=5',
    scene: {
      effect: 'sunburst',
      backdrop: 'radial-gradient(circle at 50% 50%, rgba(245, 194, 78, 0.3) 0%, rgba(235, 148, 44, 0.12) 48%, transparent 74%)',
      accent: '#eab338',
      accentSoft: '#ffe28a',
    },
  },
  {
    id: 'bronze',
    name: '青铜古刹',
    tier: '史诗',
    desc: '古铜鎏金莲，岁痕包浆',
    src: '/skins/fish-bronze.png?v=5',
    scene: {
      effect: 'glow',
      backdrop: 'radial-gradient(circle at 50% 50%, rgba(196, 152, 82, 0.22), transparent 68%)',
      accent: '#c89b54',
      accentSoft: '#6a9b88',
    },
  },

  // 第 3 轮及以后（每轮随机关卡藏宝，各品级混排）
  {
    id: 'amber',
    name: '琥珀松烟',
    tier: '精工',
    desc: '金珀双鱼雕，松烟内蕴',
    src: '/skins/fish-amber.png?v=5',
  },
  {
    id: 'coral-jade',
    name: '红珊翠玉',
    tier: '史诗',
    desc: '翠玉嵌红珊，金丝缀珠',
    src: '/skins/fish-coral-jade.png?v=5',
    scene: {
      effect: 'glow',
      backdrop: 'radial-gradient(circle at 50% 50%, rgba(62, 166, 122, 0.22), transparent 68%)',
      accent: '#e0644a',
      accentSoft: '#43a87e',
    },
  },
  {
    id: 'astral-wheel',
    name: '星穹法轮',
    tier: '传说',
    desc: '星轨金轮转，星尘绕行',
    src: '/skins/fish-astral-wheel.png?v=5',
    scene: {
      effect: 'astral',
      backdrop: 'radial-gradient(circle at 50% 50%, rgba(108, 144, 240, 0.24) 0%, rgba(236, 190, 96, 0.12) 48%, transparent 72%)',
      accent: '#e6b85c',
      accentSoft: '#7ea2ff',
    },
  },
  {
    id: 'mother-of-pearl',
    name: '螺钿夜月',
    tier: '典藏',
    desc: '大漆嵌贝，虹彩流光',
    src: '/skins/fish-mother-of-pearl.png?v=6',
  },
  {
    id: 'radiance',
    name: '霓裳梵光',
    tier: '至臻',
    desc: '七彩珠光环，棱镜星辉流转',
    src: '/skins/fish-radiance.png?v=5',
    scene: {
      effect: 'prism',
      backdrop: 'radial-gradient(circle at 50% 50%, rgba(232, 162, 245, 0.24) 0%, rgba(126, 206, 248, 0.16) 46%, transparent 72%)',
      accent: '#d88ef0',
      accentSoft: '#7bd8f8',
    },
  },
  {
    id: 'snow-jade',
    name: '寒山雪玉',
    tier: '史诗',
    desc: '冰种羊脂玉，淡墨山岚',
    src: '/wooden-fish-snow-jade.png',
    scene: {
      effect: 'glow',
      backdrop: 'radial-gradient(circle at 50% 50%, rgba(156, 197, 212, 0.24), transparent 68%)',
      accent: '#86b8ca',
      accentSoft: '#d2e8f0',
    },
  },
  {
    id: 'agarwood',
    name: '沉香盘龙',
    tier: '传说',
    desc: '古刹沉香烟，袅袅绕盘龙',
    src: '/skins/fish-agarwood.png?v=5',
    scene: {
      effect: 'incense',
      backdrop: 'radial-gradient(circle at 50% 50%, rgba(214, 154, 72, 0.24) 0%, rgba(146, 94, 42, 0.1) 46%, transparent 72%)',
      accent: '#d89b48',
      accentSoft: '#f2ca82',
    },
  },
  {
    id: 'moonstone',
    name: '月魄青岚',
    tier: '典藏',
    desc: '月白釉色，青岚云气',
    src: '/skins/fish-moonstone.png?v=5',
  },
  {
    id: 'sakura-crystal',
    name: '落樱琉璃',
    tier: '至臻',
    desc: '粉晶飞樱，珠帘莲座',
    src: '/skins/fish-sakura-crystal.png?v=5',
    unlockRound: 0,
    unlockLevel: 0,
    scene: {
      backdrop: 'radial-gradient(ellipse 68% 54% at 50% 48%, rgba(244, 158, 186, 0.24) 0%, rgba(252, 206, 224, 0.10) 48%, transparent 74%)',
      accent: '#f49eba',
      accentSoft: '#fce0ea',
      effect: 'lotus',
    },
  },
  {
    id: 'bamboo-mist',
    name: '翠竹烟雨',
    tier: '典藏',
    desc: '青玉竹影，烟岚叠嶂',
    src: '/skins/fish-bamboo-mist.png?v=5',
    unlockRound: 0,
    unlockLevel: 0,
  },
  {
    id: 'winter-plum',
    name: '踏雪寻梅',
    tier: '史诗',
    desc: '霜晶傲梅，朱金织座',
    src: '/skins/fish-winter-plum.png?v=5',
    unlockRound: 0,
    unlockLevel: 0,
  },
  {
    id: 'autumn-maple',
    name: '霜叶流丹',
    tier: '传说',
    desc: '赤琉金枫，秋光流转',
    src: '/skins/fish-autumn-maple.png?v=5',
    unlockRound: 0,
    unlockLevel: 0,
    scene: {
      backdrop: 'radial-gradient(ellipse 68% 54% at 50% 48%, rgba(226, 108, 42, 0.24) 0%, rgba(244, 178, 72, 0.10) 48%, transparent 74%)',
      accent: '#e26c2a',
      accentSoft: '#f6b852',
      effect: 'sunburst',
    },
  },
  {
    id: 'orchid-jade',
    name: '空谷幽兰',
    tier: '典藏',
    desc: '紫罗兰玉，银枝幽兰',
    src: '/skins/fish-orchid-jade.png?v=5',
    unlockRound: 0,
    unlockLevel: 0,
  },
  {
    id: 'blue-white',
    name: '青花缠枝',
    tier: '典藏',
    desc: '明窑青花，描金缠枝',
    src: '/skins/fish-blue-white.png?v=5',
    unlockRound: 0,
    unlockLevel: 0,
  },
  {
    id: 'ru-kiln',
    name: '汝窑天青',
    tier: '典藏',
    desc: '天青开片，金丝铁线',
    src: '/skins/fish-ru-kiln.png?v=5',
    unlockRound: 0,
    unlockLevel: 0,
  },
  {
    id: 'cinnabar-lacquer',
    name: '剔红雕漆',
    tier: '史诗',
    desc: '朱漆牡丹，宫廷剔红',
    src: '/skins/fish-cinnabar-lacquer.png?v=5',
    unlockRound: 0,
    unlockLevel: 0,
  },
  {
    id: 'famille-rose',
    name: '粉彩百花',
    tier: '史诗',
    desc: '粉彩桃蝶，金边锦座',
    src: '/skins/fish-famille-rose.png?v=5',
    unlockRound: 0,
    unlockLevel: 0,
  },
  {
    id: 'azure-dragon',
    name: '青龙沧溟',
    tier: '传说',
    desc: '沧海碧琉，银浪龙纹',
    src: '/skins/fish-azure-dragon.png?v=5',
    unlockRound: 0,
    unlockLevel: 0,
    scene: {
      backdrop: 'radial-gradient(ellipse 68% 54% at 50% 48%, rgba(42, 168, 214, 0.25) 0%, rgba(112, 220, 232, 0.11) 48%, transparent 74%)',
      accent: '#2aa8d6',
      accentSoft: '#78e0ec',
      effect: 'aurora',
    },
  },
  {
    id: 'vermilion-phoenix',
    name: '朱雀浴火',
    tier: '至臻',
    desc: '赤晶凤羽，熔金火莲',
    src: '/skins/fish-vermilion-phoenix.png?v=5',
    unlockRound: 0,
    unlockLevel: 0,
    scene: {
      backdrop: 'radial-gradient(ellipse 68% 54% at 50% 48%, rgba(232, 74, 48, 0.25) 0%, rgba(246, 178, 76, 0.12) 48%, transparent 74%)',
      accent: '#e84a30',
      accentSoft: '#f6b24c',
      effect: 'sunburst',
    },
  },
  {
    id: 'white-tiger',
    name: '白虎霜刃',
    tier: '传说',
    desc: '月光霜石，铂银雷纹',
    src: '/skins/fish-white-tiger.png?v=5',
    unlockRound: 0,
    unlockLevel: 0,
    scene: {
      backdrop: 'radial-gradient(ellipse 68% 54% at 50% 48%, rgba(164, 198, 236, 0.24) 0%, rgba(220, 234, 248, 0.11) 48%, transparent 74%)',
      accent: '#a4c6ec',
      accentSoft: '#dceaf8',
      effect: 'prism',
    },
  },
  {
    id: 'nebula-violet',
    name: '紫微星河',
    tier: '至臻',
    desc: '紫晶星云，新月金纹',
    src: '/skins/fish-nebula-violet.png?v=5',
    unlockRound: 0,
    unlockLevel: 0,
    scene: {
      backdrop: 'radial-gradient(ellipse 68% 54% at 50% 48%, rgba(164, 92, 236, 0.25) 0%, rgba(232, 186, 98, 0.11) 48%, transparent 74%)',
      accent: '#a45cec',
      accentSoft: '#e8ba62',
      effect: 'astral',
    },
  },
  {
    id: 'golden-sun',
    name: '大日金轮',
    tier: '至臻',
    desc: '黄晶日曜，金莲辉光',
    src: '/skins/fish-golden-sun.png?v=5',
    unlockRound: 0,
    unlockLevel: 0,
    scene: {
      backdrop: 'radial-gradient(ellipse 68% 54% at 50% 48%, rgba(242, 184, 56, 0.26) 0%, rgba(254, 224, 132, 0.12) 48%, transparent 74%)',
      accent: '#f2b838',
      accentSoft: '#fee084',
      effect: 'sunburst',
    },
  },
  {
    id: 'turquoise-gold',
    name: '松石藏韵',
    tier: '史诗',
    desc: '铁线松石，藏金红珠',
    src: '/skins/fish-turquoise-gold.png?v=5',
    unlockRound: 0,
    unlockLevel: 0,
  },
  {
    id: 'peach-pearl',
    name: '沧海明珠',
    tier: '传说',
    desc: '粉金珠母，银浪珠穗',
    src: '/skins/fish-peach-pearl.png?v=5',
    unlockRound: 0,
    unlockLevel: 0,
    scene: {
      backdrop: 'radial-gradient(ellipse 68% 54% at 50% 48%, rgba(242, 192, 198, 0.24) 0%, rgba(252, 232, 220, 0.11) 48%, transparent 74%)',
      accent: '#f2c0c6',
      accentSoft: '#fce8dc',
      effect: 'prism',
    },
  },
  {
    id: 'ink-shanshui',
    name: '水墨丹青',
    tier: '传说',
    desc: '烟晶松峦，宋画意境',
    src: '/skins/fish-ink-shanshui.png?v=5',
    unlockRound: 0,
    unlockLevel: 0,
    scene: {
      backdrop: 'radial-gradient(ellipse 68% 54% at 50% 48%, rgba(166, 168, 174, 0.22) 0%, rgba(212, 214, 218, 0.10) 48%, transparent 74%)',
      accent: '#a6a8ae',
      accentSoft: '#d8dade',
      effect: 'incense',
    },
  },
  {
    id: 'prism-butterfly',
    name: '幻彩蝶梦',
    tier: '至臻',
    desc: '虹光蝶影，紫晶流苏',
    src: '/skins/fish-prism-butterfly.png?v=5',
    unlockRound: 0,
    unlockLevel: 0,
    scene: {
      backdrop: 'radial-gradient(ellipse 68% 54% at 50% 48%, rgba(142, 186, 250, 0.24) 0%, rgba(206, 168, 250, 0.12) 48%, transparent 74%)',
      accent: '#8ebafa',
      accentSoft: '#cea8fa',
      effect: 'prism',
    },
  },
  {
    id: 'cloud-peony',
    name: '云裳牡丹',
    tier: '至臻',
    desc: '粉霞白玉，牡丹丝带',
    src: '/skins/fish-cloud-peony.png?v=5',
    unlockRound: 0,
    unlockLevel: 0,
    scene: {
      backdrop: 'radial-gradient(ellipse 68% 54% at 50% 48%, rgba(246, 178, 192, 0.25) 0%, rgba(254, 224, 230, 0.11) 48%, transparent 74%)',
      accent: '#f4a2b4',
      accentSoft: '#fde2e8',
      effect: 'lotus',
    },
  },
  {
    id: 'moon-osmanthus',
    name: '月桂清露',
    tier: '传说',
    desc: '月白珠光，金桂流苏',
    src: '/skins/fish-moon-osmanthus.png?v=6',
    unlockRound: 0,
    unlockLevel: 0,
    scene: {
      backdrop: 'radial-gradient(ellipse 68% 54% at 50% 48%, rgba(238, 202, 126, 0.24) 0%, rgba(252, 238, 196, 0.11) 48%, transparent 74%)',
      accent: '#e6be6a',
      accentSoft: '#faf0cc',
      effect: 'sunburst',
    },
  },
  {
    id: 'celestial-wisteria',
    name: '紫藤仙露',
    tier: '至臻',
    desc: '淡紫晶莹，紫藤珠帘',
    src: '/skins/fish-celestial-wisteria.png?v=5',
    unlockRound: 0,
    unlockLevel: 0,
    scene: {
      backdrop: 'radial-gradient(ellipse 68% 54% at 50% 48%, rgba(192, 152, 236, 0.25) 0%, rgba(228, 206, 250, 0.12) 48%, transparent 74%)',
      accent: '#be92ec',
      accentSoft: '#e6d2fa',
      effect: 'prism',
    },
  },
  {
    id: 'jade-magnolia',
    name: '玉兰凝香',
    tier: '典藏',
    desc: '冰青白玉，玉兰素穗',
    src: '/skins/fish-jade-magnolia.png?v=5',
    unlockRound: 0,
    unlockLevel: 0,
  },
  {
    id: 'morning-dew',
    name: '朝露青荷',
    tier: '传说',
    desc: '碧水琉璃，青荷银露',
    src: '/skins/fish-morning-dew.png?v=5',
    unlockRound: 0,
    unlockLevel: 0,
    scene: {
      backdrop: 'radial-gradient(ellipse 68% 54% at 50% 48%, rgba(102, 204, 212, 0.24) 0%, rgba(182, 236, 238, 0.11) 48%, transparent 74%)',
      accent: '#62cad4',
      accentSoft: '#bef0f2',
      effect: 'aurora',
    },
  },
  {
    id: 'peach-blossom',
    name: '十里桃花',
    tier: '至臻',
    desc: '桃晶飞瓣，粉莲飘带',
    src: '/skins/fish-peach-blossom.png?v=5',
    unlockRound: 0,
    unlockLevel: 0,
    scene: {
      backdrop: 'radial-gradient(ellipse 68% 54% at 50% 48%, rgba(248, 168, 178, 0.25) 0%, rgba(254, 218, 220, 0.12) 48%, transparent 74%)',
      accent: '#f6a4b0',
      accentSoft: '#fee0e4',
      effect: 'lotus',
    },
  },
  {
    id: 'crane-cloud',
    name: '仙鹤祥云',
    tier: '传说',
    desc: '玉瓷祥云，白鹤青莲',
    src: '/skins/fish-crane-cloud.png?v=5',
    unlockRound: 0,
    unlockLevel: 0,
    scene: {
      backdrop: 'radial-gradient(ellipse 68% 54% at 50% 48%, rgba(142, 198, 224, 0.24) 0%, rgba(236, 226, 194, 0.11) 48%, transparent 74%)',
      accent: '#86c2de',
      accentSoft: '#efe6c6',
      effect: 'aurora',
    },
  },
  {
    id: 'rainbow-chiffon',
    name: '霓裳羽衣',
    tier: '至臻',
    desc: '七彩珠光，霓裳仙带',
    src: '/skins/fish-rainbow-chiffon.png?v=6',
    unlockRound: 0,
    unlockLevel: 0,
    scene: {
      backdrop: 'radial-gradient(ellipse 68% 54% at 50% 48%, rgba(220, 174, 246, 0.25) 0%, rgba(154, 222, 246, 0.13) 48%, transparent 74%)',
      accent: '#d8a6f6',
      accentSoft: '#9adcf6',
      effect: 'prism',
    },
  },
  {
    id: 'white-camellia',
    name: '素雪山茶',
    tier: '典藏',
    desc: '凝脂白玉，素雪茶花',
    src: '/skins/fish-white-camellia.png?v=5',
    unlockRound: 0,
    unlockLevel: 0,
  },
  {
    id: 'fairy-butterfly',
    name: '瑶池粉蝶',
    tier: '传说',
    desc: '彩蝶繁花，粉莲珠穗',
    src: '/skins/fish-fairy-butterfly.png?v=5',
    unlockRound: 0,
    unlockLevel: 0,
    scene: {
      backdrop: 'radial-gradient(ellipse 68% 54% at 50% 48%, rgba(244, 176, 192, 0.24) 0%, rgba(248, 224, 186, 0.11) 48%, transparent 74%)',
      accent: '#f2acbe',
      accentSoft: '#fae2bc',
      effect: 'prism',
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
