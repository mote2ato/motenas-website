# 代表プロフィール更新（/about）2026-11-30

## 変更ファイル
- `public/images/representative-922.jpg` / `representative-922.webp` / `representative-480.webp`：代表写真を追加（C:\Users\Lenovo\motenas-profile-assets\ からそのままコピー）
- `src/lib/company.ts`：`REPRESENTATIVE.career` を指定の6行に差し替え、`image: "/images/representative-922.jpg"` を追加。「No portrait」のコメントを削除
- `src/lib/seo.ts`：`personJsonLd()` に `image: absoluteUrl(REPRESENTATIVE.image)` を追加（`https://motenas.co.jp/images/representative-922.jpg`）。コメントを更新
- `src/pages/about.astro`：`.profile` の左カラムを `div.profile__aside` にして SectionHead と写真の figure を縦に並べた。picture は WebP の source（480w / 922w、sizes は左カラム幅 `(max-width: 860px) 90vw, calc((100vw - 184px) / 2.6)`）と JPG の img（922×1383、lazy、async、alt「株式会社もてなす 代表取締役 阿藤大介」）。CSS は figure が margin-top 32px、img が display:block / width:100% / height:auto / background: var(--color-frost)。角丸・影・色の追加はなし
- `tests/seo.test.ts`：Person JSON-LD の image が絶対URLになることと、career が6行あることを確かめるテストを追加（旧文面を参照する既存テストはなかった）

`src/pages/llms-full.txt.ts` は `REPRESENTATIVE.career` を参照しているので、新しい経歴が自動で反映される。

## テスト結果
- `pnpm test`：29件すべて成功（追加1件を含む）
- `pnpm typecheck`：0 errors / 0 warnings / 0 hints
- `pnpm build`：成功

デプロイ、GitHub への push、D1 の操作はしていない。
