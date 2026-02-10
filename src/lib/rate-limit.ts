/**
 * Simple in-memory rate limiter for API routes.
 * Resets every windowMs. Not suitable for multi-instance deploys.
 */

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const store = new Map<string, RateLimitEntry>();

// Cleanup old entries every 5 minutes
setInterval(() => {
  const now = Date.now();
  store.forEach((entry, key) => {
    if (now > entry.resetAt) {
      store.delete(key);
    }
  });
}, 5 * 60 * 1000);

export interface RateLimitConfig {
  windowMs: number; // Time window in ms
  maxRequests: number; // Max requests per window
}

export const RATE_LIMITS = {
  auth: { windowMs: 60_000, maxRequests: 10 },
  checkin: { windowMs: 60_000, maxRequests: 5 },
  quest: { windowMs: 10_000, maxRequests: 20 },
  leaderboard: { windowMs: 30_000, maxRequests: 10 },
  general: { windowMs: 60_000, maxRequests: 60 },
} as const;

/**
 * Check rate limit. Returns { allowed, remaining, resetIn }.
 */
export function checkRateLimit(
  key: string,
  config: RateLimitConfig
): { allowed: boolean; remaining: number; resetInMs: number } {
  const now = Date.now();
  let entry = store.get(key);

  if (!entry || now > entry.resetAt) {
    entry = { count: 0, resetAt: now + config.windowMs };
    store.set(key, entry);
  }

  entry.count++;

  const allowed = entry.count <= config.maxRequests;
  const remaining = Math.max(0, config.maxRequests - entry.count);
  const resetInMs = Math.max(0, entry.resetAt - now);

  return { allowed, remaining, resetInMs };
}

/**
 * Rate limit middleware helper for Next.js route handlers.
 */
export function rateLimitResponse(key: string, config: RateLimitConfig) {
  const result = checkRateLimit(key, config);
  if (!result.allowed) {
    return new Response(
      JSON.stringify({ error: "Too many requests", retryAfterMs: result.resetInMs }),
      {
        status: 429,
        headers: {
          "Content-Type": "application/json",
          "Retry-After": Math.ceil(result.resetInMs / 1000).toString(),
        },
      }
    );
  }
  return null;
}
