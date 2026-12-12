import type { FishSkin } from './types';

export const ROUND1_TREASURE_LEVELS = [2, 6, 12, 18, 25, 33, 40] as const;
export const ROUND2_TREASURE_LEVELS = [14, 27, 40] as const;

/**
 * 全部木鱼皮肤清单（新增 / 下架皮肤只需维护此文件）：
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
  {
    id: 'crystal',
    name: '琉璃水晶',
    tier: '典藏',
    desc: '晶莹剔透，空灵清澈',
    src: '/skins/fish-crystal.png?v=5',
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

  // 第 3 轮及以后（每轮随机关卡藏宝，各品级混排）
  {
    id: 'amber',
    name: '琥珀松烟',
    tier: '精工',
    desc: '金珀双鱼雕，松烟内蕴',
    src: '/skins/fish-amber.png?v=5',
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
    id: 'sakura-crystal',
    name: '落樱琉璃',
    tier: '至臻',
    desc: '粉晶飞樱，珠帘莲座',
    src: '/skins/fish-sakura-crystal.png?v=5',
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
  },
  {
    id: 'winter-plum',
    name: '踏雪寻梅',
    tier: '史诗',
    desc: '霜晶傲梅，朱金织座',
    src: '/skins/fish-winter-plum.png?v=5',
  },
  {
    id: 'autumn-maple',
    name: '霜叶流丹',
    tier: '传说',
    desc: '赤琉金枫，秋光流转',
    src: '/skins/fish-autumn-maple.png?v=5',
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
  },
  {
    id: 'ru-kiln',
    name: '汝窑天青',
    tier: '典藏',
    desc: '天青开片，金丝铁线',
    src: '/skins/fish-ru-kiln.png?v=5',
  },
  {
    id: 'famille-rose',
    name: '粉彩百花',
    tier: '史诗',
    desc: '粉彩桃蝶，金边锦座',
    src: '/skins/fish-famille-rose.png?v=5',
  },
  {
    id: 'white-tiger',
    name: '白虎霜刃',
    tier: '传说',
    desc: '月光霜石，铂银雷纹',
    src: '/skins/fish-white-tiger.png?v=5',
    scene: {
      backdrop: 'radial-gradient(ellipse 68% 54% at 50% 48%, rgba(164, 198, 236, 0.24) 0%, rgba(220, 234, 248, 0.11) 48%, transparent 74%)',
      accent: '#a4c6ec',
      accentSoft: '#dceaf8',
      effect: 'prism',
    },
  },
  {
    id: 'golden-sun',
    name: '大日金轮',
    tier: '至臻',
    desc: '黄晶日曜，金莲辉光',
    src: '/skins/fish-golden-sun.png?v=5',
    scene: {
      backdrop: 'radial-gradient(ellipse 68% 54% at 50% 48%, rgba(242, 184, 56, 0.26) 0%, rgba(254, 224, 132, 0.12) 48%, transparent 74%)',
      accent: '#f2b838',
      accentSoft: '#fee084',
      effect: 'sunburst',
    },
  },
  {
    id: 'peach-pearl',
    name: '沧海明珠',
    tier: '传说',
    desc: '粉金珠母，银浪珠穗',
    src: '/skins/fish-peach-pearl.png?v=5',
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
  },
  {
    id: 'morning-dew',
    name: '朝露青荷',
    tier: '传说',
    desc: '碧水琉璃，青荷银露',
    src: '/skins/fish-morning-dew.png?v=5',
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
  },
  {
    id: 'fairy-butterfly',
    name: '瑶池粉蝶',
    tier: '传说',
    desc: '彩蝶繁花，粉莲珠穗',
    src: '/skins/fish-fairy-butterfly.png?v=5',
    scene: {
      backdrop: 'radial-gradient(ellipse 68% 54% at 50% 48%, rgba(244, 176, 192, 0.24) 0%, rgba(248, 224, 186, 0.11) 48%, transparent 74%)',
      accent: '#f2acbe',
      accentSoft: '#fae2bc',
      effect: 'prism',
    },
  },
] as const satisfies readonly FishSkin[];

export type FishSkinId = (typeof FISH_SKINS)[number]['id'];
export const DEFAULT_FISH_SKIN: FishSkinId = 'classic';
