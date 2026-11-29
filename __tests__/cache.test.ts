import { describe, expect, it } from 'vitest';
import { readCache, writeCache } from '@/lib/cache';

describe('display cache', () => {
  it('returns null and never throws without window', () => {
    expect(readCache('counters')).toBeNull();
    expect(() => writeCache('counters', [])).not.toThrow();
  });

  it('round-trips through localStorage when window exists', () => {
    const store = new Map<string, string>();
    (globalThis as { window?: unknown }).window = {
      localStorage: {
        getItem: (k: string) => store.get(k) ?? null,
        setItem: (k: string, v: string) => { store.set(k, v); },
      },
    };
    try {
      expect(readCache('counters')).toBeNull();
      writeCache('counters', [{ id: 'a', total: 3 }]);
      expect(readCache('counters')).toEqual([{ id: 'a', total: 3 }]);
    } finally {
      delete (globalThis as { window?: unknown }).window;
    }
  });
});
