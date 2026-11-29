import { storageNamespace } from './brand';

// 本地显示缓存：进页面先用本地画出来，后台再校对（stale-while-revalidate）。
// 服务端是唯一权威，这里只存「显示值」，不做合并、不做对账——旧的对账逻辑就是麻烦源头。
const PREFIX = `${storageNamespace}:cache:`;

export function readCache<T>(key: string): T | null {
  if (typeof window === 'undefined') return null; // 静态预渲染时没有 window
  try {
    const raw = window.localStorage.getItem(PREFIX + key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export function writeCache(key: string, value: unknown): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    // 隐私模式 / 存储满：缓存写不进就算了，不影响功能。
  }
}
