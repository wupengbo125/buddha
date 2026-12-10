import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  DEFAULT_FISH_SKIN,
  FISH_SKIN_CHANGE_EVENT,
  FISH_SKIN_KEY,
  FISH_SKINS,
  SKIN_UNLOCK_SEEN_KEY,
  checkNewSkinUnlock,
  getNewlyUnlockedFishSkins,
  getNextLockedFishSkin,
  getUnlockedFishSkins,
  isSkinUnlocked,
  readFishSkin,
  resolveFishSkin,
  saveFishSkin,
  skinRequiredCleared,
  skinUnlockLevel,
  type FishSkin,
} from '@/lib/fish-skins';

function stubWindow(initial: Record<string, string> = {}) {
  const map = new Map(Object.entries(initial));
  const dispatched: string[] = [];
  vi.stubGlobal('window', {
    localStorage: {
      getItem: (k: string) => map.get(k) ?? null,
      setItem: (k: string, v: string) => void map.set(k, v),
    },
    dispatchEvent: (e: Event) => {
      dispatched.push(e.type);
      return true;
    },
  });
  return { map, dispatched };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('fish skin unlock progression', () => {
  it('shows 1 skin in level 1-2, unlocks 2nd at level 3 (cleared=2), 3rd at level 5 (cleared=4)', () => {
    expect(getUnlockedFishSkins(0).map((s) => s.id)).toEqual(['classic']);
    expect(getUnlockedFishSkins(1).map((s) => s.id)).toEqual(['classic']);
    expect(getUnlockedFishSkins(2).map((s) => s.id)).toEqual(['classic', 'crystal']);
    expect(getUnlockedFishSkins(3).map((s) => s.id)).toEqual(['classic', 'crystal']);
    expect(getUnlockedFishSkins(4).map((s) => s.id)).toEqual(['classic', 'crystal', 'jade']);
    expect(getUnlockedFishSkins(6).map((s) => s.id)).toEqual(['classic', 'crystal', 'jade', 'obsidian']);
    expect(getUnlockedFishSkins(8).map((s) => s.id)).toEqual(['classic', 'crystal', 'jade', 'obsidian', 'gilded']);
    expect(getUnlockedFishSkins(10).map((s) => s.id)).toEqual(['classic', 'crystal', 'jade', 'obsidian', 'gilded', 'sandalwood']);
    expect(getUnlockedFishSkins(20).map((s) => s.id)).toEqual(FISH_SKINS.map((s) => s.id));

    expect(getNextLockedFishSkin(0)).toMatchObject({ unlockLevel: 3, requiredCleared: 2 });
    expect(getNextLockedFishSkin(1)).toMatchObject({ unlockLevel: 3, requiredCleared: 2 });
    expect(getNextLockedFishSkin(2)).toMatchObject({ unlockLevel: 5, requiredCleared: 4 });
    expect(getNextLockedFishSkin(8)).toMatchObject({ unlockLevel: 11, requiredCleared: 10 });
    expect(getNextLockedFishSkin(20)).toBeNull();
  });

  it('scales cleanly to 20 skins across 40 journey levels and respects custom unlockLevel', () => {
    const twenty: FishSkin[] = Array.from({ length: 20 }, (_, i) => ({
      id: `skin-${i + 1}`,
      name: `木鱼 ${i + 1}`,
      tier: '典藏',
      desc: '测试',
      src: `/skin-${i + 1}.png`,
    }));

    expect(skinUnlockLevel(twenty[0], twenty)).toBe(1);
    expect(skinUnlockLevel(twenty[1], twenty)).toBe(3);
    expect(skinUnlockLevel(twenty[19], twenty)).toBe(39);
    expect(skinRequiredCleared(twenty[19], twenty)).toBe(38);
    expect(getUnlockedFishSkins(0, twenty)).toHaveLength(1);
    expect(getUnlockedFishSkins(1, twenty)).toHaveLength(1);
    expect(getUnlockedFishSkins(2, twenty)).toHaveLength(2);
    expect(getUnlockedFishSkins(37, twenty)).toHaveLength(19);
    expect(getUnlockedFishSkins(38, twenty)).toHaveLength(20);

    const custom: FishSkin[] = [
      { id: 'a', name: 'A', tier: '基础', desc: '', src: '/a.png', unlockLevel: 1 },
      { id: 'b', name: 'B', tier: '传说', desc: '', src: '/b.png', unlockLevel: 10 },
    ];
    expect(isSkinUnlocked('b', 8, custom)).toBe(false);
    expect(isSkinUnlocked('b', 9, custom)).toBe(true);
  });

  it('prevents selecting or applying locked skins before reaching required level', () => {
    expect(resolveFishSkin('crystal', 0)).toBe(DEFAULT_FISH_SKIN);
    expect(resolveFishSkin('crystal', 1)).toBe(DEFAULT_FISH_SKIN);
    expect(resolveFishSkin('crystal', 2)).toBe('crystal');

    const { map, dispatched } = stubWindow({ [FISH_SKIN_KEY]: 'gilded' });
    expect(readFishSkin(0)).toBe('classic');
    expect(saveFishSkin('crystal', 1)).toBe(false);
    expect(map.get(FISH_SKIN_KEY)).toBe('gilded');
    expect(dispatched).toEqual([]);

    expect(saveFishSkin('crystal', 2)).toBe(true);
    expect(map.get(FISH_SKIN_KEY)).toBe('crystal');
    expect(dispatched).toEqual([FISH_SKIN_CHANGE_EVENT]);
  });

  it('tracks skin unlock prompts once per threshold and initializes baseline without spurious modal', () => {
    expect(getNewlyUnlockedFishSkins(0, 1)).toEqual([]);
    expect(getNewlyUnlockedFishSkins(1, 2).map((s) => s.id)).toEqual(['crystal']);
    expect(getNewlyUnlockedFishSkins(1, 4).map((s) => s.id)).toEqual(['crystal', 'jade']);

    const { map } = stubWindow();
    // 首次无基准：仅写入水位，不误弹窗
    expect(checkNewSkinUnlock(2)).toBeNull();
    expect(map.get(SKIN_UNLOCK_SEEN_KEY)).toBe('2');

    // 第 3 关通关（进入第 4 关 cleared=3）不解锁新款
    expect(checkNewSkinUnlock(3)).toBeNull();
    expect(map.get(SKIN_UNLOCK_SEEN_KEY)).toBe('3');

    // 第 4 关通关（进入第 5 关 cleared=4）解锁 jade，且不重复弹窗
    expect(checkNewSkinUnlock(4)?.id).toBe('jade');
    expect(map.get(SKIN_UNLOCK_SEEN_KEY)).toBe('4');
    expect(checkNewSkinUnlock(4)).toBeNull();

    // 连跨多关从 4 到 8，返回最新解锁的 gilded
    expect(checkNewSkinUnlock(8)?.id).toBe('gilded');
    expect(map.get(SKIN_UNLOCK_SEEN_KEY)).toBe('8');
  });
});
