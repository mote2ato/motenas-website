import { absoluteUrl } from "./seo.ts";

/**
 * When each page's template (copy, structure, structured data) last changed
 * in code. A page's <lastmod> is the latest of this and the CMS updated_at of
 * every entry it shows, so both code and content edits move it forward.
 * Bump the date here when you change a page's template.
 */
export const TEMPLATE_UPDATED: Record<string, string> = {
	"/": "2026-11-30T00:00:00.000Z",
	"/news": "2026-11-30T00:00:00.000Z",
	"/service": "2026-11-30T00:00:00.000Z",
	"/about": "2026-11-30T00:00:00.000Z",
	"/access": "2026-11-30T00:00:00.000Z",
	"/contact": "2026-11-30T00:00:00.000Z",
};

type DateLike = Date | string | null | undefined;

/** Latest of the given dates as an ISO string, or undefined if none is valid. */
export function latest(...dates: DateLike[]): string | undefined {
	let best: number | undefined;
	for (const date of dates) {
		if (!date) continue;
		const time = (typeof date === "string" ? new Date(date) : date).getTime();
		if (!Number.isNaN(time) && (best === undefined || time > best)) best = time;
	}
	return best === undefined ? undefined : new Date(best).toISOString();
}

export type SitemapUrl = { path: string; lastmod?: string };

function escapeXml(value: string): string {
	return value
		.replace(/&/g, "&amp;")
		.replace(/</g, "&lt;")
		.replace(/>/g, "&gt;")
		.replace(/"/g, "&quot;")
		.replace(/'/g, "&apos;");
}

export function urlsetXml(urls: SitemapUrl[]): string {
	const lines = [
		'<?xml version="1.0" encoding="UTF-8"?>',
		'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
	];
	for (const { path, lastmod } of urls) {
		lines.push("  <url>");
		lines.push(`    <loc>${escapeXml(absoluteUrl(path))}</loc>`);
		if (lastmod) lines.push(`    <lastmod>${escapeXml(lastmod)}</lastmod>`);
		lines.push("  </url>");
	}
	lines.push("</urlset>");
	return lines.join("\n");
}

export function sitemapIndexXml(sitemaps: SitemapUrl[]): string {
	const lines = [
		'<?xml version="1.0" encoding="UTF-8"?>',
		'<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
	];
	for (const { path, lastmod } of sitemaps) {
		lines.push("  <sitemap>");
		lines.push(`    <loc>${escapeXml(absoluteUrl(path))}</loc>`);
		if (lastmod) lines.push(`    <lastmod>${escapeXml(lastmod)}</lastmod>`);
		lines.push("  </sitemap>");
	}
	lines.push("</sitemapindex>");
	return lines.join("\n");
}

export const XML_HEADERS = {
	"Content-Type": "application/xml; charset=utf-8",
	"Cache-Control": "public, max-age=3600",
};
