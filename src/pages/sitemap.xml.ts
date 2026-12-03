import type { APIRoute } from "astro";
import { normalizeCanonicalUrl, parseSpanishDateToISO } from "../utils/seo";

export const prerender = true;

interface SitemapEntry {
  path: string;
  lastmod?: string;
  changefreq: "daily" | "weekly" | "monthly" | "yearly";
  priority: string;
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export const GET: APIRoute = ({ site }) => {
  const today = new Date().toISOString().slice(0, 10);

  const rawPosts = import.meta.glob("../content/blog/*.md", { eager: true });
  const blogEntries: SitemapEntry[] = Object.entries(rawPosts)
    .map(([filePath, post]: [string, any]) => {
      const slug = filePath.split("/").pop()?.replace(/\.md$/, "");
      if (!slug) return null;
      const lastmod = parseSpanishDateToISO(post?.frontmatter?.date) || today;
      return {
        path: `/blog/${slug}`,
        lastmod,
        changefreq: "monthly" as const,
        priority: "0.7",
      };
    })
    .filter((entry): entry is SitemapEntry => entry !== null)
    .sort((a, b) => (b.lastmod || "").localeCompare(a.lastmod || ""));

  const latestBlogDate = blogEntries[0]?.lastmod || today;

  const staticEntries: SitemapEntry[] = [
    {
      path: "/",
      lastmod: today,
      changefreq: "weekly",
      priority: "1.0",
    },
    {
      path: "/blog",
      lastmod: latestBlogDate,
      changefreq: "weekly",
      priority: "0.8",
    },
    {
      path: "/politica-de-privacidad",
      lastmod: "2026-03-01",
      changefreq: "yearly",
      priority: "0.3",
    },
  ];

  const entries = [...staticEntries, ...blogEntries];

  const urlsXml = entries
    .map((entry) => {
      const loc = escapeXml(normalizeCanonicalUrl(entry.path, site));
      const lastmodTag = entry.lastmod
        ? `\n    <lastmod>${escapeXml(entry.lastmod)}</lastmod>`
        : "";
      return `  <url>
    <loc>${loc}</loc>${lastmodTag}
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>
  </url>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlsXml}
</urlset>
`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
    },
  });
};

