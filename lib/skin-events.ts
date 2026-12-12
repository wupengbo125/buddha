import { storageNamespace } from './brand';
import { isFishSkin, type FishSkinId } from './fish-skins';

export interface SkinEvent {
  id: string;
  title: string;
  skinIds: FishSkinId[];
  startsAt: string;
  endsAt: string;
  enabled: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ActiveSkinEvent {
  id: string;
  title: string;
  skinIds: FishSkinId[];
  startsAt: string;
  endsAt: string;
}

export interface ActiveSkinEventsPayload {
  events: ActiveSkinEvent[];
  freeSkinIds: FishSkinId[];
}

export interface SkinEventRow {
  id: string;
  title: string;
  skin_ids: string;
  starts_at: string;
  ends_at: string;
  enabled: number;
  created_at: string;
  updated_at: string;
}

export const SKIN_EVENTS_CACHE_KEY = `${storageNamespace}:active-skin-events`;
export const SKIN_EVENTS_UPDATED_EVENT = `${storageNamespace}:skin-events-updated`;

export function parseSkinIds(raw: unknown): FishSkinId[] {
  let list: unknown[] = [];
  if (Array.isArray(raw)) {
    list = raw;
  } else if (typeof raw === 'string') {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) list = parsed;
    } catch {
      list = [];
    }
  }
  const seen = new Set<FishSkinId>();
  const out: FishSkinId[] = [];
  for (const item of list) {
    if (isFishSkin(item) && !seen.has(item)) {
      seen.add(item);
      out.push(item);
    }
  }
  return out;
}

export function rowToSkinEvent(row: SkinEventRow): SkinEvent {
  return {
    id: row.id,
    title: row.title,
    skinIds: parseSkinIds(row.skin_ids),
    startsAt: row.starts_at,
    endsAt: row.ends_at,
    enabled: row.enabled === 1,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function isSkinEventActive(
  event: Pick<SkinEvent, 'enabled' | 'startsAt' | 'endsAt'>,
  nowMs = Date.now(),
): boolean {
  if (!event.enabled) return false;
  const start = Date.parse(event.startsAt);
  const end = Date.parse(event.endsAt);
  if (!Number.isFinite(start) || !Number.isFinite(end)) return false;
  return start <= nowMs && nowMs < end;
}

export function buildActiveSkinEventsPayload(
  events: readonly SkinEvent[],
  nowMs = Date.now(),
): ActiveSkinEventsPayload {
  const active: ActiveSkinEvent[] = [];
  const freeSet = new Set<FishSkinId>();
  for (const ev of events) {
    if (!isSkinEventActive(ev, nowMs)) continue;
    active.push({
      id: ev.id,
      title: ev.title,
      skinIds: ev.skinIds,
      startsAt: ev.startsAt,
      endsAt: ev.endsAt,
    });
    for (const id of ev.skinIds) freeSet.add(id);
  }
  return { events: active, freeSkinIds: Array.from(freeSet) };
}

export function readCachedActiveSkinEvents(nowMs = Date.now()): ActiveSkinEventsPayload {
  if (typeof window === 'undefined') return { events: [], freeSkinIds: [] };
  try {
    const raw = window.localStorage.getItem(SKIN_EVENTS_CACHE_KEY);
    if (!raw) return { events: [], freeSkinIds: [] };
    const parsed = JSON.parse(raw) as { events?: ActiveSkinEvent[] };
    if (!Array.isArray(parsed?.events)) return { events: [], freeSkinIds: [] };
    const valid: ActiveSkinEvent[] = [];
    const freeSet = new Set<FishSkinId>();
    for (const ev of parsed.events) {
      if (!ev || typeof ev.id !== 'string' || typeof ev.title !== 'string') continue;
      const start = Date.parse(ev.startsAt);
      const end = Date.parse(ev.endsAt);
      if (!Number.isFinite(start) || !Number.isFinite(end) || !(start <= nowMs && nowMs < end)) continue;
      const skinIds = parseSkinIds(ev.skinIds);
      valid.push({ id: ev.id, title: ev.title, skinIds, startsAt: ev.startsAt, endsAt: ev.endsAt });
      for (const id of skinIds) freeSet.add(id);
    }
    return { events: valid, freeSkinIds: Array.from(freeSet) };
  } catch {
    return { events: [], freeSkinIds: [] };
  }
}

export function saveCachedActiveSkinEvents(payload: ActiveSkinEventsPayload): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SKIN_EVENTS_CACHE_KEY, JSON.stringify(payload));
  } catch {
    /* 忽略配额错误 */
  }
  window.dispatchEvent(new CustomEvent(SKIN_EVENTS_UPDATED_EVENT, { detail: payload }));
}

export async function fetchActiveSkinEvents(): Promise<ActiveSkinEventsPayload> {
  try {
    const res = await fetch('/api/skin-events', { credentials: 'same-origin', cache: 'no-store' });
    if (!res.ok) return readCachedActiveSkinEvents();
    const data = (await res.json()) as Partial<ActiveSkinEventsPayload>;
    const events = Array.isArray(data.events)
      ? data.events.map((ev) => ({
          id: String(ev.id),
          title: String(ev.title),
          skinIds: parseSkinIds(ev.skinIds),
          startsAt: String(ev.startsAt),
          endsAt: String(ev.endsAt),
        }))
      : [];
    const freeSet = new Set<FishSkinId>();
    for (const ev of events) {
      for (const id of ev.skinIds) freeSet.add(id);
    }
    const payload: ActiveSkinEventsPayload = { events, freeSkinIds: Array.from(freeSet) };
    saveCachedActiveSkinEvents(payload);
    return payload;
  } catch {
    return readCachedActiveSkinEvents();
  }
}
