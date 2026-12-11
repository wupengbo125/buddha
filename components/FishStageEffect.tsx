'use client';

import type { CSSProperties } from 'react';
import type { FishSkin } from '@/lib/fish-skins';

/** 仅保留贴合底色的柔和呼吸背光，去掉生硬的外圈线条。 */
export function FishStageEffect({
  skin,
  compact = false,
}: {
  skin: FishSkin;
  compact?: boolean;
}) {
  const scene = skin.scene;
  if (!scene) return null;

  const style = {
    '--skin-accent': scene.accent,
    '--skin-accent-soft': scene.accentSoft,
  } as CSSProperties;

  return (
    <div
      className={`fish-fx ${compact ? 'fish-fx-compact' : ''}`}
      data-effect={scene.effect}
      style={style}
      aria-hidden="true"
    >
      <span className="fish-fx-glow" style={{ background: scene.backdrop }} />
    </div>
  );
}
