import type { APIRoute } from "astro";
import { normalizeCanonicalUrl } from "../utils/seo";

export const prerender = true;

export const GET: APIRoute = ({ site }) => {
  const sitemapUrl = normalizeCanonicalUrl("/sitemap.xml", site);

  const robotsTxt = `User-agent: *
Allow: /
Disallow: /admin
Disallow: /admin/
Disallow: /api/

Sitemap: ${sitemapUrl}
`;

  return new Response(robotsTxt, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
    },
  });
};

