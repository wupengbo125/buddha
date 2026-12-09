// 外观主题（跟随系统 / 浅 / 深）与色系主题（佛金 / 静玉 / 沉香 / 朱砂 / 雾岚）的纯逻辑：
// localStorage 读写 + <html data-theme / data-palette> 与 meta[name="theme-color"] 同步。
// 与 settings/storage 一致，key 由 lib/brand.ts 的 storageNamespace 派生，禁止在别处硬编码前缀。
// 无顶层浏览器访问，可同时被服务端组件（layout 内联脚本取 key）与客户端组件引用。

import { storageNamespace } from './brand';

export type Theme = 'system' | 'light' | 'dark';
export type Palette = 'gold' | 'jade' | 'sandal' | 'cinnabar' | 'mist';

export const THEME_KEY = `${storageNamespace}:theme`;
export const PALETTE_KEY = `${storageNamespace}:palette`;
export const DEFAULT_PALETTE: Palette = 'gold';

export const PALETTES = [
  { id: 'gold', label: '佛金', light: '#9e742a', dark: '#d6ae60', bgLight: '#faf7f0', bgDark: '#141210' },
  { id: 'jade', label: '静玉', light: '#2d6251', dark: '#7eae96', bgLight: '#f8f7f4', bgDark: '#121211' },
  { id: 'sandal', label: '沉香', light: '#84573b', dark: '#c49a78', bgLight: '#f9f6f1', bgDark: '#151210' },
  { id: 'cinnabar', label: '朱砂', light: '#9f4a3f', dark: '#d48276', bgLight: '#f9f6f4', bgDark: '#151212' },
  { id: 'mist', label: '雾岚', light: '#4a657a', dark: '#8ba7bc', bgLight: '#f6f7f8', bgDark: '#111315' },
] as const satisfies readonly {
  id: Palette;
  label: string;
  light: string;
  dark: string;
  bgLight: string;
  bgDark: string;
}[];

export const PALETTE_BG: Record<Palette, { light: string; dark: string }> = {
  gold: { light: PALETTES[0].bgLight, dark: PALETTES[0].bgDark },
  jade: { light: PALETTES[1].bgLight, dark: PALETTES[1].bgDark },
  sandal: { light: PALETTES[2].bgLight, dark: PALETTES[2].bgDark },
  cinnabar: { light: PALETTES[3].bgLight, dark: PALETTES[3].bgDark },
  mist: { light: PALETTES[4].bgLight, dark: PALETTES[4].bgDark },
};

/** 浏览器默认状态栏颜色，与默认色系（佛金）的 --c-bg 对应。 */
export const THEME_COLORS = PALETTE_BG[DEFAULT_PALETTE];

const VALID: readonly string[] = ['system', 'light', 'dark'];
const VALID_PALETTES: readonly string[] = PALETTES.map((p) => p.id);

export function isTheme(value: unknown): value is Theme {
  return typeof value === 'string' && VALID.includes(value);
}

export function isPalette(value: unknown): value is Palette {
  return typeof value === 'string' && VALID_PALETTES.includes(value);
}

/** 读取持久化明暗主题；未设置 / 非法值 / 存储异常时回退到 'system'。SSR 安全。 */
export function readTheme(): Theme {
  if (typeof window === 'undefined') return 'system';
  try {
    const raw = window.localStorage.getItem(THEME_KEY);
    return isTheme(raw) ? raw : 'system';
  } catch {
    return 'system';
  }
}

/** 持久化明暗主题。SSR 安全，忽略隐私模式 / 配额错误。 */
export function saveTheme(theme: Theme): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(THEME_KEY, theme);
  } catch {
    /* 忽略配额 / 隐私模式错误 */
  }
}

/** 读取持久化色系主题；未设置 / 非法值 / 存储异常时回退到 DEFAULT_PALETTE（佛金）。SSR 安全。 */
export function readPalette(): Palette {
  if (typeof window === 'undefined') return DEFAULT_PALETTE;
  try {
    const raw = window.localStorage.getItem(PALETTE_KEY);
    return isPalette(raw) ? raw : DEFAULT_PALETTE;
  } catch {
    return DEFAULT_PALETTE;
  }
}

/** 持久化色系主题。SSR 安全，忽略隐私模式 / 配额错误。 */
export function savePalette(palette: Palette): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PALETTE_KEY, palette);
  } catch {
    /* 忽略配额 / 隐私模式错误 */
  }
}

function syncThemeColorMeta(theme: Theme, palette: Palette): void {
  if (typeof document === 'undefined' || typeof document.querySelectorAll !== 'function') return;
  const colors = PALETTE_BG[palette];
  document.querySelectorAll('meta[name="theme-color"]').forEach((meta) => {
    const own = (meta.getAttribute('media') ?? '').includes('dark') ? colors.dark : colors.light;
    meta.setAttribute('content', theme === 'system' ? own : colors[theme]);
  });
}

/**
 * 应用明暗主题到 <html data-theme>：
 * - 'system' 删除属性，交给 CSS 的 prefers-color-scheme 媒体查询；
 * - 'light' / 'dark' 显式设置，优先级高于媒体查询（iOS PWA standalone 手动切换靠它生效）。
 */
export function applyTheme(theme: Theme, palette?: Palette): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  if (theme === 'system') root.removeAttribute('data-theme');
  else root.setAttribute('data-theme', theme);
  syncThemeColorMeta(theme, palette ?? readPalette());
}

/**
 * 应用色系主题到 <html data-palette>：
 * - DEFAULT_PALETTE（佛金）删除属性，由 :root 默认样式承载；
 * - 其余色系显式设置属性并同步更新状态栏 theme-color。
 */
export function applyPalette(palette: Palette, theme?: Theme): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  if (palette === DEFAULT_PALETTE) root.removeAttribute('data-palette');
  else root.setAttribute('data-palette', palette);
  syncThemeColorMeta(theme ?? readTheme(), palette);
}

/** 解析最终生效的明暗：'system' 借助 matchMedia，其余原样返回。供系统主题切换补正使用。 */
export function resolveTheme(theme: Theme): 'light' | 'dark' {
  if (theme !== 'system') return theme;
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return 'light';
  try {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}
