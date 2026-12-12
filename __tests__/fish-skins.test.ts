import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  DEFAULT_FISH_SKIN,
  FISH_SKIN_CHANGE_EVENT,
  FISH_SKIN_KEY,
  FISH_SKINS,
  ROUND1_TREASURE_LEVELS,
  ROUND2_TREASURE_LEVELS,
  SKIN_UNLOCK_SEEN_KEY,
  checkNewSkinUnlock,
  getNewlyUnlockedFishSkins,
  getNextLockedFishSkin,
  getRoundTreasureSkins,
  getUnlockedFishSkins,
  hasSkinSceneBackground,
  isSkinUnlocked,
  randomTreasureLevel,
  readFishSkin,
  resolveFishSkin,
  saveFishSkin,
  skinRequiredCleared,
  skinUnlockTarget,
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

describe('fish skin treasure progression', () => {
  it('places 7 treasures in round 1 and 3 in round 2, then 1 per round from round 3', () => {
    expect(FISH_SKINS).toHaveLength(35);
    const freeCount = FISH_SKINS.filter((s) => 'unlockRound' in s && s.unlockRound === 0).length;
    expect(freeCount).toBe(23);
    // 初始解锁 classic + 20 款免关候选皮肤
    expect(getUnlockedFishSkins(0)).toHaveLength(1 + freeCount);
    expect(getUnlockedFishSkins(1)).toHaveLength(1 + freeCount);

    // 第 1 轮 7 个宝藏关：[2, 6, 12, 18, 25, 33, 40]
    expect(getUnlockedFishSkins(2).map((s) => s.id)).toContain(FISH_SKINS[1].id);
    expect(getUnlockedFishSkins(2)).toHaveLength(2 + freeCount);
    expect(getUnlockedFishSkins(5)).toHaveLength(2 + freeCount);
    expect(getUnlockedFishSkins(6).map((s) => s.id)).toContain(FISH_SKINS[2].id);
    expect(getUnlockedFishSkins(40)).toHaveLength(8 + freeCount);

    // 第 2 轮 3 个宝藏关：[14, 27, 40] -> 累计 totalCleared: 54, 67, 80
    expect(getUnlockedFishSkins(53)).toHaveLength(8 + freeCount);
    expect(getUnlockedFishSkins(54)).toHaveLength(9 + freeCount);
    expect(getUnlockedFishSkins(67)).toHaveLength(10 + freeCount);
    expect(getUnlockedFishSkins(79)).toHaveLength(10 + freeCount);
    expect(getUnlockedFishSkins(80)).toHaveLength(11 + freeCount);

    expect(getNextLockedFishSkin(0)).toMatchObject({ round: 1, level: ROUND1_TREASURE_LEVELS[0], requiredCleared: 2 });
    expect(getNextLockedFishSkin(40)).toMatchObject({ round: 2, level: ROUND2_TREASURE_LEVELS[0], requiredCleared: 54 });

    // 第 3 轮起每轮 1 款：通关 2 轮后还有 9 款未解锁，第 3 轮那款落在随机关
    const next = getNextLockedFishSkin(80);
    expect(next).not.toBeNull();
    expect(next).toMatchObject({ round: 3 });
    expect(next!.requiredCleared).toBe(80 + next!.level);
    expect(getUnlockedFishSkins(next!.requiredCleared)).toHaveLength(12 + freeCount);
  });

  it('grants full-screen scene backgrounds exclusively to 传说 and 至臻 tiers', () => {
    for (const skin of FISH_SKINS) {
      if (skin.tier === '传说' || skin.tier === '至臻') {
        expect(hasSkinSceneBackground(skin)).toBe(true);
      } else {
        expect(hasSkinSceneBackground(skin)).toBe(false);
      }
    }
  });

  it('places 1 random deterministic skin per round from round 3+ across levels 1..40 without locking to level 40', () => {
    const twenty: FishSkin[] = Array.from({ length: 20 }, (_, i) => ({
      id: `skin-${i + 1}`,
      name: `木鱼 ${i + 1}`,
      tier: '典藏',
      desc: '测试',
      src: `/skin-${i + 1}.png`,
    }));

    const seedA = 123456;
    const round3Targets = Array.from({ length: 9 }, (_, idx) => skinUnlockTarget(twenty[11 + idx], seedA, twenty));
    for (let i = 0; i < round3Targets.length; i += 1) {
      expect(round3Targets[i].round).toBe(3 + i);
      expect(round3Targets[i].level).toBeGreaterThanOrEqual(1);
      expect(round3Targets[i].level).toBeLessThanOrEqual(40);
      expect(round3Targets[i].totalCleared).toBe((3 + i - 1) * 40 + round3Targets[i].level);
    }

    // 同一 seed + 轮次确定性稳定
    expect(randomTreasureLevel(3, seedA)).toBe(round3Targets[0].level);
    // 多轮分布不死板固定在第 40 关，且存在多个不同随机关卡
    const distinctLevels = new Set(round3Targets.map((t) => t.level));
    expect(distinctLevels.size).toBeGreaterThan(1);
    expect(distinctLevels.has(40) && distinctLevels.size === 1).toBe(false);

    // 显式指定 unlockRound / unlockLevel 仍被尊重
    const custom: FishSkin[] = [
      { id: 'a', name: 'A', tier: '基础', desc: '', src: '/a.png', unlockRound: 0, unlockLevel: 0 },
      { id: 'b', name: 'B', tier: '传说', desc: '', src: '/b.png', unlockRound: 3, unlockLevel: 1 },
    ];
    expect(skinRequiredCleared('b', seedA, custom)).toBe(81);
    expect(isSkinUnlocked('b', 80, seedA, custom)).toBe(false);
    expect(isSkinUnlocked('b', 81, seedA, custom)).toBe(true);
  });

  it('maps round treasure levels accurately for journey route badges', () => {
    const r1 = getRoundTreasureSkins(1);
    expect(Array.from(r1.keys())).toEqual([...ROUND1_TREASURE_LEVELS]);
    expect(r1.get(2)?.id).toBe(FISH_SKINS[1].id);

    const r2 = getRoundTreasureSkins(2);
    expect(Array.from(r2.keys())).toEqual([...ROUND2_TREASURE_LEVELS]);
    expect(r2.get(40)?.id).toBe(FISH_SKINS[10].id);
  });

  it('prevents selecting or applying locked skins before reaching treasure level', () => {
    expect(resolveFishSkin(FISH_SKINS[1].id, 0)).toBe(DEFAULT_FISH_SKIN);
    expect(resolveFishSkin(FISH_SKINS[1].id, 1)).toBe(DEFAULT_FISH_SKIN);
    expect(resolveFishSkin(FISH_SKINS[1].id, 2)).toBe(FISH_SKINS[1].id);

    const { map, dispatched } = stubWindow({ [FISH_SKIN_KEY]: FISH_SKINS[2].id });
    expect(readFishSkin(0, 0)).toBe('classic');
    expect(saveFishSkin(FISH_SKINS[1].id, 1, 0)).toBe(false);
    expect(map.get(FISH_SKIN_KEY)).toBe(FISH_SKINS[2].id);
    expect(dispatched).toEqual([]);

    expect(saveFishSkin(FISH_SKINS[1].id, 2, 0)).toBe(true);
    expect(map.get(FISH_SKIN_KEY)).toBe(FISH_SKINS[1].id);
    expect(dispatched).toEqual([FISH_SKIN_CHANGE_EVENT]);
  });

  it('tracks skin unlock prompts once per treasure and initializes baseline without spurious modal', () => {
    expect(getNewlyUnlockedFishSkins(0, 1)).toEqual([]);
    expect(getNewlyUnlockedFishSkins(1, 2).map((s) => s.id)).toEqual([FISH_SKINS[1].id]);
    expect(getNewlyUnlockedFishSkins(1, 6).map((s) => s.id)).toEqual([FISH_SKINS[1].id, FISH_SKINS[2].id]);

    const { map } = stubWindow();
    // 首次无基准：仅写入水位，不误弹窗
    expect(checkNewSkinUnlock(2)).toBeNull();
    expect(map.get(SKIN_UNLOCK_SEEN_KEY)).toBe('2');

    // 通过第 3 关无宝藏，不弹窗
    expect(checkNewSkinUnlock(3)).toBeNull();
    expect(map.get(SKIN_UNLOCK_SEEN_KEY)).toBe('3');

    // 通过第 6 关解锁 celadon，且不重复弹窗
    expect(checkNewSkinUnlock(6)?.id).toBe(FISH_SKINS[2].id);
    expect(map.get(SKIN_UNLOCK_SEEN_KEY)).toBe('6');
    expect(checkNewSkinUnlock(6)).toBeNull();

    // 连跨多关从 6 到 80，返回最新解锁的 bronze
    expect(checkNewSkinUnlock(80)?.id).toBe(FISH_SKINS[10].id);
    expect(map.get(SKIN_UNLOCK_SEEN_KEY)).toBe('80');
  });
});
