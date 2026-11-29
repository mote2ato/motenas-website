/**
 * Company details used in the layout chrome (footer, mobile menu, JSON-LD).
 * The editable copies for the About and Access pages live in the CMS.
 */
export const COMPANY = {
	name: "株式会社もてなす",
	nameEn: "motenas.inc",
	postalCode: "〒330-0802",
	region: "埼玉県",
	locality: "さいたま市大宮区",
	/** Street address as it appears everywhere (pages and JSON-LD). */
	street: "宮町1-5 銀座ビル7階 コワーキングスペース7F内",
	address: "埼玉県さいたま市大宮区宮町1-5 銀座ビル7階 コワーキングスペース7F内",
	hours: "10:00-19:00［土・日・祝日除く］",
	mapQuery: "埼玉県さいたま市大宮区宮町1-5 銀座ビル",
	foundingDate: "2012-10-26",
	sameAs: ["https://note.com/aimslab", "https://yopparai-kikaku.com/"],
} as const;

/**
 * The representative's profile. Only facts the company has confirmed belong
 * here: it feeds both the About page and the Person JSON-LD. No portrait.
 */
export const REPRESENTATIVE = {
	name: "阿藤 大介",
	jobTitle: "代表取締役",
	career: [
		"フリーランスデザイナーとして8年活動したのち、2012年に株式会社もてなすを創業。",
		"協同組合日本イラストレーション協会の元理事・初代東日本支部長。3,000人以上のクリエイターと交流してきました。",
		"現在は、中小企業・個人事業主向けのマーケティングコンサルティングとAI導入支援を主な業務としています。",
		"2025年8月、DTP Transit のオンライン講座に登壇。",
	],
	knowsAbout: ["マーケティングコンサルティング", "AI導入支援", "デザイン", "起業コンサルティング"],
} as const;

/** The business lines, in the wording shared by /about, /contact and JSON-LD. */
export const BUSINESS_SUMMARY =
	"AI導入支援、起業コンサルティング、新規事業向けデザイン、自社メディア運営（ヨッパライ企画／AI時代のイラスト×マーケ研究室）";
