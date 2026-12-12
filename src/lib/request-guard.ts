// ---------------------------------------------------------------------------
// Small request-layer helpers for defence-in-depth checks on write endpoints.
// ---------------------------------------------------------------------------

/** Hosts that are allowed to POST to the site's checkout endpoints. */
const ALLOWED_ORIGINS = new Set<string>([
  "https://ccnetball.com",
  "https://www.ccnetball.com",
]);

/**
 * Lightweight CSRF defence: if a browser sent us an Origin header, it must
 * match one of the site's own hosts. Absent Origin passes through — some
 * tools (and some client fetch flows) don't send one, and these endpoints
 * are also auth-gated, so this is a belt-and-braces check, not the sole
 * line of defence. Vercel preview URLs (`<slug>.vercel.app`) pass so test
 * deployments still work; localhost passes in non-production builds.
 */
export function allowedOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  if (ALLOWED_ORIGINS.has(origin)) return true;
  if (/^https:\/\/[a-z0-9-]+\.vercel\.app$/i.test(origin)) return true;
  if (process.env.NODE_ENV !== "production" && origin.startsWith("http://localhost")) {
    return true;
  }
  return false;
}
