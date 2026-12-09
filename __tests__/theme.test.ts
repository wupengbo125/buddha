import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { storageNamespace } from '@/lib/brand';
import {
  DEFAULT_PALETTE,
  PALETTE_BG,
  PALETTE_KEY,
  PALETTES,
  THEME_KEY,
  applyPalette,
  applyTheme,
  isPalette,
  isTheme,
  readPalette,
  readTheme,
  resolveTheme,
  savePalette,
  saveTheme,
} from '@/lib/theme';

// node 环境没有 DOM / localStorage，用最小桩验证纯逻辑，不引 jsdom。
function fakeRoot() {
  const attrs = new Map<string, string>();
  return {
    setAttribute: (k: string, v: string) => void attrs.set(k, v),
    removeAttribute: (k: string) => void attrs.delete(k),
    getAttribute: (k: string) => attrs.get(k) ?? null,
    hasAttribute: (k: string) => attrs.has(k),
  };
}

function fakeMeta(media: string, initial: string) {
  const attrs = new Map<string, string>([['media', media], ['content', initial]]);
  return {
    getAttribute: (k: string) => attrs.get(k) ?? null,
    setAttribute: (k: string, v: string) => void attrs.set(k, v),
  };
}

function stubWindow(initial: Record<string, string> = {}, dark = false, throwOnGet = false) {
  const map = new Map(Object.entries(initial));
  vi.stubGlobal('window', {
    localStorage: {
      getItem: (k: string) => {
        if (throwOnGet) throw new Error('storage blocked');
        return map.get(k) ?? null;
      },
      setItem: (k: string, v: string) => void map.set(k, v),
    },
    matchMedia: (_q: string) => ({ matches: dark }),
  });
  return map;
}

let root: ReturnType<typeof fakeRoot>;
let metas: ReturnType<typeof fakeMeta>[];

