'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import {
  DEFAULT_FISH_SKIN,
  FISH_SKIN_CHANGE_EVENT,
  getFishSkin,
  hasSkinStageEffect,
  readFishSkin,
  skinTierKey,
  type FishSkinId,
} from '@/lib/fish-skins';
import { JOURNEY_UPDATED_EVENT } from '@/lib/journey-sync';

interface Ripple {
  id: number;
}

const SPARK_ANGLES = [28, 128, 224, 316];

export function WoodenFish({ onTap, disabled, skinId }: { onTap: () => void; disabled?: boolean; skinId?: FishSkinId }) {
  const [ripples, setRipples] = useState<Ripple[]>([]);
  const [skin, setSkin] = useState<FishSkinId>(skinId ?? DEFAULT_FISH_SKIN);
  const seq = useRef(0);

  useEffect(() => {
    if (skinId) {
      setSkin(skinId);
      return;
    }
    const sync = () => setSkin(readFishSkin());
    sync();
    window.addEventListener(FISH_SKIN_CHANGE_EVENT, sync);
    window.addEventListener(JOURNEY_UPDATED_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(FISH_SKIN_CHANGE_EVENT, sync);
      window.removeEventListener(JOURNEY_UPDATED_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, [skinId]);

  const handle = () => {
    if (disabled) return;
    onTap();
    const id = ++seq.current;
    setRipples((r) => [...r, { id }]);
    window.setTimeout(() => setRipples((r) => r.filter((x) => x.id !== id)), 780);
  };

  const currentSkin = getFishSkin(skin);
  const tierKey = skinTierKey(currentSkin.tier);
  const hasStageFx = hasSkinStageEffect(currentSkin);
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
      style={skinStyle}
    >
      {ripples.map((r) => (
        <span key={r.id} className="fish-ripple-wrap" aria-hidden="true">
          <span className="fish-ripple" />
          {hasStageFx && <span className="fish-ripple fish-ripple-echo" />}
          {hasStageFx &&
            SPARK_ANGLES.map((deg, idx) => (
              <span
                key={deg}
                className="fish-tap-spark"
                style={{ '--spark-deg': `${deg + ((r.id * 23 + idx * 17) % 36)}deg` } as CSSProperties}
              />
            ))}
        </span>
      ))}
      <img src={currentSkin.src} width={720} height={720} alt="" draggable={false} />
    </button>
  );
}
