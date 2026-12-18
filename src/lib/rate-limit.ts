import { sql } from "@/lib/db";

type MemoryBucket = { count: number; resetAt: number };

const memoryBuckets = new Map<string, MemoryBucket>();

async function rateLimitDb(
  key: string,
  { limit, windowMs }: { limit: number; windowMs: number },
): Promise<{ ok: true } | { ok: false; retryAfterSec: number }> {
  const windowSec = Math.max(1, Math.ceil(windowMs / 1000));
  const rows = await sql<{ hit_count: number; reset_at: Date | string }>(
    `insert into rate_limit_buckets (bucket_key, hit_count, reset_at)
     values ($1, 1, now() + make_interval(secs => $2))
     on conflict (bucket_key) do update
     set
       hit_count = case
         when rate_limit_buckets.reset_at <= now() then 1
         else rate_limit_buckets.hit_count + 1
       end,
       reset_at = case
         when rate_limit_buckets.reset_at <= now()
           then now() + make_interval(secs => $2)
         else rate_limit_buckets.reset_at
       end
     returning hit_count, reset_at`,
    [key, windowSec],
  );
  const row = rows[0];
  if (!row) return { ok: true };
  if (row.hit_count > limit) {
    const resetAt = new Date(row.reset_at).getTime();
    return {
      ok: false,
      retryAfterSec: Math.max(1, Math.ceil((resetAt - Date.now()) / 1000)),
    };
  }
  return { ok: true };
}

function rateLimitMemory(
  key: string,
  { limit, windowMs }: { limit: number; windowMs: number },
): { ok: true } | { ok: false; retryAfterSec: number } {
  const now = Date.now();
  const existing = memoryBuckets.get(key);
  if (!existing || existing.resetAt <= now) {
    memoryBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return { ok: true };
  }
  if (existing.count >= limit) {
    return {
      ok: false,
      retryAfterSec: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
    };
  }
  existing.count += 1;
  return { ok: true };
}

/**
 * Shared rate limit.
 * With DATABASE_URL: Postgres only (no silent memory fallback).
 * Without DATABASE_URL: in-memory for local/dev.
 */
export async function rateLimit(
  key: string,
  opts: { limit: number; windowMs: number },
): Promise<{ ok: true } | { ok: false; retryAfterSec: number }> {
  if (process.env.DATABASE_URL?.trim()) {
    return rateLimitDb(key, opts);
  }
  return rateLimitMemory(key, opts);
}

/**
 * Client bucket key for rate limits.
 * Never trust the leftmost X-Forwarded-For value (callers can spoof it).
 * Prefer proxy-set X-Real-IP, then the rightmost XFF hop (closest to our edge).
 */
export function clientKeyFromHeaders(headerStore: {
  get(name: string): string | null;
}): string {
  const realIp = headerStore.get("x-real-ip")?.trim();
  if (realIp) return realIp;

  const forwarded = headerStore.get("x-forwarded-for");
  if (forwarded) {
    const hops = forwarded
      .split(",")
      .map((part) => part.trim())
      .filter(Boolean);
    const edgeHop = hops[hops.length - 1];
    if (edgeHop) return edgeHop;
  }

  return "unknown";
}

export function clientKeyFromRequest(request: Request): string {
  return clientKeyFromHeaders({
    get: (name) => request.headers.get(name),
  });
}
