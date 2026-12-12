import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Allow our higher-quality preset alongside the default 75
    qualities: [75, 90, 95],
  },
  poweredByHeader: false,
  async headers() {
    // Content-Security-Policy — restricts WHERE scripts, styles, frames and
    // network calls can come from. Any attempt to load a resource from an
    // unlisted host (e.g. an injected tracker) is blocked by the browser.
    //
    // 'unsafe-inline' remains on script-src because Next.js emits inline
    // bootstrap scripts without nonces by default. A nonce-based CSP is a
    // follow-up; this policy still blocks loading from unknown hosts.
    const csp = [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' 'unsafe-eval' " +
        "https://www.googletagmanager.com https://www.google-analytics.com " +
        "https://connect.facebook.net " +
        "https://us.i.posthog.com https://eu.i.posthog.com " +
        "https://us-assets.i.posthog.com https://eu-assets.i.posthog.com " +
        "https://js.stripe.com " +
        "https://va.vercel-scripts.com",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' data: https://fonts.gstatic.com",
      "img-src 'self' data: blob: https:",
      "media-src 'self' blob: https:",
      "connect-src 'self' " +
        "https://*.supabase.co wss://*.supabase.co " +
        "https://api.stripe.com " +
        "https://*.google-analytics.com https://www.google-analytics.com " +
        "https://analytics.google.com https://*.googletagmanager.com " +
        "https://www.facebook.com https://connect.facebook.net " +
        "https://*.i.posthog.com " +
        "https://*.bunnycdn.com https://*.b-cdn.net " +
        "https://va.vercel-scripts.com https://vitals.vercel-insights.com",
      "frame-src https://js.stripe.com https://hooks.stripe.com " +
        "https://checkout.stripe.com https://iframe.mediadelivery.net",
      "worker-src 'self' blob:",
      "frame-ancestors 'self'",
      "base-uri 'self'",
      "object-src 'none'",
      "form-action 'self' https://checkout.stripe.com",
    ].join("; ");

    return [
      {
        source: "/:path*",
        headers: [
          // Nobody can show this site inside their own page (click-jacking).
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Content-Security-Policy", value: csp },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(self \"https://checkout.stripe.com\")" },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
        ],
      },
    ];
  },
  async redirects() {
    return [
      // Old Wix booking service pages
      { source: "/service-page/1on1-or-2on1-training", destination: "/programs#1on1", permanent: true },
      { source: "/service-page/small-group-training-3-6-athletes", destination: "/programs#small-group", permanent: true },
      { source: "/service-page/team-training-max-12-athletes", destination: "/programs#team", permanent: true },
      { source: "/service-page/video-game-analysis", destination: "/programs#video-analysis", permanent: true },
      { source: "/service-page/online-training-mentoring", destination: "/programs#online", permanent: true },
      // Old Wix blog post URLs (Wix uses /post/<slug>)
      { source: "/post/mahalia-cassidy-one-of-the-fittest-players-in-suncorp-super-netball", destination: "/blog/mahalia-cassidy-fittest-player", permanent: true },
      { source: "/post/recovery-nutrition-101", destination: "/blog/recovery-nutrition-101", permanent: true },
      { source: "/post/the-rise-of-reilley-batcheldor", destination: "/blog/rise-of-reilley-batcheldor", permanent: true },
      { source: "/post/laura-clemesha-role-of-a-goal-keeper-and-how-to-combat-a-tall-shooter", destination: "/blog", permanent: true },
      { source: "/blog/laura-clemesha-goal-keeper", destination: "/blog", permanent: true },
      { source: "/blog/coming-back-from-an-acl-injury", destination: "/blog", permanent: true },
      { source: "/post/the-biggest-behavioural-change-that-led-to-my-selection-in-high-performance-programs", destination: "/blog/behavioural-change-high-performance", permanent: true },
      { source: "/post/your-start-does-not-determine-how-you-are-going-to-finish", destination: "/blog/your-start-does-not-determine-your-finish", permanent: true },
      { source: "/post/the-craft-of-a-goal-keeper", destination: "/blog/craft-of-a-goal-keeper", permanent: true },
      { source: "/post/netball-recovery-from-a-sports-physio-perspective", destination: "/blog/netball-recovery-physio", permanent: true },
      // Old Wix navigation pages
      { source: "/book-online", destination: "/book", permanent: true },
      { source: "/courses", destination: "/programs", permanent: true },
      { source: "/webinars", destination: "/programs", permanent: true },
      { source: "/plans-pricing", destination: "/programs", permanent: true },
      { source: "/testamonials-1", destination: "/#testimonials", permanent: true },
      { source: "/testimonials", destination: "/#testimonials", permanent: true },
      { source: "/terms-and-conditions", destination: "/terms", permanent: true },
      { source: "/privacy-policy", destination: "/privacy", permanent: true },
    ];
  },
};

export default nextConfig;
