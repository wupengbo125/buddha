'use client';

import { useEffect, useState, type CSSProperties } from 'react';
import { useRouter } from 'next/navigation';
import {
  Bell,
  ChevronDown,
  Crown,
  Globe,
  Lock,
  MessageSquare,
  Moon,
  Palette as PaletteIcon,
  Sparkles,
  Star,
  Sun,
  Volume2,
} from 'lucide-react';
import { api } from '@/lib/api';
import { siteName, siteSubtitle, storageNamespace } from '@/lib/brand';
import { readCache } from '@/lib/cache';
import { hm, JOURNEY_LEVELS, journeyState } from '@/lib/journey';
import { journeyRank } from '@/lib/journey-rank';
import { JOURNEY_UPDATED_EVENT, publishJourneyStats } from '@/lib/journey-sync';
import type { JourneyStats } from '@/lib/journey-stats';
import { FishStageEffect } from './FishStageEffect';
import { AdminSkinEventsPanel } from './AdminSkinEventsPanel';
import {
  SKIN_EVENTS_UPDATED_EVENT,
  fetchActiveSkinEvents,
  readCachedActiveSkinEvents,
  type ActiveSkinEventsPayload,
} from '@/lib/skin-events';
import {
  DEFAULT_FISH_SKIN,
  FISH_SKINS,
  FISH_SKIN_CHANGE_EVENT,
  getFishSkin,
  getNextLockedFishSkin,
  getUnlockedFishSkins,
  hasSkinStageEffect,
  isSkinUnlocked,
  readFishSkin,
  resolveFishSkin,
  saveFishSkin,
  skinTierKey,
  skinUnlockTarget,
  type FishSkin,
  type FishSkinId,
} from '@/lib/fish-skins';
import {
  DEFAULT_PALETTE,
  PALETTES,
  applyPalette,
  applyTheme,
  readPalette,
  readTheme,
  resolveTheme,
  savePalette,
  saveTheme,
  type Palette,
  type Theme,
} from '@/lib/theme';
import { FISH_SOUNDS, getFishSound, resolveFishSound, type FishSoundId } from '@/lib/fish-sounds';
import { playWoodFish, preloadWoodFishSound } from '@/lib/sound';
import {
  CAPTION_MIN_MS,
  CAPTION_MAX_MS,
  clampAttentionLevel,
  clampCaptionMs,
  defaultSettings,
  loadSettings,
  saveSettings,
  type Settings,
} from '@/lib/settings';

type SectionKey = 'profile' | 'skin' | 'theme' | 'palette' | 'sound' | 'caption' | 'attention' | 'timezone' | 'admin';

