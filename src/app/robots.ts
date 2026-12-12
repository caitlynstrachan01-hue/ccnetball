import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        // Keep private areas and post-payment landing pages out of Google.
        // Those URLs may carry session ids or participant ids that we never
        // want crawled, linked to, or cached.
        disallow: [
          "/account",
          "/admin",
          "/api/",
          "/trials/success",
          "/trials/cancelled",
          "/shop/success",
          "/shop/cancelled",
          "/library",
          "/login",
        ],
      },
    ],
    sitemap: "https://ccnetball.com/sitemap.xml",
    host: "https://ccnetball.com",
  };
}
