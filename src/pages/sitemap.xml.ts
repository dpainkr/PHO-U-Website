/**
 * Sơ đồ web (sitemap) cho Google / Naver: tự liệt kê mọi trang × mọi ngôn ngữ.
 * Thêm trang mới: thêm đường dẫn vào PAGES.
 */
import type { APIRoute } from "astro";
import { LANGS, DEFAULT, href } from "../lib/i18n";

const PAGES = ["", "menu/", "about/", "contact/"];

export const GET: APIRoute = ({ site = new URL("http://localhost:4321") }) => {
  const abs = (p: string) => new URL(p, site).href;
  const urls = PAGES.flatMap((page) =>
    LANGS.map((lang) => {
      const alts = LANGS.map((l) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${abs(href(l, page))}"/>`).join("\n");
      return `  <url>
    <loc>${abs(href(lang, page))}</loc>
${alts}
    <xhtml:link rel="alternate" hreflang="x-default" href="${abs(href(DEFAULT, page))}"/>
  </url>`;
    }),
  );
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join("\n")}
</urlset>
`;
  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
};