export function SettingsClient() {
  const router = useRouter();
  const [settings, setSettings] = useState<Settings>(defaultSettings());
  const [theme, setTheme] = useState<Theme>('system');
  const [palette, setPalette] = useState<Palette>(DEFAULT_PALETTE);
  const [skin, setSkin] = useState<FishSkinId>(DEFAULT_FISH_SKIN);
  const [username, setUsername] = useState('修行者');
  const [nameInput, setNameInput] = useState('修行者');
  const [nameSaved, setNameSaved] = useState(false);
  const [journeyStats, setJourneyStats] = useState<JourneyStats | null>(null);
  const [systemDark, setSystemDark] = useState(false);
  const [busy, setBusy] = useState(false);
  const [timeZoneInput, setTimeZoneInput] = useState('Asia/Shanghai');
  const [error, setError] = useState('');
  const [timeZoneSaved, setTimeZoneSaved] = useState(false);
  const [openKey, setOpenKey] = useState<SectionKey | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [skinEvents, setSkinEvents] = useState<ActiveSkinEventsPayload>({ events: [], freeSkinIds: [] });

  useEffect(() => {
    const loaded = loadSettings();
    setSettings(loaded);
    setTimeZoneInput(loaded.timeZone);
    try {
      const savedName = localStorage.getItem(`${storageNamespace}:username`);
      if (savedName) {
        setUsername(savedName);
        setNameInput(savedName);
      }
    } catch {}
    const cachedJourney = readCache<JourneyStats>('journey');
    if (cachedJourney) setJourneyStats(cachedJourney);
    const cachedEvents = readCachedActiveSkinEvents();
    setSkinEvents(cachedEvents);
    const cachedCleared = cachedJourney ? journeyState(cachedJourney.seconds).totalCleared : 0;
    const cachedSeed = typeof cachedJourney?.seed === 'number' ? cachedJourney.seed : 0;
    setSkin(readFishSkin(cachedCleared, cachedSeed, cachedEvents.freeSkinIds));

    let alive = true;
    fetch('/api/auth/me', { credentials: 'same-origin', cache: 'no-store' })
      .then((res) => (res.ok ? (res.json() as Promise<{ isAdmin?: boolean }>) : null))
      .then((data) => {
        if (alive && data?.isAdmin) setIsAdmin(true);
      })
      .catch(() => {});

    fetchActiveSkinEvents()
      .then((payload) => {
        if (!alive) return;
        setSkinEvents(payload);
        setSkin(readFishSkin(undefined, undefined, payload.freeSkinIds));
      })
      .catch(() => {});

    api.journeyStats()
      .then((next) => {
        if (!alive) return;
        setJourneyStats(next);
        publishJourneyStats(next);
        const nextCleared = journeyState(next.seconds).totalCleared;
        const nextSeed = typeof next.seed === 'number' ? next.seed : 0;
        setSkin(readFishSkin(nextCleared, nextSeed, readCachedActiveSkinEvents().freeSkinIds));
      })
      .catch(() => {});

    const onJourneyUpdated = (event: Event) => {
      const detail = (event as CustomEvent<JourneyStats>).detail;
      if (!detail || typeof detail.seconds !== 'number') return;
      setJourneyStats(detail);
      const nextSeed = typeof detail.seed === 'number' ? detail.seed : 0;
      setSkin(readFishSkin(journeyState(detail.seconds).totalCleared, nextSeed, readCachedActiveSkinEvents().freeSkinIds));
    };
    const onSkinChange = () => setSkin(readFishSkin(undefined, undefined, readCachedActiveSkinEvents().freeSkinIds));
    const onEventsUpdated = (event: Event) => {
      const detail = (event as CustomEvent<ActiveSkinEventsPayload>).detail ?? readCachedActiveSkinEvents();
      setSkinEvents(detail);
      setSkin(readFishSkin(undefined, undefined, detail.freeSkinIds));
    };
    window.addEventListener(JOURNEY_UPDATED_EVENT, onJourneyUpdated);
    window.addEventListener(FISH_SKIN_CHANGE_EVENT, onSkinChange);
    window.addEventListener(SKIN_EVENTS_UPDATED_EVENT, onEventsUpdated);

    const t = readTheme();
    const p = readPalette();
    applyTheme(t);
    applyPalette(p);
    setTheme(t);
    setPalette(p);
    setSystemDark(resolveTheme('system') === 'dark');

    const sync = () => {
      const cur = readTheme();
      const curPalette = readPalette();
      applyTheme(cur);
      applyPalette(curPalette);
      void document.documentElement.offsetHeight;
      setTheme(cur);
      setPalette(curPalette);
      setSystemDark(resolveTheme('system') === 'dark');
    };
    const mq =
      typeof window !== 'undefined' && typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-color-scheme: dark)')
        : null;
    if (mq) {
      if (typeof mq.addEventListener === 'function') mq.addEventListener('change', sync);
      else mq.addListener(sync);
    }
    document.addEventListener('visibilitychange', sync);
    return () => {
      if (mq) {
        if (typeof mq.removeEventListener === 'function') mq.removeEventListener('change', sync);
        else mq.removeListener(sync);
      }
      document.removeEventListener('visibilitychange', sync);
      window.removeEventListener(JOURNEY_UPDATED_EVENT, onJourneyUpdated);
      window.removeEventListener(FISH_SKIN_CHANGE_EVENT, onSkinChange);
      window.removeEventListener(SKIN_EVENTS_UPDATED_EVENT, onEventsUpdated);
      alive = false;
    };
  }, []);

  const patch = (p: Partial<Settings>) => {
    const next: Settings = {
      captionMs: p.captionMs !== undefined ? clampCaptionMs(p.captionMs) : clampCaptionMs(settings.captionMs),
      timeZone: p.timeZone !== undefined ? p.timeZone : settings.timeZone,
      soundEnabled: p.soundEnabled !== undefined ? p.soundEnabled : settings.soundEnabled,
      soundVoice: p.soundVoice !== undefined ? resolveFishSound(p.soundVoice) : resolveFishSound(settings.soundVoice),
      attentionLevel: p.attentionLevel !== undefined ? clampAttentionLevel(p.attentionLevel) : clampAttentionLevel(settings.attentionLevel),
    };
    setSettings(next);
    saveSettings(next);
  };

  const changeTheme = (t: Theme) => {
    saveTheme(t);
    applyTheme(t);
    setTheme(t);
    setSystemDark(resolveTheme('system') === 'dark');
  };

  const changePalette = (p: Palette) => {
    savePalette(p);
    applyPalette(p);
    setPalette(p);
  };

  const currentSound = getFishSound(settings.soundVoice);

  const selectSound = (voice: FishSoundId) => {
    patch({ soundVoice: voice });
    playWoodFish(voice);
  };

  const seed = journeyStats?.seed ?? 0;
  const jState = journeyState((journeyStats ?? { seconds: 0, week: 0, today: 0, month: 0 }).seconds);
  const jRank = journeyRank((journeyStats ?? { seconds: 0, week: 0, today: 0, month: 0 }).seconds);
  const cleared = journeyStats ? jState.totalCleared : 0;
  const eventFreeSet = new Set<string>(skinEvents.freeSkinIds);
  const unlockedSkins = getUnlockedFishSkins(cleared, seed, FISH_SKINS, eventFreeSet);
  const activeSkinId = resolveFishSkin(skin, cleared, seed, eventFreeSet);
  const currentSkin = getFishSkin(activeSkinId);
  const nextLocked = getNextLockedFishSkin(cleared, seed);
  const levelSummary = jState.round > 1
    ? `第 ${jState.round} 轮 · 第 ${jState.current.id} 关 ${jState.current.name}`
    : jState.roundCleared > 0
      ? `已过 ${jState.roundCleared} 关 · 第 ${jState.current.id} 关 ${jState.current.name}`
      : `第 ${jState.current.id} 关 · ${jState.current.name}`;

  const changeSkin = (id: FishSkinId) => {
    if (saveFishSkin(id, cleared, seed, eventFreeSet)) setSkin(id);
  };

  const toggle = (key: SectionKey) => {
    setOpenKey((cur) => (cur === key ? null : key));
  };

  const effectiveDark = theme === 'dark' || (theme === 'system' && systemDark);
  const currentPalette = PALETTES.find((item) => item.id === palette) ?? PALETTES[0];
  const themeLabel = theme === 'system' ? `跟随系统（${systemDark ? '深色' : '浅色'}）` : theme === 'light' ? '浅色' : '深色';

  const logout = async () => {
    setBusy(true);
    try {
      await api.logout();
    } catch {
      /* 忽略，仍跳登录 */
    }
    router.push('/login');
    router.refresh();
  };

  const saveTimeZone = () => {
    try {
      new Intl.DateTimeFormat('zh-CN', { timeZone: timeZoneInput.trim() });
      setTimeZoneSaved(timeZoneInput.trim() !== settings.timeZone);
      patch({ timeZone: timeZoneInput.trim() });
      setError('');
    } catch {
      setError('请输入有效时区，例如 Asia/Shanghai');
    }
  };

  return (
    <main className="page mine-page">
      <header className="mine-topbar">
        <h1>我的</h1>
      </header>

      <section className="mine-group" aria-label="个人信息">
        <div className="mine-item">
          <button
            type="button"
            className="mine-row mine-profile"
            aria-expanded={openKey === 'profile'}
            onClick={() => {
              setNameInput(username);
              setNameSaved(false);
              toggle('profile');
            }}
          >
            <span className="mine-avatar" aria-hidden="true">{username.slice(0, 1).toUpperCase()}</span>
            <span className="mine-row-title">
              <span className="flex items-center gap-1.5 font-medium">
                <span>{username}</span>
                {journeyStats && (jRank.crown > 0 || jRank.sun > 0 || jRank.moon > 0 || jRank.star > 0) && (
                  <span className="inline-flex items-center gap-0.5 text-accent" aria-label="修行等级">
                    {Array.from({ length: jRank.crown }, (_, i) => <Crown key={`c-${i}`} size={13} aria-hidden />)}
                    {Array.from({ length: jRank.sun }, (_, i) => <Sun key={`s-${i}`} size={13} aria-hidden />)}
                    {Array.from({ length: jRank.moon }, (_, i) => <Moon key={`m-${i}`} size={13} aria-hidden />)}
                    {Array.from({ length: jRank.star }, (_, i) => <Star key={`t-${i}`} size={13} aria-hidden />)}
                  </span>
                )}
              </span>
              <span className="block text-xs text-muted mt-0.5">
                {journeyStats ? levelSummary : '点击修改昵称'}
              </span>
            </span>
            <ChevronDown size={17} className="mine-row-chevron" data-open={openKey === 'profile'} />
          </button>
          {openKey === 'profile' && (
            <div className="mine-panel">
              <label className="block text-xs text-muted mb-1.5" htmlFor="mine-username-input">修改昵称</label>
              <form
                className="field-row"
                onSubmit={(e) => {
                  e.preventDefault();
                  const trimmed = nameInput.trim() || '修行者';
                  setUsername(trimmed);
                  setNameInput(trimmed);
                  try { localStorage.setItem(`${storageNamespace}:username`, trimmed); } catch {}
                  setNameSaved(true);
                }}
              >
                <input
                  id="mine-username-input"
                  className="field"
                  value={nameInput}
                  maxLength={20}
                  placeholder="输入你的法号或昵称"
                  onChange={(e) => { setNameInput(e.target.value); setNameSaved(false); }}
                />
                <button type="submit" className="secondary-button">保存</button>
              </form>
              {nameSaved && <p className="text-xs text-muted mt-1.5">已保存昵称</p>}
              {journeyStats && (
                <p className="text-xs text-muted mt-2">
                  累计修行 {hm(journeyStats.seconds)} · 第 {jState.round} 轮 {jState.roundCleared} / 40 关
                </p>
              )}
            </div>
          )}
        </div>
      </section>

      <section className="mine-group" aria-label="外观与皮肤">
        <div className="mine-item">
          <button type="button" className="mine-row" aria-expanded={openKey === 'skin'} onClick={() => toggle('skin')}>
            <Sparkles size={18} className="mine-row-icon" />
            <span className="mine-row-title">木鱼皮肤</span>
            <span className="mine-row-value">
              <img src={currentSkin.src} alt="" className="skin-mini" />
              <span>{currentSkin.name}</span>
            </span>
            <ChevronDown size={17} className="mine-row-chevron" data-open={openKey === 'skin'} />
          </button>
          {openKey === 'skin' && (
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
                      onClick={() => unlocked && changeSkin(item.id as FishSkinId)}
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

        <div className="mine-item">
          <button type="button" className="mine-row" aria-expanded={openKey === 'palette'} onClick={() => toggle('palette')}>
            <PaletteIcon size={18} className="mine-row-icon" />
            <span className="mine-row-title">主题色</span>
            <span className="mine-row-value">
              <span
                className="palette-swatch"
                style={{ width: 14, height: 14, backgroundColor: effectiveDark ? currentPalette.dark : currentPalette.light }}
                aria-hidden="true"
              />
              <span>{currentPalette.label}</span>
            </span>
            <ChevronDown size={17} className="mine-row-chevron" data-open={openKey === 'palette'} />
          </button>
          {openKey === 'palette' && (
            <div className="mine-panel">
              <div className="palette-grid" role="group" aria-label="主题色">
                {PALETTES.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className="palette-option"
                    onClick={() => changePalette(item.id)}
                    aria-pressed={palette === item.id}
                  >
                    <span className="palette-swatch" style={{ backgroundColor: effectiveDark ? item.dark : item.light }} aria-hidden="true" />
                    <span>{item.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="mine-item">
          <button type="button" className="mine-row" aria-expanded={openKey === 'theme'} onClick={() => toggle('theme')}>
            {effectiveDark ? <Moon size={18} className="mine-row-icon" /> : <Sun size={18} className="mine-row-icon" />}
            <span className="mine-row-title">外观模式</span>
            <span className="mine-row-value">{themeLabel}</span>
            <ChevronDown size={17} className="mine-row-chevron" data-open={openKey === 'theme'} />
          </button>
          {openKey === 'theme' && (
            <div className="mine-panel">
              <div className="segmented" role="group" aria-label="外观模式">
                {(['system', 'light', 'dark'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => changeTheme(t)}
                    aria-pressed={theme === t}
                  >
                    {t === 'system' ? '跟随系统' : t === 'light' ? '浅色' : '深色'}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

            <section className="mine-group" aria-label="念诵偏好">
        <div className="mine-item">
          <button
            type="button"
            className="mine-row"
            aria-expanded={openKey === 'sound'}
            onClick={() => {
              const nextOpen = openKey !== 'sound';
              toggle('sound');
              if (nextOpen) {
                for (const item of FISH_SOUNDS) preloadWoodFishSound(item.id);
              }
            }}
          >
            <Volume2 size={18} className="mine-row-icon" />
            <span className="mine-row-title">木鱼音色</span>
            <span className="mine-row-value">{currentSound.name}</span>
            <ChevronDown size={17} className="mine-row-chevron" data-open={openKey === 'sound'} />
          </button>
          {openKey === 'sound' && (
            <div className="mine-panel">
              <div className="sound-grid" role="group" aria-label="木鱼音色">
                {FISH_SOUNDS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className="sound-option"
                    aria-pressed={settings.soundVoice === item.id}
                    onClick={() => selectSound(item.id)}
                  >
                    <span className="sound-option-top">
                      <span className="sound-option-name">{item.name}</span>
                      <span className="sound-option-size">{item.size}</span>
                    </span>
                    <span className="sound-option-desc">{item.desc}</span>
                  </button>
                ))}
              </div>
              <p className="mt-2 text-xs text-muted">点击即可试听并切换，均为真实木鱼不同木材与尺寸共鸣。</p>
            </div>
          )}
        </div>

        <div className="mine-item">
          <button type="button" className="mine-row" aria-expanded={openKey === 'caption'} onClick={() => toggle('caption')}>
            <MessageSquare size={18} className="mine-row-icon" />
            <span className="mine-row-title">字幕停留</span>
            <span className="mine-row-value tabular-nums">{settings.captionMs / 1000} 秒</span>
            <ChevronDown size={17} className="mine-row-chevron" data-open={openKey === 'caption'} />
          </button>
          {openKey === 'caption' && (
            <div className="mine-panel">
              <input
                type="range"
                aria-label="字幕停留时间"
                min={CAPTION_MIN_MS}
                max={CAPTION_MAX_MS}
                step={100}
                value={settings.captionMs}
                onChange={(event) => patch({ captionMs: Number(event.target.value) })}
                className="h-8 w-full accent-[rgb(var(--c-accent))]"
              />
            </div>
          )}
        </div>

        <div className="mine-item">
          <button type="button" className="mine-row" aria-expanded={openKey === 'attention'} onClick={() => toggle('attention')}>
            <Bell size={18} className="mine-row-icon" />
            <span className="mine-row-title">别走神提醒</span>
            <span className="mine-row-value tabular-nums">
              {settings.attentionLevel === 0 ? '已关闭' : `约 ${settings.attentionLevel} 分钟`}
            </span>
            <ChevronDown size={17} className="mine-row-chevron" data-open={openKey === 'attention'} />
          </button>
          {openKey === 'attention' && (
            <div className="mine-panel">
              <label className="field-label" htmlFor="attention-level">提醒间隔（分钟，填 0 关闭）</label>
              <input
                id="attention-level"
                className="field"
                type="number"
                min={0}
                max={600}
                step={1}
                inputMode="numeric"
                value={settings.attentionLevel}
                onChange={(event) => patch({ attentionLevel: Number(event.target.value) })}
              />
              <p className="mt-2 text-xs text-muted">
                每隔大约 N 分钟的 80%–120% 随机出现一朵小莲花，点掉才继续，没点掉时不计时、不计数。
              </p>
            </div>
          )}
        </div>

        <div className="mine-item">
          <button type="button" className="mine-row" aria-expanded={openKey === 'timezone'} onClick={() => toggle('timezone')}>
            <Globe size={18} className="mine-row-icon" />
            <span className="mine-row-title">每日计数时区</span>
            <span className="mine-row-value">{settings.timeZone}</span>
            <ChevronDown size={17} className="mine-row-chevron" data-open={openKey === 'timezone'} />
          </button>
          {openKey === 'timezone' && (
            <div className="mine-panel">
              <input
                type="text"
                aria-label="每日计数时区"
                value={timeZoneInput}
                onChange={(event) => { setTimeZoneInput(event.target.value); setTimeZoneSaved(false); }}
                onBlur={saveTimeZone}
                onKeyDown={(event) => { if (event.key === 'Enter') event.currentTarget.blur(); }}
                list="timezone-list"
                className="field"
              />
              <datalist id="timezone-list">
                <option value="Asia/Shanghai" />
                <option value="Asia/Tokyo" />
                <option value="UTC" />
                <option value="America/Los_Angeles" />
              </datalist>
              {error && <p className="error-message" role="alert">{error}</p>}
              {timeZoneSaved && !error && <p className="mt-2 text-xs text-muted" role="status">时区已保存</p>}
            </div>
          )}
        </div>
      </section>

      {isAdmin && (
        <AdminSkinEventsPanel
          open={openKey === 'admin'}
          onToggle={() => toggle('admin')}
        />
      )}

      <button
        type="button"
        onClick={() => void logout()}
        disabled={busy}
        className="mine-logout"
      >
        退出登录
      </button>

      <footer className="mine-footer">
        <p>{siteName} · {siteSubtitle}</p>
      </footer>
    </main>
  );
}
