-- SEO監査対応（2026-11-30）：本番 D1 の文面を seed（scripts/build-seed.py）と同じ内容に揃える。
--
-- 適用（次のフェーズで実施。このファイルの作成時点では未適用）:
--   npx wrangler d1 execute motenas-website --remote --file scripts/d1/2026-11-30-seo-content.sql
-- 適用後の確認:
--   npx wrangler d1 execute motenas-website --remote --file scripts/d1/2026-11-30-seo-content.check.sql
--
-- 方針
-- - 各 UPDATE は slug と「旧文面であること」を条件にしているので、二度流しても結果は変わらない。
--   管理画面で既に手直しした行は上書きしない。
-- - ec_* テーブル（公開表示が読む列）と、その行の live_revision_id が指す revisions.data の
--   両方を同じ値にする（管理画面の編集画面・履歴と表示を食い違わせないため）。
-- - updated_at を適用時刻にする。sitemap の lastmod はこの値から作られる。
-- - 検索インデックス（_emdash_fts_pages）は ec_pages の UPDATE トリガーが自動で更新する。
-- - BEGIN/COMMIT は書かない（D1 はファイル単位でまとめて実行する）。
--
-- 変更内容
--   1. /service  : title「事業内容」→ H1「AI導入支援・起業コンサルティング・デザイン事業」、lead を事業の要約に
--   2. /about    : 会社概要「所在地」に「コワーキングスペース7F内」を追加、「事業内容」を4事業の記載に統一
--   3. /access   : 「本社所在地」の改行位置を全ページ共通の表記（1行）に統一
--   4. /contact  : lead に AI導入支援・デザインの相談受付を明記
--   5. メインナビ: 「ブログ」（/blog）の項目を削除し、後ろの項目の並び順を詰める

-- ---------------------------------------------------------------------------
-- 1. /service
-- ---------------------------------------------------------------------------
UPDATE revisions
SET data = json_set(
	data,
	'$.title', 'AI導入支援・起業コンサルティング・デザイン事業',
	'$.lead', '株式会社もてなすは、さいたま市大宮区を拠点に、中小企業・ひとり起業家のAI導入支援、起業コンサルティング、新規事業向けデザインを行っています。あわせて、自社メディア「AI時代のイラスト×マーケ研究室」と「ヨッパライ企画」を運営しています。'
)
WHERE id = (SELECT live_revision_id FROM ec_pages WHERE slug = 'service' AND deleted_at IS NULL)
	AND json_extract(data, '$.title') = '事業内容';

UPDATE ec_pages
SET title = 'AI導入支援・起業コンサルティング・デザイン事業',
	lead = '株式会社もてなすは、さいたま市大宮区を拠点に、中小企業・ひとり起業家のAI導入支援、起業コンサルティング、新規事業向けデザインを行っています。あわせて、自社メディア「AI時代のイラスト×マーケ研究室」と「ヨッパライ企画」を運営しています。',
	updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
WHERE slug = 'service' AND deleted_at IS NULL AND title = '事業内容';

-- ---------------------------------------------------------------------------
-- 2. /about（facts[2] = 所在地、facts[6] = 事業内容。ラベルを条件にして位置ずれを防ぐ）
-- ---------------------------------------------------------------------------
UPDATE revisions
SET data = json_set(
	data,
	'$.facts[2].value', '〒330-0802' || char(10) || '埼玉県さいたま市大宮区宮町1-5 銀座ビル7階 コワーキングスペース7F内'
)
WHERE id = (SELECT live_revision_id FROM ec_pages WHERE slug = 'about' AND deleted_at IS NULL)
	AND json_extract(data, '$.facts[2].label') = '所在地'
	AND instr(json_extract(data, '$.facts[2].value'), 'コワーキングスペース7F内') = 0;

UPDATE revisions
SET data = json_set(
	data,
	'$.facts[6].value', 'AI導入支援、起業コンサルティング、新規事業向けデザイン、自社メディア運営（ヨッパライ企画／AI時代のイラスト×マーケ研究室）'
)
WHERE id = (SELECT live_revision_id FROM ec_pages WHERE slug = 'about' AND deleted_at IS NULL)
	AND json_extract(data, '$.facts[6].label') = '事業内容'
	AND instr(json_extract(data, '$.facts[6].value'), 'AI導入支援') = 0;

