import { NextResponse } from "next/server";
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

// ---------------------------------------------------------------------------
// Shared rate-limit helper backed by the Upstash Redis instance that Vercel
// provisioned via the Marketplace integration. Env var names differ between
// installs (the "KV_" prefix for Vercel Marketplace vs. "UPSTASH_REDIS_"
// for a direct Upstash setup), so we accept either.
//
// If no Redis credentials are configured (e.g. a local dev run without the
// integration linked), the limiter falls back to "always allow" so the app
// still works in development. In production on Vercel, the env vars are
// always present.
// ---------------------------------------------------------------------------

const redisUrl =
  process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
const redisToken =
  process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;

const redis =
  redisUrl && redisToken ? new Redis({ url: redisUrl, token: redisToken }) : null;

type Window = `${number} ${"s" | "m" | "h" | "d"}`;

/** Build a Ratelimit instance keyed by `prefix`. Returns null if Redis isn't
 *  configured; callers treat that as "allow, no limiting yet". */
export function createLimiter(
  prefix: string,
  requests: number,
  window: Window,
): Ratelimit | null {
  if (!redis) return null;
  return new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(requests, window),
    prefix: `ccn:rl:${prefix}`,
    analytics: false,
  });
}

/** Best-effort client IP extraction for serverless requests. Vercel sets
 *  x-forwarded-for; the left-most entry is the original caller. Falls back
 *  to a static string so the limiter still works (per-IP becomes global). */
export function getClientIp(request: Request): string {
  const xff = request.headers.get("x-forwarded-for");
  if (xff) {
    const first = xff.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = request.headers.get("x-real-ip");
  if (realIp) return realIp;
  return "unknown";
}

export type LimitResult =
  | { allowed: true }
  | { allowed: false; response: NextResponse };

/** Run the limiter; on reject, returns a ready-to-return 429 response with
 *  a Retry-After header. Limiter failures (Redis unreachable, etc.) fail
 *  OPEN — a transient outage must not break the site's forms. */
export async function enforceLimit(
  limiter: Ratelimit | null,
  key: string,
): Promise<LimitResult> {
  if (!limiter) return { allowed: true };
  try {
    const res = await limiter.limit(key);
    if (res.success) return { allowed: true };

    const retryAfter = Math.max(1, Math.ceil((res.reset - Date.now()) / 1000));
    return {
      allowed: false,
      response: NextResponse.json(
        {
          error:
            "You're submitting a little too fast. Please wait a moment and try again.",
        },
        {
          status: 429,
          headers: {
            "Retry-After": String(retryAfter),
            "X-RateLimit-Limit": String(res.limit),
            "X-RateLimit-Remaining": String(res.remaining),
            "X-RateLimit-Reset": String(res.reset),
          },
        },
      ),
    };
  } catch (err) {
    console.error(`Rate limiter error (prefix=${key}):`, err);
    return { allowed: true };
  }
}
