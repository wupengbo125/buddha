'use client';

import { useRef, useState, type CSSProperties } from 'react';
import {
  getFishSkin,
  hasSkinStageEffect,
  skinTierKey,
  type FishSkinEffect,
  type FishSkinId,
} from '@/lib/fish-skins';
import { useSkin } from './SkinContext';

interface Ripple {
  id: number;
}

const SPARK_COUNT: Record<FishSkinEffect, number> = {
  glow: 0,
  mandala: 6,
  incense: 4,
  dunhuang: 6,
  aurora: 6,
  astral: 6,
  sunburst: 8,
  lotus: 6,
  prism: 8,
};

export function WoodenFish({ onTap, disabled, skinId }: { onTap: () => void; disabled?: boolean; skinId?: FishSkinId }) {
  const [ripples, setRipples] = useState<Ripple[]>([]);
  const seq = useRef(0);
  const { activeSkin } = useSkin();

  const handle = () => {
    if (disabled) return;
    onTap();
    const id = ++seq.current;
    setRipples((r) => [...r, { id }]);
    window.setTimeout(() => setRipples((r) => r.filter((x) => x.id !== id)), 880);
  };

  const currentSkin = skinId ? getFishSkin(skinId) : activeSkin;
  const tierKey = skinTierKey(currentSkin.tier);
  const hasTapFx = hasSkinStageEffect(currentSkin);
  const effect: FishSkinEffect = currentSkin.scene?.effect ?? 'glow';
  const sparkTotal = hasTapFx ? SPARK_COUNT[effect] : 0;
  const skinStyle = currentSkin.scene
    ? ({
        '--skin-accent': currentSkin.scene.accent,
        '--skin-accent-soft': currentSkin.scene.accentSoft,
      } as CSSProperties)
    : undefined;

  return (
    <button
      type="button"
      onClick={handle}
      disabled={disabled}
      aria-label="敲木鱼，念一声"
      className="wooden-fish"
      data-skin-tier={tierKey}
      data-effect={effect}
      style={skinStyle}
    >
      {ripples.map((r) => (
        <span key={r.id} className="fish-ripple-wrap" data-effect={effect} aria-hidden="true">
          <span className="fish-ripple" />
          {hasTapFx && <span className="fish-ripple fish-ripple-echo" />}
          {effect === 'sunburst' && <span className="fish-ripple fish-ripple-third" />}
          {sparkTotal > 0 &&
            Array.from({ length: sparkTotal }, (_, idx) => {
              const base = (360 / sparkTotal) * idx;
              const jitter = ((r.id * 29 + idx * 17) % 28) - 14;
              return (
                <span
                  key={idx}
                  className="fish-tap-spark"
                  data-shape={effect}
                  style={{ '--spark-deg': `${base + jitter}deg`, '--spark-i': idx } as CSSProperties}
                />
              );
            })}
        </span>
      ))}
      <img src={currentSkin.src} width={720} height={720} alt="" draggable={false} />
    </button>
  );
}
