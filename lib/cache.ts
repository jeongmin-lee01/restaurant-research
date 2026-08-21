import type { Restaurant } from "@/types/restaurant";

// PRD §5.2 "대안": DB 없이 서버 메모리에 TTL(24시간) 캐시를 두고 원본 API를 프록시한다.
// 주의: 이 캐시는 Node 프로세스 하나에 저장되는 메모리이므로 서버가 재시작되면 비워진다.
const DEFAULT_TTL_MS = 24 * 60 * 60 * 1000;

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

const store = new Map<string, CacheEntry<unknown>>();
const restaurantById = new Map<string, Restaurant>();

export function getCached<T>(key: string): T | undefined {
  const entry = store.get(key);
  if (!entry) return undefined;
  if (Date.now() > entry.expiresAt) {
    store.delete(key);
    return undefined;
  }
  return entry.value as T;
}

export function setCached<T>(key: string, value: T, ttlMs = DEFAULT_TTL_MS): void {
  store.set(key, { value, expiresAt: Date.now() + ttlMs });
}

export function indexRestaurants(items: Restaurant[]): void {
  for (const item of items) {
    restaurantById.set(item.id, item);
  }
}

export function getRestaurantById(id: string): Restaurant | undefined {
  return restaurantById.get(id);
}
