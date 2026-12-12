'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { readCache } from '@/lib/cache';
import { journeyState } from '@/lib/journey';
import type { JourneyStats } from '@/lib/journey-stats';
import { JOURNEY_UPDATED_EVENT } from '@/lib/journey-sync';
import {
  DEFAULT_FISH_SKIN,
  FISH_SKINS,
  FISH_SKIN_CHANGE_EVENT,
  getFishSkin,
  getNextLockedFishSkin,
  getUnlockedFishSkins,
  readCachedJourneyProgress,
  readFishSkin,
  resolveFishSkin,
  saveFishSkin,
  type FishSkin,
  type FishSkinId,
} from '@/lib/fish-skins';
import {
  SKIN_EVENTS_UPDATED_EVENT,
  fetchActiveSkinEvents,
  readCachedActiveSkinEvents,
  type ActiveSkinEventsPayload,
} from '@/lib/skin-events';

interface SkinContextValue {
  journeyStats: JourneyStats | null;
  cleared: number;
  seed: number;
  skinEvents: ActiveSkinEventsPayload;
  eventFreeSet: ReadonlySet<string>;
  activeSkinId: FishSkinId;
  activeSkin: FishSkin;
  unlockedSkins: FishSkin[];
  nextLocked: ReturnType<typeof getNextLockedFishSkin>;
  selectSkin: (id: FishSkinId) => boolean;
  refreshSkinEvents: () => Promise<void>;
}

const SkinContext = createContext<SkinContextValue | null>(null);

export function SkinProvider({ children }: { children: ReactNode }) {
  const [journeyStats, setJourneyStats] = useState<JourneyStats | null>(null);
  const [progress, setProgress] = useState<{ cleared: number; seed: number }>({ cleared: 0, seed: 0 });
  const [skinEvents, setSkinEvents] = useState<ActiveSkinEventsPayload>({ events: [], freeSkinIds: [] });
  const [storedSkinId, setStoredSkinId] = useState<FishSkinId>(DEFAULT_FISH_SKIN);

  const syncFromCache = useCallback(() => {
    const cachedJourney = readCache<JourneyStats>('journey');
    if (cachedJourney) setJourneyStats(cachedJourney);
    const nextProgress = readCachedJourneyProgress();
    const nextEvents = readCachedActiveSkinEvents();
    setProgress(nextProgress);
    setSkinEvents(nextEvents);
    setStoredSkinId(readFishSkin(nextProgress.cleared, nextProgress.seed, nextEvents.freeSkinIds));
  }, []);

  const refreshSkinEvents = useCallback(async () => {
    const payload = await fetchActiveSkinEvents();
    setSkinEvents(payload);
    const cur = readCachedJourneyProgress();
    setStoredSkinId(readFishSkin(cur.cleared, cur.seed, payload.freeSkinIds));
  }, []);

  useEffect(() => {
    syncFromCache();
    void refreshSkinEvents();

    const onJourneyUpdated = (event: Event) => {
      const detail = (event as CustomEvent<JourneyStats>).detail;
      if (detail && typeof detail.seconds === 'number') {
        setJourneyStats(detail);
        const nextCleared = journeyState(detail.seconds).totalCleared;
        const nextSeed = typeof detail.seed === 'number' ? detail.seed : 0;
        const freeIds = readCachedActiveSkinEvents().freeSkinIds;
        setProgress({ cleared: nextCleared, seed: nextSeed });
        setStoredSkinId(readFishSkin(nextCleared, nextSeed, freeIds));
        return;
      }
      syncFromCache();
    };

    const onEventsUpdated = (event: Event) => {
      const detail = (event as CustomEvent<ActiveSkinEventsPayload>).detail ?? readCachedActiveSkinEvents();
      setSkinEvents(detail);
      const cur = readCachedJourneyProgress();
      setStoredSkinId(readFishSkin(cur.cleared, cur.seed, detail.freeSkinIds));
    };

    window.addEventListener(FISH_SKIN_CHANGE_EVENT, syncFromCache);
    window.addEventListener(JOURNEY_UPDATED_EVENT, onJourneyUpdated);
    window.addEventListener(SKIN_EVENTS_UPDATED_EVENT, onEventsUpdated);
    return () => {
      window.removeEventListener(FISH_SKIN_CHANGE_EVENT, syncFromCache);
      window.removeEventListener(JOURNEY_UPDATED_EVENT, onJourneyUpdated);
      window.removeEventListener(SKIN_EVENTS_UPDATED_EVENT, onEventsUpdated);
    };
  }, [refreshSkinEvents, syncFromCache]);

  const eventFreeSet = useMemo(() => new Set<string>(skinEvents.freeSkinIds), [skinEvents.freeSkinIds]);
  const activeSkinId = useMemo(
    () => resolveFishSkin(storedSkinId, progress.cleared, progress.seed, eventFreeSet),
    [storedSkinId, progress.cleared, progress.seed, eventFreeSet],
  );
  const activeSkin = useMemo(() => getFishSkin(activeSkinId), [activeSkinId]);
  const unlockedSkins = useMemo(
    () => getUnlockedFishSkins(progress.cleared, progress.seed, FISH_SKINS, eventFreeSet),
    [progress.cleared, progress.seed, eventFreeSet],
  );
  const nextLocked = useMemo(
    () => getNextLockedFishSkin(progress.cleared, progress.seed),
    [progress.cleared, progress.seed],
  );

  const selectSkin = useCallback(
    (id: FishSkinId) => {
      if (saveFishSkin(id, progress.cleared, progress.seed, eventFreeSet)) {
        setStoredSkinId(id);
        return true;
      }
      return false;
    },
    [progress.cleared, progress.seed, eventFreeSet],
  );

  const value = useMemo<SkinContextValue>(
    () => ({
      journeyStats,
      cleared: progress.cleared,
      seed: progress.seed,
      skinEvents,
      eventFreeSet,
      activeSkinId,
      activeSkin,
      unlockedSkins,
      nextLocked,
      selectSkin,
      refreshSkinEvents,
    }),
    [journeyStats, progress.cleared, progress.seed, skinEvents, eventFreeSet, activeSkinId, activeSkin, unlockedSkins, nextLocked, selectSkin, refreshSkinEvents],
  );

  return <SkinContext.Provider value={value}>{children}</SkinContext.Provider>;
}

export function useSkin(): SkinContextValue {
  const ctx = useContext(SkinContext);
  if (!ctx) {
    throw new Error('useSkin must be used within SkinProvider');
  }
  return ctx;
}
