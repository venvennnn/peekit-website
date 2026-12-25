import type { APIRoute } from "astro";
import { pageUrl, resolvedSite } from "../config";

export const GET: APIRoute = () => {
  const current = resolvedSite();
  const lines = ["User-agent: *", "Allow: /"];
  if (current.url) {
    lines.push(`Sitemap: ${pageUrl("/sitemap.xml", current.url)}`);
  }
  return new Response(`${lines.join("\n")}\n`, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
};
