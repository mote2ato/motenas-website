import { COMPANY, REPRESENTATIVE } from "./company.ts";

/**
 * The one public origin of the site. Canonical URLs, Open Graph, JSON-LD,
 * sitemaps, RSS and llms.txt are built from this, never from the request
 * URL, so a request that reaches the app on another host (www, workers.dev,
 * a preview) still points search engines at https://motenas.co.jp.
 */
export const SITE_URL = "https://motenas.co.jp";
export const SITE_HOST = new URL(SITE_URL).host;

/** Absolute URL on the canonical origin. `absoluteUrl("/service")` */
export function absoluteUrl(path = "/"): string {
	return new URL(path, `${SITE_URL}/`).href;
}

export const ORGANIZATION_ID = `${SITE_URL}/#organization`;
export const PERSON_ID = `${SITE_URL}/about#representative`;

export type Crumb = { href: string; label: string };

/** BreadcrumbList matching the visible trail: Home, then each crumb. */
export function breadcrumbJsonLd(crumbs: Crumb[]) {
	const items = [{ href: "/", label: "Home" }, ...crumbs];
	return {
		"@context": "https://schema.org",
		"@type": "BreadcrumbList",
		itemListElement: items.map((crumb, i) => ({
			"@type": "ListItem",
			position: i + 1,
			name: crumb.label,
			item: absoluteUrl(crumb.href),
		})),
	};
}

export function postalAddressJsonLd() {
	return {
		"@type": "PostalAddress",
		postalCode: COMPANY.postalCode.replace("〒", ""),
		addressRegion: COMPANY.region,
		addressLocality: COMPANY.locality,
		streetAddress: COMPANY.street,
		addressCountry: "JP",
	};
}

/** The representative as a Person node, with the portrait as an absolute URL. */
export function personJsonLd() {
	return {
		"@type": "Person",
		"@id": PERSON_ID,
		name: REPRESENTATIVE.name,
		jobTitle: REPRESENTATIVE.jobTitle,
		image: absoluteUrl(REPRESENTATIVE.image),
		url: absoluteUrl("/about"),
		worksFor: { "@id": ORGANIZATION_ID },
		knowsAbout: [...REPRESENTATIVE.knowsAbout],
	};
}

/** The company as a ProfessionalService (a subtype of Organization). */
export function organizationJsonLd() {
	return {
		"@context": "https://schema.org",
		"@type": "ProfessionalService",
		"@id": ORGANIZATION_ID,
		name: COMPANY.name,
		alternateName: COMPANY.nameEn,
		url: absoluteUrl("/"),
		logo: absoluteUrl("/icon-512.png"),
		image: absoluteUrl("/images/a001-1900.jpg"),
		description:
			"さいたま市大宮区を拠点とするマーケティングコンサルティング会社。中小企業・ひとり起業家向けにAI導入支援、起業コンサルティング、新規事業向けデザインを提供。",
		foundingDate: COMPANY.foundingDate,
		founder: personJsonLd(),
		address: postalAddressJsonLd(),
		areaServed: [
			{ "@type": "City", name: "さいたま市" },
			{ "@type": "State", name: "埼玉県" },
			{ "@type": "Country", name: "JP" },
		],
		openingHoursSpecification: [
			{
				"@type": "OpeningHoursSpecification",
				dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
				opens: "10:00",
				closes: "19:00",
			},
		],
		sameAs: [...COMPANY.sameAs],
	};
}

/**
 * Page titles and descriptions used when the page's SEO panel is empty.
 * The SEO panel in the admin still wins when an editor fills it in.
 */
export const PAGE_SEO: Record<string, { title: string; description: string }> = {
	service: {
		title: "AI導入支援・起業コンサルティング・デザイン｜事業内容｜株式会社もてなす",
		description:
			"さいたま市大宮区の株式会社もてなすは、中小企業・ひとり起業家向けにAI導入支援、起業コンサルティング、新規事業向けデザインを提供しています。業務分析から定着、事業計画、ロゴやWeb制作まで一貫して支援します。無料相談を受付中です。",
	},
	about: {
		title: "会社案内（さいたま市大宮区）｜株式会社もてなす",
		description:
			"さいたま市大宮区の株式会社もてなすの会社案内です。代表取締役 阿藤大介のプロフィール、会社概要、社名の由来と理念を掲載しています。事業はAI導入支援、起業コンサルティング、新規事業向けデザイン、自社メディア運営です。",
	},
	access: {
		title: "アクセス（JR大宮駅東口徒歩1分）｜株式会社もてなす",
		description:
			"株式会社もてなすへのアクセスです。所在地は埼玉県さいたま市大宮区宮町1-5 銀座ビル7階 コワーキングスペース7F内、JR大宮駅東口から徒歩1分。受付時間は平日10:00〜19:00です。",
	},
	contact: {
		title: "お問い合わせ・無料相談｜株式会社もてなす",
		description:
			"AI導入支援、起業コンサルティング、新規事業向けデザインのご相談、無料相談のお申し込み、メディアからの取材のご依頼は、こちらのフォームからお気軽にご連絡ください。",
	},
};

/**
 * Titles and descriptions for existing news entries, used when the entry's
 * SEO panel is empty. New entries fall back to their opening paragraph.
 */
export const NEWS_SEO: Record<string, { title?: string; description: string }> = {
	"services-media-added": {
		title: "自社メディア2件を事業内容に追加",
		description:
			"株式会社もてなすの事業内容に、自社運営メディア「AI時代のイラスト×マーケ研究室」と「ヨッパライ企画」を追加しました。イラストレーター向けのマーケティング発信と、全国の酒場紹介メディアです。",
	},
	"website-renewal": {
		description:
			"株式会社もてなすのWEBサイトをリニューアルしました。今後はお知らせを通じて、最新情報やAI活用・新規事業に関する知見を発信してまいります。",
	},
};

type PortableBlock = { _type?: string; style?: string; children?: { text?: string }[] };

/** Plain text of the first normal paragraph, trimmed to about `max` characters. */
export function excerptFromPortableText(blocks: unknown, max = 120): string | undefined {
	if (!Array.isArray(blocks)) return undefined;
	for (const block of blocks as PortableBlock[]) {
		if (block?._type !== "block" || (block.style && block.style !== "normal")) continue;
		const text = (block.children ?? [])
			.map((child) => child.text ?? "")
			.join("")
			.trim();
		if (!text) continue;
		return text.length > max ? `${text.slice(0, max - 1)}…` : text;
	}
	return undefined;
}