UPDATE ec_pages
SET facts = json_set(
		facts,
		'$[2].value', '〒330-0802' || char(10) || '埼玉県さいたま市大宮区宮町1-5 銀座ビル7階 コワーキングスペース7F内'
	),
	updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
WHERE slug = 'about' AND deleted_at IS NULL
	AND json_extract(facts, '$[2].label') = '所在地'
	AND instr(json_extract(facts, '$[2].value'), 'コワーキングスペース7F内') = 0;

UPDATE ec_pages
SET facts = json_set(
		facts,
		'$[6].value', 'AI導入支援、起業コンサルティング、新規事業向けデザイン、自社メディア運営（ヨッパライ企画／AI時代のイラスト×マーケ研究室）'
	),
	updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
WHERE slug = 'about' AND deleted_at IS NULL
	AND json_extract(facts, '$[6].label') = '事業内容'
	AND instr(json_extract(facts, '$[6].value'), 'AI導入支援') = 0;

-- ---------------------------------------------------------------------------
-- 3. /access（facts[0] = 本社所在地。「銀座ビル7階」の後ろの改行を半角スペースに）
-- ---------------------------------------------------------------------------
UPDATE revisions
SET data = json_set(
	data,
	'$.facts[0].value', '〒330-0802' || char(10) || '埼玉県さいたま市大宮区宮町1-5 銀座ビル7階 コワーキングスペース7F内'
)
WHERE id = (SELECT live_revision_id FROM ec_pages WHERE slug = 'access' AND deleted_at IS NULL)
	AND json_extract(data, '$.facts[0].label') = '本社所在地'
	AND json_extract(data, '$.facts[0].value') = '〒330-0802' || char(10) || '埼玉県さいたま市大宮区宮町1-5 銀座ビル7階' || char(10) || 'コワーキングスペース7F内';

UPDATE ec_pages
SET facts = json_set(
		facts,
		'$[0].value', '〒330-0802' || char(10) || '埼玉県さいたま市大宮区宮町1-5 銀座ビル7階 コワーキングスペース7F内'
	),
	updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
WHERE slug = 'access' AND deleted_at IS NULL
	AND json_extract(facts, '$[0].label') = '本社所在地'
	AND json_extract(facts, '$[0].value') = '〒330-0802' || char(10) || '埼玉県さいたま市大宮区宮町1-5 銀座ビル7階' || char(10) || 'コワーキングスペース7F内';

-- ---------------------------------------------------------------------------
-- 4. /contact
-- ---------------------------------------------------------------------------
UPDATE revisions
SET data = json_set(
	data,
	'$.lead', 'AI導入支援、起業コンサルティング、新規事業向けデザインに関するご質問やご相談、無料相談のお申し込み、メディアからの取材・インタビューのご依頼など、お気軽にご連絡ください。'
)
WHERE id = (SELECT live_revision_id FROM ec_pages WHERE slug = 'contact' AND deleted_at IS NULL)
	AND instr(json_extract(data, '$.lead'), 'AI導入支援') = 0;

UPDATE ec_pages
SET lead = 'AI導入支援、起業コンサルティング、新規事業向けデザインに関するご質問やご相談、無料相談のお申し込み、メディアからの取材・インタビューのご依頼など、お気軽にご連絡ください。',
	updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
WHERE slug = 'contact' AND deleted_at IS NULL AND instr(lead, 'AI導入支援') = 0;

-- ---------------------------------------------------------------------------
-- 5. メインナビから「ブログ」を外す（並び順は削除した項目より後ろを1つ詰める）
-- ---------------------------------------------------------------------------
UPDATE _emdash_menu_items
SET sort_order = sort_order - 1
WHERE menu_id = (SELECT id FROM _emdash_menus WHERE name = 'primary')
	AND sort_order > (
		SELECT sort_order FROM _emdash_menu_items
		WHERE menu_id = (SELECT id FROM _emdash_menus WHERE name = 'primary') AND custom_url = '/blog'
	);

DELETE FROM _emdash_menu_items
WHERE menu_id = (SELECT id FROM _emdash_menus WHERE name = 'primary') AND custom_url = '/blog';

UPDATE _emdash_menus
SET updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
WHERE name = 'primary';
