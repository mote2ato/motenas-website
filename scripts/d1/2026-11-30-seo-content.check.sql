-- 2026-11-30-seo-content.sql の適用結果を確認する（読み取りのみ）。
--   npx wrangler d1 execute motenas-website --remote --file scripts/d1/2026-11-30-seo-content.check.sql
-- 期待値: すべての行で ok = 1。
-- D1 は compound SELECT の項数に上限があるため、1チェック1文にしている。

SELECT 'service title' AS item, title = 'AI導入支援・起業コンサルティング・デザイン事業' AS ok FROM ec_pages WHERE slug = 'service';

SELECT 'service lead' AS item, instr(lead, 'AI導入支援') > 0 AS ok FROM ec_pages WHERE slug = 'service';

SELECT 'service revision' AS item, json_extract(r.data, '$.title') = p.title AND json_extract(r.data, '$.lead') = p.lead AS ok
	FROM ec_pages p JOIN revisions r ON r.id = p.live_revision_id WHERE p.slug = 'service';

SELECT 'about address' AS item, instr(json_extract(facts, '$[2].value'), '銀座ビル7階 コワーキングスペース7F内') > 0 AS ok FROM ec_pages WHERE slug = 'about';

SELECT 'about business' AS item, json_extract(facts, '$[6].value') = 'AI導入支援、起業コンサルティング、新規事業向けデザイン、自社メディア運営（ヨッパライ企画／AI時代のイラスト×マーケ研究室）' AS ok FROM ec_pages WHERE slug = 'about';

SELECT 'about revision' AS item, json(json_extract(r.data, '$.facts')) = json(p.facts) AS ok
	FROM ec_pages p JOIN revisions r ON r.id = p.live_revision_id WHERE p.slug = 'about';

SELECT 'access address' AS item, instr(json_extract(facts, '$[0].value'), '銀座ビル7階 コワーキングスペース7F内') > 0 AS ok FROM ec_pages WHERE slug = 'access';

SELECT 'access revision' AS item, json(json_extract(r.data, '$.facts')) = json(p.facts) AS ok
	FROM ec_pages p JOIN revisions r ON r.id = p.live_revision_id WHERE p.slug = 'access';

SELECT 'contact lead' AS item, instr(lead, 'AI導入支援') > 0 AND instr(lead, 'デザイン') > 0 AS ok FROM ec_pages WHERE slug = 'contact';

SELECT 'contact revision' AS item, json_extract(r.data, '$.lead') = p.lead AS ok
	FROM ec_pages p JOIN revisions r ON r.id = p.live_revision_id WHERE p.slug = 'contact';

SELECT 'menu has no /blog' AS item, COUNT(*) = 0 AS ok FROM _emdash_menu_items WHERE custom_url = '/blog';

SELECT 'menu order contiguous' AS item, MAX(sort_order) = COUNT(*) - 1 AS ok
	FROM _emdash_menu_items WHERE menu_id = (SELECT id FROM _emdash_menus WHERE name = 'primary');
