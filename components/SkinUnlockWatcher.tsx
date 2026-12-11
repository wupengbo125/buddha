'use client';

import { useEffect, useState, type CSSProperties } from 'react';
import { usePathname } from 'next/navigation';
import { X } from 'lucide-react';
import {
  checkNewSkinUnlock,
  hasSkinSceneBackground,
  saveFishSkin,
  skinTierKey,
  skinUnlockTarget,
  type FishSkin,
} from '@/lib/fish-skins';
import { JOURNEY_LEVELS, journeyState } from '@/lib/journey';
import { JOURNEY_UPDATED_EVENT, refreshJourneyStats } from '@/lib/journey-sync';
import type { JourneyStats } from '@/lib/journey-stats';

interface PendingUnlock {
  skin: FishSkin;
  cleared: number;
  seed: number;
}

export function SkinUnlockWatcher() {
  const pathname = usePathname();
  const [pending, setPending] = useState<PendingUnlock | null>(null);

  useEffect(() => {
    const onUpdated = (event: Event) => {
      if (pathname === '/journey') return;
      const stats = (event as CustomEvent<JourneyStats>).detail;
      if (!stats || typeof stats.seconds !== 'number') return;
      const seed = typeof stats.seed === 'number' ? stats.seed : 0;
      const state = journeyState(stats.seconds);
      const unlocked = checkNewSkinUnlock(state.totalCleared, seed);
      if (unlocked) setPending({ skin: unlocked, cleared: state.totalCleared, seed });
    };
    window.addEventListener(JOURNEY_UPDATED_EVENT, onUpdated);
    return () => window.removeEventListener(JOURNEY_UPDATED_EVENT, onUpdated);
  }, [pathname]);

  useEffect(() => {
    if (pathname === '/journey' || pathname.startsWith('/discover')) return;
    void refreshJourneyStats();
  }, [pathname]);

  useEffect(() => {
    if (!pending) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setPending(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [pending]);

  if (!pending) return null;

  const target = skinUnlockTarget(pending.skin, pending.seed);
  const levelName = JOURNEY_LEVELS[target.level - 1]?.name;
  const tierKey = skinTierKey(pending.skin.tier);
  const hasScene = hasSkinSceneBackground(pending.skin);
  const cardStyle = pending.skin.scene
    ? ({
        '--skin-accent': pending.skin.scene.accent,
        '--skin-accent-soft': pending.skin.scene.accentSoft,
      } as CSSProperties)
    : undefined;

  const applySkin = () => {
    saveFishSkin(pending.skin.id, pending.cleared, pending.seed);
    setPending(null);
  };

  return (
    <div
      className="skin-unlock-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="解锁新木鱼"
      onClick={() => setPending(null)}
    >
      <div
        className="skin-unlock-card"
        data-tier={tierKey}
        data-has-scene={hasScene ? 'true' : 'false'}
        style={cardStyle}
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          className="skin-unlock-close"
          aria-label="关闭"
          onClick={() => setPending(null)}
        >
          <X size={18} />
        </button>

        <p className="skin-unlock-kicker">
          {target.round > 1 ? `第 ${target.round} 轮 · 第 ${target.level} 关` : `第 ${target.level} 关`}
          {levelName ? ` · ${levelName}` : ''} 已通关
        </p>

        <div
          className="skin-unlock-preview"
          data-has-scene={hasScene ? 'true' : 'false'}
          style={pending.skin.scene ? { background: pending.skin.scene.backdrop } : undefined}
        >
          {hasScene && pending.skin.scene?.bgImage && (
            <img src={pending.skin.scene.bgImage} alt="" className="skin-unlock-preview-bg" />
          )}
          <img src={pending.skin.src} width={112} height={112} alt="" className="skin-unlock-preview-fish" />
        </div>

        <div className="skin-unlock-meta">
          <span className="skin-tier" data-tier={tierKey}>{pending.skin.tier}</span>
          {hasScene && <span className="skin-scene-tag">全屏意境</span>}
          <span className="skin-unlock-name">{pending.skin.name}</span>
        </div>

        <h2 className="skin-unlock-title">解锁到新的章节，是否启用新的木鱼？</h2>

        <div className="skin-unlock-actions">
          <button type="button" className="primary-button" onClick={applySkin}>
            启用新的木鱼
          </button>
          <button type="button" className="secondary-button" onClick={() => setPending(null)}>
            暂不更换
          </button>
        </div>
      </div>
    </div>
  );
}
