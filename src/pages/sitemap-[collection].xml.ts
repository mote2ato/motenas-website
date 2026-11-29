import type { APIRoute } from "astro";
import { urlsetXml, XML_HEADERS } from "../lib/sitemap";
import { loadSitemapUrls } from "../lib/sitemap-data";

// Replaces EmDash's per-collection sitemaps. sitemap-pages.xml also lists the
// home page and /news, which are not entries of the pages collection.
export const prerender = false;

export const GET: APIRoute = async ({ params }) => {
	const name = params.collection;
	if (name !== "pages" && name !== "news") {
		return new Response("<!-- Sitemap not found -->", {
			status: 404,
			headers: { "Content-Type": "application/xml; charset=utf-8" },
		});
	}
	const urls = await loadSitemapUrls();
	return new Response(urlsetXml(urls[name]), { headers: XML_HEADERS });
};