beforeEach(() => {
  root = fakeRoot();
  metas = [
    fakeMeta('(prefers-color-scheme: light)', PALETTE_BG.gold.light),
    fakeMeta('(prefers-color-scheme: dark)', PALETTE_BG.gold.dark),
  ];
  stubWindow();
  vi.stubGlobal('document', {
    documentElement: root,
    querySelectorAll: () => metas,
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('主题 key / 取值校验', () => {
  it('THEME_KEY 与 PALETTE_KEY 由 storageNamespace 派生', () => {
    expect(THEME_KEY).toBe(`${storageNamespace}:theme`);
    expect(PALETTE_KEY).toBe(`${storageNamespace}:palette`);
    expect(THEME_KEY.startsWith(`${storageNamespace}:`)).toBe(true);
    expect(PALETTE_KEY.startsWith(`${storageNamespace}:`)).toBe(true);
  });

  it('isTheme 只认 system / light / dark', () => {
    expect(isTheme('system')).toBe(true);
    expect(isTheme('light')).toBe(true);
    expect(isTheme('dark')).toBe(true);
    expect(isTheme('neon')).toBe(false);
    expect(isTheme('DARK')).toBe(false);
    expect(isTheme('')).toBe(false);
    expect(isTheme(null)).toBe(false);
    expect(isTheme(1)).toBe(false);
    expect(isTheme(undefined)).toBe(false);
  });

  it('isPalette 认五套内置色系，默认佛金', () => {
    expect(DEFAULT_PALETTE).toBe('gold');
    expect(PALETTES.map((p) => p.id)).toEqual(['gold', 'jade', 'sandal', 'cinnabar', 'mist']);
    for (const p of ['gold', 'jade', 'sandal', 'cinnabar', 'mist']) {
      expect(isPalette(p)).toBe(true);
    }
    expect(isPalette('purple')).toBe(false);
    expect(isPalette('')).toBe(false);
    expect(isPalette(null)).toBe(false);
  });
});

describe('readTheme / saveTheme', () => {
  it('未设置默认 system', () => {
    expect(readTheme()).toBe('system');
  });

  it('读取三态合法值', () => {
    const key = `${storageNamespace}:theme`;
    stubWindow({ [key]: 'light' });
    expect(readTheme()).toBe('light');
    stubWindow({ [key]: 'dark' });
    expect(readTheme()).toBe('dark');
    stubWindow({ [key]: 'system' });
    expect(readTheme()).toBe('system');
  });

  it('非法值回退 system', () => {
    stubWindow({ [`${storageNamespace}:theme`]: 'neon' });
    expect(readTheme()).toBe('system');
  });

  it('localStorage 抛错仍回退 system', () => {
    stubWindow({}, false, true);
    expect(readTheme()).toBe('system');
  });

  it('saveTheme 写入派生 key，readTheme 读回（system/light/dark 三态）', () => {
    for (const t of ['system', 'light', 'dark'] as const) {
      const map = stubWindow();
      saveTheme(t);
      expect(map.get(`${storageNamespace}:theme`)).toBe(t);
      expect(readTheme()).toBe(t);
    }
  });
});

describe('readPalette / savePalette', () => {
  it('未设置默认 gold（佛金）', () => {
    expect(readPalette()).toBe('gold');
  });

  it('savePalette 写入并读回五套合法色系', () => {
    for (const p of ['gold', 'jade', 'sandal', 'cinnabar', 'mist'] as const) {
      const map = stubWindow();
      savePalette(p);
      expect(map.get(PALETTE_KEY)).toBe(p);
      expect(readPalette()).toBe(p);
    }
  });

  it('非法值或存储异常回退 gold', () => {
    stubWindow({ [PALETTE_KEY]: 'invalid' });
    expect(readPalette()).toBe('gold');
    stubWindow({}, false, true);
    expect(readPalette()).toBe('gold');
  });
});

describe('applyTheme · data-theme 设置与删除', () => {
  it('light / dark 设 data-theme，system 删除', () => {
    applyTheme('dark');
    expect(root.getAttribute('data-theme')).toBe('dark');
    applyTheme('light');
    expect(root.getAttribute('data-theme')).toBe('light');
    applyTheme('system');
    expect(root.hasAttribute('data-theme')).toBe(false);
    expect(root.getAttribute('data-theme')).toBeNull();
  });

  it('system 在已有显式值后也能删除，回到媒体查询接管', () => {
    applyTheme('dark');
    applyTheme('system');
    expect(root.hasAttribute('data-theme')).toBe(false);
  });
});

describe('applyPalette · data-palette 与 theme-color 同步', () => {
  it('非默认色系设置 data-palette，默认 gold 删除属性', () => {
    applyPalette('cinnabar');
    expect(root.getAttribute('data-palette')).toBe('cinnabar');
    applyPalette('gold');
    expect(root.hasAttribute('data-palette')).toBe(false);
  });

  it('切换色系与明暗模式时同步更新 meta[name="theme-color"]', () => {
    applyPalette('mist', 'dark');
    expect(metas.map((m) => m.getAttribute('content'))).toEqual([PALETTE_BG.mist.dark, PALETTE_BG.mist.dark]);

    applyTheme('system', 'mist');
    expect(metas.map((m) => m.getAttribute('content'))).toEqual([PALETTE_BG.mist.light, PALETTE_BG.mist.dark]);

    applyPalette('sandal', 'light');
    expect(metas.map((m) => m.getAttribute('content'))).toEqual([PALETTE_BG.sandal.light, PALETTE_BG.sandal.light]);
  });
});

describe('resolveTheme', () => {
  it('显式值原样返回，system 借助 matchMedia', () => {
    expect(resolveTheme('light')).toBe('light');
    expect(resolveTheme('dark')).toBe('dark');
    stubWindow({}, true);
    expect(resolveTheme('system')).toBe('dark');
    stubWindow({}, false);
    expect(resolveTheme('system')).toBe('light');
  });
});

describe('SSR 安全（无 window / document）', () => {
  it('读写与解析安全回退、不抛错', () => {
    vi.unstubAllGlobals();
    expect(readTheme()).toBe('system');
    expect(readPalette()).toBe('gold');
    expect(resolveTheme('system')).toBe('light');
    expect(() => saveTheme('dark')).not.toThrow();
    expect(() => savePalette('jade')).not.toThrow();
    expect(() => applyTheme('dark')).not.toThrow();
    expect(() => applyPalette('mist')).not.toThrow();
  });
});
