import type { APIRoute } from "astro";
import { COMPANY } from "../lib/company";
import { SITE_URL } from "../lib/seo";

// Built at build time from SITE_URL and the company constants, so the URLs
// and facts here always match the pages and their structured data.
export const prerender = true;

const BODY = `# 株式会社もてなす

> 埼玉県さいたま市大宮区のマーケティングコンサルティング会社。中小企業・ひとり起業家向けに、AI導入支援、起業コンサルティング、新規事業向けデザインを提供する。自社メディアとして「AI時代のイラスト×マーケ研究室」と「ヨッパライ企画」を運営する。無料相談を実施中。

## 事業内容

- [事業内容](${SITE_URL}/service): AI導入支援・起業コンサルティング・デザイン事業の一覧と詳細
- [起業コンサルティング業務](${SITE_URL}/service#startup-consulting): ビジネスアイデアの具体化、事業計画策定、資金調達、マーケティング戦略立案
- [AI導入支援サービス](${SITE_URL}/service#ai-adoption): 業務分析と課題特定、AIツールの選定と導入、定着化支援
- [起業・新規事業向けデザイン業務](${SITE_URL}/service#design): ロゴ・ブランディング、名刺・プリント物、ホームページ・ランディングページ
- [AI時代のイラスト×マーケ研究室](https://note.com/aimslab): イラストレーター向けマーケティング研究・発信メディア（note）。メンバーシップ「イラストマーケ実践コミュニティ」と公式LINE「イラストレータータイプ診断」を運営
- [ヨッパライ企画](https://yopparai-kikaku.com/): 全国の酒場を紹介するWebメディア

## 会社情報

- [会社案内](${SITE_URL}/about): 株式会社もてなすの概要、代表プロフィール、理念
- [アクセス](${SITE_URL}/access): ${COMPANY.address}（JR大宮駅東口徒歩1分）、営業時間 10:00-19:00（土・日・祝日除く）

## 発信

- [お知らせ](${SITE_URL}/news): 会社からのお知らせ

## お問い合わせ

- [お問い合わせ](${SITE_URL}/contact): AI導入支援・起業コンサルティング・デザインの無料相談と問い合わせフォーム
`;

export const GET: APIRoute = () =>
	new Response(BODY, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
