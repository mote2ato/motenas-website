import type { APIRoute } from "astro";
import { latest, sitemapIndexXml, XML_HEADERS } from "../lib/sitemap";
import { loadSitemapUrls } from "../lib/sitemap-data";

// Replaces EmDash's generated index: every URL is built from SITE_URL.
export const prerender = false;

export const GET: APIRoute = async () => {
	const { pages, news } = await loadSitemapUrls();
	const sitemaps = [{ path: "/sitemap-pages.xml", lastmod: latest(...pages.map((url) => url.lastmod)) }];
	if (news.length > 0) {
		sitemaps.push({ path: "/sitemap-news.xml", lastmod: latest(...news.map((url) => url.lastmod)) });
	}
	return new Response(sitemapIndexXml(sitemaps), { headers: XML_HEADERS });
};
