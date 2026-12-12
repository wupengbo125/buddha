'use client';

import type { CSSProperties } from 'react';
import { ChevronDown, Lock, Sparkles } from 'lucide-react';
import { JOURNEY_LEVELS } from '@/lib/journey';
import {
  FISH_SKINS,
  hasSkinStageEffect,
  isSkinUnlocked,
  skinTierKey,
  skinUnlockTarget,
  type FishSkin,
  type FishSkinId,
} from '@/lib/fish-skins';
import { FishStageEffect } from '../FishStageEffect';
import { useSkin } from '../SkinContext';

export function SkinGallerySection({
  open,
  onToggle,
}: {
  open: boolean;
  onToggle: () => void;
}) {
  const {
    cleared,
    seed,
    skinEvents,
    eventFreeSet,
    activeSkinId,
    activeSkin,
    unlockedSkins,
    nextLocked,
    selectSkin,
  } = useSkin();

  return (
    <div className="mine-item">
      <button type="button" className="mine-row" aria-expanded={open} onClick={onToggle}>
        <Sparkles size={18} className="mine-row-icon" />
        <span className="mine-row-title">木鱼皮肤</span>
        <span className="mine-row-value">
          <img src={activeSkin.src} alt="" className="skin-mini" />
          <span>{activeSkin.name}</span>
        </span>
        <ChevronDown size={17} className="mine-row-chevron" data-open={open} />
      </button>

      {open && (
        <div className="mine-panel">
          {skinEvents.events.length > 0 && (
            <div className="skin-event-banner">
              <span className="skin-event-banner-title">
                {skinEvents.events.map((e) => e.title).join(' · ')}
              </span>
              <span className="skin-event-banner-sub">
                活动限时免费体验 {skinEvents.freeSkinIds.length} 款木鱼
              </span>
            </div>
          )}

          <div className="skin-gallery-meta">
            <span>已解锁 {unlockedSkins.length} / {FISH_SKINS.length} 款</span>
            <span>传说 / 至臻附带专属敲击光波</span>
          </div>

          <div className="skin-grid" role="group" aria-label="木鱼皮肤">
            {(FISH_SKINS as readonly FishSkin[]).map((item) => {
              const baseUnlocked = isSkinUnlocked(item, cleared, seed);
              const eventFree = !baseUnlocked && eventFreeSet.has(item.id);
              const unlocked = baseUnlocked || eventFree;
              const tierKey = skinTierKey(item.tier);
              const hasFx = hasSkinStageEffect(item);
              const target = skinUnlockTarget(item, seed);
              const cardStyle = item.scene
                ? ({
                    '--skin-accent': item.scene.accent,
                    '--skin-accent-soft': item.scene.accentSoft,
                  } as CSSProperties)
                : undefined;

              return (
                <button
                  key={item.id}
                  type="button"
                  className="skin-card"
                  data-tier={tierKey}
                  data-has-fx={hasFx ? 'true' : 'false'}
                  data-locked={unlocked ? 'false' : 'true'}
                  style={cardStyle}
                  disabled={!unlocked}
                  aria-pressed={activeSkinId === item.id}
                  onClick={() => unlocked && selectSkin(item.id as FishSkinId)}
                >
                  <div className="skin-card-top">
                    <span className="skin-tier" data-tier={tierKey}>{item.tier}</span>
                    {!unlocked ? (
                      <span className="skin-lock-pill" aria-label="未解锁"><Lock size={11} /></span>
                    ) : eventFree ? (
                      <span className="skin-event-tag">活动限免</span>
                    ) : hasFx ? (
                      <span className="skin-scene-tag">专属光波</span>
                    ) : null}
                  </div>
                  <span className="skin-thumb-stage">
                    <FishStageEffect skin={item} compact />
                    <img src={item.src} alt="" className="skin-thumb" loading="lazy" />
                  </span>
                  <span className="skin-name">{item.name}</span>
                  <span className="skin-desc">
                    {eventFree
                      ? '活动期间限时免费体验'
                      : unlocked
                        ? item.desc
                        : target.round >= 3
                          ? `第 ${target.round} 轮藏宝解锁`
                          : `第 ${target.round} 轮 · 第 ${target.level} 关解锁`}
                  </span>
                </button>
              );
            })}
          </div>

          {nextLocked && (
            <p className="skin-unlock-hint">
              通关{nextLocked.round > 1 ? `第 ${nextLocked.round} 轮` : ''}第 {nextLocked.level} 关「{JOURNEY_LEVELS[nextLocked.level - 1]?.name}」解锁下一款木鱼
            </p>
          )}
        </div>
      )}
    </div>
  );
}
