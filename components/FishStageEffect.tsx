'use client';

import type { CSSProperties } from 'react';
import { skinTierKey, type FishSkin } from '@/lib/fish-skins';

/**
 * 木鱼背后柔和呼吸光晕：
 * - 史诗：柔和单色背光
 * - 传说：宽幅双色呼吸光晕
 * - 至臻：宽幅双色呼吸光晕 + 流转祥云彩光层
 */
export function FishStageEffect({
  skin,
  compact = false,
}: {
  skin: FishSkin;
  compact?: boolean;
}) {
  const scene = skin.scene;
  if (!scene) return null;

  const tierKey = skinTierKey(skin.tier);
  const style = {
    '--skin-accent': scene.accent,
    '--skin-accent-soft': scene.accentSoft,
  } as CSSProperties;

  return (
    <div
      className={`fish-fx ${compact ? 'fish-fx-compact' : ''}`}
      data-effect={scene.effect}
      data-tier={tierKey}
      style={style}
      aria-hidden="true"
    >
      {tierKey === 'mythic' && <span className="fish-fx-clouds" />}
      <span className="fish-fx-glow" style={{ background: scene.backdrop }} />
    </div>
  );
}
