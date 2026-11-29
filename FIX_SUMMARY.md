# SEO監査対応 修正サマリー（2026-11-30）

対象：motenas.co.jp（監査レポート「サイトB」ステップ8）。デプロイと本番 D1 への SQL 適用は未実施（次フェーズ）。

## 検証結果

- `pnpm test`：28件すべて成功
- `pnpm typecheck`：エラー0、警告0
- `pnpm build`：成功。ただし起動直後（Astro がコードを読む前）にプロセスが断続的に異常終了（0xC0000005 / segfault）することがあり、再実行すると通る。ローカル環境（Node 26）側の問題とみられ、今回の変更とは無関係と判断した。
- ビルド成果物を `pnpm preview` で起動し、主要ページの HTML を確認した。ローカル D1 には「旧 seed（HEAD 版。本番と同じ旧文面）を投入 → `scripts/d1/2026-11-30-seo-content.sql` を適用」した状態を使った。確認後、ローカル D1 は元の状態に戻した。
- D1 用 SQL の検証：確認用 SQL（12項目）は、適用前に 0（6項目）、適用後にすべて 1 を返した。2回続けて適用しても結果は同じ（冪等）。

## 項目ごとの状況

| # | 項目 | 状況 | 内容 |
|---|------|------|------|
| 1 | www の重複解消 | 実施 | `src/lib/redirect.ts`：www と http を1回の転送で `https://motenas.co.jp` へ送る（GET/HEAD は 301、それ以外は 308）。`src/worker.ts` から呼ぶ。サイトURLの定数は `src/lib/seo.ts` の `SITE_URL` だけにし、canonical、OGP、JSON-LD、sitemap、RSS、llms.txt をすべてこの定数から生成する（`Astro.url.origin` の使用をやめた）。転送はユニットテスト4件で確認。プレビュー環境ではホスト制限のため実リクエストでの確認はできていない。 |
| 2 | /service の全面刷新 | 実施 | Title「AI導入支援・起業コンサルティング・デザイン｜事業内容｜株式会社もてなす」。meta description は115文字（3サービス、さいたま市、無料相談を含む）。H1「AI導入支援・起業コンサルティング・デザイン事業」と、事業の要約を入れた導入文。H3 は事業ごとに固有の見出し（例：「AI導入支援の支援内容」）。Service（主要3事業、OfferCatalog 付き）と BreadcrumbList の JSON-LD を、ページの表示内容と同じ値から生成。seed と D1 用 SQL の両方に反映。 |
| 3 | sitemap の欠落 | 実施 | `sitemap.xml` / `sitemap-pages.xml` / `sitemap-news.xml` を自前で生成する。トップと /news を追加した。lastmod は「D1 の updated_at（そのページが表示するエントリーすべて）」と「テンプレートの更新日（`src/lib/sitemap.ts` の `TEMPLATE_UPDATED`）」のうち新しいほう。/service は 2026-11-30。空のブログと /privacy は含めない。 |
| 4 | /about・/contact の整合と E-E-A-T | 実施 | 会社概要の事業内容を4事業の表記に統一。/contact の導入文に AI導入支援とデザインの相談受付を明記。住所は全ページと JSON-LD で「宮町1-5 銀座ビル7階 コワーキングスペース7F内」に統一（`COMPANY` 定数、seed、D1 用 SQL）。/about に代表プロフィール節を追加（指示文に書かれた事実だけを使用、顔写真なし）。D1 が旧文面のままでも、テンプレート側で新しい表記を表示する。 |
| 5 | 空の /blog | 実施 | ヘッダーメニュー（seed、D1 用 SQL、レイアウト側のフィルター）とトップの「ブログ」欄から導線を外した。フッターにはもともとブログへのリンクはない。/blog とカテゴリー一覧に `noindex` を付けた。ページ自体は残している。 |
| 6 | 構造化データの補完 | 実施 | トップは ProfessionalService（founder：阿藤大介／代表取締役、areaServed：さいたま市・埼玉県・JP、foundingDate 2012-10-26、sameAs は既存2件を維持）。/about は AboutPage と Person、/contact は ContactPage（ContactPoint 付き）。下層ページすべてに、表示しているパンくずと一致する BreadcrumbList を付けた。 |
| 7 | インライン CSS の分離 | 実施 | 各ページに埋め込まれていた @font-face（約190KB）を `/fonts.css`（ビルド時に生成する静的ファイル、`Cache-Control: immutable`、内容ハッシュ付きクエリでキャッシュを更新）に移した。Inter と JetBrains Mono は latin サブセットだけに絞った。ビルド後の HTML にはインラインの @font-face が残っていないことを確認した（ページ内の `<style>` は各ページ約1〜3KB）。 |
| 8 | お知らせ記事 | 実施 | BlogPosting に author（Person：阿藤大介、代表取締役、url は /about）、datePublished、dateModified を出力。本文に著者名、公開日、更新日を表示。記事ごとの meta description（既存2記事は個別の文面、新しい記事は本文の最初の段落）。/news/services-media-added の title を「自社メディア2件を事業内容に追加 \| 株式会社もてなす」に短縮。 |
| 9 | 404 と画像 | 実施 | 404 ページは canonical を出力しない（HTML で確認済み）。トップの a001〜a003 と /service の aimslab、yopparai-kikaku を WebP 化し、`<picture>` と srcset でモバイル向けサイズ（960px／600px）も配信。元の jpg はフォールバックとして残した。 |

## 次フェーズでやること

1. 本番 D1 へ文面を適用する：`npx wrangler d1 execute motenas-website --remote --file scripts/d1/2026-11-30-seo-content.sql`
2. 適用結果を確認する：`npx wrangler d1 execute motenas-website --remote --file scripts/d1/2026-11-30-seo-content.check.sql`（すべて ok = 1 になること）
3. デプロイしたあと、`http://www.motenas.co.jp/` が1回の 301 で `https://motenas.co.jp/` へ届くことを実際のリクエストで確認する。

## 今回のセッションで直したこと（再開後）

- 確認用 SQL が D1 で「too many terms in compound SELECT」エラーになっていたため、1チェック1文に書き直した。
- /service、/access、/contact で、D1 にページ行がない場合でも description が PAGE_SEO の文面になるようにした（それまではサイトのタグラインになっていた）。
