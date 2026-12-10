import { writeCache } from './cache';
import type { JourneyStats } from './journey-stats';

export const JOURNEY_UPDATED_EVENT = 'buddha:journey-updated';

export function publishJourneyStats(stats: JourneyStats): void {
  writeCache('journey', stats);
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent<JourneyStats>(JOURNEY_UPDATED_EVENT, { detail: stats }));
}

/**
 * 静默同步西游修行统计：遇到 401 或网络错误时只返回 null，
 * 不触发 api() 的全局跳转 /login，防止匿名访问 /discover 时被踢出。
 */
export async function refreshJourneyStats(): Promise<JourneyStats | null> {
  if (typeof window === 'undefined') return null;
  try {
    const res = await fetch('/api/journey', { credentials: 'same-origin' });
    if (!res.ok) return null;
    const data = (await res.json().catch(() => null)) as JourneyStats | null;
    if (!data || typeof data.seconds !== 'number') return null;
    publishJourneyStats(data);
    return data;
  } catch {
    return null;
  }
}
