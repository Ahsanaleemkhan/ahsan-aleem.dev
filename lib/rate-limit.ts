interface RateLimitOptions {
  windowMs: number;
  max: number;
}

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

export interface RateLimitResult {
  allowed: boolean;
  retryAfterSec: number;
  remaining: number;
}

const RATE_LIMIT_STORE_KEY = "__portfolioRateLimitStore";

type GlobalWithRateLimitStore = typeof globalThis & {
  [RATE_LIMIT_STORE_KEY]?: Map<string, RateLimitEntry>;
};

const globalWithStore = globalThis as GlobalWithRateLimitStore;
const store = globalWithStore[RATE_LIMIT_STORE_KEY] ?? new Map<string, RateLimitEntry>();

if (!globalWithStore[RATE_LIMIT_STORE_KEY]) {
  globalWithStore[RATE_LIMIT_STORE_KEY] = store;
}

function cleanupExpiredEntries(now: number): void {
  if (store.size < 1000) return;

  for (const [key, entry] of store.entries()) {
    if (entry.resetAt <= now) {
      store.delete(key);
    }
  }
}

export function consumeRateLimit(key: string, options: RateLimitOptions): RateLimitResult {
  const now = Date.now();
  cleanupExpiredEntries(now);

  const existing = store.get(key);
  let entry: RateLimitEntry;

  if (!existing || existing.resetAt <= now) {
    entry = {
      count: 0,
      resetAt: now + options.windowMs,
    };
  } else {
    entry = existing;
  }

  if (entry.count >= options.max) {
    return {
      allowed: false,
      retryAfterSec: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)),
      remaining: 0,
    };
  }

  entry.count += 1;
  store.set(key, entry);

  return {
    allowed: true,
    retryAfterSec: 0,
    remaining: Math.max(0, options.max - entry.count),
  };
}

export function resetRateLimit(key: string): void {
  store.delete(key);
}

export function getClientIp(req: Request): string {
  const forwardedFor = req.headers.get("x-forwarded-for");
  if (forwardedFor) {
    const first = forwardedFor.split(",")[0]?.trim();
    if (first) return first;
  }

  const realIp = req.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;

  return "unknown";
}
