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
 * here: it feeds both the About page and the Person JSON-LD.
 */
export const REPRESENTATIVE = {
	name: "阿藤 大介",
	jobTitle: "代表取締役",
	career: [
		"長野県中野市出身。埼玉工業大学 工学部情報工学科を卒業後、モバイルコンテンツの画像制作に携わり、2004年にフリーランスのデザイナーとして独立。",
		"フリーランス時代は、Webサイトや印刷物、ゲーム関連のデザインを手がけ、湘南工科大学の非常勤講師（2006〜2008年）も務めました。",
		"2012年、渋谷のコワーキング＆シェアオフィス「Connecting The Dots」で株式会社もてなすを創業し、代表取締役に就任。2017年、さいたま市大宮区へ移転しました。",
		"協同組合日本イラストレーション協会（JILLA）の元理事・初代東日本支部長。これまでに3,000人以上のクリエイターと交流し、相談に応じてきました。",
		"現在は、個人事業主・中小企業向けのマーケティングコンサルティングとAI導入支援を主な業務としています。",
		"2025年8月、DTP Transit のオンライン講座に登壇。note「AI時代のイラスト×マーケ研究室」での発信や、酒場メディア「ヨッパライ企画」の運営も行っています。",
	],
	image: "/images/representative-square-1122.jpg",
	knowsAbout: ["マーケティングコンサルティング", "AI導入支援", "デザイン", "起業コンサルティング"],
} as const;

/** The business lines, in the wording shared by /about, /contact and JSON-LD. */
export const BUSINESS_SUMMARY =
	"AI導入支援、起業コンサルティング、新規事業向けデザイン、自社メディア運営（ヨッパライ企画／AI時代のイラスト×マーケ研究室）";
