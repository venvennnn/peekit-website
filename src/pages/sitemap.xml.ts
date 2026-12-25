import type { APIRoute } from "astro";
import { pageUrl, resolvedSite } from "../config";

const paths = ["/", "/privacy", "/terms", "/refunds", "/support"];

export const GET: APIRoute = () => {
  const current = resolvedSite();
  const urls = paths
    .map((path) => {
      const loc = current.url ? pageUrl(path, current.url) : path;
      return `  <url><loc>${loc}</loc></url>`;
    })
    .join("\n");
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
  return new Response(body, {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
};
