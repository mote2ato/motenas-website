import assert from "node:assert/strict";
import { test } from "node:test";
import { BUSINESS_SUMMARY, COMPANY, REPRESENTATIVE } from "../src/lib/company.ts";
import { canonicalRedirect } from "../src/lib/redirect.ts";
import {
	absoluteUrl,
	breadcrumbJsonLd,
	excerptFromPortableText,
	NEWS_SEO,
	organizationJsonLd,
	PAGE_SEO,
	personJsonLd,
	SITE_URL,
} from "../src/lib/seo.ts";
import { latest, sitemapIndexXml, urlsetXml } from "../src/lib/sitemap.ts";

const redirectOf = (url: string, init: RequestInit & { visitor?: string } = {}) => {
	const headers = new Headers(init.headers);
	if (init.visitor) headers.set("cf-visitor", init.visitor);
	return canonicalRedirect(new Request(url, { ...init, headers }));
};

test("https apex passes through", () => {
	assert.equal(redirectOf("https://motenas.co.jp/service"), null);
	assert.equal(redirectOf("http://localhost:4321/"), null);
});

test("http apex goes to https with 301", () => {
	const res = redirectOf("http://motenas.co.jp/service?x=1");
	assert.equal(res?.status, 301);
	assert.equal(res?.headers.get("location"), "https://motenas.co.jp/service?x=1");
});

test("www goes to the apex in one hop, from http or https", () => {
	for (const url of ["https://www.motenas.co.jp/service", "http://www.motenas.co.jp/service"]) {
		const res = redirectOf(url);
		assert.equal(res?.status, 301);
		assert.equal(res?.headers.get("location"), "https://motenas.co.jp/service");
	}
	// Cloudflare terminates TLS: the Worker may see https but the visitor used http.
	const res = redirectOf("https://www.motenas.co.jp/", { visitor: '{"scheme":"http"}' });
	assert.equal(res?.headers.get("location"), "https://motenas.co.jp/");
});

test("non-GET requests use 308", () => {
	const res = redirectOf("https://www.motenas.co.jp/api/contact", { method: "POST", body: "a=1" });
	assert.equal(res?.status, 308);
	assert.equal(res?.headers.get("location"), "https://motenas.co.jp/api/contact");
	assert.equal(redirectOf("http://motenas.co.jp/api/contact", { method: "POST", body: "a=1" })?.status, 308);
});

test("absolute URLs always use the canonical origin", () => {
	assert.equal(SITE_URL, "https://motenas.co.jp");
	assert.equal(absoluteUrl("/service"), "https://motenas.co.jp/service");
	assert.equal(absoluteUrl("/"), "https://motenas.co.jp/");
});

test("breadcrumbs start at Home and use absolute URLs", () => {
	const ld = breadcrumbJsonLd([{ href: "/news", label: "お知らせ" }]);
	assert.deepEqual(
		ld.itemListElement.map((item) => [item.position, item.name, item.item]),
		[
			[1, "Home", "https://motenas.co.jp/"],
			[2, "お知らせ", "https://motenas.co.jp/news"],
		],
	);
});

test("organization is a ProfessionalService with founder and areas", () => {
	const ld = organizationJsonLd();
	assert.equal(ld["@type"], "ProfessionalService");
	assert.equal(ld.foundingDate, "2012-10-26");
	assert.equal(ld.founder.name, "阿藤 大介");
	assert.equal(ld.founder.jobTitle, "代表取締役");
	assert.deepEqual(
		ld.areaServed.map((area) => area.name),
		["さいたま市", "埼玉県", "JP"],
	);
	assert.deepEqual(ld.sameAs, ["https://note.com/aimslab", "https://yopparai-kikaku.com/"]);
	assert.equal(ld.address.streetAddress, "宮町1-5 銀座ビル7階 コワーキングスペース7F内");
	assert.ok(JSON.stringify(ld).includes(SITE_URL));
	assert.ok(!JSON.stringify(ld).includes("www."));
});

test("one address and one business summary everywhere", () => {
	assert.ok(COMPANY.address.endsWith(COMPANY.street));
	assert.ok(COMPANY.street.includes("コワーキングスペース7F内"));
	for (const word of ["AI導入支援", "起業コンサルティング", "新規事業向けデザイン", "ヨッパライ企画", "AI時代のイラスト×マーケ研究室"]) {
		assert.ok(BUSINESS_SUMMARY.includes(word), word);
	}
});

test("/service copy carries the three services, the city and the free consultation", () => {
	const { title, description } = PAGE_SEO.service;
	assert.equal(title, "AI導入支援・起業コンサルティング・デザイン｜事業内容｜株式会社もてなす");
	const length = [...description].length;
	assert.ok(length >= 100 && length <= 120, `description is ${length} chars`);
	for (const word of ["AI導入支援", "起業コンサルティング", "新規事業向けデザイン", "さいたま市", "無料相談"]) {
		assert.ok(description.includes(word), word);
	}
	assert.ok(PAGE_SEO.contact.description.includes("AI導入支援"));
	assert.ok(PAGE_SEO.contact.description.includes("デザイン"));
});

test("news titles fit in about 600px", () => {
	const full = `${NEWS_SEO["services-media-added"].title} | 株式会社もてなす`;
	assert.ok([...full].length <= 30, `${full} is ${[...full].length} chars`);
});

test("excerpt comes from the first normal paragraph", () => {
	const blocks = [
		{ _type: "block", style: "h2", children: [{ text: "見出し" }] },
		{ _type: "block", style: "normal", children: [{ text: "本文の" }, { text: "最初の段落。" }] },
	];
	assert.equal(excerptFromPortableText(blocks), "本文の最初の段落。");
	assert.equal(excerptFromPortableText([{ _type: "block", children: [{ text: "あ".repeat(200) }] }], 10)?.length, 10);
	assert.equal(excerptFromPortableText(null), undefined);
});

test("lastmod is the latest valid date", () => {
	assert.equal(
		latest("2026-10-22T12:33:14.788Z", new Date("2026-11-25T07:25:00Z"), null, "bad"),
		"2026-11-25T07:25:00.000Z",
	);
	assert.equal(latest(undefined), undefined);
});

test("sitemaps use canonical absolute URLs", () => {
	const xml = urlsetXml([
		{ path: "/", lastmod: "2026-11-30T00:00:00.000Z" },
		{ path: "/news" },
	]);
	assert.ok(xml.includes("<loc>https://motenas.co.jp/</loc>"));
	assert.ok(xml.includes("<lastmod>2026-11-30T00:00:00.000Z</lastmod>"));
	assert.ok(xml.includes("<loc>https://motenas.co.jp/news</loc>"));
	assert.ok(sitemapIndexXml([{ path: "/sitemap-pages.xml" }]).includes("https://motenas.co.jp/sitemap-pages.xml"));
});

test("Person JSON-LD carries the portrait as an absolute URL", () => {
	const person = personJsonLd();
	assert.equal(person.image, `${SITE_URL}${REPRESENTATIVE.image}`);
	assert.equal(REPRESENTATIVE.career.length, 6);
});
