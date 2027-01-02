/** robots.txt: cho phép mọi máy tìm kiếm đọc web, và chỉ đường tới sitemap. */
import type { APIRoute } from "astro";
import { BASE } from "../lib/i18n";

export const GET: APIRoute = ({ site = new URL("http://localhost:4321") }) =>
  new Response(`User-agent: *\nAllow: /\n\nSitemap: ${new URL(`${BASE}sitemap.xml`, site).href}\n`, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
