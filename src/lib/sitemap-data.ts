import { getEmDashCollection } from "emdash";
import { latest, type SitemapUrl, TEMPLATE_UPDATED } from "./sitemap";

const PAGE_ORDER = ["service", "about", "access", "contact"];

type Entry = { id: string; data: { updatedAt?: Date | null; seo?: { noIndex?: boolean } | null } };
const indexable = (entry: Entry) => !entry.data.seo?.noIndex;

/**
 * URLs for the sitemaps, with <lastmod> taken from the CMS updated_at of the
 * entries each page shows (and the template date in TEMPLATE_UPDATED).
 * The blog is left out while it is empty and noindexed; so is /privacy.
 */
export async function loadSitemapUrls(): Promise<{ pages: SitemapUrl[]; news: SitemapUrl[] }> {
	const [pagesResult, servicesResult, newsResult] = await Promise.all([
		getEmDashCollection("pages", { limit: 100 }),
		getEmDashCollection("services", { limit: 100 }),
		getEmDashCollection("news", { orderBy: { published_at: "desc" }, limit: 1000 }),
	]);

	const servicesUpdated = latest(...servicesResult.entries.map((entry) => entry.data.updatedAt));
	const newsEntries = (newsResult.entries as unknown as Entry[]).filter(indexable);
	const newsUpdated = latest(...newsEntries.map((entry) => entry.data.updatedAt));

	const pageEntries = (pagesResult.entries as unknown as Entry[])
		.filter(indexable)
		.filter((entry) => entry.id !== "home")
		.toSorted((a, b) => {
			const ai = PAGE_ORDER.indexOf(a.id);
			const bi = PAGE_ORDER.indexOf(b.id);
			return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
		});

	const pages: SitemapUrl[] = [
		// The home page shows the services and the latest news.
		{ path: "/", lastmod: latest(TEMPLATE_UPDATED["/"], servicesUpdated, newsUpdated) },
		...pageEntries.map((entry) => {
			const path = `/${entry.id}`;
			return {
				path,
				lastmod: latest(
					entry.data.updatedAt,
					TEMPLATE_UPDATED[path],
					// /service lists every service entry.
					entry.id === "service" ? servicesUpdated : undefined,
				),
			};
		}),
		{ path: "/news", lastmod: latest(TEMPLATE_UPDATED["/news"], newsUpdated) },
	];

	const news: SitemapUrl[] = newsEntries.map((entry) => ({
		path: `/news/${entry.id}`,
		lastmod: latest(entry.data.updatedAt),
	}));

	return { pages, news };
}
